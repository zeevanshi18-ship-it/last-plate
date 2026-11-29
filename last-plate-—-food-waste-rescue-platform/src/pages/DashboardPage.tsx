import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Edit3,
  Heart,
  History,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  ShieldCheck,
  Star,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { isListingExpired, useApp } from '../context/AppContext';
import { JAIPUR_LOCATIONS, MONTHLY_IMPACT_SERIES } from '../data/seedData';
import { DashboardTab, FoodListing, JaipurLocation, ReservationStatus, UserRole } from '../types';
import { FoodCard } from '../components/FoodCard';
import { FoodImage } from '../components/FoodImage';

const STATUS_STYLE: Record<ReservationStatus, string> = {
  Pending: 'bg-[#D96B38]/15 text-[#D96B38]',
  Confirmed: 'bg-[#215C45]/10 text-[#215C45]',
  'Ready for Pickup': 'bg-[#C9E66B]/45 text-[#16241E]',
  Collected: 'bg-[#215C45] text-white',
  Cancelled: 'bg-[#EFECE3] text-[#52635B]',
  Expired: 'bg-red-100 text-red-700',
};

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    users,
    listings,
    reservations,
    favorites,
    userNotifications,
    unreadNotificationsCount,
    unreadMessagesCount,
    reports,
    dashboardTab,
    setDashboardTab,
    navigate,
    openListing,
    openAuthModal,
    loginAsDemoRole,
    updateListing,
    deleteListing,
    updateReservationStatus,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    updateProfile,
    resolveReport,
    impactSummary,
  } = useApp();

  const [editingListing, setEditingListing] = useState<FoodListing | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPortions, setEditPortions] = useState(1);
  const [editEndTime, setEditEndTime] = useState('20:30');

  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name ?? '',
    organization: currentUser?.organization ?? '',
    location: (currentUser?.location ?? 'C-Scheme') as JaipurLocation,
    bio: currentUser?.bio ?? '',
  });

  React.useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name,
        organization: currentUser.organization ?? '',
        location: currentUser.location,
        bio: currentUser.bio,
      });
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <LayoutDashboard className="w-10 h-10 text-[#215C45] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#16241E]">
          Sign in to open your Dashboard
        </h1>
        <p className="text-sm text-[#52635B]">
          Access Donor, Recipient, NGO/Volunteer, or Admin workflows with 1-click demo login.
        </p>
        <button
          onClick={openAuthModal}
          className="px-5 py-2.5 bg-[#215C45] text-white text-sm font-semibold rounded-lg"
        >
          Sign In / Choose Demo Role
        </button>
      </div>
    );
  }

  const isDonorOrAdmin = currentUser.role === 'donor' || currentUser.role === 'admin';
  const isAdmin = currentUser.role === 'admin';

  const myListings = isAdmin
    ? listings
    : listings.filter((l) => l.donorId === currentUser.id);

  const incomingReservations = isAdmin
    ? reservations
    : reservations.filter((r) => r.donorId === currentUser.id);

  const myReservations =
    currentUser.role === 'admin'
      ? reservations
      : reservations.filter((r) => r.recipientId === currentUser.id);

  const favoriteListings = listings.filter((l) => favorites.includes(l.id));
  const completedPickups = myReservations.filter((r) => r.status === 'Collected');
  const pendingReservationsCount = myReservations.filter(
    (r) => r.status === 'Pending' || r.status === 'Confirmed' || r.status === 'Ready for Pickup'
  ).length;

  const navTabs: {
    id: DashboardTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'listings', label: isAdmin ? 'All Listings' : 'My Listings', icon: Package },
    {
      id: 'reservations',
      label: currentUser.role === 'volunteer' ? 'NGO Reservations' : 'My Reservations',
      icon: Truck,
      badge: pendingReservationsCount,
    },
    { id: 'donations', label: 'Donation History', icon: History },
    { id: 'pickups', label: 'Pickup History', icon: CheckCheck },
    { id: 'favorites', label: 'Favorites', icon: Heart, badge: favoriteListings.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessagesCount },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: 'Profile Settings', icon: User },
  ];

  if (isAdmin) {
    navTabs.push({
      id: 'admin',
      label: 'Admin Moderation',
      icon: ShieldCheck,
      badge: reports.filter((r) => r.status === 'Open').length,
    });
  }

  const startEditListing = (l: FoodListing) => {
    setEditingListing(l);
    setEditTitle(l.title);
    setEditPortions(l.availablePortions);
    setEditEndTime(l.pickupEndTime);
  };

  const saveEditListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    updateListing(editingListing.id, {
      title: editTitle.trim() || editingListing.title,
      availablePortions: Math.max(0, editPortions),
      pickupEndTime: editEndTime,
    });
    setEditingListing(null);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: profileForm.name.trim() || currentUser.name,
      organization: profileForm.organization.trim() || undefined,
      location: profileForm.location,
      bio: profileForm.bio.trim(),
    });
  };

  const maxMealsChart = Math.max(...MONTHLY_IMPACT_SERIES.map((m) => m.meals), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Role Switcher & Context Bar */}
      <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#215C45] text-[#C9E66B] font-display font-bold flex items-center justify-center shrink-0">
            {currentUser.avatarInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold text-[#16241E]">
                {currentUser.name}
              </h1>
              {currentUser.verified && (
                <ShieldCheck className="w-4 h-4 text-[#215C45]" aria-label="Verified user" />
              )}
            </div>
            <p className="text-xs text-[#52635B]">
              {currentUser.organization ? `${currentUser.organization} · ` : ''}
              Active Role:{' '}
              <strong className="text-[#215C45]">
                {currentUser.role === 'volunteer'
                  ? 'Volunteer / NGO'
                  : currentUser.role.toUpperCase()}
              </strong>{' '}
              · {currentUser.location}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#52635B] mr-1">Demo Role Switcher:</span>
          {(['donor', 'recipient', 'volunteer', 'admin'] as UserRole[]).map((role) => (
            <button
              key={role}
              onClick={() => loginAsDemoRole(role)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                currentUser.role === role
                  ? 'bg-[#215C45] text-white border-[#215C45]'
                  : 'bg-[#FAF8F2] text-[#52635B] border-[#E6E2D6] hover:text-[#16241E]'
              }`}
            >
              {role === 'volunteer'
                ? 'NGO / Volunteer'
                : role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sidebar + Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-[#E6E2D6] rounded-xl p-3 space-y-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = dashboardTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'messages') {
                    navigate('messages');
                  } else {
                    setDashboardTab(tab.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#215C45] text-white'
                    : 'text-[#16241E] hover:bg-[#FAF8F2]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C9E66B]' : 'text-[#215C45]'}`} />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`text-xs font-mono-num font-semibold px-1.5 py-0.5 rounded ${
                      active ? 'bg-white/20 text-white' : 'bg-[#FAF8F2] text-[#215C45]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[#E6E2D6]">
            <button
              onClick={() => navigate('donate')}
              className="w-full py-2.5 px-3 bg-[#C9E66B] hover:bg-[#bddc57] text-[#16241E] text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Donate New Surplus
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {dashboardTab === 'overview' && (
            <div className="space-y-6">
              {/* 7 Dashboard Metric Widgets */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Meals Rescued</p>
                  <p className="font-display text-2xl font-bold text-[#215C45] mt-1 tabular-nums">
                    {currentUser.mealsRescuedCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Food Donated</p>
                  <p className="font-display text-2xl font-bold text-[#16241E] mt-1 tabular-nums">
                    {currentUser.mealsDonatedCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Completed Pickups</p>
                  <p className="font-display text-2xl font-bold text-[#16241E] mt-1 tabular-nums">
                    {currentUser.pickupsCompleted}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Impact Score</p>
                  <p className="font-display text-2xl font-bold text-[#D96B38] mt-1 tabular-nums">
                    {currentUser.impactScore}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Active Marketplace</p>
                  <p className="font-display text-xl font-bold text-[#16241E] mt-1 tabular-nums">
                    {impactSummary.activeListingsCount} listings
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4">
                  <p className="text-xs text-[#52635B]">Pending Pickups</p>
                  <p className="font-display text-xl font-bold text-[#D96B38] mt-1 tabular-nums">
                    {pendingReservationsCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 col-span-2">
                  <p className="text-xs text-[#52635B]">Community Food Collected / Saved</p>
                  <p className="font-display text-xl font-bold text-[#215C45] mt-1 tabular-nums">
                    {impactSummary.kgFoodSaved.toLocaleString()} kg ·{' '}
                    {impactSummary.co2PreventedKg.toLocaleString()} kg CO₂ avoided
                  </p>
                </div>
              </div>

              {/* Monthly Donations & Meals Rescued Chart */}
              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#16241E]">
                      Monthly Donations & Meals Rescued
                    </h2>
                    <p className="text-xs text-[#52635B]">
                      6-month rescue volume (sample historical + live activity)
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('impact')}
                    className="text-xs font-semibold text-[#215C45] hover:underline"
                  >
                    Full Impact Analytics →
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-3 items-end h-44 pt-2">
                  {MONTHLY_IMPACT_SERIES.map((item) => {
                    const heightPct = Math.max(12, Math.round((item.meals / maxMealsChart) * 100));
                    return (
                      <div
                        key={item.month}
                        className="flex flex-col items-center gap-1.5 h-full justify-end"
                      >
                        <span className="text-[11px] font-mono-num font-semibold text-[#16241E]">
                          {item.meals}
                        </span>
                        <div className="w-full max-w-[44px] h-28 bg-[#FAF8F2] border border-[#E6E2D6] rounded-t-md flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#215C45] rounded-t-sm"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#52635B]">
                          {item.month} · {item.donations}d
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Role Quick Action Panel */}
              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#16241E]">
                    {isDonorOrAdmin
                      ? 'Manage incoming reservations & active food batches'
                      : 'Ready to rescue surplus food near you?'}
                  </h3>
                  <p className="text-xs text-[#52635B] mt-1">
                    {isDonorOrAdmin
                      ? `You currently manage ${myListings.length} listing(s) and ${incomingReservations.length} reservation request(s).`
                      : `You have ${pendingReservationsCount} active reservation(s) and ${favoriteListings.length} saved favorite(s).`}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() =>
                      setDashboardTab(isDonorOrAdmin ? 'listings' : 'reservations')
                    }
                    className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg hover:bg-[#184433]"
                  >
                    {isDonorOrAdmin ? 'Manage Listings' : 'View Reservations'}
                  </button>
                  <button
                    onClick={() => navigate('explore')}
                    className="px-4 py-2 border border-[#E6E2D6] text-xs font-semibold text-[#16241E] rounded-lg hover:bg-[#FAF8F2]"
                  >
                    Explore Marketplace
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MY LISTINGS & DONOR RESERVATION CONTROLS */}
          {dashboardTab === 'listings' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#16241E]">
                      {isAdmin ? 'All Platform Food Listings' : 'My Donated Food Listings'}
                    </h2>
                    <p className="text-xs text-[#52635B]">
                      Edit portions, adjust pickup deadlines, or remove completed listings.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('donate')}
                    className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg hover:bg-[#184433]"
                  >
                    + New Donation
                  </button>
                </div>

                {editingListing && (
                  <form
                    onSubmit={saveEditListing}
                    className="p-4 bg-[#FAF8F2] border border-[#215C45]/40 rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#215C45]">
                        Editing: {editingListing.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingListing(null)}
                        className="text-xs text-[#52635B] hover:text-[#16241E]"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-[#E6E2D6] rounded-lg"
                      />
                      <input
                        type="number"
                        min={0}
                        value={editPortions}
                        onChange={(e) => setEditPortions(Number(e.target.value))}
                        className="px-3 py-2 text-xs bg-white border border-[#E6E2D6] rounded-lg tabular-nums"
                      />
                      <input
                        type="time"
                        value={editEndTime}
                        onChange={(e) => setEditEndTime(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-[#E6E2D6] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg"
                    >
                      Save Changes
                    </button>
                  </form>
                )}

                {myListings.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#52635B] space-y-3">
                    <p>You haven’t published any food listings under this account yet.</p>
                    <button
                      onClick={() => navigate('donate')}
                      className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg"
                    >
                      Create First Listing
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E6E2D6]">
                    {myListings.map((l) => {
                      const expired = isListingExpired(l);
                      return (
                        <div
                          key={l.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                              <FoodImage
                                src={l.imageUrl}
                                alt={l.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <button
                                onClick={() => openListing(l.id)}
                                className="text-sm font-semibold text-[#16241E] hover:text-[#215C45] truncate block text-left"
                              >
                                {l.title}
                              </button>
                              <p className="text-xs text-[#52635B] tabular-nums">
                                {l.location} · {l.availablePortions}/{l.totalPortions} left ·{' '}
                                {l.pickupStartTime}–{l.pickupEndTime}
                                {expired ? ' · Expired' : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => startEditListing(l)}
                              className="px-3 py-1.5 text-xs font-medium border border-[#E6E2D6] rounded-lg hover:bg-[#FAF8F2] inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => deleteListing(l.id)}
                              className="px-3 py-1.5 text-xs font-medium border border-red-200 text-red-700 rounded-lg hover:bg-red-50 inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Incoming Reservation Requests for Donor */}
              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#16241E]">
                  Incoming Pickup Requests ({incomingReservations.length})
                </h3>
                {incomingReservations.length === 0 ? (
                  <p className="text-sm text-[#52635B]">No incoming reservations yet.</p>
                ) : (
                  <div className="divide-y divide-[#E6E2D6]">
                    {incomingReservations.map((res) => (
                      <div
                        key={res.id}
                        className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num text-xs font-bold text-[#215C45]">
                              {res.pickupCode}
                            </span>
                            <span className="text-sm font-semibold text-[#16241E]">
                              {res.listingTitle}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                STATUS_STYLE[res.status]
                              }`}
                            >
                              {res.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#52635B] mt-0.5 tabular-nums">
                            {res.recipientName} ({res.recipientRole}) · {res.portionsReserved}{' '}
                            portion(s) · Window {res.pickupWindow}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {res.status === 'Pending' && (
                            <button
                              onClick={() => updateReservationStatus(res.id, 'Confirmed')}
                              className="px-3 py-1.5 text-xs font-semibold bg-[#215C45] text-white rounded-lg inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accept
                            </button>
                          )}
                          {(res.status === 'Pending' || res.status === 'Confirmed') && (
                            <button
                              onClick={() => updateReservationStatus(res.id, 'Ready for Pickup')}
                              className="px-3 py-1.5 text-xs font-semibold bg-[#C9E66B] text-[#16241E] rounded-lg"
                            >
                              Mark Ready
                            </button>
                          )}
                          {res.status !== 'Collected' &&
                            res.status !== 'Cancelled' &&
                            res.status !== 'Expired' && (
                              <>
                                <button
                                  onClick={() => updateReservationStatus(res.id, 'Collected')}
                                  className="px-3 py-1.5 text-xs font-semibold bg-[#16241E] text-white rounded-lg"
                                >
                                  Mark Collected
                                </button>
                                <button
                                  onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                                  className="px-3 py-1.5 text-xs font-medium border border-red-200 text-red-700 rounded-lg inline-flex items-center gap-1"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MY RESERVATIONS */}
          {dashboardTab === 'reservations' && (
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#16241E]">
                    {currentUser.role === 'volunteer'
                      ? 'NGO Collection & Distribution Queue'
                      : 'My Food Reservations'}
                  </h2>
                  <p className="text-xs text-[#52635B]">
                    Show your pickup code at the donor counter before the deadline expires.
                  </p>
                </div>
                <button
                  onClick={() => navigate('explore')}
                  className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg"
                >
                  Find More Food
                </button>
              </div>

              {myReservations.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#52635B] space-y-3">
                  <p>No active reservations yet.</p>
                  <button
                    onClick={() => navigate('explore')}
                    className="px-4 py-2 bg-[#215C45] text-white text-xs font-semibold rounded-lg"
                  >
                    Browse Surplus Food
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#E6E2D6]">
                  {myReservations.map((res) => (
                    <div
                      key={res.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0">
                          <FoodImage
                            src={res.listingImage}
                            alt={res.listingTitle}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-num text-xs font-bold text-[#215C45]">
                              {res.pickupCode}
                            </span>
                            <button
                              onClick={() => openListing(res.listingId)}
                              className="text-sm font-bold text-[#16241E] hover:text-[#215C45]"
                            >
                              {res.listingTitle}
                            </button>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                STATUS_STYLE[res.status]
                              }`}
                            >
                              {res.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#52635B] mt-1 tabular-nums">
                            {res.donorName} · {res.portionsReserved} portion(s) ·{' '}
                            {res.pickupWindow} · {res.location}
                          </p>
                          <p className="text-xs text-[#52635B]">{res.address}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 shrink-0">
                        {res.status !== 'Collected' &&
                          res.status !== 'Cancelled' &&
                          res.status !== 'Expired' && (
                            <>
                              {currentUser.role === 'volunteer' && (
                                <button
                                  onClick={() => updateReservationStatus(res.id, 'Collected')}
                                  className="px-3 py-1.5 text-xs font-semibold bg-[#215C45] text-white rounded-lg"
                                >
                                  Confirm Collected
                                </button>
                              )}
                              <button
                                onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                                className="px-3 py-1.5 text-xs font-medium border border-red-200 text-red-700 rounded-lg hover:bg-red-50"
                              >
                                Cancel Reservation
                              </button>
                            </>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DONATION HISTORY */}
          {dashboardTab === 'donations' && (
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#16241E]">Donation History</h2>
              {myListings.length === 0 ? (
                <p className="text-sm text-[#52635B]">
                  No past donations recorded for this account yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E6E2D6] text-xs text-[#52635B]">
                        <th className="py-2.5 pr-4 font-medium">Food Item</th>
                        <th className="py-2.5 pr-4 font-medium">Category</th>
                        <th className="py-2.5 pr-4 font-medium">Location</th>
                        <th className="py-2.5 pr-4 font-medium text-right">Shared</th>
                        <th className="py-2.5 font-medium text-right">Remaining</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E2D6]">
                      {myListings.map((l) => (
                        <tr key={l.id} className="hover:bg-[#FAF8F2]">
                          <td className="py-3 pr-4 font-semibold text-[#16241E]">{l.title}</td>
                          <td className="py-3 pr-4 text-xs text-[#52635B]">{l.category}</td>
                          <td className="py-3 pr-4 text-xs text-[#52635B]">{l.location}</td>
                          <td className="py-3 pr-4 text-right font-mono-num">{l.totalPortions}</td>
                          <td className="py-3 text-right font-mono-num text-[#215C45] font-semibold">
                            {l.availablePortions}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PICKUP HISTORY */}
          {dashboardTab === 'pickups' && (
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#16241E]">
                Completed Pickup History ({completedPickups.length})
              </h2>
              {completedPickups.length === 0 ? (
                <p className="text-sm text-[#52635B]">
                  Completed pickups will appear here once collected.
                </p>
              ) : (
                <div className="divide-y divide-[#E6E2D6]">
                  {completedPickups.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#16241E]">
                          {p.listingTitle} ·{' '}
                          <span className="font-mono-num text-xs text-[#215C45]">
                            {p.pickupCode}
                          </span>
                        </p>
                        <p className="text-xs text-[#52635B]">
                          {p.donorName} · {p.location} · {p.portionsReserved} portion(s)
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#215C45]">Collected</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FAVORITES */}
          {dashboardTab === 'favorites' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#16241E]">
                Saved Favorites ({favoriteListings.length})
              </h2>
              {favoriteListings.length === 0 ? (
                <div className="bg-white border border-[#E6E2D6] rounded-xl p-8 text-center text-sm text-[#52635B]">
                  Tap the heart icon on any food listing to save it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {favoriteListings.map((l) => (
                    <FoodCard key={l.id} listing={l} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {dashboardTab === 'notifications' && (
            <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#16241E]">
                  Notification Center ({unreadNotificationsCount} unread)
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={markAllNotificationsRead}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#E6E2D6] rounded-lg hover:bg-[#FAF8F2]"
                  >
                    Mark All Read
                  </button>
                  <button
                    onClick={clearNotifications}
                    className="px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {userNotifications.length === 0 ? (
                <p className="text-sm text-[#52635B] py-6 text-center">No notifications.</p>
              ) : (
                <div className="divide-y divide-[#E6E2D6]">
                  {userNotifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.listingId) openListing(n.listingId);
                        else if (n.actionPage) navigate(n.actionPage, { tab: n.actionTab });
                      }}
                      className={`py-3.5 px-3 rounded-lg cursor-pointer transition-colors flex items-start justify-between gap-3 ${
                        !n.read ? 'bg-[#C9E66B]/20' : 'hover:bg-[#FAF8F2]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#16241E]">{n.title}</p>
                        <p className="text-xs text-[#52635B] mt-0.5">{n.body}</p>
                        <p className="text-[11px] text-[#52635B] mt-1 tabular-nums">
                          {new Date(n.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {!n.read && (
                        <span className="text-xs font-semibold text-[#215C45] shrink-0">
                          Unread
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE SETTINGS */}
          {dashboardTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#215C45] text-[#C9E66B] font-display text-xl font-bold flex items-center justify-center">
                    {currentUser.avatarInitials}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#16241E]">
                      {currentUser.name}
                    </h2>
                    <p className="text-xs text-[#52635B]">
                      {currentUser.role.toUpperCase()} · Member since {currentUser.memberSince}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="p-3 bg-[#FAF8F2] rounded-lg">
                    <p className="text-[#52635B]">Rating</p>
                    <p className="font-bold text-[#16241E] text-sm mt-0.5 flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#D96B38] text-[#D96B38]" />
                      {currentUser.rating.toFixed(1)} ({currentUser.reviewCount})
                    </p>
                  </div>
                  <div className="p-3 bg-[#FAF8F2] rounded-lg">
                    <p className="text-[#52635B]">Impact Score</p>
                    <p className="font-bold text-[#215C45] text-sm mt-0.5 tabular-nums">
                      {currentUser.impactScore} pts
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#52635B] leading-relaxed">{currentUser.bio}</p>
              </div>

              <form
                onSubmit={handleProfileSave}
                className="lg:col-span-7 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-[#16241E]">
                  Edit Profile Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#16241E] mb-1">Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#16241E] mb-1">
                      Neighborhood
                    </label>
                    <select
                      value={profileForm.location}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          location: e.target.value as JaipurLocation,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg bg-white"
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
                  <label className="block text-xs font-semibold text-[#16241E] mb-1">
                    Organization / Hostel / NGO
                  </label>
                  <input
                    type="text"
                    value={profileForm.organization}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, organization: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16241E] mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D6] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg"
                >
                  Save Profile
                </button>
              </form>
            </div>
          )}

          {/* ADMIN MODERATION */}
          {dashboardTab === 'admin' && isAdmin && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#16241E]">
                  Reported Listings Moderation ({reports.length})
                </h2>
                {reports.length === 0 ? (
                  <p className="text-sm text-[#52635B]">No safety reports filed.</p>
                ) : (
                  <div className="divide-y divide-[#E6E2D6]">
                    {reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#16241E]">
                            {rep.listingTitle} ·{' '}
                            <span className="text-xs text-[#D96B38]">{rep.reason}</span>
                          </p>
                          <p className="text-xs text-[#52635B]">
                            Reported by {rep.reportedBy} · Status: <strong>{rep.status}</strong>
                          </p>
                          <p className="text-xs text-[#52635B] mt-1">{rep.details}</p>
                        </div>
                        {rep.status === 'Open' && (
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => resolveReport(rep.id, 'Resolved')}
                              className="px-3 py-1.5 text-xs font-semibold bg-[#215C45] text-white rounded-lg"
                            >
                              Mark Resolved
                            </button>
                            <button
                              onClick={() => resolveReport(rep.id, 'Dismissed')}
                              className="px-3 py-1.5 text-xs font-medium border border-[#E6E2D6] rounded-lg"
                            >
                              Dismiss
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#16241E]">
                  Registered Platform Accounts ({Object.keys(users).length})
                </h3>
                <div className="divide-y divide-[#E6E2D6] text-sm">
                  {Object.values(users).map((u) => (
                    <div key={u.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-[#16241E]">
                          {u.name} <span className="text-xs text-[#52635B]">({u.role})</span>
                        </p>
                        <p className="text-xs text-[#52635B]">
                          {u.email} · {u.location}
                        </p>
                      </div>
                      <span className="text-xs font-mono-num text-[#215C45] font-semibold">
                        {u.impactScore} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
