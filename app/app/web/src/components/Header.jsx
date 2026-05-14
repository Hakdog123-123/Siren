import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import { LogOut, Radio, AlertTriangle, Users, TrendingUp } from 'lucide-react';

const Header = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <Radio className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg">Emergency Dispatch</span>
            </Link>
            
            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-6">
                <Link 
                  to={currentUser?.role === 'cdrrmo_dispatcher' ? '/cdrrmo-dashboard' : '/barangay-dashboard'}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/incidents"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  Incidents
                </Link>
                <Link 
                  to="/responders"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200"
                >
                  Responders
                </Link>
                {currentUser?.role === 'cdrrmo_dispatcher' && (
                  <Link 
                    to="/escalations"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200"
                  >
                    Escalations
                  </Link>
                )}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-medium">{currentUser?.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {currentUser?.role === 'cdrrmo_dispatcher' ? 'CDRRMO Dispatcher' : 'Barangay Dispatcher'}
                    {currentUser?.barangay && ` - ${currentUser.barangay}`}
                  </span>
                </div>
                <Button 
                  onClick={handleLogout} 
                  variant="outline" 
                  size="sm"
                  className="transition-all duration-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Button asChild variant="default" size="sm">
                <Link to="/login">Dispatcher Login</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;