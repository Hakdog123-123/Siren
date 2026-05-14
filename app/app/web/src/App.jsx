import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext.jsx';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';
import HomePage from '@/pages/HomePage.jsx';
import LoginPage from '@/pages/LoginPage.jsx';
import CDRRMODashboard from '@/pages/CDRRMODashboard.jsx';
import BarangayDashboard from '@/pages/BarangayDashboard.jsx';
import IncidentMonitoringPage from '@/pages/IncidentMonitoringPage.jsx';
import ResponderStatusPage from '@/pages/ResponderStatusPage.jsx';
import EscalationManagementPage from '@/pages/EscalationManagementPage.jsx';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route 
            path="/cdrrmo-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['cdrrmo_dispatcher']}>
                <CDRRMODashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/barangay-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['barangay_dispatcher']}>
                <BarangayDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/incidents" 
            element={
              <ProtectedRoute allowedRoles={['cdrrmo_dispatcher', 'barangay_dispatcher']}>
                <IncidentMonitoringPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/responders" 
            element={
              <ProtectedRoute allowedRoles={['cdrrmo_dispatcher', 'barangay_dispatcher']}>
                <ResponderStatusPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/escalations" 
            element={
              <ProtectedRoute allowedRoles={['cdrrmo_dispatcher']}>
                <EscalationManagementPage />
              </ProtectedRoute>
            } 
          />
        </Routes>
        <Toaster />
      </AuthProvider>
    </Router>
  );
}

export default App;