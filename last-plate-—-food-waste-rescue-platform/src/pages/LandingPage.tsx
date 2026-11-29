import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Search,
  UtensilsCrossed,
  Croissant,
  Apple,
  Carrot,
  Cookie,
  CupSoda,
  Package,
  ShoppingBasket,
  ChefHat,
  ShieldCheck,
} from 'lucide-react';
import { IMAGES, FOOD_CATEGORIES, JAIPUR_LOCATIONS } from '../data/seedData';
import { isListingExpired, useApp } from '../context/AppContext';
import { FoodCategory, JaipurLocation } from '../types';
import { FoodImage } from '../components/FoodImage';
import { FoodCard } from '../components/FoodCard';

const CATEGORY_ICONS: Record<FoodCategory, React.FC<{ className?: string }>> = {
  'Cooked Meals': UtensilsCrossed,
  Bakery: Croissant,
  Fruits: Apple,
  Vegetables: Carrot,
  Snacks: Cookie,
  Beverages: CupSoda,
  'Packaged Food': Package,
  Grocery: ShoppingBasket,
  'Catering Surplus': ChefHat,
};

const FAQS = [
  {
    q: 'How does Last Plate ensure food safety during redistribution?',
    a: 'Every donor must complete a mandatory 5-point safety check covering preparation time, storage temperature, and allergen disclosure before publishing. Listings automatically lock once their pickup deadline expires.',
  },
  {
    q: 'Is all food on Last Plate free to reserve?',
    a: 'Yes. All community demo listings across restaurants, cafes, hostels, and grocery stores in Jaipur are offered as free surplus donations to maximize rescue and nourishment.',
  },
  {
    q: 'How do NGOs and volunteers collect larger hostel or event batches?',
    a: 'Volunteers and NGOs can sign in with the NGO / Volunteer role to reserve multiple portions, coordinate pickup windows directly via Messaging, and track collection status in their Dashboard.',
  },
  {
    q: 'What happens if I cannot make it to my pickup window?',
    a: 'You can cancel any active reservation from Dashboard → My Reservations. Portions are immediately returned to the live marketplace so someone else nearby can rescue them.',
  },
];

