import React, { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, User, Clock, AlertTriangle } from 'lucide-react';
import AssignmentModal from '@/components/AssignmentModal.jsx';
import AssignmentHistory from '@/components/AssignmentHistory.jsx';
import { format } from 'date-fns';

const IncidentDetailModal = ({ incident, open, onClose, onUpdate }) => {
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignedResponder, setAssignedResponder] = useState(null);

  useEffect(() => {
    if (incident?.assignedResponder) {
      pb.collection('responders').getOne(incident.assignedResponder, { $autoCancel: false })
        .then(setAssignedResponder)
        .catch(() => setAssignedResponder(null));
    } else {
      setAssignedResponder(null);
    }
  }, [incident]);

  if (!incident) return null;

  const severityColor = 
    incident.severity === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
    incident.severity === 'High' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
    incident.severity === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
    'bg-green-500/10 text-green-400 border-green-500/20';

  const statusColor =
    incident.status === 'Completed' ? 'bg-green-500/10 text-green-400' :
    incident.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400' :
    incident.status === 'Assigned' ? 'bg-yellow-500/10 text-yellow-400' :
    'bg-gray-500/10 text-gray-400';

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Incident Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={severityColor}>
                    {incident.severity}
                  </Badge>
                  <Badge className={statusColor}>
                    {incident.status || 'New'}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold">{incident.incidentType}</h3>
              </div>
              {!incident.assignedResponder && (
                <Button onClick={() => setAssignModalOpen(true)} size="sm">
                  Assign Responder
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Reporter</p>
                    <p className="text-sm font-medium">{incident.reporterName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Contact</p>
                    <p className="text-sm font-medium">{incident.reporterPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm font-medium">{incident.barangay}</p>
                    {incident.gpsLatitude && incident.gpsLongitude && (
                      <p className="text-xs text-muted-foreground">
                        {incident.gpsLatitude.toFixed(6)}, {incident.gpsLongitude.toFixed(6)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Reported</p>
                    <p className="text-sm font-medium">
                      {format(new Date(incident.created), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>

                {assignedResponder && (
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Assigned Responder</p>
                      <p className="text-sm font-medium">{assignedResponder.name}</p>
                      <p className="text-xs text-muted-foreground">{assignedResponder.vehicleType}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-1">Description</p>
              <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-lg">
                {incident.description}
              </p>
            </div>

            <AssignmentHistory incidentId={incident.id} />
          </div>
        </DialogContent>
      </Dialog>

      <AssignmentModal
        incident={incident}
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onSuccess={() => {
          setAssignModalOpen(false);
          onUpdate?.();
        }}
      />
    </>
  );
};

export default IncidentDetailModal;