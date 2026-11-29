import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Flag,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { isListingExpired, useApp } from '../context/AppContext';

export const FoodSafetyPage: React.FC = () => {
  const { listings, reportListing, openListing } = useApp();
  const [selectedListingId, setSelectedListingId] = useState(listings[0]?.id ?? '');
  const [reason, setReason] = useState('Quality or freshness concern');
  const [details, setDetails] = useState('');

  const expiredListings = listings.filter((l) => isListingExpired(l));

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListingId || !details.trim()) return;
    reportListing(selectedListingId, reason, details);
    setDetails('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="bg-white border border-[#E6E2D6] rounded-2xl p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#215C45]">
          <ShieldCheck className="w-4 h-4" />
          Trust & Safety Standards
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#16241E]">
          Food Safety & Redistribution Guidelines
        </h1>
        <p className="text-sm sm:text-base text-[#52635B] max-w-3xl leading-relaxed">
          Last Plate prioritizes safe, transparent community sharing. Every donor agrees to
          preparation-time disclosure, temperature holding rules, and honest allergen labeling,
          while our platform automatically blocks expired listings from reservation.
        </p>
      </div>

      {/* 4 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#C9E66B]/40 text-[#215C45] flex items-center justify-center">
            <Thermometer className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#16241E]">
            Safe Storage & Holding Temperatures
          </h2>
          <ul className="text-sm text-[#52635B] space-y-2 leading-relaxed">
            <li>• Hot cooked meals must be held above 60°C or chilled rapidly below 5°C.</li>
            <li>• Perishable dairy, salads, and wraps require refrigerated display until pickup.</li>
            <li>• Bakery and dry packaged goods must remain sealed in food-grade wrappers.</li>
          </ul>
        </div>

        <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#D96B38]/15 text-[#D96B38] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#16241E]">
            Mandatory Allergen & Prep-Time Disclosure
          </h2>
          <ul className="text-sm text-[#52635B] space-y-2 leading-relaxed">
            <li>• Every listing specifies exact preparation date & time and primary ingredients.</li>
            <li>• Common allergens (Dairy, Gluten, Nuts, Soy, Mustard, Eggs) must be listed.</li>
            <li>• Untested home-canned items or partially eaten leftovers are strictly prohibited.</li>
          </ul>
        </div>

        <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#215C45]/10 text-[#215C45] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#16241E]">
            Automatic Pickup Deadline Enforcement
          </h2>
          <p className="text-sm text-[#52635B] leading-relaxed">
            Once a listing passes its donor-specified pickup deadline, the Reserve button is
            disabled platform-wide. Currently{' '}
            <strong className="text-[#16241E] tabular-nums">{expiredListings.length}</strong>{' '}
            expired demo listing(s) are locked for safety.
          </p>
          {expiredListings[0] && (
            <button
              onClick={() => openListing(expiredListings[0].id)}
              className="text-xs font-semibold text-[#215C45] hover:underline"
            >
              Inspect expired safety-lock demo ({expiredListings[0].title}) →
            </button>
          )}
        </div>

        <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#FAF8F2] border border-[#E6E2D6] text-[#16241E] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-[#D96B38]" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#16241E]">
            Recipient & Volunteer Inspection Checklist
          </h2>
          <ul className="text-sm text-[#52635B] space-y-2 leading-relaxed">
            <li>• Bring clean, insulated or airtight containers for cooked food collection.</li>
            <li>• Inspect seal integrity, aroma, and temperature before accepting food.</li>
            <li>• Consume hot or chilled rescued meals promptly within the safe window.</li>
          </ul>
        </div>
      </div>

      {/* Interactive Report Listing Form */}
      <div className="bg-white border border-[#E6E2D6] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D96B38]">
            <Flag className="w-4 h-4" />
            Community Moderation
          </div>
          <h2 className="font-display text-xl font-bold text-[#16241E]">
            Report a Listing or Safety Issue
          </h2>
          <p className="text-sm text-[#52635B] leading-relaxed">
            Notice missing allergen details, improper storage, or an unresponsive pickup counter?
            Submit a report directly to our Admin & Safety queue.
          </p>
        </div>

        <form onSubmit={handleReportSubmit} className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#16241E] mb-1">
                Select Listing
              </label>
              <select
                value={selectedListingId}
                onChange={(e) => setSelectedListingId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} — {l.donorName} ({l.location})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16241E] mb-1">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
              >
                <option>Quality or freshness concern</option>
                <option>Missing allergen information</option>
                <option>Incorrect storage temperature</option>
                <option>Pickup window issue</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#16241E] mb-1">Details *</label>
            <textarea
              rows={3}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide details so our Admin team can investigate..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#D96B38] hover:bg-[#c25a2b] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Submit Safety Report
          </button>
        </form>
      </div>

      {/* Explicit Disclaimer */}
      <div className="bg-[#FAF8F2] border border-[#E6E2D6] rounded-xl p-5 text-xs text-[#52635B] leading-relaxed">
        <strong className="text-[#16241E]">Food Safety Disclaimer:</strong> Last Plate operates as
        a community coordination platform connecting food donors with recipients and volunteers.
        While donors certify food safety checklists and preparation disclosures, Last Plate does not
        independently inspect, prepare, or guarantee the safety, nutritional quality, or allergen
        status of donated items. Recipients and NGOs are advised to visually inspect packaging and
        verify allergen disclosures upon pickup.
      </div>
    </div>
  );
};
