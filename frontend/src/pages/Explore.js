import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { VendorMap } from '@/components/VendorMap';
import { VendorCard } from '@/components/VendorCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, MapPin, List, Map, Loader2, SlidersHorizontal, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [userLocation, setUserLocation] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const cuisineTypes = [
    'Mexican', 'Indian', 'Chinese', 'Thai', 'Vietnamese', 
    'Italian', 'Middle Eastern', 'American', 'Japanese', 'Korean'
  ];

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (cuisine) params.append('cuisine', cuisine);
      if (priceRange) params.append('price_range', priceRange);
      if (userLocation) {
        params.append('lat', userLocation[0]);
        params.append('lng', userLocation[1]);
        params.append('radius', '50');
      }

      const response = await axios.get(`${API}/vendors?${params.toString()}`);
      setVendors(response.data);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, cuisine, priceRange, userLocation]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log('Location access denied, using default');
          setUserLocation([40.7128, -74.0060]); // Default to NYC
        }
      );
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(searchQuery ? { search: searchQuery } : {});
    fetchVendors();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCuisine('');
    setPriceRange('');
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || cuisine || priceRange;

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold heading mb-2">Explore Vendors</h1>
          <p className="text-muted-foreground">Find affordable food spots near you</p>
        </div>

        {/* Search & Filters Bar */}
        <div className="bg-card border border-border rounded-xl p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search pani puri, biryani, dosa..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                  data-testid="explore-search"
                />
              </div>
              <Button type="submit" className="bg-primary" data-testid="explore-search-btn">
                Search
              </Button>
            </form>

            {/* Filter Toggle & View Mode */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className={hasActiveFilters ? 'border-primary text-primary' : ''}
                data-testid="filter-toggle"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
                {hasActiveFilters && (
                  <Badge className="ml-2 bg-primary text-primary-foreground">Active</Badge>
                )}
              </Button>
              
              <div className="flex border border-border rounded-lg overflow-hidden">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-none"
                  data-testid="view-grid"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'map' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('map')}
                  className="rounded-none"
                  data-testid="view-map"
                >
                  <Map className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-4">
              <Select value={cuisine} onValueChange={setCuisine}>
                <SelectTrigger className="w-[180px]" data-testid="filter-cuisine">
                  <SelectValue placeholder="Cuisine Type" />
                </SelectTrigger>
                <SelectContent>
                  {cuisineTypes.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="w-[140px]" data-testid="filter-price">
                  <SelectValue placeholder="Price Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="$">$ (Budget)</SelectItem>
                  <SelectItem value="$$">$$ (Moderate)</SelectItem>
                  <SelectItem value="$$$">$$$ (Premium)</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters} className="text-destructive">
                  <X className="h-4 w-4 mr-1" />
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-muted-foreground">
            {loading ? 'Loading...' : `${vendors.length} vendors found`}
          </p>
          {userLocation && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Showing nearby results</span>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-20">
            <MapPin className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No vendors found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {vendors.map((vendor) => (
              <VendorCard key={vendor.vendor_id} vendor={vendor} />
            ))}
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6 h-[600px]">
            <VendorMap
              vendors={vendors}
              center={userLocation || [40.7128, -74.0060]}
              zoom={13}
              userLocation={userLocation}
              selectedVendor={selectedVendor}
              onVendorClick={(id) => {
                setSelectedVendor(id);
                navigate(`/vendor/${id}`);
              }}
              className="h-full"
            />
            <div className="overflow-y-auto space-y-4 pr-2">
              {vendors.map((vendor) => (
                <div
                  key={vendor.vendor_id}
                  onClick={() => setSelectedVendor(vendor.vendor_id)}
                  className={`cursor-pointer transition-all ${
                    selectedVendor === vendor.vendor_id ? 'ring-2 ring-primary rounded-xl' : ''
                  }`}
                >
                  <VendorCard vendor={vendor} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
