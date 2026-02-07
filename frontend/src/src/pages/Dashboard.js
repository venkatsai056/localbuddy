import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { VendorCard } from '@/components/VendorCard';
import { Button } from '@/components/ui/button';
import { 
  User, MapPin, Star, Heart, MessageSquare, Store, 
  ChevronRight, Loader2 
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const Dashboard = () => {
  const { user, token, isVendor } = useAuth();
  const navigate = useNavigate();
  
  const [favorites, setFavorites] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [favRes, reviewsRes] = await Promise.all([
          axios.get(`${API}/favorites`, {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          }),
          axios.get(`${API}/reviews/user/me`, {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })
        ]);
        setFavorites(favRes.data);
        setReviews(reviewsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const stats = [
    { icon: Heart, label: 'Favorites', value: favorites.length, color: 'text-red-500' },
    { icon: MessageSquare, label: 'Reviews', value: reviews.length, color: 'text-blue-500' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-8" data-testid="customer-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {user?.picture ? (
              <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center">
                <User className="w-8 h-8 text-primary-foreground" />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold heading">Welcome, {user?.name}!</h1>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
          
          {!isVendor && (
            <Link 
              to="/vendor/register"
              className="bg-gradient-to-br from-secondary to-secondary/80 rounded-xl p-4 text-secondary-foreground hover:opacity-90 transition-opacity col-span-2"
              data-testid="become-vendor-card"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Store className="h-8 w-8" />
                  <div>
                    <p className="font-bold">Become a Vendor</p>
                    <p className="text-sm opacity-90">List your food stall on LocalBuddy</p>
                  </div>
                </div>
                <ChevronRight className="h-6 w-6" />
              </div>
            </Link>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Button
            onClick={() => navigate('/explore')}
            variant="outline"
            className="h-auto py-6 justify-start gap-4"
          >
            <MapPin className="h-8 w-8 text-primary" />
            <div className="text-left">
              <p className="font-bold text-lg">Explore Vendors</p>
              <p className="text-muted-foreground text-sm">Find affordable food near you</p>
            </div>
          </Button>
          
          <Button
            onClick={() => navigate('/favorites')}
            variant="outline"
            className="h-auto py-6 justify-start gap-4"
          >
            <Heart className="h-8 w-8 text-red-500" />
            <div className="text-left">
              <p className="font-bold text-lg">My Favorites</p>
              <p className="text-muted-foreground text-sm">View your saved vendors</p>
            </div>
          </Button>
        </div>

        {/* Recent Favorites */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold heading">Your Favorites</h2>
            {favorites.length > 4 && (
              <Button variant="ghost" onClick={() => navigate('/favorites')}>
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
          
          {favorites.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {favorites.slice(0, 4).map((vendor) => (
                <VendorCard key={vendor.vendor_id} vendor={vendor} isFavorite={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-xl">
              <Heart className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">No favorites yet</p>
              <Button onClick={() => navigate('/explore')}>Explore Vendors</Button>
            </div>
          )}
        </div>

        {/* Recent Reviews */}
        <div>
          <h2 className="text-2xl font-bold heading mb-4">Your Reviews</h2>
          
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.slice(0, 3).map((review) => (
                <div key={review.review_id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Vendor Review</p>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating ? 'text-accent fill-accent' : 'text-muted'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-xl">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">You haven't written any reviews yet</p>
              <Button onClick={() => navigate('/explore')}>Find a Vendor to Review</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
