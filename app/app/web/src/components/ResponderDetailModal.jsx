import React, { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { MapPin, Truck, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ResponderDetailModal = ({ responder, open, onClose, onUpdate }) => {
  const [currentStatus, setCurrentStatus] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (responder) {
      setCurrentStatus(responder.currentStatus || 'Available');
      setAvailabilityStatus(responder.availabilityStatus || 'Available');
    }
  }, [responder]);

  if (!responder) return null;

  const handleUpdateStatus = async () => {
    setLoading(true);
    try {
      await pb.collection('responders').update(responder.id, {
        currentStatus,
        availabilityStatus,
      }, { $autoCancel: false });

      toast.success('Status updated successfully');
      onUpdate?.();
      onClose();
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const statusColor =
    availabilityStatus === 'Available' ? 'bg-green-500/10 text-green-400' :
    availabilityStatus === 'On Call' ? 'bg-yellow-500/10 text-yellow-400' :
    'bg-red-500/10 text-red-400';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Responder Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">{responder.name}</h3>
            <Badge className={statusColor}>
              {availabilityStatus}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Vehicle Type</p>
                <p className="text-sm font-medium">{responder.vehicleType || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Barangay</p>
                <p className="text-sm font-medium">{responder.barangay}</p>
              </div>
            </div>
          </div>

          {responder.gpsLatitude && responder.gpsLongitude && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">GPS Location</p>
              <p className="text-sm font-mono bg-muted/50 p-2 rounded">
                {responder.gpsLatitude.toFixed(6)}, {responder.gpsLongitude.toFixed(6)}
              </p>
            </div>
          )}

          <div className="space-y-3 pt-4 border-t border-border">
            <div>
              <Label htmlFor="currentStatus">Current Status</Label>
              <Select value={currentStatus} onValueChange={setCurrentStatus}>
                <SelectTrigger id="currentStatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="En Route">En Route</SelectItem>
                  <SelectItem value="Arrived at Scene">Arrived at Scene</SelectItem>
                  <SelectItem value="Ongoing Response">Ongoing Response</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="availabilityStatus">Availability Status</Label>
              <Select value={availabilityStatus} onValueChange={setAvailabilityStatus}>
                <SelectTrigger id="availabilityStatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="On Call">On Call</SelectItem>
                  <SelectItem value="Busy">Busy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleUpdateStatus} 
              disabled={loading}
              className="w-full transition-all duration-200"
            >
              {loading ? 'Updating...' : 'Update Status'}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
            <Clock className="w-3 h-3" />
            <span>Last updated: {format(new Date(responder.updated), 'MMM dd, yyyy HH:mm')}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ResponderDetailModal;