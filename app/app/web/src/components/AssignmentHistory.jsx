import React, { useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';
import { Badge } from '@/components/ui/badge';
import { Clock, User } from 'lucide-react';
import { format } from 'date-fns';

const AssignmentHistory = ({ incidentId }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssignments();
  }, [incidentId]);

  const loadAssignments = async () => {
    try {
      const records = await pb.collection('assignments').getFullList({
        filter: `incident = "${incidentId}"`,
        sort: '-created',
        expand: 'responder,assignedBy',
        $autoCancel: false,
      });
      setAssignments(records);
    } catch (error) {
      console.error('Failed to load assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading assignment history...</div>;
  }

  if (assignments.length === 0) {
    return null;
  }

  return (
    <div>
      <h4 className="text-sm font-semibold mb-3">Assignment History</h4>
      <div className="space-y-3">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="bg-muted/50 p-3 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {assignment.expand?.responder?.name || 'Unknown Responder'}
                </span>
              </div>
              <Badge variant="outline" className="text-xs">
                {assignment.status}
              </Badge>
            </div>
            
            {assignment.instructions && (
              <p className="text-xs text-muted-foreground">{assignment.instructions}</p>
            )}
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>
                Assigned {format(new Date(assignment.created), 'MMM dd, yyyy HH:mm')} by{' '}
                {assignment.expand?.assignedBy?.name || 'Unknown'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssignmentHistory;