import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { isListingExpired, useApp } from '../context/AppContext';
import { FOOD_CATEGORIES, JAIPUR_LOCATIONS } from '../data/seedData';
import { FoodCategory, FoodType, JaipurLocation } from '../types';
import { FoodCard } from '../components/FoodCard';

type SortOption = 'newest' | 'nearest' | 'deadline';
type PickupWindowFilter = 'all' | 'soon' | 'evening';

export const ExplorePage: React.FC = () => {
  const {
    listings,
    favorites,
    explorePresetLocation,
    explorePresetCategory,
    navigate,
  } = useApp();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'All'>(explorePresetCategory);
  const [location, setLocation] = useState<JaipurLocation | 'All'>(explorePresetLocation);
  const [foodType, setFoodType] = useState<FoodType | 'All'>('All');
  const [pickupFilter, setPickupFilter] = useState<PickupWindowFilter>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'available' | 'all'>('available');
  const [maxDistance, setMaxDistance] = useState<number>(20);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    setLocation(explorePresetLocation);
  }, [explorePresetLocation]);

  useEffect(() => {
    setCategory(explorePresetCategory);
  }, [explorePresetCategory]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setLocation('All');
    setFoodType('All');
    setPickupFilter('all');
    setAvailabilityFilter('available');
    setMaxDistance(20);
    setOnlyFavorites(false);
    setSortBy('newest');
  };

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings
      .filter((item) => {
        const expired = isListingExpired(item);
        if (availabilityFilter === 'available' && (expired || item.availablePortions <= 0)) {
          return false;
        }
        if (q) {
          const matches =
            item.title.toLowerCase().includes(q) ||
            item.donorName.toLowerCase().includes(q) ||
            item.location.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q);
          if (!matches) return false;
        }
        if (category !== 'All' && item.category !== category) return false;
        if (location !== 'All' && item.location !== location) return false;
        if (foodType !== 'All' && item.foodType !== foodType) return false;
        if (item.distanceKm > maxDistance) return false;
        if (onlyFavorites && !favorites.includes(item.id)) return false;

        if (pickupFilter === 'soon') {
          const hoursLeft = (new Date(item.expiresAt).getTime() - Date.now()) / 3600000;
          if (hoursLeft <= 0 || hoursLeft > 3.5) return false;
        } else if (pickupFilter === 'evening') {
          const endHour = parseInt(item.pickupEndTime.split(':')[0], 10);
          if (endHour < 19) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'nearest') return a.distanceKm - b.distanceKm;
        if (sortBy === 'deadline')
          return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [
    availabilityFilter,
    category,
    favorites,
    foodType,
    listings,
    location,
    maxDistance,
    onlyFavorites,
    pickupFilter,
    query,
    sortBy,
  ]);

  const hasActiveFilters =
    query !== '' ||
    category !== 'All' ||
    location !== 'All' ||
    foodType !== 'All' ||
    pickupFilter !== 'all' ||
    availabilityFilter !== 'available' ||
    maxDistance !== 20 ||
    onlyFavorites;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#215C45]">Surplus Food Marketplace · Jaipur</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
            Explore Available Food Nearby
          </h1>
          <p className="text-sm text-[#52635B] mt-1">
            Discover freshly prepared meals, bakery loaves, produce, and catering surplus ready for
            collection.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 ${
              onlyFavorites
                ? 'bg-[#D96B38] text-white border-[#D96B38]'
                : 'bg-white text-[#16241E] border-[#E6E2D6] hover:border-[#215C45]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white' : ''}`} />
            Favorites ({favorites.length})
          </button>

          <div className="flex p-1 bg-white border border-[#E6E2D6] rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-[#215C45] text-white' : 'text-[#52635B]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-[#215C45] text-white' : 'text-[#52635B]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setCategory('All')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 border transition-colors ${
            category === 'All'
              ? 'bg-[#215C45] text-white border-[#215C45]'
              : 'bg-white text-[#52635B] border-[#E6E2D6] hover:text-[#16241E]'
          }`}
        >
          All Categories
        </button>
        {FOOD_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 border transition-colors ${
              category === cat
                ? 'bg-[#215C45] text-white border-[#215C45]'
                : 'bg-white text-[#52635B] border-[#E6E2D6] hover:text-[#16241E]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Multi-Facet Filter Bar */}
      <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#52635B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food name or donor..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
            />
          </div>

          {/* Location */}
          <select
            aria-label="Filter by location"
            value={location}
            onChange={(e) => setLocation(e.target.value as JaipurLocation | 'All')}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
          >
            <option value="All">All Locations</option>
            {JAIPUR_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          {/* Veg / Non-Veg */}
          <select
            aria-label="Filter by dietary preference"
            value={foodType}
            onChange={(e) => setFoodType(e.target.value as FoodType | 'All')}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
          >
            <option value="All">Veg & Non-Veg</option>
            <option value="Veg">Vegetarian Only</option>
            <option value="Non-Veg">Non-Vegetarian</option>
          </select>

          {/* Pickup Time */}
          <select
            aria-label="Filter by pickup window"
            value={pickupFilter}
            onChange={(e) => setPickupFilter(e.target.value as PickupWindowFilter)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
          >
            <option value="all">Any Pickup Time</option>
            <option value="soon">Closing Soon (&le; 3.5h)</option>
            <option value="evening">Evening Pickup (7 PM+)</option>
          </select>

          {/* Sort */}
          <select
            aria-label="Sort listings"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="nearest">Sort: Nearest</option>
            <option value="deadline">Sort: Pickup Deadline</option>
          </select>
        </div>

        {/* Secondary Filter Row: Distance, Availability & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E6E2D6] text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#215C45]" />
              <span className="font-medium text-[#52635B]">Max Distance:</span>
              {[2, 5, 20].map((km) => (
                <button
                  key={km}
                  onClick={() => setMaxDistance(km)}
                  className={`px-2.5 py-1 rounded-md font-medium tabular-nums transition-colors ${
                    maxDistance === km
                      ? 'bg-[#215C45] text-white'
                      : 'bg-[#FAF8F2] text-[#52635B] hover:text-[#16241E]'
                  }`}
                >
                  {km === 20 ? 'Any' : `≤ ${km} km`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-medium text-[#52635B]">Availability:</span>
              <button
                onClick={() => setAvailabilityFilter('available')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  availabilityFilter === 'available'
                    ? 'bg-[#215C45] text-white'
                    : 'bg-[#FAF8F2] text-[#52635B]'
                }`}
              >
                Available Now
              </button>
              <button
                onClick={() => setAvailabilityFilter('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  availabilityFilter === 'all'
                    ? 'bg-[#215C45] text-white'
                    : 'bg-[#FAF8F2] text-[#52635B]'
                }`}
              >
                Include Expired / Full
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#52635B] tabular-nums">
              Showing <strong className="text-[#16241E]">{filteredListings.length}</strong> listings
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#D96B38] hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid / List / Empty State */}
      {filteredListings.length === 0 ? (
        <div className="bg-white border border-[#E6E2D6] rounded-2xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#16241E]">
            No surplus food matches your filters
          </p>
          <p className="text-sm text-[#52635B] max-w-md mx-auto">
            Try expanding your distance radius, clearing your neighborhood filter, or donating
            surplus food from your kitchen.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-[#215C45] text-white text-sm font-semibold rounded-lg hover:bg-[#184433] transition-colors"
            >
              Clear All Filters
            </button>
            <button
              onClick={() => navigate('donate')}
              className="px-4 py-2 border border-[#E6E2D6] text-sm font-semibold text-[#16241E] rounded-lg hover:bg-[#FAF8F2] transition-colors"
            >
              Donate Food
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredListings.map((listing) => (
            <FoodCard key={listing.id} listing={listing} viewMode="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredListings.map((listing) => (
            <FoodCard key={listing.id} listing={listing} viewMode="list" />
          ))}
        </div>
      )}
    </div>
  );
};
