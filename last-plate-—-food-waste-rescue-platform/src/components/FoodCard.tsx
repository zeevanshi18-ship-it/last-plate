import React from 'react';
import { Clock, Heart, MapPin, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { FoodListing } from '../types';
import { getTimeRemainingLabel, isListingExpired, useApp } from '../context/AppContext';
import { FoodImage } from './FoodImage';

interface FoodCardProps {
  listing: FoodListing;
  viewMode?: 'grid' | 'list';
}

export const FoodCard: React.FC<FoodCardProps> = ({ listing, viewMode = 'grid' }) => {
  const { favorites, toggleFavorite, openListing, createReservation } = useApp();
  const isFavorited = favorites.includes(listing.id);
  const expired = isListingExpired(listing);
  const soldOut = listing.availablePortions <= 0;
  const timeRemaining = getTimeRemainingLabel(listing.expiresAt);

  const freshnessLabel = expired
    ? 'Expired'
    : soldOut
    ? 'Reserved Out'
    : listing.availablePortions <= 4
    ? 'Low Stock'
    : 'Fresh & Available';

  const statusColor = expired
    ? 'text-red-700'
    : soldOut
    ? 'text-[#52635B]'
    : listing.availablePortions <= 4
    ? 'text-[#D96B38]'
    : 'text-[#215C45]';

  const handleQuickReserve = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (expired || soldOut) {
      openListing(listing.id);
      return;
    }
    createReservation(listing.id, 1);
  };

  if (viewMode === 'list') {
    return (
      <article
        onClick={() => openListing(listing.id)}
        className="group bg-white border border-[#E6E2D6] rounded-xl overflow-hidden hover:border-[#215C45]/50 hover:shadow-md transition-all duration-150 cursor-pointer flex flex-col sm:flex-row"
      >
        <div className="sm:w-60 h-48 sm:h-auto shrink-0 overflow-hidden bg-[#EFECE3] relative">
          <FoodImage
            src={listing.imageUrl}
            alt={listing.title}
            fallbackLabel={listing.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(listing.id);
            }}
            aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 text-[#16241E] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${isFavorited ? 'fill-[#D96B38] text-[#D96B38]' : 'text-[#52635B]'}`}
            />
          </button>
        </div>

        <div className="flex-1 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52635B]">
              <span>
                {listing.category} · {listing.donorType} · {listing.foodType}
                {listing.isDemo ? ' · Demo' : ''}
              </span>
              <span className={`font-semibold flex items-center gap-1 ${statusColor}`}>
                {expired ? <ShieldAlert className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                {freshnessLabel}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-lg font-semibold text-[#16241E] group-hover:text-[#215C45] transition-colors">
                {listing.title}
              </h3>
              <span className="text-sm font-semibold text-[#215C45] shrink-0">
                {listing.priceLabel}
              </span>
            </div>

            <p className="text-sm text-[#52635B] mt-1 line-clamp-2">{listing.description}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E6E2D6]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52635B]">
              <span className="font-medium text-[#16241E]">{listing.donorName}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#215C45]" />
                {listing.location} · <span className="tabular-nums">{listing.distanceKm} km</span>
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D96B38]" />
                {listing.pickupStartTime}–{listing.pickupEndTime} ({timeRemaining})
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#16241E] tabular-nums">
                {listing.availablePortions} / {listing.totalPortions} left
              </span>
              <button
                onClick={handleQuickReserve}
                disabled={expired || soldOut}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  expired || soldOut
                    ? 'bg-[#EFECE3] text-[#52635B] cursor-not-allowed'
                    : 'bg-[#215C45] text-white hover:bg-[#184433]'
                }`}
              >
                {expired ? 'Expired' : soldOut ? 'Reserved Out' : 'Reserve 1 Portion'}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => openListing(listing.id)}
      className="group bg-white border border-[#E6E2D6] rounded-xl overflow-hidden hover:border-[#215C45]/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-150 cursor-pointer flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE3]">
        <FoodImage
          src={listing.imageUrl}
          alt={listing.title}
          fallbackLabel={listing.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(listing.id);
          }}
          aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 text-[#16241E] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 ${isFavorited ? 'fill-[#D96B38] text-[#D96B38]' : 'text-[#52635B]'}`}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Unboxed clean metadata line (Zero-pill discipline) */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#52635B]">
            <span className="truncate">
              {listing.category} · {listing.foodType}
              {listing.isDemo ? ' · Demo' : ''}
            </span>
            <span className={`font-semibold shrink-0 ${statusColor}`}>{freshnessLabel}</span>
          </div>

          <h3 className="font-display text-base font-semibold text-[#16241E] mt-1 group-hover:text-[#215C45] transition-colors line-clamp-1">
            {listing.title}
          </h3>

          <p className="text-xs text-[#52635B] mt-0.5 truncate">
            {listing.donorName} · {listing.donorType}
          </p>

          <div className="mt-3 space-y-1.5 text-xs text-[#52635B]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#215C45] shrink-0" />
                {listing.location}
              </span>
              <span className="tabular-nums font-medium text-[#16241E] shrink-0">
                {listing.distanceKm} km
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 truncate tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D96B38] shrink-0" />
                {listing.pickupStartTime}–{listing.pickupEndTime}
              </span>
              <span className="tabular-nums shrink-0">{timeRemaining}</span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E6E2D6] flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#215C45]">{listing.priceLabel}</p>
            <p className="text-xs text-[#52635B] tabular-nums">
              {listing.availablePortions} of {listing.totalPortions} available
            </p>
          </div>
          <button
            onClick={handleQuickReserve}
            disabled={expired || soldOut}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              expired || soldOut
                ? 'bg-[#EFECE3] text-[#52635B] cursor-not-allowed'
                : 'bg-[#215C45] text-white hover:bg-[#184433]'
            }`}
          >
            {expired ? 'Expired' : soldOut ? 'Full' : 'Reserve'}
          </button>
        </div>
      </div>
    </article>
  );
};
