import React, { useState } from 'react';
import pb from '@/lib/pocketbaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { toast } from 'sonner';

const EscalationModal = ({ incident, open, onClose, onSuccess }) => {
  const { currentUser } = useAuth();
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error('Please provide a reason for escalation');
      return;
    }

    setLoading(true);
    try {
      await pb.collection('escalations').create({
        incident: incident.id,
        fromBarangay: currentUser.barangay,
        toRole: 'cdrrmo_dispatcher',
        reason: reason.trim(),
        notes: notes.trim() || '',
        escalatedBy: currentUser.id,
        status: 'Pending',
      }, { $autoCancel: false });

      toast.success('Incident escalated to CDRRMO');
      setReason('');
      setNotes('');
      onSuccess?.();
    } catch (error) {
      console.error('Escalation failed:', error);
      toast.error('Failed to escalate incident');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Escalate to CDRRMO</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="reason">Reason for Escalation *</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this incident needs CDRRMO intervention..."
              rows={3}
              required
            />
          </div>

          <div>
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information that may help CDRRMO..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Escalating...' : 'Escalate Incident'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EscalationModal;