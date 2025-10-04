import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Navigation, Filter, X, ShoppingBag, Star, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { storesService } from '../services/storesService';
import { formatDistance } from '../utils/formatters';

import LoadingSpinner from '../components/common/LoadingSpinner';
import StoreCard from '../components/stores/StoreCard';
import LocationPicker from '../components/stores/LocationPicker';
import FilterPanel from '../components/stores/FilterPanel';

const StoreFinder = () => {
  const { user } = useAuth();
  const { location, error: geoError, loading: geoLoading, getCurrentLocation } = useGeolocation();
  
  // State management
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [finalLocation, setFinalLocation] = useState(null);
  const [filters, setFilters] = useState({
    ethicalOnly: false,
    maxDistance: 50,
    minRating: 0,
    categories: []
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Fixed: Auto-trigger search when finalLocation changes
  useEffect(() => {
    if (finalLocation) {
      setIsSearching(true);
      refetch().finally(() => setIsSearching(false));
    }
  }, [finalLocation]);

  // Set initial location from geolocation or user profile
  useEffect(() => {
    const initializeLocation = async () => {
      if (location) {
        // Use current location
        const loc = {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address || 'Current Location',
          city: location.city || 'Unknown'
        };
        setSelectedLocation(loc);
        setFinalLocation(loc);
      } else if (user?.location) {
        // Use user's profile location
        const loc = {
          latitude: user.location.latitude,
          longitude: user.location.longitude,
          address: user.location.address,
          city: user.location.city
        };
        setSelectedLocation(loc);
        setFinalLocation(loc);
      } else {
        // Fallback to Toowoomba, AU as per audit - but auto-trigger search
        const fallbackLoc = {
          latitude: -27.5607,
          longitude: 151.9536,
          address: 'Toowoomba, QLD, Australia',
          city: 'Toowoomba'
        };
        setSelectedLocation(fallbackLoc);
        setFinalLocation(fallbackLoc);
      }
    };

    initializeLocation();
  }, [location, user]);

  // Fetch stores query
  const { data: stores, isLoading, error, refetch } = useQuery({
    queryKey: ['stores', finalLocation, filters, searchQuery],
    queryFn: async () => {
      if (!finalLocation) return [];
      
      const params = {
        latitude: finalLocation.latitude,
        longitude: finalLocation.longitude,
        radius: filters.maxDistance,
        query: searchQuery,
        ethicalOnly: filters.ethicalOnly,
        minRating: filters.minRating,
        categories: filters.categories
      };

      return await storesService.searchStores(params);
    },
    enabled: !!finalLocation,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000 // 10 minutes
  });

  const handleLocationSelect = useCallback((location) => {
    setSelectedLocation(location);
    setFinalLocation(location);
  }, []);

  const handleUseCurrentLocation = useCallback(async () => {
    try {
      const currentLocation = await getCurrentLocation();
      if (currentLocation) {
        const loc = {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          address: currentLocation.address || 'Current Location',
          city: currentLocation.city || 'Unknown'
        };
        setSelectedLocation(loc);
        setFinalLocation(loc);
      }
    } catch (error) {
      toast.error('Unable to get current location. Please select a location manually.');
    }
  }, [getCurrentLocation]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handleSearch = useCallback(() => {
    if (selectedLocation) {
      setFinalLocation(selectedLocation);
    }
  }, [selectedLocation]);

  const clearFilters = useCallback(() => {
    setFilters({
      ethicalOnly: false,
      maxDistance: 50,
      minRating: 0,
      categories: []
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-surface shadow-soft sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">Store Finder</h1>
              <p className="text-text-secondary mt-1">Discover ethical stores near you</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
                {Object.values(filters).some(v => v && v.length !== 0) && (
                  <span className="bg-white text-primary text-xs px-2 py-1 rounded-full">
                    Active
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Location Picker */}
              <div className="bg-surface rounded-xl p-6 shadow-soft">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Location</h3>
                
                <div className="space-y-4">
                  <button
                    onClick={handleUseCurrentLocation}
                    disabled={geoLoading}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{geoLoading ? 'Getting location...' : 'Use Current Location'}</span>
                  </button>

                  <LocationPicker
                    selectedLocation={selectedLocation}
                    onLocationSelect={handleLocationSelect}
                  />

                  {selectedLocation && (
                    <div className="p-3 bg-surface-elevated rounded-lg">
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-4 h-4 text-primary mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary truncate">
                            {selectedLocation.address}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {selectedLocation.city}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Filters Panel */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <FilterPanel
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      onClearFilters={clearFilters}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search Bar */}
            <div className="bg-surface rounded-xl p-6 shadow-soft mb-6">
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    type="text"
                    placeholder="Search for stores, products, or categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  disabled={!selectedLocation || isSearching}
                  className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </button>
              </div>

              {/* Active Filters */}
              {Object.values(filters).some(v => v && v.length !== 0) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {filters.ethicalOnly && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-ethical-green text-white">
                      <Leaf className="w-3 h-3 mr-1" />
                      Ethical Only
                    </span>
                  )}
                  {filters.maxDistance < 50 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Within {filters.maxDistance}km
                    </span>
                  )}
                  {filters.minRating > 0 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <Star className="w-3 h-3 mr-1" />
                      {filters.minRating}+ stars
                    </span>
                  )}
                  {filters.categories.length > 0 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {filters.categories.length} categories
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Results */}
            <div className="space-y-6">
              {/* Loading State */}
              {isLoading && (
                <div className="flex justify-center py-12">
                  <LoadingSpinner size="large" />
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                  <div className="text-red-800 font-medium mb-2">Error loading stores</div>
                  <div className="text-red-600 text-sm mb-4">{error.message}</div>
                  <button
                    onClick={() => refetch()}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* No Results */}
              {!isLoading && !error && stores?.length === 0 && (
                <div className="bg-surface rounded-xl p-12 text-center">
                  <ShoppingBag className="w-16 h-16 text-text-secondary mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-text-primary mb-2">No stores found</h3>
                  <p className="text-text-secondary mb-6">
                    Try adjusting your search criteria or filters
                  </p>
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

              {/* Store Results */}
              {!isLoading && !error && stores && stores.length > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-text-secondary">
                      Found {stores.length} store{stores.length !== 1 ? 's' : ''}
                      {finalLocation && ` near ${finalLocation.city}`}
                    </p>
                    <div className="flex items-center space-x-2">
                      <select className="px-3 py-2 border border-border rounded-lg text-sm bg-background">
                        <option>Sort by: Relevance</option>
                        <option>Distance</option>
                        <option>Rating</option>
                        <option>Ethical Score</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {stores.map((store) => (
                      <StoreCard
                        key={store.id}
                        store={store}
                        userLocation={finalLocation}
                        onSelect={() => console.log('Store selected:', store.name)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreFinder;