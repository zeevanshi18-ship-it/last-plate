import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_IMPACT,
  DEMO_CONVERSATIONS,
  DEMO_LISTINGS,
  DEMO_NOTIFICATIONS,
  DEMO_REPORTS,
  DEMO_RESERVATIONS,
  DEMO_REVIEWS,
  DEMO_USERS,
  FOOD_CATEGORIES,
} from '../data/seedData';
import {
  AppPage,
  Conversation,
  DashboardTab,
  FoodCategory,
  FoodListing,
  JaipurLocation,
  NotificationItem,
  ReportedListing,
  Reservation,
  ReservationStatus,
  Review,
  ToastMessage,
  UserProfile,
  UserRole,
} from '../types';

const STORAGE_KEY = 'lastplate_platform_v1';

interface PersistedState {
  currentUserId: string | null;
  users: Record<string, UserProfile>;
  listings: FoodListing[];
  reservations: Reservation[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  favorites: string[];
  reports: ReportedListing[];
  reviews: Review[];
}

function getSeededState(): PersistedState {
  return {
    currentUserId: 'user-recipient',
    users: structuredClone(DEMO_USERS),
    listings: structuredClone(DEMO_LISTINGS),
    reservations: structuredClone(DEMO_RESERVATIONS),
    conversations: structuredClone(DEMO_CONVERSATIONS),
    notifications: structuredClone(DEMO_NOTIFICATIONS),
    favorites: ['lp-101', 'lp-103', 'lp-110'],
    reports: structuredClone(DEMO_REPORTS),
    reviews: structuredClone(DEMO_REVIEWS),
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getSeededState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const seed = getSeededState();
    return {
      currentUserId: parsed.currentUserId !== undefined ? parsed.currentUserId : seed.currentUserId,
      users: parsed.users && Object.keys(parsed.users).length > 0 ? parsed.users : seed.users,
      listings: Array.isArray(parsed.listings) && parsed.listings.length > 0 ? parsed.listings : seed.listings,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : seed.reservations,
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : seed.conversations,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : seed.notifications,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : seed.favorites,
      reports: Array.isArray(parsed.reports) ? parsed.reports : seed.reports,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : seed.reviews,
    };
  } catch {
    return getSeededState();
  }
}

export function isListingExpired(listing: FoodListing): boolean {
  return new Date(listing.expiresAt).getTime() <= Date.now();
}

export function getTimeRemainingLabel(expiresAt: string): string {
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

interface NewListingInput {
  title: string;
  category: FoodCategory;
  description: string;
  imageUrl: string;
  quantityLabel: string;
  totalPortions: number;
  foodType: 'Veg' | 'Non-Veg';
  preparedAt: string;
  pickupDate: string;
  pickupStartTime: string;
  pickupEndTime: string;
  location: JaipurLocation;
  address: string;
  donorName: string;
  donorType: FoodListing['donorType'];
  ingredients: string[];
  allergens: string[];
  storageConditions: string;
  pickupInstructions: string;
}

interface ImpactSummary {
  totalMealsRescued: number;
  kgFoodSaved: number;
  successfulPickups: number;
  totalDonors: number;
  totalVolunteers: number;
  activeListingsCount: number;
  co2PreventedKg: number;
  categoryBreakdown: { category: FoodCategory; count: number; portions: number }[];
}

interface AppContextValue {
  currentPage: AppPage;
  dashboardTab: DashboardTab;
  selectedListingId: string | null;
  activeConversationId: string | null;
  authModalOpen: boolean;
  explorePresetLocation: JaipurLocation | 'All';
  explorePresetCategory: FoodCategory | 'All';
  currentUser: UserProfile | null;
  users: Record<string, UserProfile>;
  listings: FoodListing[];
  reservations: Reservation[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  userNotifications: NotificationItem[];
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  favorites: string[];
  reports: ReportedListing[];
  reviews: Review[];
  toasts: ToastMessage[];
  impactSummary: ImpactSummary;

  navigate: (page: AppPage, options?: { tab?: DashboardTab; location?: JaipurLocation | 'All'; category?: FoodCategory | 'All' }) => void;
  setDashboardTab: (tab: DashboardTab) => void;
  openListing: (listingId: string) => void;
  closeListing: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setActiveConversationId: (id: string | null) => void;

  loginAsDemoRole: (role: UserRole) => void;
  loginWithEmail: (email: string) => boolean;
  registerUser: (data: { name: string; email: string; role: UserRole; location: JaipurLocation; organization?: string }) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  resetDemoData: () => void;

  createListing: (input: NewListingInput) => FoodListing;
  updateListing: (id: string, updates: Partial<FoodListing>) => void;
  deleteListing: (id: string) => void;
  toggleFavorite: (listingId: string) => void;

  createReservation: (listingId: string, portions: number, notes?: string, reminderEnabled?: boolean) => { ok: boolean; reservation?: Reservation; error?: string };
  updateReservationStatus: (reservationId: string, nextStatus: ReservationStatus) => void;

  startConversationWithDonor: (listing: FoodListing) => void;
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  reportListing: (listingId: string, reason: string, details: string) => void;
  resolveReport: (reportId: string, status: 'Resolved' | 'Dismissed') => void;
  submitReview: (listingId: string, rating: number, comment: string) => void;

  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [explorePresetLocation, setExplorePresetLocation] = useState<JaipurLocation | 'All'>('All');
  const [explorePresetCategory, setExplorePresetCategory] = useState<FoodCategory | 'All'>('All');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users[state.currentUserId] ?? null;
  }, [state.currentUserId, state.users]);

  const navigate = useCallback(
    (
      page: AppPage,
      options?: { tab?: DashboardTab; location?: JaipurLocation | 'All'; category?: FoodCategory | 'All' }
    ) => {
      setCurrentPage(page);
      if (options?.tab) setDashboardTab(options.tab);
      if (options?.location !== undefined) setExplorePresetLocation(options.location);
      if (options?.category !== undefined) setExplorePresetCategory(options.category);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const openListing = useCallback((listingId: string) => {
    setSelectedListingId(listingId);
  }, []);

  const closeListing = useCallback(() => {
    setSelectedListingId(null);
  }, []);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const loginAsDemoRole = useCallback(
    (role: UserRole) => {
      const targetId =
        role === 'donor'
          ? 'user-donor'
          : role === 'volunteer'
          ? 'user-volunteer'
          : role === 'admin'
          ? 'user-admin'
          : 'user-recipient';
      setState((prev) => ({
        ...prev,
        currentUserId: targetId,
      }));
      setAuthModalOpen(false);
      const userName = state.users[targetId]?.name ?? role;
      addToast({
        type: 'success',
        title: `Signed in as ${userName}`,
        description: `Active role: ${role === 'volunteer' ? 'Volunteer / NGO' : role.charAt(0).toUpperCase() + role.slice(1)}`,
      });
    },
    [addToast, state.users]
  );

  const loginWithEmail = useCallback(
    (email: string) => {
      const matched = Object.values(state.users).find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!matched) {
        addToast({
          type: 'error',
          title: 'Account not found',
          description: 'Use one of the quick demo accounts or create a new account.',
        });
        return false;
      }
      setState((prev) => ({ ...prev, currentUserId: matched.id }));
      setAuthModalOpen(false);
      addToast({ type: 'success', title: `Welcome back, ${matched.name}` });
      return true;
    },
    [addToast, state.users]
  );

  const registerUser = useCallback(
    (data: { name: string; email: string; role: UserRole; location: JaipurLocation; organization?: string }) => {
      const id = `user-${Date.now()}`;
      const initials = data.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const newUser: UserProfile = {
        id,
        name: data.name.trim(),
        email: data.email.trim(),
        role: data.role,
        organization: data.organization?.trim() || undefined,
        location: data.location,
        bio: `Community ${data.role} active in ${data.location}, Jaipur.`,
        avatarUrl: '',
        avatarInitials: initials || 'LP',
        memberSince: 'November 2026',
        verified: false,
        rating: 5.0,
        reviewCount: 0,
        impactScore: 50,
        mealsRescuedCount: 0,
        mealsDonatedCount: 0,
        pickupsCompleted: 0,
        isDemo: false,
      };
      setState((prev) => ({
        ...prev,
        users: { ...prev.users, [id]: newUser },
        currentUserId: id,
      }));
      setAuthModalOpen(false);
      addToast({ type: 'success', title: 'Account created', description: `Signed in as ${newUser.name}` });
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    if (currentPage === 'dashboard' || currentPage === 'messages' || currentPage === 'profile') {
      setCurrentPage('home');
    }
    addToast({ type: 'info', title: 'Signed out' });
  }, [addToast, currentPage]);

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      if (!state.currentUserId) return;
      const uid = state.currentUserId;
      setState((prev) => ({
        ...prev,
        users: {
          ...prev.users,
          [uid]: {
            ...prev.users[uid],
            ...updates,
          },
        },
      }));
      addToast({ type: 'success', title: 'Profile updated' });
    },
    [addToast, state.currentUserId]
  );

