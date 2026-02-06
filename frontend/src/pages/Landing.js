import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, Star, Users, Store, ArrowRight, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const Landing = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
  };

  const features = [
    {
      icon: MapPin,
      title: 'Find Nearby',
      description: 'Discover affordable food spots within walking distance'
    },
    {
      icon: Star,
      title: 'Honest Reviews',
      description: 'Real feedback from students and locals like you'
    },
    {
      icon: Store,
      title: 'Support Local',
      description: 'Help street vendors grow their business'
    }
  ];

  const stats = [
    { value: '500+', label: 'Vendors' },
    { value: '10K+', label: 'Happy Users' },
    { value: '25K+', label: 'Reviews' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1769019401093-38f564d6408a?w=1920&q=80')`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>
        
        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 pt-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6">
              For Students & Budget Hunters
            </span>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 heading">
              Good Food,
              <span className="text-primary block">Small Budget</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-lg">
              Discover delicious street food vendors near you. Quality meals that don't break the bank.
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex gap-2 max-w-md mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search for pani puri, biryani, dosa, chaat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 rounded-full bg-card border-border"
                  data-testid="hero-search"
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="rounded-full px-6 bg-primary hover:bg-primary/90"
                data-testid="hero-search-btn"
              >
                Search
              </Button>
            </form>
            
            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                onClick={() => navigate('/explore')}
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-lg font-semibold group"
                data-testid="explore-btn"
              >
                Explore Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/vendor/register')}
                className="rounded-full px-8 text-lg font-medium"
                data-testid="vendor-cta-btn"
              >
                List Your Shop
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-4xl sm:text-5xl font-bold text-primary-foreground heading">{stat.value}</p>
                <p className="text-primary-foreground/80 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold heading mb-4">Why LocalBuddy?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We help students, migrants, and budget-conscious food lovers find the best affordable eats
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl p-8 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3 heading">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Vendors Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 text-secondary font-medium text-sm mb-4">
                For Vendors
              </span>
              <h2 className="text-4xl font-bold heading mb-6">
                Grow Your Street Food Business
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Join LocalBuddy to reach thousands of hungry customers looking for authentic, affordable food. Get discovered by students, workers, and locals in your area.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  'Free listing with AI-enhanced shop photos',
                  'Get found by nearby customers on the map',
                  'Build your reputation with reviews',
                  'Manage your menu and availability'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center">
                      <ChevronRight className="h-4 w-4 text-secondary" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Button
                size="lg"
                onClick={() => navigate('/vendor/register')}
                className="rounded-full px-8 bg-secondary hover:bg-secondary/90"
                data-testid="vendor-section-cta"
              >
                Register as Vendor
              </Button>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1759430708780-d7cea0cc474e?w=600&h=500&fit=crop"
                alt="Indian street food vendor"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-card rounded-xl p-4 shadow-lg border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="font-bold text-lg">10K+</p>
                    <p className="text-sm text-muted-foreground">Active Users</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-primary-foreground heading mb-6">
              Ready to Discover Amazing Food?
            </h2>
            <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Join thousands of happy food hunters and start saving on your daily meals today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                size="lg"
                onClick={() => navigate('/register')}
                className="rounded-full px-10 bg-white text-primary hover:bg-white/90 text-lg font-semibold"
                data-testid="final-cta"
              >
                Get Started Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/explore')}
                className="rounded-full px-10 border-white text-white hover:bg-white/10 text-lg"
              >
                Browse Vendors
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold heading">LocalBuddy</span>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <Link to="/explore" className="hover:text-foreground transition-colors">Explore</Link>
              <Link to="/vendor/register" className="hover:text-foreground transition-colors">For Vendors</Link>
              <span>About</span>
              <span>Contact</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 LocalBuddy. Made with love for food lovers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
