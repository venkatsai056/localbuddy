import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { VendorMap } from '@/components/VendorMap';
import { ReviewForm, ReviewCard } from '@/components/ReviewForm';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Star, MapPin, Phone, Heart, Share2, Clock, ChevronLeft, 
  Loader2, MessageSquare, Navigation
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const VendorDetail = () => {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  
  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const defaultImage = 'https://images.unsplash.com/photo-1589553288887-3ee1f709e119?w=800&h=600&fit=crop';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [vendorRes, reviewsRes] = await Promise.all([
          axios.get(`${API}/vendors/${vendorId}`),
          axios.get(`${API}/reviews/vendor/${vendorId}`)
        ]);
        setVendor(vendorRes.data);
        setReviews(reviewsRes.data);

        // Check if favorited
        if (isAuthenticated) {
          try {
            const favRes = await axios.get(`${API}/favorites`, {
              withCredentials: true,
              headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            setIsFavorite(favRes.data.some(f => f.vendor_id === vendorId));
          } catch (e) {
            // Ignore
          }
        }
      } catch (error) {
        console.error('Error fetching vendor:', error);
        toast.error('Vendor not found');
        navigate('/explore');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [vendorId, isAuthenticated, token, navigate]);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save favorites');
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${vendorId}`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        toast.success('Removed from favorites');
      } else {
        await axios.post(`${API}/favorites/${vendorId}`, {}, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        toast.success('Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: vendor?.shop_name,
        text: `Check out ${vendor?.shop_name} on LocalBuddy!`,
        url: window.location.href
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${vendor.latitude},${vendor.longitude}`;
    window.open(url, '_blank');
  };

  const handleReviewSubmitted = async () => {
    // Refresh reviews and vendor data
    const [vendorRes, reviewsRes] = await Promise.all([
      axios.get(`${API}/vendors/${vendorId}`),
      axios.get(`${API}/reviews/vendor/${vendorId}`)
    ]);
    setVendor(vendorRes.data);
    setReviews(reviewsRes.data);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vendor) return null;

  const images = vendor.images?.length > 0 ? vendor.images : [defaultImage];

  return (
    <div className="min-h-screen pt-16 pb-8" data-testid="vendor-detail">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="gap-2"
          data-testid="back-btn"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      {/* Image Gallery */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="grid lg:grid-cols-2 gap-4">
          {/* Main Image */}
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
            <img
              src={images[activeImage]}
              alt={vendor.shop_name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <Button
                variant="secondary"
                size="icon"
                onClick={handleFavorite}
                className={`rounded-full ${isFavorite ? 'bg-red-500 text-white hover:bg-red-600' : ''}`}
                data-testid="favorite-btn"
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={handleShare}
                className="rounded-full"
                data-testid="share-btn"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Thumbnail Grid */}
          {images.length > 1 && (
            <div className="grid grid-cols-2 gap-4">
              {images.slice(0, 4).map((img, i) => (
                <div
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer ${
                    activeImage === i ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <Badge className="bg-primary text-primary-foreground text-lg px-4 py-1">
                  {vendor.price_range}
                </Badge>
                {vendor.cuisine_type?.map((cuisine, i) => (
                  <Badge key={i} variant="secondary">{cuisine}</Badge>
                ))}
              </div>
              
              <h1 className="text-4xl font-bold heading mb-2">{vendor.shop_name}</h1>
              
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-accent fill-accent" />
                  <span className="font-semibold text-foreground">{vendor.rating?.toFixed(1) || '0.0'}</span>
                  <span>({vendor.review_count || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{vendor.address}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            {vendor.description && (
              <div>
                <h2 className="text-xl font-bold heading mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed">{vendor.description}</p>
              </div>
            )}

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold heading">
                  Reviews ({reviews.length})
                </h2>
                {isAuthenticated && (
                  <Button
                    onClick={() => setShowReviewForm(true)}
                    className="gap-2"
                    data-testid="write-review-btn"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Write Review
                  </Button>
                )}
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <ReviewCard key={review.review_id} review={review} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-muted/30 rounded-xl">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground mb-3">No reviews yet</p>
                  {isAuthenticated && (
                    <Button onClick={() => setShowReviewForm(true)}>
                      Be the first to review
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
              <h3 className="font-bold heading text-lg mb-4">Contact & Location</h3>
              
              {vendor.phone && (
                <a 
                  href={`tel:${vendor.phone}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors mb-3"
                >
                  <Phone className="h-5 w-5 text-primary" />
                  <span>{vendor.phone}</span>
                </a>
              )}
              
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 mb-4">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <span className="text-sm">{vendor.address}</span>
              </div>

              <Button
                onClick={handleDirections}
                className="w-full gap-2 bg-primary"
                data-testid="directions-btn"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </Button>

              {/* Mini Map */}
              <div className="mt-4 h-48 rounded-xl overflow-hidden">
                <VendorMap
                  vendors={[vendor]}
                  center={[vendor.latitude, vendor.longitude]}
                  zoom={15}
                  className="h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Form Modal */}
      <ReviewForm
        vendorId={vendorId}
        vendorName={vendor.shop_name}
        open={showReviewForm}
        onOpenChange={setShowReviewForm}
        onReviewSubmitted={handleReviewSubmitted}
      />
    </div>
  );
};

export default VendorDetail;
