export type UserRole = 'donor' | 'recipient' | 'volunteer' | 'admin';

export type FoodCategory =
  | 'Cooked Meals'
  | 'Bakery'
  | 'Fruits'
  | 'Vegetables'
  | 'Snacks'
  | 'Beverages'
  | 'Packaged Food'
  | 'Grocery'
  | 'Catering Surplus';

export type DonorType =
  | 'Cafe'
  | 'Bakery'
  | 'Hostel'
  | 'Grocery Store'
  | 'Event'
  | 'Restaurant'
  | 'Household'
  | 'Hotel';

export type JaipurLocation =
  | 'Malviya Nagar'
  | 'Mansarovar'
  | 'Vaishali Nagar'
  | 'C-Scheme'
  | 'Raja Park'
  | 'Jagatpura'
  | 'MI Road';

export type FoodType = 'Veg' | 'Non-Veg';

export type ListingStatus = 'Available' | 'Low Stock' | 'Reserved Out' | 'Expired';

export type ReservationStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Ready for Pickup'
  | 'Collected'
  | 'Cancelled'
  | 'Expired';

export type AppPage =
  | 'home'
  | 'explore'
  | 'donate'
  | 'how-it-works'
  | 'impact'
  | 'dashboard'
  | 'messages'
  | 'food-safety'
  | 'profile';

export type DashboardTab =
  | 'overview'
  | 'listings'
  | 'reservations'
  | 'donations'
  | 'pickups'
  | 'favorites'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  location: JaipurLocation;
  bio: string;
  avatarUrl: string;
  avatarInitials: string;
  memberSince: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  impactScore: number;
  mealsRescuedCount: number;
  mealsDonatedCount: number;
  pickupsCompleted: number;
  isDemo?: boolean;
}

export interface FoodListing {
  id: string;
  title: string;
  category: FoodCategory;
  description: string;
  imageUrl: string;
  quantityLabel: string;
  totalPortions: number;
  availablePortions: number;
  foodType: FoodType;
  preparedAt: string; // ISO string
  pickupDate: string; // YYYY-MM-DD
  pickupStartTime: string; // HH:mm
  pickupEndTime: string; // HH:mm
  expiresAt: string; // ISO string
  location: JaipurLocation;
  address: string;
  distanceKm: number;
  donorId: string;
  donorName: string;
  donorType: DonorType;
  donorRating: number;
  donorVerified: boolean;
  ingredients: string[];
  allergens: string[];
  storageConditions: string;
  pickupInstructions: string;
  priceLabel: string; // e.g., "Free Donation"
  featured?: boolean;
  createdAt: string;
  isDemo?: boolean;
}

export interface Reservation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingCategory: FoodCategory;
  donorId: string;
  donorName: string;
  recipientId: string;
  recipientName: string;
  recipientRole: UserRole;
  portionsReserved: number;
  pickupCode: string;
  pickupWindow: string;
  pickupDate: string;
  location: JaipurLocation;
  address: string;
  status: ReservationStatus;
  notes?: string;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingLocation: JaipurLocation;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantRoles: Record<string, UserRole>;
  lastMessageAt: string;
  unreadBy: string[];
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' or specific userId
  type:
    | 'reservation_confirmed'
    | 'reservation_status'
    | 'new_donation'
    | 'pickup_reminder'
    | 'collection_complete'
    | 'listing_expiry'
    | 'new_message';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actionPage?: AppPage;
  actionTab?: DashboardTab;
  listingId?: string;
}

export interface ReportedListing {
  id: string;
  listingId: string;
  listingTitle: string;
  donorName: string;
  reportedBy: string;
  reason: string;
  details: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface Review {
  id: string;
  listingId: string;
  donorId: string;
  donorName: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
