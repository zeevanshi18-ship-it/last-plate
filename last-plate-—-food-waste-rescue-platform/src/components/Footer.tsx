import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { navigate, resetDemoData } = useApp();

  return (
    <footer className="bg-[#16241E] text-[#FAF8F2] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#C9E66B] text-[#16241E] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8c2.2 0 4 1.8 4 4-2.2 0-4-1.8-4-4Z" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <span className="font-display text-xl font-bold tracking-tight">Last Plate</span>
            </div>
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              Good food deserves another chance. Last Plate connects restaurants, cafes, hostels,
              grocery stores, NGOs, and neighbors across Jaipur to rescue surplus meals before they
              go to waste.
            </p>
            <p className="text-xs text-[#C9E66B]">
              Jaipur Community Demo · Local browser persistence active
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Marketplace</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <button onClick={() => navigate('explore')} className="hover:text-white transition-colors">
                  Explore Food
                </button>
              </li>
              <li>
                <button onClick={() => navigate('donate')} className="hover:text-white transition-colors">
                  Donate Surplus
                </button>
              </li>
              <li>
                <button onClick={() => navigate('impact')} className="hover:text-white transition-colors">
                  Community Impact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <button onClick={() => navigate('dashboard')} className="hover:text-white transition-colors">
                  User Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navigate('messages')} className="hover:text-white transition-colors">
                  Messages
                </button>
              </li>
              <li>
                <button onClick={() => navigate('food-safety')} className="hover:text-white transition-colors">
                  Food Safety
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Demo Environment</h3>
            <p className="text-xs text-white/70 leading-relaxed">
              Explore all 4 user roles (Donor, Recipient, NGO/Volunteer, Admin) or restore the
              initial 22 Jaipur food listings at any time.
            </p>
            <button
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Last Plate Food Rescue Network. Demo Platform.</p>
          <p>
            Food safety notice: Donors provide preparation & allergen details; recipients should
            inspect items upon collection.
          </p>
        </div>
      </div>
    </footer>
  );
};
