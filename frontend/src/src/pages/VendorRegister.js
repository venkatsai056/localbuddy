import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Store, MapPin, Phone, DollarSign, Utensils, Loader2, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const VendorRegister = () => {
  const { token, updateUserType, isVendor } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    shop_name: '',
    description: '',
    cuisine_type: [],
    price_range: '$',
    address: '',
    latitude: '',
    longitude: '',
    phone: ''
  });
  const [newCuisine, setNewCuisine] = useState('');
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const cuisineOptions = [
    'Mexican', 'Indian', 'Chinese', 'Thai', 'Vietnamese', 
    'Italian', 'Middle Eastern', 'American', 'Japanese', 'Korean',
    'African', 'Caribbean', 'Mediterranean', 'Filipino', 'Street Food'
  ];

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
    setNewCuisine('');
  };

  const removeCuisine = (cuisine) => {
    setFormData(prev => ({
      ...prev,
      cuisine_type: prev.cuisine_type.filter(c => c !== cuisine)
    }));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString()
        }));
        setGettingLocation(false);
        toast.success('Location captured!');
      },
      (error) => {
        setGettingLocation(false);
        toast.error('Unable to get your location');
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.shop_name || !formData.address || !formData.latitude || !formData.longitude) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/vendors`, {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      await updateUserType('vendor');
      toast.success('Vendor profile created successfully!');
      navigate('/vendor/dashboard');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to create vendor profile';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (isVendor) {
    navigate('/vendor/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen pt-20 pb-8" data-testid="vendor-register">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-4">
            <Store className="h-8 w-8 text-secondary" />
          </div>
          <h1 className="text-4xl font-bold heading mb-2">Register Your Shop</h1>
          <p className="text-muted-foreground">
            Join LocalBuddy and reach thousands of hungry customers
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-6">
          {/* Shop Name */}
          <div className="space-y-2">
            <Label htmlFor="shop_name">Shop Name *</Label>
            <div className="relative">
              <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="shop_name"
                value={formData.shop_name}
                onChange={(e) => handleChange('shop_name', e.target.value)}
                placeholder="e.g., Maria's Tacos"
                className="pl-10"
                data-testid="vendor-shop-name"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Tell customers about your food..."
              rows={3}
              data-testid="vendor-description"
            />
          </div>

          {/* Cuisine Types */}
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
              <SelectTrigger data-testid="vendor-cuisine-select">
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
            <Label>Price Range *</Label>
            <Select 
              value={formData.price_range} 
              onValueChange={(v) => handleChange('price_range', v)}
            >
              <SelectTrigger data-testid="vendor-price-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="$">$ - Budget Friendly (Under $5)</SelectItem>
                <SelectItem value="$$">$$ - Moderate ($5-$15)</SelectItem>
                <SelectItem value="$$$">$$$ - Premium ($15+)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="e.g., Corner of Main St and 5th Ave"
                className="pl-10"
                data-testid="vendor-address"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label>Location Coordinates *</Label>
            <div className="grid grid-cols-2 gap-4">
              <Input
                value={formData.latitude}
                onChange={(e) => handleChange('latitude', e.target.value)}
                placeholder="Latitude"
                type="number"
                step="any"
                data-testid="vendor-latitude"
              />
              <Input
                value={formData.longitude}
                onChange={(e) => handleChange('longitude', e.target.value)}
                placeholder="Longitude"
                type="number"
                step="any"
                data-testid="vendor-longitude"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={getCurrentLocation}
              disabled={gettingLocation}
              className="w-full gap-2"
              data-testid="get-location-btn"
            >
              {gettingLocation ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
              Use My Current Location
            </Button>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number (Optional)</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="pl-10"
                data-testid="vendor-phone"
              />
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 bg-secondary hover:bg-secondary/90 font-semibold"
            disabled={loading}
            data-testid="vendor-submit"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Profile...
              </>
            ) : (
              'Create Vendor Profile'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default VendorRegister;
