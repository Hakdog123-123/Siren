import React, { useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';

const MapView = ({ incidents = [], responders = [] }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const L = window.L;
    if (!L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      document.head.appendChild(script);

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      link.crossOrigin = '';
      document.head.appendChild(link);

      script.onload = () => initMap();
      return;
    }

    initMap();
  }, []);

  const initMap = () => {
    const L = window.L;
    if (!L || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([14.5995, 120.9842], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;
  };

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;

    const L = window.L;
    const map = mapInstanceRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    const bounds = [];

    incidents.forEach((incident) => {
      if (incident.gpsLatitude && incident.gpsLongitude) {
        const color = 
          incident.severity === 'Critical' ? '#EF4444' :
          incident.severity === 'High' ? '#F97316' :
          incident.severity === 'Medium' ? '#EAB308' : '#22C55E';

        const icon = L.divIcon({
          html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
          className: '',
          iconSize: [24, 24],
        });

        const marker = L.marker([incident.gpsLatitude, incident.gpsLongitude], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="color: #1a1a1a;">
              <strong>${incident.incidentType}</strong><br/>
              Severity: ${incident.severity}<br/>
              ${incident.barangay}<br/>
              Status: ${incident.status || 'New'}
            </div>
          `);

        bounds.push([incident.gpsLatitude, incident.gpsLongitude]);
      }
    });

    responders.forEach((responder) => {
      if (responder.gpsLatitude && responder.gpsLongitude) {
        const color = 
          responder.availabilityStatus === 'Available' ? '#22C55E' :
          responder.availabilityStatus === 'On Call' ? '#EAB308' : '#EF4444';

        const icon = L.divIcon({
          html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 4px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
          className: '',
          iconSize: [20, 20],
        });

        const marker = L.marker([responder.gpsLatitude, responder.gpsLongitude], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="color: #1a1a1a;">
              <strong>${responder.name}</strong><br/>
              ${responder.vehicleType || 'N/A'}<br/>
              Status: ${responder.availabilityStatus || 'Available'}<br/>
              ${responder.barangay}
            </div>
          `);

        bounds.push([responder.gpsLatitude, responder.gpsLongitude]);
      }
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [incidents, responders]);

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-xl overflow-hidden border border-border">
      <div ref={mapRef} className="w-full h-full" />
      
      <div className="absolute top-4 right-4 bg-card/95 backdrop-blur-sm border border-border rounded-lg p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-muted-foreground">Critical</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-3 rounded-full bg-orange-500"></div>
          <span className="text-muted-foreground">High</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span className="text-muted-foreground">Medium</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-muted-foreground">Low</span>
        </div>
        <div className="border-t border-border pt-2 mt-2">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-green-500"></div>
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-yellow-500"></div>
            <span className="text-muted-foreground">On Call</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded bg-red-500"></div>
            <span className="text-muted-foreground">Busy</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;