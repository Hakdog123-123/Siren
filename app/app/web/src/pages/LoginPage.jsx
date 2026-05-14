import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Radio, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clear errors when user types to provide immediate feedback
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      
      toast.success('Login successful');
      
      // Clear form immediately
      setEmail('');
      setPassword('');
      
      // Redirect based on the returned user role
      if (user.role === 'cdrrmo_dispatcher') {
        navigate('/cdrrmo-dashboard');
      } else if (user.role === 'barangay_dispatcher') {
        navigate('/barangay-dashboard');
      } else {
        navigate('/'); // Fallback if no matching role
      }
    } catch (err) {
      console.error('Login failed:', err);
      
      // Map PocketBase error to user-friendly messages
      let errorMessage = 'An unexpected error occurred during login.';
      
      if (err.status === 400 || err.status === 401) {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (!navigator.onLine) {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Dispatcher Login - Emergency Response System</title>
        <meta name="description" content="Login to access the emergency response dispatcher dashboard" />
      </Helmet>

      {/* Restored to clean, professional styling matching the default theme */}
      <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30 px-4 py-12">
        <Card className="w-full max-w-md bg-card border-border shadow-lg rounded-xl transition-all">
          <CardHeader className="text-center space-y-4 pb-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
                <Radio className="w-8 h-8 text-primary" strokeWidth={2} />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl font-bold tracking-tight text-foreground" style={{ letterSpacing: '-0.02em' }}>
                Dispatcher Login
              </CardTitle>
              <CardDescription className="text-base mt-2 font-medium text-muted-foreground">
                Access the emergency coordination system
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 px-4 py-3 rounded-lg flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground font-medium text-sm">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="dispatcher@example.com"
                  required
                  disabled={loading}
                  className="text-foreground h-11 bg-background border-input rounded-lg focus-visible:ring-1 focus-visible:ring-primary transition-all placeholder:text-muted-foreground"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-foreground font-medium text-sm">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="text-foreground h-11 bg-background border-input rounded-lg focus-visible:ring-1 focus-visible:ring-primary transition-all placeholder:text-muted-foreground"
                    autoComplete="current-password"
                  />
                </div>
                
                <div className="flex items-center space-x-2 pt-1">
                  <Checkbox 
                    id="show-password" 
                    checked={showPassword} 
                    onCheckedChange={setShowPassword}
                    disabled={loading}
                    className="border-input rounded data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                  />
                  <Label 
                    htmlFor="show-password" 
                    className="text-sm font-medium cursor-pointer text-muted-foreground select-none hover:text-foreground transition-colors"
                  >
                    Show password
                  </Label>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-11 mt-2 text-base font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 active:scale-[0.98] transition-all duration-200" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  'Login to Dashboard'
                )}
              </Button>

              <div className="text-center pt-6 mt-4 border-t border-border">
                <Link 
                  to="/" 
                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Return to Home
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default LoginPage;