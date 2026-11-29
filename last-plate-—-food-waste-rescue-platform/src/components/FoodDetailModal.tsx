import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Star,
  Thermometer,
  X,
} from 'lucide-react';
import { getTimeRemainingLabel, isListingExpired, useApp } from '../context/AppContext';
import { Reservation } from '../types';
import { FoodImage } from './FoodImage';
import { FoodCard } from './FoodCard';

export const FoodDetailModal: React.FC = () => {
  const {
    selectedListingId,
    closeListing,
    openListing,
    listings,
    favorites,
    toggleFavorite,
    createReservation,
    startConversationWithDonor,
    reportListing,
    reviews,
    submitReview,
    navigate,
  } = useApp();

  const listing = listings.find((l) => l.id === selectedListingId) ?? null;

  const [portions, setPortions] = useState(1);
  const [notes, setNotes] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Quality or freshness concern');
  const [reportDetails, setReportDetails] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    setPortions(1);
    setNotes('');
    setReminderEnabled(true);
    setConfirmedReservation(null);
    setReportOpen(false);
    setReportDetails('');
  }, [selectedListingId]);

  if (!listing) return null;

  const expired = isListingExpired(listing);
  const soldOut = listing.availablePortions <= 0;
  const isFavorited = favorites.includes(listing.id);
  const timeLeft = getTimeRemainingLabel(listing.expiresAt);

  const similarListings = listings
    .filter(
      (l) =>
        l.id !== listing.id &&
        !isListingExpired(l) &&
        l.availablePortions > 0 &&
        (l.category === listing.category || l.location === listing.location)
    )
    .slice(0, 3);

  const listingReviews = reviews.filter((r) => r.donorId === listing.donorId);

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createReservation(listing.id, portions, notes, reminderEnabled);
    if (res.ok && res.reservation) {
      setConfirmedReservation(res.reservation);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    reportListing(listing.id, reportReason, reportDetails);
    setReportOpen(false);
    setReportDetails('');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    submitReview(listing.id, reviewRating, reviewComment);
    setReviewComment('');
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={closeListing}
    >
      <div
        className="bg-[#FAF8F2] border border-[#E6E2D6] rounded-2xl max-w-5xl w-full shadow-2xl overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 bg-white border-b border-[#E6E2D6]">
          <div className="flex items-center gap-2 text-xs text-[#52635B] truncate">
            <span>{listing.category}</span>
            <span>·</span>
            <span>{listing.location}</span>
            <span>·</span>
            <span className="font-medium text-[#215C45]">{listing.priceLabel}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => toggleFavorite(listing.id)}
              aria-label="Toggle favorite"
              className="p-2 rounded-lg border border-[#E6E2D6] hover:bg-[#FAF8F2] transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorited ? 'fill-[#D96B38] text-[#D96B38]' : 'text-[#52635B]'
                }`}
              />
            </button>
            <button
              onClick={() => setReportOpen((v) => !v)}
              className="px-3 py-2 text-xs font-medium text-[#52635B] hover:text-red-700 border border-[#E6E2D6] rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              Report
            </button>
            <button
              onClick={closeListing}
              aria-label="Close food details"
              className="p-2 rounded-lg text-[#52635B] hover:text-[#16241E] hover:bg-[#EFECE3] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Drawer if toggled */}
        {reportOpen && (
          <form
            onSubmit={handleReportSubmit}
            className="bg-red-50/80 border-b border-red-200 px-6 py-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-red-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Report a Food Safety or Listing Concern
              </p>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="text-xs text-red-700 underline"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-red-200 rounded-lg"
              >
                <option>Quality or freshness concern</option>
                <option>Missing allergen information</option>
                <option>Incorrect pickup address or time</option>
                <option>Expired item still listed</option>
              </select>
              <input
                type="text"
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe the concern for our safety team..."
                className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-red-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Submit Safety Report
            </button>
          </form>
        )}

        {/* Main 2-Column Content */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Column: Image, Description, Ingredients, Safety, Reviews */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#EFECE3] border border-[#E6E2D6]">
              <FoodImage
                src={listing.imageUrl}
                alt={listing.title}
                fallbackLabel={listing.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52635B] mb-2">
                <span className="font-semibold text-[#215C45]">{listing.foodType}</span>
                <span>·</span>
                <span>{listing.quantityLabel}</span>
                <span>·</span>
                <span>Prepared {new Date(listing.preparedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {listing.isDemo && (
                  <>
                    <span>·</span>
                    <span>Demo Listing</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E]">
                {listing.title}
              </h2>
              <p className="text-sm sm:text-base text-[#52635B] mt-3 leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Structured Food Safety & Storage Matrix */}
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5 space-y-4">
              <h3 className="font-display text-sm font-bold text-[#16241E]">
                Ingredients, Allergens & Storage
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-medium text-[#52635B]">Ingredients</p>
                  <p className="text-[#16241E] mt-1">{listing.ingredients.join(', ')}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#52635B]">Disclosed Allergens</p>
                  <p className="text-[#D96B38] font-medium mt-1">
                    {listing.allergens.join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#52635B] flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-[#215C45]" />
                    Storage Conditions
                  </p>
                  <p className="text-[#16241E] mt-1">{listing.storageConditions}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#52635B] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#D96B38]" />
                    Pickup Deadline
                  </p>
                  <p className="text-[#16241E] mt-1 tabular-nums">
                    {listing.pickupDate} · {listing.pickupStartTime} – {listing.pickupEndTime} ({timeLeft})
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E6E2D6]">
                <p className="text-xs font-medium text-[#52635B]">Pickup Instructions</p>
                <p className="text-sm text-[#16241E] mt-1">{listing.pickupInstructions}</p>
              </div>
            </div>

            {/* Donor Information & Reviews */}
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#16241E]">
                      {listing.donorName}
                    </h3>
                    {listing.donorVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#215C45]">
                        <ShieldCheck className="w-4 h-4" />
                        Verified Donor
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#52635B] mt-0.5">
                    {listing.donorType} · {listing.address}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[#16241E] tabular-nums">
                  <Star className="w-4 h-4 fill-[#D96B38] text-[#D96B38]" />
                  {listing.donorRating.toFixed(1)}
                </div>
              </div>

              {/* Community Reviews */}
              <div className="pt-3 border-t border-[#E6E2D6] space-y-3">
                <p className="text-xs font-semibold text-[#52635B]">
                  Community Pickup Reviews ({listingReviews.length})
                </p>
                {listingReviews.map((rev) => (
                  <div key={rev.id} className="text-xs space-y-1 bg-[#FAF8F2] p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#16241E]">{rev.authorName}</span>
                      <span className="text-[#D96B38] font-semibold tabular-nums">
                        ★ {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[#52635B]">{rev.comment}</p>
                  </div>
                ))}

                <form onSubmit={handleReviewSubmit} className="flex flex-col sm:flex-row gap-2 pt-1">
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="px-2.5 py-2 text-xs border border-[#E6E2D6] rounded-lg bg-white"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                  </select>
                  <input
                    type="text"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share pickup experience with this donor..."
                    className="flex-1 px-3 py-2 text-xs border border-[#E6E2D6] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-semibold bg-[#FAF8F2] hover:bg-[#EFECE3] border border-[#E6E2D6] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Post Review
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Reservation Module */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-5 shadow-sm">
              {confirmedReservation ? (
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-[#C9E66B]/40 text-[#215C45] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#215C45]">Reservation Confirmed</p>
                    <h3 className="font-display text-xl font-bold text-[#16241E] mt-0.5">
                      Pickup Code: <span className="font-mono-num">{confirmedReservation.pickupCode}</span>
                    </h3>
                    <p className="text-xs text-[#52635B] mt-1">
                      Show this code when collecting your {confirmedReservation.portionsReserved}{' '}
                      portion(s) of {confirmedReservation.listingTitle}.
                    </p>
                  </div>

                  <div className="bg-[#FAF8F2] border border-[#E6E2D6] rounded-xl p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#52635B]">Donor</span>
                      <span className="font-semibold text-[#16241E]">
                        {confirmedReservation.donorName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#52635B]">Window</span>
                      <span className="font-semibold text-[#16241E] tabular-nums">
                        {confirmedReservation.pickupWindow}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#52635B]">Address</span>
                      <span className="font-semibold text-[#16241E] text-right max-w-[190px]">
                        {confirmedReservation.address}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        closeListing();
                        navigate('dashboard', { tab: 'reservations' });
                      }}
                      className="w-full py-2.5 px-4 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      View in My Reservations
                    </button>
                    <button
                      onClick={() => startConversationWithDonor(listing)}
                      className="w-full py-2.5 px-4 border border-[#E6E2D6] hover:bg-[#FAF8F2] text-sm font-medium text-[#16241E] rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-[#215C45]" />
                      Message Donor
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-baseline justify-between border-b border-[#E6E2D6] pb-4">
                    <div>
                      <p className="text-xs text-[#52635B]">Available Quantity</p>
                      <p className="font-display text-2xl font-bold text-[#16241E] tabular-nums">
                        {listing.availablePortions}{' '}
                        <span className="text-sm font-normal text-[#52635B]">
                          / {listing.totalPortions} portions
                        </span>
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#215C45]">{listing.priceLabel}</span>
                  </div>

                  <div className="space-y-2 text-xs text-[#52635B]">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#215C45] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#16241E]">{listing.location}</strong> —{' '}
                        {listing.address} ({listing.distanceKm} km away)
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-[#D96B38] shrink-0 mt-0.5" />
                      <span className="tabular-nums">
                        Collect between <strong className="text-[#16241E]">{listing.pickupStartTime}</strong>{' '}
                        and <strong className="text-[#16241E]">{listing.pickupEndTime}</strong> ({timeLeft})
                      </span>
                    </div>
                  </div>

                  {expired ? (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 space-y-1.5">
                      <p className="font-semibold flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        Safety Lock: Listing Expired
                      </p>
                      <p>
                        This listing has passed its pickup deadline. Last Plate automatically blocks
                        expired food from reservation to protect community health.
                      </p>
                    </div>
                  ) : soldOut ? (
                    <div className="p-4 rounded-xl bg-[#FAF8F2] border border-[#E6E2D6] text-xs text-[#52635B]">
                      All portions of this surplus batch have been reserved. Check nearby listings
                      below!
                    </div>
                  ) : (
                    <form onSubmit={handleReserve} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#16241E] mb-2">
                          Select Portions to Reserve
                        </label>
                        <div className="flex items-center justify-between border border-[#E6E2D6] rounded-lg p-1.5 bg-[#FAF8F2]">
                          <button
                            type="button"
                            onClick={() => setPortions((p) => Math.max(1, p - 1))}
                            aria-label="Decrease portions"
                            className="w-9 h-9 rounded-md bg-white border border-[#E6E2D6] flex items-center justify-center hover:bg-[#EFECE3] transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-mono-num text-base font-bold text-[#16241E]">
                            {portions} {portions === 1 ? 'portion' : 'portions'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPortions((p) => Math.min(listing.availablePortions, p + 1))
                            }
                            aria-label="Increase portions"
                            className="w-9 h-9 rounded-md bg-white border border-[#E6E2D6] flex items-center justify-center hover:bg-[#EFECE3] transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#16241E] mb-1">
                          Pickup Note (optional)
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g., Arriving around 6:15 PM with containers"
                          className="w-full px-3 py-2 text-xs border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-xs text-[#52635B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={reminderEnabled}
                          onChange={(e) => setReminderEnabled(e.target.checked)}
                          className="rounded border-[#E6E2D6] text-[#215C45] focus:ring-[#215C45]"
                        />
                        <Bell className="w-3.5 h-3.5 text-[#215C45]" />
                        Send pickup reminder 30 mins before deadline
                      </label>

                      <button
                        type="submit"
                        className="w-full py-3 px-4 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors"
                      >
                        Confirm Reservation ({portions})
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    onClick={() => startConversationWithDonor(listing)}
                    className="w-full py-2.5 px-4 border border-[#E6E2D6] hover:bg-[#FAF8F2] text-sm font-medium text-[#16241E] rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4 text-[#215C45]" />
                    Contact Donor
                  </button>

                  <p className="text-[11px] text-[#52635B] leading-relaxed">
                    Disclaimer: Donors provide preparation and allergen disclosures. Please inspect
                    food quality and packaging at pickup.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Similar Food Listings */}
        {similarListings.length > 0 && (
          <div className="px-5 sm:px-7 pb-7 pt-2 border-t border-[#E6E2D6]">
            <h3 className="font-display text-base font-bold text-[#16241E] mb-4">
              Similar Surplus Nearby
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {similarListings.map((sim) => (
                <div key={sim.id} onClick={() => openListing(sim.id)}>
                  <FoodCard listing={sim} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