export const LandingPage: React.FC = () => {
  const { listings, impactSummary, navigate } = useApp();
  const [searchLocation, setSearchLocation] = useState<JaipurLocation | 'All'>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeListings = listings.filter((l) => !isListingExpired(l) && l.availablePortions > 0);
  const featuredListings = activeListings.filter((l) => l.featured).slice(0, 3);
  const nearbyListings = [...activeListings]
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 4);

  const handleFindFood = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('explore', { location: searchLocation, category: 'All' });
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="pt-8 sm:pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-[#215C45]">
                  Last Plate · Good food deserves another chance
                </p>
                <h1
                  className="font-display font-extrabold tracking-tight text-[#16241E] leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                >
                  One less meal wasted. One more life nourished.
                </h1>
                <p className="text-base sm:text-lg text-[#52635B] max-w-xl leading-relaxed">
                  Rescue surplus food from restaurants, hostels and local businesses. Find food
                  nearby, share what you have and make a difference.
                </p>
              </div>

              {/* Location Search & Primary CTAs */}
              <div className="space-y-4">
                <form
                  onSubmit={handleFindFood}
                  className="bg-white border border-[#E6E2D6] rounded-xl p-2 flex flex-col sm:flex-row gap-2 shadow-sm"
                >
                  <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                    <MapPin className="w-4 h-4 text-[#215C45] shrink-0" />
                    <select
                      aria-label="Select Jaipur neighborhood"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value as JaipurLocation | 'All')}
                      className="w-full text-sm text-[#16241E] bg-transparent focus:outline-none"
                    >
                      <option value="All">All Jaipur Neighborhoods</option>
                      {JAIPUR_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}, Jaipur
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Search className="w-4 h-4" />
                    Find Food Near Me
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => navigate('donate')}
                    className="px-5 py-2.5 bg-[#C9E66B] hover:bg-[#bddc57] text-[#16241E] text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    Donate Surplus
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate('food-safety')}
                    className="px-4 py-2.5 bg-white border border-[#E6E2D6] hover:border-[#215C45]/40 text-sm font-medium text-[#16241E] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#215C45]" />
                    Food Safety Standards
                  </button>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#E6E2D6] shadow-sm relative bg-[#EFECE3]">
                <FoodImage
                  src={IMAGES.hero}
                  alt="Surplus artisan bread, vegetable biryani, seasonal fruit, and wraps ready for rescue"
                  fallbackLabel="Last Plate Surplus Food Sharing Table"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-[#C9E66B]">
                    Live Jaipur Rescue Network · Sample & Live Data
                  </p>
                  <p className="text-sm font-semibold mt-0.5 tabular-nums">
                    {impactSummary.activeListingsCount} active surplus batches ready for pickup today
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Impact Strip directly below hero */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5">
              <p className="text-xs font-medium text-[#52635B]">Meals Rescued</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#215C45] mt-1 tabular-nums">
                {impactSummary.totalMealsRescued.toLocaleString()}
              </p>
              <p className="text-xs text-[#52635B] mt-1">Including demo baseline</p>
            </div>
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5">
              <p className="text-xs font-medium text-[#52635B]">Food Donors</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1 tabular-nums">
                {impactSummary.totalDonors.toLocaleString()}
              </p>
              <p className="text-xs text-[#52635B] mt-1">Cafes, hostels & grocers</p>
            </div>
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5">
              <p className="text-xs font-medium text-[#52635B]">Active Food Listings</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#D96B38] mt-1 tabular-nums">
                {impactSummary.activeListingsCount}
              </p>
              <p className="text-xs text-[#52635B] mt-1">Available across Jaipur</p>
            </div>
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-5">
              <p className="text-xs font-medium text-[#52635B]">Food Waste Prevented</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#215C45] mt-1 tabular-nums">
                {impactSummary.kgFoodSaved.toLocaleString()} kg
              </p>
              <p className="text-xs text-[#52635B] mt-1 tabular-nums">
                ~{impactSummary.co2PreventedKg.toLocaleString()} kg CO₂ avoided
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Food Donations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#215C45]">Freshly Listed Surplus</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
              Featured Food Donations
            </h2>
          </div>
          <button
            onClick={() => navigate('explore', { location: 'All', category: 'All' })}
            className="text-sm font-semibold text-[#215C45] hover:underline inline-flex items-center gap-1.5"
          >
            Browse all {activeListings.length} active listings
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredListings.map((listing) => (
            <FoodCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="bg-white border border-[#E6E2D6] rounded-2xl p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold text-[#215C45]">Simple 3-Step Workflow</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
              How Last Plate Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <p className="font-mono-num text-sm font-semibold text-[#D96B38]">01.</p>
              <h3 className="font-display text-lg font-bold text-[#16241E]">
                List Extra Food in 60 Seconds
              </h3>
              <p className="text-sm text-[#52635B] leading-relaxed">
                Restaurants, hostels, bakeries, events, and households post surplus portions with
                allergens, storage conditions, and a clear pickup window.
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="font-mono-num text-sm font-semibold text-[#215C45]">02.</p>
              <h3 className="font-display text-lg font-bold text-[#16241E]">
                Discover & Reserve Portions
              </h3>
              <p className="text-sm text-[#52635B] leading-relaxed">
                Neighbors, students, and NGOs filter nearby food by category, Veg/Non-Veg, and
                pickup deadline, locking in exact portions with an instant pickup code.
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="font-mono-num text-sm font-semibold text-[#215C45]">03.</p>
              <h3 className="font-display text-lg font-bold text-[#16241E]">
                Collect & Track Impact
              </h3>
              <p className="text-sm text-[#52635B] leading-relaxed">
                Coordinate arrival through in-app messaging, show your pickup code, and automatically
                log rescued meals and CO₂ saved across the community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Browse Food Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#215C45]">Explore by Category</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
            Browse Food Categories
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {FOOD_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const count = activeListings.filter((l) => l.category === category).length;
            return (
              <button
                key={category}
                onClick={() => navigate('explore', { category, location: 'All' })}
                className="text-left p-4 bg-white border border-[#E6E2D6] rounded-xl hover:border-[#215C45] hover:shadow-sm transition-all flex items-center gap-3 group"
              >
                <span className="w-10 h-10 rounded-lg bg-[#FAF8F2] border border-[#E6E2D6] text-[#215C45] flex items-center justify-center shrink-0 group-hover:bg-[#215C45] group-hover:text-[#C9E66B] transition-colors">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#16241E] truncate">{category}</p>
                  <p className="text-xs text-[#52635B] tabular-nums">{count} active</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Nearby Food Available */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#D96B38]">Closest Pickup Windows</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
              Nearby Food Available Now
            </h2>
          </div>
          <button
            onClick={() => navigate('explore')}
            className="text-sm font-semibold text-[#215C45] hover:underline inline-flex items-center gap-1.5"
          >
            View Marketplace
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {nearbyListings.map((listing) => (
            <FoodCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* Community Impact & Attributable Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#215C45] text-white rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#C9E66B]">Community Impact</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Every plate rescued strengthens local neighborhoods.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              From college hostels in Malviya Nagar to bakeries on MI Road, local partners turn
              end-of-day surplus into dependable nourishment instead of landfill waste.
            </p>
            <button
              onClick={() => navigate('impact')}
              className="px-5 py-2.5 bg-[#C9E66B] hover:bg-[#bddc57] text-[#16241E] text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
            >
              Explore Impact Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <blockquote className="bg-white/10 border border-white/15 rounded-xl p-5 space-y-3">
              <p className="text-sm text-white/95 leading-relaxed">
                “Before Last Plate, our cafe discarded 10–15 fresh sandwiches nightly. Now student
                groups reserve and collect every batch within 45 minutes of closing.”
              </p>
              <footer className="text-xs text-[#C9E66B]">
                Ananya Sharma · Operations Manager, Jaipur Roastery & Bakehouse
              </footer>
            </blockquote>
            <blockquote className="bg-white/10 border border-white/15 rounded-xl p-5 space-y-3">
              <p className="text-sm text-white/95 leading-relaxed">
                “Having live pickup deadlines and direct hostel mess messaging helped our NGO double
                evening meal deliveries across Raja Park without extra cold-storage vans.”
              </p>
              <footer className="text-xs text-[#C9E66B]">
                Meera Shekhawat · Fleet Coordinator, Annapurna Seva Trust
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Become a Food Donor CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E6E2D6] rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#D96B38]">For Restaurants, Hostels & Events</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E]">
              Become a Food Donor Today
            </h2>
            <p className="text-sm text-[#52635B] leading-relaxed">
              Have untouched trays from a hostel dinner, bakery end-of-day loaves, or conference
              catering? Publish a listing in under a minute and track every meal rescued.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => navigate('donate')}
              className="px-5 py-3 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              List Surplus Food
            </button>
            <button
              onClick={() => navigate('dashboard')}
              className="px-5 py-3 bg-[#FAF8F2] border border-[#E6E2D6] hover:border-[#215C45]/50 text-[#16241E] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Open Donor Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-xs font-semibold text-[#215C45]">Common Questions</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="bg-white border border-[#E6E2D6] rounded-2xl divide-y divide-[#E6E2D6]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F2] transition-colors"
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-[#16241E]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#52635B] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-sm text-[#52635B] leading-relaxed">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
