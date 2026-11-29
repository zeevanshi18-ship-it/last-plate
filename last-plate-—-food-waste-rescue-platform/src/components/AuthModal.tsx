import React, { useState } from 'react';
import { X, ShieldCheck, Building2, UserCheck, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JAIPUR_LOCATIONS } from '../data/seedData';
import { JaipurLocation, UserRole } from '../types';

export const AuthModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, loginAsDemoRole, loginWithEmail, registerUser } =
    useApp();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('rohan.recipient@lastplate.in');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('recipient');
  const [location, setLocation] = useState<JaipurLocation>('Malviya Nagar');
  const [organization, setOrganization] = useState('');

  if (!authModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(email);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    registerUser({ name, email, role, location, organization });
  };

  const demoRoles: {
    role: UserRole;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      role: 'donor',
      title: 'Donor Demo',
      subtitle: 'Ananya · Jaipur Roastery & Bakehouse',
      icon: Building2,
    },
    {
      role: 'recipient',
      title: 'Recipient Demo',
      subtitle: 'Rohan · MNIT Student Collective',
      icon: UserCheck,
    },
    {
      role: 'volunteer',
      title: 'NGO / Volunteer Demo',
      subtitle: 'Meera · Annapurna Seva Trust',
      icon: HeartHandshake,
    },
    {
      role: 'admin',
      title: 'Admin Demo',
      subtitle: 'Vikramaditya · Platform Safety',
      icon: ShieldCheck,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={closeAuthModal}
    >
      <div
        className="bg-white border border-[#E6E2D6] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D6] bg-[#FAF8F2]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#16241E]">
              {mode === 'login' ? 'Sign in to Last Plate' : 'Create your Last Plate account'}
            </h2>
            <p className="text-xs text-[#52635B]">
              Instant demo access or create a custom profile stored in your browser.
            </p>
          </div>
          <button
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#52635B] hover:text-[#16241E] hover:bg-[#EFECE3] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Email Login / Signup */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex gap-1 p-1 bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#16241E] shadow-xs'
                    : 'text-[#52635B] hover:text-[#16241E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-[#16241E] shadow-xs'
                    : 'text-[#52635B] hover:text-[#16241E]'
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#16241E] mb-1.5">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                  />
                </div>
                <p className="text-xs text-[#52635B]">
                  Try <span className="font-mono text-[#16241E]">ananya.donor@lastplate.in</span> or{' '}
                  <span className="font-mono text-[#16241E]">meera.ngo@lastplate.in</span>, or click
                  any demo role on the right.
                </p>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Continue with Email
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#16241E] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Kabir Verma"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16241E] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kabir@example.com"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#16241E] mb-1">Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
                    >
                      <option value="recipient">Recipient</option>
                      <option value="donor">Food Donor</option>
                      <option value="volunteer">Volunteer / NGO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#16241E] mb-1">
                      Neighborhood
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value as JaipurLocation)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg bg-white focus:outline-none focus:border-[#215C45]"
                    >
                      {JAIPUR_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16241E] mb-1">
                    Organization / Hostel / Cafe (optional)
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g., Green Leaf Cafe"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Create Account & Sign In
                </button>
              </form>
            )}
          </div>

          {/* Right: 1-Click Demo Role Switcher */}
          <div className="md:col-span-5 md:border-l md:border-[#E6E2D6] md:pl-6 space-y-2.5">
            <p className="text-xs font-semibold text-[#215C45]">1-Click Demo Accounts</p>
            <p className="text-xs text-[#52635B] mb-2">
              Switch instantaneously between platform personas:
            </p>
            <div className="space-y-2">
              {demoRoles.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => loginAsDemoRole(item.role)}
                    className="w-full text-left p-3 rounded-xl border border-[#E6E2D6] hover:border-[#215C45] hover:bg-[#FAF8F2] transition-all flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#C9E66B]/40 text-[#215C45] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#16241E]">{item.title}</p>
                      <p className="text-[11px] text-[#52635B] truncate">{item.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
