import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom vendor marker
const createVendorIcon = (isSelected = false) => {
  return L.divIcon({
    className: 'custom-marker-wrapper',
    html: `<div style="
      width: ${isSelected ? '32px' : '24px'};
      height: ${isSelected ? '32px' : '24px'};
      background: ${isSelected ? '#f97316' : '#f97316'};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      transform: ${isSelected ? 'scale(1.2)' : 'scale(1)'};
      transition: transform 0.2s ease;
    "></div>`,
    iconSize: [isSelected ? 32 : 24, isSelected ? 32 : 24],
    iconAnchor: [isSelected ? 16 : 12, isSelected ? 16 : 12],
    popupAnchor: [0, -12],
  });
};

// User location marker
const userIcon = L.divIcon({
  className: 'user-marker-wrapper',
  html: `<div style="
    width: 16px;
    height: 16px;
    background: #3b82f6;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.2);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  
  return null;
};

export const VendorMap = ({ 
  vendors = [], 
  center = [40.7128, -74.0060], 
  zoom = 13,
  userLocation = null,
  selectedVendor = null,
  onVendorClick = () => {},
  className = ""
}) => {
  const markers = useMemo(() => {
    return vendors.map(vendor => ({
      ...vendor,
      position: [vendor.latitude, vendor.longitude],
      isSelected: selectedVendor === vendor.vendor_id
    }));
  }, [vendors, selectedVendor]);

  return (
    <div className={`rounded-xl overflow-hidden border border-border ${className}`} data-testid="vendor-map">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', minHeight: '400px' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController center={center} zoom={zoom} />
        
        {/* User location marker */}
        {userLocation && (
          <Marker position={userLocation} icon={userIcon}>
            <Popup>
              <div className="text-center">
                <strong>Your Location</strong>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* Vendor markers */}
        {markers.map(vendor => (
          <Marker
            key={vendor.vendor_id}
            position={vendor.position}
            icon={createVendorIcon(vendor.isSelected)}
            eventHandlers={{
              click: () => onVendorClick(vendor.vendor_id)
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h4 className="font-bold text-base mb-1">{vendor.shop_name}</h4>
                <p className="text-sm text-gray-600 mb-2">{vendor.cuisine_type?.join(', ')}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{vendor.price_range}</span>
                  <span className="text-sm">
                    {'★'.repeat(Math.round(vendor.rating))}
                    <span className="text-gray-400">{'★'.repeat(5 - Math.round(vendor.rating))}</span>
                    <span className="ml-1 text-gray-600">({vendor.review_count})</span>
                  </span>
                </div>
                {vendor.distance !== undefined && (
                  <p className="text-xs text-gray-500 mt-1">{vendor.distance} km away</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
