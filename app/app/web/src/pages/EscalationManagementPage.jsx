import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, AlertTriangle, User, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const EscalationManagementPage = () => {
  const [escalations, setEscalations] = useState([]);

  useEffect(() => {
    loadEscalations();
    
    const unsubscribe = pb.collection('escalations').subscribe('*', () => {
      loadEscalations();
    }, { $autoCancel: false });

    return () => {
      unsubscribe?.then(unsub => unsub());
    };
  }, []);

  const loadEscalations = async () => {
    try {
      const records = await pb.collection('escalations').getFullList({
        sort: '-created',
        expand: 'incident,escalatedBy',
        $autoCancel: false,
      });

      setEscalations(records);
    } catch (error) {
      console.error('Failed to load escalations:', error);
    }
  };

  const handleAcknowledge = async (escalation) => {
    try {
      await pb.collection('escalations').update(escalation.id, {
        status: 'Acknowledged',
      }, { $autoCancel: false });

      toast.success('Escalation acknowledged');
      loadEscalations();
    } catch (error) {
      console.error('Failed to acknowledge escalation:', error);
      toast.error('Failed to acknowledge escalation');
    }
  };

  const handleResolve = async (escalation) => {
    try {
      await pb.collection('escalations').update(escalation.id, {
        status: 'Resolved',
      }, { $autoCancel: false });

      toast.success('Escalation resolved');
      loadEscalations();
    } catch (error) {
      console.error('Failed to resolve escalation:', error);
      toast.error('Failed to resolve escalation');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-green-500/10 text-green-400';
      case 'Acknowledged': return 'bg-blue-500/10 text-blue-400';
      default: return 'bg-yellow-500/10 text-yellow-400';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Low': return 'bg-green-500/10 text-green-400 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <>
      <Helmet>
        <title>Escalation Management - Emergency Response System</title>
        <meta name="description" content="Manage escalated incidents from barangay dispatchers" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ letterSpacing: '-0.02em' }}>
                Escalation Management
              </h1>
              <p className="text-muted-foreground">
                Review and manage incidents escalated from barangay dispatchers
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Escalated Incidents ({escalations.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {escalations.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No escalations</h3>
                    <p className="text-sm text-muted-foreground">
                      All incidents are being handled at the barangay level
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {escalations.map((escalation) => {
                      const incident = escalation.expand?.incident;
                      const escalatedBy = escalation.expand?.escalatedBy;

                      return (
                        <div
                          key={escalation.id}
                          className="bg-card border border-border rounded-lg p-6 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-3 flex-wrap">
                                <Badge className={getStatusColor(escalation.status || 'Pending')}>
                                  {escalation.status || 'Pending'}
                                </Badge>
                                {incident && (
                                  <>
                                    <Badge className={getSeverityColor(incident.severity)}>
                                      {incident.severity}
                                    </Badge>
                                    <span className="text-sm font-semibold">{incident.incidentType}</span>
                                  </>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2">
                                  <div className="flex items-start gap-2">
                                    <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">Escalated By</p>
                                      <p className="text-sm font-medium">
                                        {escalatedBy?.name || 'Unknown'} ({escalation.fromBarangay})
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-start gap-2">
                                    <Clock className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                      <p className="text-xs text-muted-foreground">Escalated</p>
                                      <p className="text-sm font-medium">
                                        {format(new Date(escalation.created), 'MMM dd, yyyy HH:mm')}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {incident && (
                                  <div className="space-y-2">
                                    <div className="flex items-start gap-2">
                                      <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5" />
                                      <div>
                                        <p className="text-xs text-muted-foreground">Incident Details</p>
                                        <p className="text-sm font-medium">
                                          {incident.reporterName} - {incident.barangay}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Escalation Reason</p>
                                  <p className="text-sm bg-muted/50 p-3 rounded-lg">
                                    {escalation.reason}
                                  </p>
                                </div>

                                {escalation.notes && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Additional Notes</p>
                                    <p className="text-sm bg-muted/50 p-3 rounded-lg">
                                      {escalation.notes}
                                    </p>
                                  </div>
                                )}

                                {incident?.description && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Incident Description</p>
                                    <p className="text-sm bg-muted/50 p-3 rounded-lg">
                                      {incident.description}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {escalation.status === 'Pending' && (
                              <div className="flex flex-col gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleAcknowledge(escalation)}
                                  className="transition-all duration-200"
                                >
                                  Acknowledge
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleResolve(escalation)}
                                  className="transition-all duration-200"
                                >
                                  Resolve
                                </Button>
                              </div>
                            )}

                            {escalation.status === 'Acknowledged' && (
                              <Button
                                size="sm"
                                onClick={() => handleResolve(escalation)}
                                className="transition-all duration-200"
                              >
                                Resolve
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default EscalationManagementPage;