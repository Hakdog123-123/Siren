import React, { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { toast } from 'sonner';

const AssignmentModal = ({ incident, open, onClose, onSuccess }) => {
  const { currentUser } = useAuth();
  const [responders, setResponders] = useState([]);
  const [selectedResponder, setSelectedResponder] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadResponders();
    }
  }, [open, incident]);

  const loadResponders = async () => {
    try {
      let filter = 'availabilityStatus = "Available"';
      
      if (currentUser?.role === 'barangay_dispatcher' && currentUser?.barangay) {
        filter += ` && barangay = "${currentUser.barangay}"`;
      } else if (incident?.barangay) {
        filter += ` && barangay = "${incident.barangay}"`;
      }

      const records = await pb.collection('responders').getFullList({
        filter,
        sort: 'name',
        $autoCancel: false,
      });

      setResponders(records);
    } catch (error) {
      console.error('Failed to load responders:', error);
      toast.error('Failed to load available responders');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedResponder) {
      toast.error('Please select a responder');
      return;
    }

    setLoading(true);
    try {
      await pb.collection('assignments').create({
        incident: incident.id,
        responder: selectedResponder,
        assignedBy: currentUser.id,
        instructions: instructions || '',
        status: 'Pending',
      }, { $autoCancel: false });

      await pb.collection('incidents').update(incident.id, {
        status: 'Assigned',
        assignedResponder: selectedResponder,
      }, { $autoCancel: false });

      await pb.collection('responders').update(selectedResponder, {
        availabilityStatus: 'On Call',
      }, { $autoCancel: false });

      toast.success('Responder assigned successfully');
      onSuccess?.();
    } catch (error) {
      console.error('Assignment failed:', error);
      toast.error('Failed to assign responder');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Responder</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="responder">Select Responder</Label>
            <Select value={selectedResponder} onValueChange={setSelectedResponder}>
              <SelectTrigger id="responder">
                <SelectValue placeholder="Choose a responder" />
              </SelectTrigger>
              <SelectContent>
                {responders.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground">No available responders</div>
                ) : (
                  responders.map((responder) => (
                    <SelectItem key={responder.id} value={responder.id}>
                      {responder.name} - {responder.vehicleType || 'N/A'} ({responder.barangay})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="instructions">Instructions (Optional)</Label>
            <Textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Add any special instructions for the responder..."
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !selectedResponder}>
              {loading ? 'Assigning...' : 'Assign Responder'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AssignmentModal;