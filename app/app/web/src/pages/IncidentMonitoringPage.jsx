import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import IncidentDetailModal from '@/components/IncidentDetailModal.jsx';
import EscalationModal from '@/components/EscalationModal.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

const IncidentMonitoringPage = () => {
  const { currentUser } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [filteredIncidents, setFilteredIncidents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [escalationModalOpen, setEscalationModalOpen] = useState(false);

  useEffect(() => {
    loadIncidents();
    
    const unsubscribe = pb.collection('incidents').subscribe('*', () => {
      loadIncidents();
    }, { $autoCancel: false });

    return () => {
      unsubscribe?.then(unsub => unsub());
    };
  }, [currentUser]);

  useEffect(() => {
    applyFilters();
  }, [incidents, searchTerm, filterType, filterSeverity, filterStatus]);

  const loadIncidents = async () => {
    try {
      let filter = '';
      if (currentUser?.role === 'barangay_dispatcher' && currentUser?.barangay) {
        filter = `barangay = "${currentUser.barangay}"`;
      }

      const records = await pb.collection('incidents').getFullList({
        filter: filter || undefined,
        sort: '-created',
        $autoCancel: false,
      });

      setIncidents(records);
    } catch (error) {
      console.error('Failed to load incidents:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...incidents];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        i => 
          i.reporterName?.toLowerCase().includes(term) ||
          i.barangay?.toLowerCase().includes(term) ||
          i.description?.toLowerCase().includes(term)
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(i => i.incidentType === filterType);
    }

    if (filterSeverity !== 'all') {
      filtered = filtered.filter(i => i.severity === filterSeverity);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(i => (i.status || 'New') === filterStatus);
    }

    setFilteredIncidents(filtered);
  };

  const handleRowClick = (incident) => {
    setSelectedIncident(incident);
    setDetailModalOpen(true);
  };

  const handleEscalate = (incident) => {
    setSelectedIncident(incident);
    setEscalationModalOpen(true);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-500/10 text-green-400';
      case 'In Progress': return 'bg-blue-500/10 text-blue-400';
      case 'Assigned': return 'bg-yellow-500/10 text-yellow-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  return (
    <>
      <Helmet>
        <title>Incident Monitoring - Emergency Response System</title>
        <meta name="description" content="Monitor and manage emergency incidents in real-time" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ letterSpacing: '-0.02em' }}>
                Incident Monitoring
              </h1>
              <p className="text-muted-foreground">
                Real-time tracking of all emergency incidents
              </p>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search incidents..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 text-foreground"
                    />
                  </div>

                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Incident Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="Fire">Fire</SelectItem>
                      <SelectItem value="Medical">Medical</SelectItem>
                      <SelectItem value="Traffic">Traffic</SelectItem>
                      <SelectItem value="Flood">Flood</SelectItem>
                      <SelectItem value="Landslide">Landslide</SelectItem>
                      <SelectItem value="Earthquake">Earthquake</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                    <SelectTrigger>
                      <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severities</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Assigned">Assigned</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Incidents ({filteredIncidents.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredIncidents.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No incidents found</h3>
                    <p className="text-sm text-muted-foreground">
                      Try adjusting your filters or search term
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredIncidents.map((incident) => (
                      <div
                        key={incident.id}
                        onClick={() => handleRowClick(incident)}
                        className="bg-card border border-border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/50"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <Badge className={getSeverityColor(incident.severity)}>
                                {incident.severity}
                              </Badge>
                              <Badge className={getStatusColor(incident.status || 'New')}>
                                {incident.status || 'New'}
                              </Badge>
                              <span className="text-sm font-semibold">{incident.incidentType}</span>
                            </div>
                            
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                              {incident.description}
                            </p>
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                              <span>Reporter: {incident.reporterName}</span>
                              <span>Location: {incident.barangay}</span>
                              <span>{format(new Date(incident.created), 'MMM dd, yyyy HH:mm')}</span>
                            </div>
                          </div>

                          {currentUser?.role === 'barangay_dispatcher' && !incident.assignedResponder && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEscalate(incident);
                              }}
                              className="transition-all duration-200"
                            >
                              <TrendingUp className="w-4 h-4 mr-2" />
                              Escalate
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>

      <IncidentDetailModal
        incident={selectedIncident}
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onUpdate={loadIncidents}
      />

      <EscalationModal
        incident={selectedIncident}
        open={escalationModalOpen}
        onClose={() => setEscalationModalOpen(false)}
        onSuccess={() => {
          setEscalationModalOpen(false);
          loadIncidents();
        }}
      />
    </>
  );
};

export default IncidentMonitoringPage;