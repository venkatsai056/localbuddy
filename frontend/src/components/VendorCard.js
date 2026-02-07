import { Link } from 'react-router-dom';
import { Star, MapPin, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

export const VendorCard = ({ vendor, isFavorite = false, onFavoriteChange }) => {
  const { isAuthenticated, token } = useAuth();
  const [favorite, setFavorite] = useState(isFavorite);
  const [loading, setLoading] = useState(false);

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      if (favorite) {
        await axios.delete(`${API}/favorites/${vendor.vendor_id}`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
      } else {
        await axios.post(`${API}/favorites/${vendor.vendor_id}`, {}, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
      }
      setFavorite(!favorite);
      if (onFavoriteChange) onFavoriteChange(vendor.vendor_id, !favorite);
    } catch (error) {
      console.error('Favorite error:', error);
    } finally {
      setLoading(false);
    }
  };

  const defaultImage = 'https://images.unsplash.com/photo-1589553288887-3ee1f709e119?w=400&h=300&fit=crop';

  return (
    <Link 
      to={`/vendor/${vendor.vendor_id}`}
      className="group block"
      data-testid={`vendor-card-${vendor.vendor_id}`}
    >
      <div className="bg-card text-card-foreground rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-shadow duration-300">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={vendor.images?.[0] || defaultImage}
            alt={vendor.shop_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Price Badge */}
          <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
            {vendor.price_range}
          </Badge>
          
          {/* Favorite Button */}
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="icon"
              className={`absolute top-3 right-3 rounded-full bg-white/90 hover:bg-white ${favorite ? 'text-red-500' : 'text-gray-600'}`}
              onClick={handleFavorite}
              disabled={loading}
              data-testid={`favorite-btn-${vendor.vendor_id}`}
            >
              <Heart className={`h-5 w-5 ${favorite ? 'fill-current' : ''}`} />
            </Button>
          )}
          
          {/* Distance */}
          {vendor.distance !== undefined && (
            <div className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {vendor.distance} km
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
            {vendor.shop_name}
          </h3>
          
          <div className="flex flex-wrap gap-1 mb-2">
            {vendor.cuisine_type?.slice(0, 3).map((cuisine, i) => (
              <span key={i} className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {cuisine}
              </span>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-accent fill-accent" />
              <span className="font-semibold">{vendor.rating?.toFixed(1) || '0.0'}</span>
              <span className="text-muted-foreground text-sm">({vendor.review_count || 0})</span>
            </div>
            
            <p className="text-sm text-muted-foreground truncate max-w-[150px]" title={vendor.address}>
              {vendor.address}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};
