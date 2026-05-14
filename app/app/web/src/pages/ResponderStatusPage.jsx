import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import ResponderDetailModal from '@/components/ResponderDetailModal.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, MapPin, Truck } from 'lucide-react';

const ResponderStatusPage = () => {
  const { currentUser } = useAuth();
  const [responders, setResponders] = useState([]);
  const [filteredResponders, setFilteredResponders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResponder, setSelectedResponder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadResponders();
    
    const unsubscribe = pb.collection('responders').subscribe('*', () => {
      loadResponders();
    }, { $autoCancel: false });

    return () => {
      unsubscribe?.then(unsub => unsub());
    };
  }, [currentUser]);

  useEffect(() => {
    applyFilters();
  }, [responders, searchTerm]);

  const loadResponders = async () => {
    try {
      let filter = '';
      if (currentUser?.role === 'barangay_dispatcher' && currentUser?.barangay) {
        filter = `barangay = "${currentUser.barangay}"`;
      }

      const records = await pb.collection('responders').getFullList({
        filter: filter || undefined,
        sort: 'name',
        $autoCancel: false,
      });

      setResponders(records);
    } catch (error) {
      console.error('Failed to load responders:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...responders];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        r => 
          r.name?.toLowerCase().includes(term) ||
          r.barangay?.toLowerCase().includes(term) ||
          r.vehicleType?.toLowerCase().includes(term)
      );
    }

    setFilteredResponders(filtered);
  };

  const handleRowClick = (responder) => {
    setSelectedResponder(responder);
    setModalOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'bg-green-500/10 text-green-400';
      case 'On Call': return 'bg-yellow-500/10 text-yellow-400';
      case 'Busy': return 'bg-red-500/10 text-red-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  return (
    <>
      <Helmet>
        <title>Responder Status - Emergency Response System</title>
        <meta name="description" content="Track real-time status of emergency responders" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ letterSpacing: '-0.02em' }}>
                Responder Status
              </h1>
              <p className="text-muted-foreground">
                Real-time tracking of emergency responder availability and location
              </p>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Search Responders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, barangay, or vehicle type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 text-foreground"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Responders ({filteredResponders.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredResponders.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No responders found</h3>
                    <p className="text-sm text-muted-foreground">
                      Try adjusting your search term
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredResponders.map((responder) => (
                      <div
                        key={responder.id}
                        onClick={() => handleRowClick(responder)}
                        className="bg-card border border-border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/50"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold">{responder.name}</h3>
                          <Badge className={getStatusColor(responder.availabilityStatus || 'Available')}>
                            {responder.availabilityStatus || 'Available'}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Truck className="w-4 h-4" />
                            <span>{responder.vehicleType || 'N/A'}</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>{responder.barangay}</span>
                          </div>

                          {responder.currentStatus && (
                            <div className="pt-2 border-t border-border">
                              <p className="text-xs text-muted-foreground">Current Status</p>
                              <p className="text-sm font-medium">{responder.currentStatus}</p>
                            </div>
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

      <ResponderDetailModal
        responder={selectedResponder}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUpdate={loadResponders}
      />
    </>
  );
};

export default ResponderStatusPage;