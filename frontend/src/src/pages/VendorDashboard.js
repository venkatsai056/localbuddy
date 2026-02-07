import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ImageEnhancer } from '@/components/ImageEnhancer';
import { ReviewCard } from '@/components/ReviewForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Store, Star, Eye, MessageSquare, Image, Settings, 
  Loader2, Plus, Sparkles, X, Save, ExternalLink
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const VendorDashboard = () => {
  const { token, isVendor } = useAuth();
  const navigate = useNavigate();
  
  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEnhancer, setShowEnhancer] = useState(false);
  
  const [formData, setFormData] = useState({
    shop_name: '',
    description: '',
    cuisine_type: [],
    price_range: '$',
    address: '',
    phone: '',
    is_active: true
  });

  const cuisineOptions = [
    'Mexican', 'Indian', 'Chinese', 'Thai', 'Vietnamese', 
    'Italian', 'Middle Eastern', 'American', 'Japanese', 'Korean',
    'African', 'Caribbean', 'Mediterranean', 'Filipino', 'Street Food'
  ];

  useEffect(() => {
    if (!isVendor) {
      navigate('/vendor/register');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [vendorRes, reviewsRes] = await Promise.all([
          axios.get(`${API}/vendors/user/me`, {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          }),
          axios.get(`${API}/reviews/user/me`, {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          }).catch(() => ({ data: [] }))
        ]);
        
        setVendor(vendorRes.data);
        setFormData({
          shop_name: vendorRes.data.shop_name || '',
          description: vendorRes.data.description || '',
          cuisine_type: vendorRes.data.cuisine_type || [],
          price_range: vendorRes.data.price_range || '$',
          address: vendorRes.data.address || '',
          phone: vendorRes.data.phone || '',
          is_active: vendorRes.data.is_active !== false
        });

        // Get reviews for this vendor
        const vendorReviews = await axios.get(`${API}/reviews/vendor/${vendorRes.data.vendor_id}`);
        setReviews(vendorReviews.data);
      } catch (error) {
        console.error('Error fetching vendor data:', error);
        if (error.response?.status === 404) {
          navigate('/vendor/register');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, isVendor, navigate]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addCuisine = (cuisine) => {
    if (cuisine && !formData.cuisine_type.includes(cuisine)) {
      setFormData(prev => ({
        ...prev,
        cuisine_type: [...prev.cuisine_type, cuisine]
      }));
    }
  };

  const removeCuisine = (cuisine) => {
    setFormData(prev => ({
      ...prev,
      cuisine_type: prev.cuisine_type.filter(c => c !== cuisine)
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/vendors/${vendor.vendor_id}`, formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageEnhanced = async (imageUrl) => {
    try {
      await axios.post(`${API}/vendors/${vendor.vendor_id}/images`, {
        image_url: imageUrl
      }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      
      setVendor(prev => ({
        ...prev,
        images: [...(prev.images || []), imageUrl]
      }));
      
      toast.success('Image added to your shop!');
    } catch (error) {
      toast.error('Failed to add image');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vendor) return null;

  const stats = [
    { icon: Star, label: 'Rating', value: vendor.rating?.toFixed(1) || '0.0', color: 'text-accent' },
    { icon: MessageSquare, label: 'Reviews', value: vendor.review_count || 0, color: 'text-blue-500' },
    { icon: Image, label: 'Photos', value: vendor.images?.length || 0, color: 'text-green-500' },
    { icon: Eye, label: 'Status', value: vendor.is_active ? 'Active' : 'Hidden', color: vendor.is_active ? 'text-green-500' : 'text-red-500' },
  ];

  return (
    <div className="min-h-screen pt-20 pb-8" data-testid="vendor-dashboard">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold heading mb-2">{vendor.shop_name}</h1>
            <p className="text-muted-foreground">Manage your vendor profile</p>
          </div>
          <Button
            onClick={() => navigate(`/vendor/${vendor.vendor_id}`)}
            variant="outline"
            className="gap-2"
            data-testid="view-shop-btn"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Profile
          </Button>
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
        </div>

        {/* Tabs */}
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="profile" className="gap-2">
              <Settings className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="photos" className="gap-2">
              <Image className="h-4 w-4" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="reviews" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Reviews
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="bg-card border border-border rounded-xl p-6 space-y-6">
              {/* Active Toggle */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium">Shop Visibility</p>
                  <p className="text-sm text-muted-foreground">
                    {formData.is_active ? 'Your shop is visible to customers' : 'Your shop is hidden'}
                  </p>
                </div>
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => handleChange('is_active', checked)}
                  data-testid="visibility-toggle"
                />
              </div>

              {/* Shop Name */}
              <div className="space-y-2">
                <Label>Shop Name</Label>
                <Input
                  value={formData.shop_name}
                  onChange={(e) => handleChange('shop_name', e.target.value)}
                  data-testid="edit-shop-name"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={3}
                  data-testid="edit-description"
                />
              </div>

              {/* Cuisines */}
              <div className="space-y-2">
                <Label>Cuisine Types</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.cuisine_type.map((cuisine, i) => (
                    <Badge key={i} className="gap-1 pr-1">
                      {cuisine}
                      <button
                        type="button"
                        onClick={() => removeCuisine(cuisine)}
                        className="ml-1 hover:bg-white/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Select value="" onValueChange={addCuisine}>
                  <SelectTrigger>
                    <SelectValue placeholder="Add cuisine type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {cuisineOptions.filter(c => !formData.cuisine_type.includes(c)).map((cuisine) => (
                      <SelectItem key={cuisine} value={cuisine}>{cuisine}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <Label>Price Range</Label>
                <Select 
                  value={formData.price_range} 
                  onValueChange={(v) => handleChange('price_range', v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="$">$ - Budget Friendly</SelectItem>
                    <SelectItem value="$$">$$ - Moderate</SelectItem>
                    <SelectItem value="$$$">$$$ - Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  data-testid="edit-address"
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  data-testid="edit-phone"
                />
              </div>

              {/* Save Button */}
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-primary"
                data-testid="save-profile-btn"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
            </div>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos">
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold heading">Shop Photos</h3>
                  <p className="text-muted-foreground text-sm">Add photos to attract more customers</p>
                </div>
                <Button
                  onClick={() => setShowEnhancer(true)}
                  className="gap-2 bg-primary"
                  data-testid="add-photo-btn"
                >
                  <Sparkles className="h-4 w-4" />
                  Add AI Enhanced Photo
                </Button>
              </div>

              {vendor.images?.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {vendor.images.map((img, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/30 rounded-xl">
                  <Image className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground mb-4">No photos yet</p>
                  <Button onClick={() => setShowEnhancer(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Your First Photo
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-xl font-bold heading mb-6">Customer Reviews ({reviews.length})</h3>
              
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <ReviewCard key={review.review_id} review={review} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/30 rounded-xl">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground">No reviews yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Reviews will appear here when customers leave feedback
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Image Enhancer Modal */}
      <ImageEnhancer
        open={showEnhancer}
        onOpenChange={setShowEnhancer}
        onImageEnhanced={handleImageEnhanced}
      />
    </div>
  );
};

export default VendorDashboard;
