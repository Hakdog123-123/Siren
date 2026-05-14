import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Radio, MapPin, Users, TrendingUp, Clock, Shield } from 'lucide-react';

const HomePage = () => {
  const features = [
    {
      icon: MapPin,
      title: 'Real-time incident tracking',
      description: 'Monitor emergency incidents as they happen with GPS location tracking and live status updates.',
    },
    {
      icon: Users,
      title: 'Responder coordination',
      description: 'Efficiently assign and track emergency responders with real-time availability status.',
    },
    {
      icon: TrendingUp,
      title: 'Escalation management',
      description: 'Seamlessly escalate incidents from barangay to CDRRMO level when additional resources are needed.',
    },
    {
      icon: Clock,
      title: 'Response time analytics',
      description: 'Track and analyze response times to improve emergency coordination efficiency.',
    },
  ];

  return (
    <>
      <Helmet>
        <title>Emergency Response Dispatcher System - CDRRMO</title>
        <meta name="description" content="Real-time emergency response coordination system for CDRRMO and barangay dispatchers" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">
          <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1688413399498-e35ed74b554f"
                alt="Emergency dispatch center with multiple monitors showing real-time incident data"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                    <Radio className="w-10 h-10 text-primary" />
                  </div>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight" style={{ letterSpacing: '-0.02em' }}>
                  Emergency Response<br />Dispatcher System
                </h1>

                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                  Coordinate emergency responses in real-time with advanced incident tracking, responder management, and seamless communication between CDRRMO and barangay dispatchers.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg" className="transition-all duration-200 active:scale-[0.98]">
                    <Link to="/login">
                      <Shield className="w-5 h-5 mr-2" />
                      Dispatcher Login
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </section>

          <section className="py-24 bg-card/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center mb-16"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ letterSpacing: '-0.02em' }}>
                  Comprehensive emergency coordination
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Built for 24/7 operations with tools designed to save lives and improve response efficiency
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className="h-full transition-all duration-200 hover:shadow-lg">
                      <CardContent className="p-6">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                          <feature.icon className="w-6 h-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ letterSpacing: '-0.02em' }}>
                  Ready to coordinate emergency responses?
                </h2>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Access the dispatcher dashboard to monitor incidents, assign responders, and coordinate with other agencies in real-time.
                </p>
                <Button asChild size="lg" className="transition-all duration-200 active:scale-[0.98]">
                  <Link to="/login">
                    Access Dispatcher Dashboard
                  </Link>
                </Button>
              </motion.div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;