  const resetDemoData = useCallback(() => {
    const fresh = getSeededState();
    setState(fresh);
    setSelectedListingId(null);
    setActiveConversationId(null);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    addToast({
      type: 'info',
      title: 'Demo data reset',
      description: 'Restored all 22 Jaipur listings, reservations, chats, and impact metrics.',
    });
  }, [addToast]);

  const createListing = useCallback(
    (input: NewListingInput) => {
      const donorId = currentUser?.id ?? 'user-donor';
      const pickupEndIso = new Date(`${input.pickupDate}T${input.pickupEndTime}:00`).toISOString();
      const newListing: FoodListing = {
        id: `lp-${Date.now().toString().slice(-5)}`,
        title: input.title.trim(),
        category: input.category,
        description: input.description.trim(),
        imageUrl: input.imageUrl,
        quantityLabel: input.quantityLabel.trim() || `${input.totalPortions} portions`,
        totalPortions: input.totalPortions,
        availablePortions: input.totalPortions,
        foodType: input.foodType,
        preparedAt: input.preparedAt,
        pickupDate: input.pickupDate,
        pickupStartTime: input.pickupStartTime,
        pickupEndTime: input.pickupEndTime,
        expiresAt: pickupEndIso,
        location: input.location,
        address: input.address.trim(),
        distanceKm: Number((0.7 + Math.random() * 3.8).toFixed(1)),
        donorId,
        donorName: input.donorName.trim(),
        donorType: input.donorType,
        donorRating: currentUser?.rating ?? 4.9,
        donorVerified: currentUser?.verified ?? true,
        ingredients: input.ingredients,
        allergens: input.allergens.length > 0 ? input.allergens : ['None disclosed'],
        storageConditions: input.storageConditions.trim(),
        pickupInstructions: input.pickupInstructions.trim(),
        priceLabel: 'Free Donation',
        featured: true,
        createdAt: new Date().toISOString(),
        isDemo: false,
      };

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        userId: 'all',
        type: 'new_donation',
        title: `New food rescue in ${newListing.location}`,
        body: `${newListing.donorName} shared ${newListing.totalPortions} portions of ${newListing.title}.`,
        timestamp: new Date().toISOString(),
        read: false,
        actionPage: 'explore',
        listingId: newListing.id,
      };

      setState((prev) => {
        const updatedUsers = { ...prev.users };
        if (updatedUsers[donorId]) {
          updatedUsers[donorId] = {
            ...updatedUsers[donorId],
            mealsDonatedCount: updatedUsers[donorId].mealsDonatedCount + newListing.totalPortions,
            impactScore: updatedUsers[donorId].impactScore + newListing.totalPortions * 2,
          };
        }
        return {
          ...prev,
          users: updatedUsers,
          listings: [newListing, ...prev.listings],
          notifications: [notif, ...prev.notifications],
        };
      });

      addToast({
        type: 'success',
        title: 'Food listing published',
        description: `${newListing.title} is now live in Explore Food.`,
      });
      return newListing;
    },
    [addToast, currentUser]
  );

  const updateListing = useCallback(
    (id: string, updates: Partial<FoodListing>) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      }));
      addToast({ type: 'success', title: 'Listing updated' });
    },
    [addToast]
  );

  const deleteListing = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.filter((item) => item.id !== id),
        favorites: prev.favorites.filter((fid) => fid !== id),
      }));
      if (selectedListingId === id) setSelectedListingId(null);
      addToast({ type: 'info', title: 'Listing removed' });
    },
    [addToast, selectedListingId]
  );

  const toggleFavorite = useCallback(
    (listingId: string) => {
      const exists = state.favorites.includes(listingId);
      setState((prev) => ({
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== listingId)
          : [...prev.favorites, listingId],
      }));
      addToast({
        type: 'info',
        title: exists ? 'Removed from favorites' : 'Saved to favorites',
      });
    },
    [addToast, state.favorites]
  );

  const createReservation = useCallback(
    (listingId: string, portions: number, notes?: string, reminderEnabled = true) => {
      if (!currentUser) {
        setAuthModalOpen(true);
        return { ok: false, error: 'Please sign in to reserve food.' };
      }
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) return { ok: false, error: 'Listing not found.' };
      if (isListingExpired(listing)) {
        addToast({
          type: 'error',
          title: 'Listing expired',
          description: 'Expired listings cannot be reserved for food safety.',
        });
        return { ok: false, error: 'This listing has passed its pickup deadline.' };
      }
      if (portions < 1 || portions > listing.availablePortions) {
        addToast({
          type: 'error',
          title: 'Invalid portion count',
          description: `Only ${listing.availablePortions} portions are available.`,
        });
        return { ok: false, error: `Only ${listing.availablePortions} portions available.` };
      }

      const code = `LP-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowIso = new Date().toISOString();
      const reservation: Reservation = {
        id: `res-${Date.now().toString().slice(-6)}`,
        listingId: listing.id,
        listingTitle: listing.title,
        listingImage: listing.imageUrl,
        listingCategory: listing.category,
        donorId: listing.donorId,
        donorName: listing.donorName,
        recipientId: currentUser.id,
        recipientName: currentUser.name,
        recipientRole: currentUser.role,
        portionsReserved: portions,
        pickupCode: code,
        pickupWindow: `${listing.pickupStartTime} – ${listing.pickupEndTime}`,
        pickupDate: listing.pickupDate,
        location: listing.location,
        address: listing.address,
        status: 'Confirmed',
        notes: notes?.trim(),
        reminderEnabled,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const recipientNotif: NotificationItem = {
        id: `notif-r-${Date.now()}`,
        userId: currentUser.id,
        type: 'reservation_confirmed',
        title: `Reservation Confirmed · ${code}`,
        body: `Reserved ${portions} portion(s) of ${listing.title} from ${listing.donorName}.`,
        timestamp: nowIso,
        read: false,
        actionPage: 'dashboard',
        actionTab: 'reservations',
      };

      const donorNotif: NotificationItem = {
        id: `notif-d-${Date.now() + 1}`,
        userId: listing.donorId,
        type: 'pickup_reminder',
        title: `Portions reserved (${code})`,
        body: `${currentUser.name} reserved ${portions} portion(s) of ${listing.title}.`,
        timestamp: nowIso,
        read: false,
        actionPage: 'dashboard',
        actionTab: 'listings',
      };

      setState((prev) => {
        const updatedListings = prev.listings.map((l) =>
          l.id === listing.id
            ? { ...l, availablePortions: Math.max(0, l.availablePortions - portions) }
            : l
        );
        const updatedUsers = { ...prev.users };
        if (updatedUsers[currentUser.id]) {
          updatedUsers[currentUser.id] = {
            ...updatedUsers[currentUser.id],
            mealsRescuedCount: updatedUsers[currentUser.id].mealsRescuedCount + portions,
            impactScore: updatedUsers[currentUser.id].impactScore + portions * 5,
          };
        }
        return {
          ...prev,
          listings: updatedListings,
          users: updatedUsers,
          reservations: [reservation, ...prev.reservations],
          notifications: [recipientNotif, donorNotif, ...prev.notifications],
        };
      });

      addToast({
        type: 'success',
        title: `Reserved ${portions} portion${portions > 1 ? 's' : ''}`,
        description: `Pickup code ${code} · ${listing.pickupStartTime}–${listing.pickupEndTime}`,
      });
      return { ok: true, reservation };
    },
    [addToast, currentUser, state.listings]
  );

  const updateReservationStatus = useCallback(
    (reservationId: string, nextStatus: ReservationStatus) => {
      const target = state.reservations.find((r) => r.id === reservationId);
      if (!target || target.status === nextStatus) return;

      const wasRestorable =
        target.status !== 'Cancelled' && target.status !== 'Expired' && target.status !== 'Collected';
      const shouldRestorePortions =
        wasRestorable && (nextStatus === 'Cancelled' || nextStatus === 'Expired');

      const nowIso = new Date().toISOString();
      const statusNotif: NotificationItem = {
        id: `notif-s-${Date.now()}`,
        userId: target.recipientId,
        type: nextStatus === 'Collected' ? 'collection_complete' : 'reservation_status',
        title: `${target.listingTitle} · ${nextStatus}`,
        body: `Pickup ${target.pickupCode} updated to ${nextStatus} by ${target.donorName}.`,
        timestamp: nowIso,
        read: false,
        actionPage: 'dashboard',
        actionTab: 'reservations',
      };

      setState((prev) => {
        const updatedReservations = prev.reservations.map((r) =>
          r.id === reservationId ? { ...r, status: nextStatus, updatedAt: nowIso } : r
        );
        const updatedListings = shouldRestorePortions
          ? prev.listings.map((l) =>
              l.id === target.listingId
                ? {
                    ...l,
                    availablePortions: Math.min(
                      l.totalPortions,
                      l.availablePortions + target.portionsReserved
                    ),
                  }
                : l
            )
          : prev.listings;

        const updatedUsers = { ...prev.users };
        if (nextStatus === 'Collected' && updatedUsers[target.recipientId]) {
          updatedUsers[target.recipientId] = {
            ...updatedUsers[target.recipientId],
            pickupsCompleted: updatedUsers[target.recipientId].pickupsCompleted + 1,
            impactScore: updatedUsers[target.recipientId].impactScore + 15,
          };
        }

        return {
          ...prev,
          reservations: updatedReservations,
          listings: updatedListings,
          users: updatedUsers,
          notifications: [statusNotif, ...prev.notifications],
        };
      });

      addToast({
        type: nextStatus === 'Cancelled' ? 'warning' : 'success',
        title: `Reservation ${nextStatus}`,
        description: shouldRestorePortions
          ? `${target.portionsReserved} portion(s) returned to marketplace.`
          : `Pickup code ${target.pickupCode} updated.`,
      });
    },
    [addToast, state.reservations]
  );

  const startConversationWithDonor = useCallback(
    (listing: FoodListing) => {
      if (!currentUser) {
        setAuthModalOpen(true);
        return;
      }
      const existing = state.conversations.find(
        (c) =>
          c.listingId === listing.id &&
          c.participantIds.includes(currentUser.id) &&
          c.participantIds.includes(listing.donorId)
      );
      if (existing) {
        setActiveConversationId(existing.id);
        setSelectedListingId(null);
        setCurrentPage('messages');
        return;
      }

      const nowIso = new Date().toISOString();
      const newConvId = `conv-${Date.now().toString().slice(-6)}`;
      const newConv: Conversation = {
        id: newConvId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingImage: listing.imageUrl,
        listingLocation: listing.location,
        participantIds: [currentUser.id, listing.donorId],
        participantNames: {
          [currentUser.id]: currentUser.name,
          [listing.donorId]: listing.donorName,
        },
        participantRoles: {
          [currentUser.id]: currentUser.role,
          [listing.donorId]: 'donor',
        },
        lastMessageAt: nowIso,
        unreadBy: [],
        messages: [
          {
            id: `msg-${Date.now()}`,
            conversationId: newConvId,
            senderId: currentUser.id,
            senderName: currentUser.name,
            text: `Hi ${listing.donorName}, I'm interested in picking up ${listing.title} (${listing.pickupStartTime}–${listing.pickupEndTime}). Is it still good for pickup?`,
            timestamp: nowIso,
            read: true,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        conversations: [newConv, ...prev.conversations],
      }));
      setActiveConversationId(newConvId);
      setSelectedListingId(null);
      setCurrentPage('messages');
      addToast({ type: 'info', title: `Opened chat with ${listing.donorName}` });
    },
    [addToast, currentUser, state.conversations]
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      if (!currentUser || !text.trim()) return;
      const nowIso = new Date().toISOString();
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (!conv) return;

      const otherIds = conv.participantIds.filter((id) => id !== currentUser.id);
      const newMsg = {
        id: `msg-${Date.now()}`,
        conversationId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        text: text.trim(),
        timestamp: nowIso,
        read: false,
      };

      const msgNotif: NotificationItem | null = otherIds[0]
        ? {
            id: `notif-m-${Date.now()}`,
            userId: otherIds[0],
            type: 'new_message',
            title: `Message from ${currentUser.name}`,
            body: text.trim().slice(0, 80),
            timestamp: nowIso,
            read: false,
            actionPage: 'messages',
          }
        : null;

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessageAt: nowIso,
                unreadBy: otherIds,
                messages: [...c.messages, newMsg],
              }
            : c
        ),
        notifications: msgNotif ? [msgNotif, ...prev.notifications] : prev.notifications,
      }));
    },
    [currentUser, state.conversations]
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unreadBy: c.unreadBy.filter((id) => id !== currentUser.id),
                messages: c.messages.map((m) =>
                  m.senderId !== currentUser.id ? { ...m, read: true } : m
                ),
              }
            : c
        ),
      }));
    },
    [currentUser]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast({ type: 'info', title: 'All notifications marked as read' });
  }, [addToast]);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
    addToast({ type: 'info', title: 'Notifications cleared' });
  }, [addToast]);

  const reportListing = useCallback(
    (listingId: string, reason: string, details: string) => {
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) return;
      const newReport: ReportedListing = {
        id: `rep-${Date.now().toString().slice(-5)}`,
        listingId: listing.id,
        listingTitle: listing.title,
        donorName: listing.donorName,
        reportedBy: currentUser?.name ?? 'Community Member',
        reason,
        details: details.trim(),
        status: 'Open',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        reports: [newReport, ...prev.reports],
      }));
      addToast({
        type: 'warning',
        title: 'Safety report submitted',
        description: 'Our Food Safety & Admin team will review this listing.',
      });
    },
    [addToast, currentUser, state.listings]
  );

  const resolveReport = useCallback(
    (reportId: string, status: 'Resolved' | 'Dismissed') => {
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
      }));
      addToast({ type: 'success', title: `Report marked ${status}` });
    },
    [addToast]
  );

  const submitReview = useCallback(
    (listingId: string, rating: number, comment: string) => {
      if (!currentUser) {
        setAuthModalOpen(true);
        return;
      }
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) return;
      const newReview: Review = {
        id: `rev-${Date.now()}`,
        listingId,
        donorId: listing.donorId,
        donorName: listing.donorName,
        authorId: currentUser.id,
        authorName: currentUser.name,
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
      }));
      addToast({ type: 'success', title: 'Review published' });
    },
    [addToast, currentUser, state.listings]
  );

  const userNotifications = useMemo(() => {
    if (!currentUser) return state.notifications.filter((n) => n.userId === 'all');
    if (currentUser.role === 'admin') return state.notifications;
    return state.notifications.filter((n) => n.userId === 'all' || n.userId === currentUser.id);
  }, [currentUser, state.notifications]);

  const unreadNotificationsCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  const unreadMessagesCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.conversations.filter((c) => c.unreadBy.includes(currentUser.id)).length;
  }, [currentUser, state.conversations]);

  const impactSummary: ImpactSummary = useMemo(() => {
    const activeListings = state.listings.filter(
      (l) => !isListingExpired(l) && l.availablePortions > 0
    );
    const livePortionsReservedOrCollected = state.reservations
      .filter((r) => r.status !== 'Cancelled' && r.status !== 'Expired')
      .reduce((acc, r) => acc + r.portionsReserved, 0);
    const liveCollectedPickups = state.reservations.filter((r) => r.status === 'Collected').length;
    const uniqueDonors = new Set(state.listings.map((l) => l.donorName)).size;

    const totalMealsRescued = BASELINE_IMPACT.historicalMealsRescued + livePortionsReservedOrCollected;
    const kgFoodSaved = Math.round(totalMealsRescued * 0.42);
    const co2PreventedKg = Math.round(kgFoodSaved * 2.5);

    const categoryBreakdown = FOOD_CATEGORIES.map((category) => {
      const matching = state.listings.filter((l) => l.category === category);
      return {
        category,
        count: matching.length,
        portions: matching.reduce((sum, l) => sum + l.totalPortions, 0),
      };
    });

    return {
      totalMealsRescued,
      kgFoodSaved,
      successfulPickups: BASELINE_IMPACT.historicalPickups + liveCollectedPickups,
      totalDonors: BASELINE_IMPACT.historicalDonors + uniqueDonors,
      totalVolunteers: BASELINE_IMPACT.historicalVolunteers,
      activeListingsCount: activeListings.length,
      co2PreventedKg,
      categoryBreakdown,
    };
  }, [state.listings, state.reservations]);

  const value: AppContextValue = {
    currentPage,
    dashboardTab,
    selectedListingId,
    activeConversationId,
    authModalOpen,
    explorePresetLocation,
    explorePresetCategory,
    currentUser,
    users: state.users,
    listings: state.listings,
    reservations: state.reservations,
    conversations: state.conversations,
    notifications: state.notifications,
    userNotifications,
    unreadNotificationsCount,
    unreadMessagesCount,
    favorites: state.favorites,
    reports: state.reports,
    reviews: state.reviews,
    toasts,
    impactSummary,
    navigate,
    setDashboardTab,
    openListing,
    closeListing,
    openAuthModal,
    closeAuthModal,
    setActiveConversationId,
    loginAsDemoRole,
    loginWithEmail,
    registerUser,
    logout,
    updateProfile,
    resetDemoData,
    createListing,
    updateListing,
    deleteListing,
    toggleFavorite,
    createReservation,
    updateReservationStatus,
    startConversationWithDonor,
    sendMessage,
    markConversationRead,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    reportListing,
    resolveReport,
    submitReview,
    addToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
