import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sun, Moon, Menu, X, MapPin, User, LogOut, Store, Heart, Settings, Shield } from 'lucide-react';
import { useState } from 'react';

export const Navbar = () => {
  const { user, isAuthenticated, isVendor, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" data-testid="nav-logo">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight heading">LocalBuddy</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/explore" 
              className="text-muted-foreground hover:text-foreground font-medium transition-colors"
              data-testid="nav-explore"
            >
              Explore
            </Link>
            {isAuthenticated && (
              <Link 
                to="/favorites" 
                className="text-muted-foreground hover:text-foreground font-medium transition-colors"
                data-testid="nav-favorites"
              >
                Favorites
              </Link>
            )}
            {isVendor && (
              <Link 
                to="/vendor/dashboard" 
                className="text-muted-foreground hover:text-foreground font-medium transition-colors"
                data-testid="nav-vendor-dashboard"
              >
                My Shop
              </Link>
            )}
            <Link 
              to="/admin/login" 
              className="text-muted-foreground hover:text-foreground font-medium transition-colors flex items-center gap-1"
              data-testid="nav-admin"
            >
              <Shield className="w-4 h-4" />
              Admin
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
              data-testid="theme-toggle"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-accent" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>

            {/* Auth Section */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full gap-2" data-testid="user-menu">
                    {user?.picture ? (
                      <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <User className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                    <span className="hidden sm:inline font-medium">{user?.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')} data-testid="menu-dashboard">
                    <User className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/favorites')} data-testid="menu-favorites">
                    <Heart className="mr-2 h-4 w-4" />
                    Favorites
                  </DropdownMenuItem>
                  {isVendor ? (
                    <DropdownMenuItem onClick={() => navigate('/vendor/dashboard')} data-testid="menu-my-shop">
                      <Store className="mr-2 h-4 w-4" />
                      My Shop
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem onClick={() => navigate('/vendor/register')} data-testid="menu-become-vendor">
                      <Store className="mr-2 h-4 w-4" />
                      Become a Vendor
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate('/settings')} data-testid="menu-settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive" data-testid="menu-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/login')}
                  className="hidden sm:inline-flex"
                  data-testid="nav-login"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => navigate('/register')}
                  className="rounded-full bg-primary hover:bg-primary/90"
                  data-testid="nav-signup"
                >
                  Sign Up
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              <Link 
                to="/explore" 
                className="px-3 py-2 rounded-lg hover:bg-muted font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Explore
              </Link>
              {isAuthenticated && (
                <>
                  <Link 
                    to="/favorites" 
                    className="px-3 py-2 rounded-lg hover:bg-muted font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Favorites
                  </Link>
                  <Link 
                    to="/dashboard" 
                    className="px-3 py-2 rounded-lg hover:bg-muted font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                </>
              )}
              {isVendor && (
                <Link 
                  to="/vendor/dashboard" 
                  className="px-3 py-2 rounded-lg hover:bg-muted font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Shop
                </Link>
              )}
              <Link 
                to="/admin/login" 
                className="px-3 py-2 rounded-lg hover:bg-muted font-medium flex items-center gap-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
