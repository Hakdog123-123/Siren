import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import MapView from '@/components/MapView.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Users, CheckCircle, Clock } from 'lucide-react';

const CDRRMODashboard = () => {
  const [stats, setStats] = useState({
    totalActive: 0,
    byStatus: { New: 0, Assigned: 0, 'In Progress': 0, Completed: 0 },
    availableResponders: 0,
    pendingAssignments: 0,
  });
  const [incidents, setIncidents] = useState([]);
  const [responders, setResponders] = useState([]);
  const [barangayStats, setBarangayStats] = useState([]);

  useEffect(() => {
    loadDashboardData();
    
    const unsubscribeIncidents = pb.collection('incidents').subscribe('*', () => {
      loadDashboardData();
    }, { $autoCancel: false });

    const unsubscribeResponders = pb.collection('responders').subscribe('*', () => {
      loadDashboardData();
    }, { $autoCancel: false });

    return () => {
      unsubscribeIncidents?.then(unsub => unsub());
      unsubscribeResponders?.then(unsub => unsub());
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      const [incidentsData, respondersData, assignmentsData] = await Promise.all([
        pb.collection('incidents').getFullList({ 
          sort: '-created',
          $autoCancel: false 
        }),
        pb.collection('responders').getFullList({ $autoCancel: false }),
        pb.collection('assignments').getFullList({ 
          filter: 'status = "Pending"',
          $autoCancel: false 
        }),
      ]);

      setIncidents(incidentsData);
      setResponders(respondersData);

      const activeIncidents = incidentsData.filter(i => i.status !== 'Completed');
      const byStatus = {
        New: incidentsData.filter(i => i.status === 'New' || !i.status).length,
        Assigned: incidentsData.filter(i => i.status === 'Assigned').length,
        'In Progress': incidentsData.filter(i => i.status === 'In Progress').length,
        Completed: incidentsData.filter(i => i.status === 'Completed').length,
      };

      const barangayCounts = {};
      incidentsData.forEach(incident => {
        if (incident.barangay) {
          barangayCounts[incident.barangay] = (barangayCounts[incident.barangay] || 0) + 1;
        }
      });

      const barangayStatsArray = Object.entries(barangayCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        totalActive: activeIncidents.length,
        byStatus,
        availableResponders: respondersData.filter(r => r.availabilityStatus === 'Available').length,
        pendingAssignments: assignmentsData.length,
      });

      setBarangayStats(barangayStatsArray);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  return (
    <>
      <Helmet>
        <title>CDRRMO Dashboard - Emergency Response System</title>
        <meta name="description" content="Real-time emergency response coordination dashboard for CDRRMO dispatchers" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ letterSpacing: '-0.02em' }}>
                CDRRMO Dashboard
              </h1>
              <p className="text-muted-foreground">
                Real-time overview of all emergency incidents and responders
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="transition-all duration-200 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Active Incidents
                  </CardTitle>
                  <AlertTriangle className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalActive}</div>
                </CardContent>
              </Card>

              <Card className="transition-all duration-200 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Available Responders
                  </CardTitle>
                  <Users className="w-5 h-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.availableResponders}</div>
                </CardContent>
              </Card>

              <Card className="transition-all duration-200 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Pending Assignments
                  </CardTitle>
                  <Clock className="w-5 h-5 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.pendingAssignments}</div>
                </CardContent>
              </Card>

              <Card className="transition-all duration-200 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Completed Today
                  </CardTitle>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.byStatus.Completed}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Incidents by Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(stats.byStatus).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{status}</Badge>
                          <span className="text-sm text-muted-foreground">{count} incidents</span>
                        </div>
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${stats.totalActive > 0 ? (count / stats.totalActive) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Barangays</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {barangayStats.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No incidents reported</p>
                    ) : (
                      barangayStats.map((stat, index) => (
                        <div key={stat.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-muted-foreground w-4">
                              {index + 1}.
                            </span>
                            <span className="text-sm font-medium">{stat.name}</span>
                          </div>
                          <Badge variant="secondary">{stat.count}</Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Real-Time Map</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[500px]">
                  <MapView incidents={incidents} responders={responders} />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CDRRMODashboard;