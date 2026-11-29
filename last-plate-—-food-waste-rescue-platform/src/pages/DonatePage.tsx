import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, ShieldCheck, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FOOD_CATEGORIES, IMAGES, JAIPUR_LOCATIONS } from '../data/seedData';
import { DonorType, FoodCategory, FoodListing, FoodType, JaipurLocation } from '../types';
import { FoodImage } from '../components/FoodImage';

const DONOR_TYPES: DonorType[] = [
  'Cafe',
  'Restaurant',
  'Bakery',
  'Hostel',
  'Hotel',
  'Grocery Store',
  'Event',
  'Household',
];

const SAMPLE_GALLERY = [
  { label: 'Cooked Meals', url: IMAGES.indianMeals },
  { label: 'Bakery & Bread', url: IMAGES.bakery },
  { label: 'Cafe Wraps & Salads', url: IMAGES.cafeSandwiches },
  { label: 'Fresh Fruits & Produce', url: IMAGES.freshProduce },
  { label: 'Event & Catering', url: IMAGES.cateringPizza },
];

export const DonatePage: React.FC = () => {
  const { currentUser, createListing, navigate, addToast } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const defaultPrep = new Date(Date.now() - 3600000).toISOString().slice(0, 16);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Meals');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(IMAGES.indianMeals);
  const [quantityLabel, setQuantityLabel] = useState('15 portions');
  const [totalPortions, setTotalPortions] = useState(15);
  const [foodType, setFoodType] = useState<FoodType>('Veg');
  const [preparedAt, setPreparedAt] = useState(defaultPrep);
  const [pickupDate, setPickupDate] = useState(today);
  const [pickupStartTime, setPickupStartTime] = useState('17:30');
  const [pickupEndTime, setPickupEndTime] = useState('20:30');
  const [location, setLocation] = useState<JaipurLocation>(currentUser?.location ?? 'C-Scheme');
  const [address, setAddress] = useState('');
  const [donorName, setDonorName] = useState(
    currentUser?.organization || currentUser?.name || 'Jaipur Community Kitchen'
  );
  const [donorType, setDonorType] = useState<DonorType>('Restaurant');
  const [ingredientsText, setIngredientsText] = useState('');
  const [allergensText, setAllergensText] = useState('');
  const [storageConditions, setStorageConditions] = useState(
    'Hot-held in clean sealed containers above 60°C'
  );
  const [pickupInstructions, setPickupInstructions] = useState(
    'Show reservation code at main counter; bring reusable bags or containers if possible.'
  );

  const [checklist, setChecklist] = useState({
    safe: false,
    stored: false,
    allergens: false,
    accurate: false,
    deadline: false,
  });

  const [publishedListing, setPublishedListing] = useState<FoodListing | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      addToast({ type: 'warning', title: 'Image too large', description: 'Please choose an image under 3MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const allChecklistChecked = Object.values(checklist).every(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !address.trim() || !donorName.trim()) {
      addToast({
        type: 'error',
        title: 'Missing required fields',
        description: 'Please complete food name, description, donor name, and pickup address.',
      });
      return;
    }
    if (totalPortions < 1) {
      addToast({ type: 'error', title: 'Servings must be at least 1' });
      return;
    }
    if (pickupEndTime <= pickupStartTime) {
      addToast({
        type: 'error',
        title: 'Invalid pickup window',
        description: 'Pickup end time must be later than pickup start time.',
      });
      return;
    }
    if (!allChecklistChecked) {
      addToast({
        type: 'warning',
        title: 'Complete Food Safety Checklist',
        description: 'All 5 food safety confirmations are required before publishing.',
      });
      return;
    }

    const created = createListing({
      title,
      category,
      description,
      imageUrl,
      quantityLabel,
      totalPortions,
      foodType,
      preparedAt: new Date(preparedAt).toISOString(),
      pickupDate,
      pickupStartTime,
      pickupEndTime,
      location,
      address,
      donorName,
      donorType,
      ingredients: ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      allergens: allergensText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      storageConditions,
      pickupInstructions,
    });
    setPublishedListing(created);
  };

  if (publishedListing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-[#E6E2D6] rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#C9E66B]/40 text-[#215C45] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#215C45]">Live in Jaipur Marketplace</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E]">
              {publishedListing.title} Published
            </h1>
            <p className="text-sm text-[#52635B] max-w-md mx-auto">
              {publishedListing.totalPortions} portions at {publishedListing.location} are now
              discoverable in Explore Food.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('explore')}
              className="px-5 py-2.5 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
            >
              View in Explore Food
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('dashboard', { tab: 'listings' })}
              className="px-5 py-2.5 border border-[#E6E2D6] hover:bg-[#FAF8F2] text-sm font-semibold text-[#16241E] rounded-lg transition-colors"
            >
              Manage My Listings
            </button>
            <button
              onClick={() => {
                setPublishedListing(null);
                setTitle('');
                setDescription('');
              }}
              className="px-5 py-2.5 text-sm font-medium text-[#215C45] hover:underline"
            >
              Donate Another Batch
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#215C45]">Share Surplus Safely</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
          Donate Surplus Food
        </h1>
        <p className="text-sm text-[#52635B] mt-1">
          Publish extra meals, bakery goods, or fresh produce so neighbors and local NGOs can
          rescue them before the pickup deadline.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Fields */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#16241E]">
              1. Food Details & Quantity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Food Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Paneer Pulao & Raita"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FoodCategory)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
                >
                  {FOOD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16241E] mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe freshness, packaging, and what is included..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Quantity Label *
                </label>
                <input
                  type="text"
                  required
                  value={quantityLabel}
                  onChange={(e) => setQuantityLabel(e.target.value)}
                  placeholder="e.g., 15 boxes / 5 kg"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Number of Servings *
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={totalPortions}
                  onChange={(e) => setTotalPortions(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg tabular-nums focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Food Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Veg', 'Non-Veg'] as FoodType[]).map((ft) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => setFoodType(ft)}
                      className={`py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                        foodType === ft
                          ? 'bg-[#215C45] text-white border-[#215C45]'
                          : 'bg-white text-[#52635B] border-[#E6E2D6]'
                      }`}
                    >
                      {ft}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#16241E]">
              2. Preparation, Pickup Window & Location
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Preparation Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={preparedAt}
                  onChange={(e) => setPreparedAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Pickup Date *
                </label>
                <input
                  type="date"
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Pickup Start Time *
                </label>
                <input
                  type="time"
                  required
                  value={pickupStartTime}
                  onChange={(e) => setPickupStartTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Pickup End Time *
                </label>
                <input
                  type="time"
                  required
                  value={pickupEndTime}
                  onChange={(e) => setPickupEndTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Donor Name / Business *
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Donor Type *
                </label>
                <select
                  value={donorType}
                  onChange={(e) => setDonorType(e.target.value as DonorType)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
                >
                  {DONOR_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Jaipur Neighborhood *
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as JaipurLocation)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
                >
                  {JAIPUR_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Pickup Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g., Plot 22, Ahinsa Circle, C-Scheme"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#16241E]">
              3. Ingredients, Allergens & Storage
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Ingredients (comma separated)
                </label>
                <input
                  type="text"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="e.g., Basmati rice, paneer, cumin, peas"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16241E] mb-1">
                  Known Allergens (comma separated)
                </label>
                <input
                  type="text"
                  value={allergensText}
                  onChange={(e) => setAllergensText(e.target.value)}
                  placeholder="e.g., Dairy, Gluten, Nuts (or None)"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16241E] mb-1">
                Storage Conditions *
              </label>
              <input
                type="text"
                required
                value={storageConditions}
                onChange={(e) => setStorageConditions(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16241E] mb-1">
                Pickup Instructions
              </label>
              <input
                type="text"
                value={pickupInstructions}
                onChange={(e) => setPickupInstructions(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
              />
            </div>
          </div>
        </div>

        {/* Right: Image Upload + Food Safety Checklist + Publish */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E6E2D6] rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#16241E]">Food Photo</h2>
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EFECE3] border border-[#E6E2D6]">
              <FoodImage src={imageUrl} alt="Listing preview" className="w-full h-full object-cover" />
            </div>

            <label className="w-full py-2.5 px-3 border border-dashed border-[#215C45]/50 hover:bg-[#FAF8F2] rounded-lg text-xs font-semibold text-[#215C45] flex items-center justify-center gap-2 cursor-pointer transition-colors">
              <ImagePlus className="w-4 h-4" />
              Upload Custom Food Photo
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            <div>
              <p className="text-[11px] font-medium text-[#52635B] mb-2">
                Or choose a category photo:
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {SAMPLE_GALLERY.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setImageUrl(sample.url)}
                    title={sample.label}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      imageUrl === sample.url ? 'border-[#215C45] scale-105' : 'border-transparent'
                    }`}
                  >
                    <FoodImage src={sample.url} alt={sample.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2D6] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#215C45]" />
              <h2 className="font-display text-base font-bold text-[#16241E]">
                Food Safety Checklist
              </h2>
            </div>

            <div className="space-y-2.5 text-xs text-[#16241E]">
              {[
                { key: 'safe', label: 'Food is safe for redistribution and unspoiled' },
                { key: 'stored', label: 'Food has been stored appropriately (hot/chilled/sealed)' },
                { key: 'allergens', label: 'Known allergens are accurately disclosed' },
                { key: 'accurate', label: 'Preparation date and time details are accurate' },
                { key: 'deadline', label: 'Pickup deadline allows safe timely collection' },
              ].map((item) => (
                <label key={item.key} className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist[item.key as keyof typeof checklist]}
                    onChange={(e) =>
                      setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 rounded border-[#E6E2D6] text-[#215C45] focus:ring-[#215C45]"
                  />
                  <span className="leading-snug">{item.label}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Publish Food Donation
            </button>
            <p className="text-[11px] text-[#52635B] leading-relaxed">
              Your listing appears immediately in Explore Food and updates citywide impact metrics.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
