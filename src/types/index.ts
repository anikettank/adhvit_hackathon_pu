export type UserRole = 'provider' | 'ngo' | 'volunteer' | 'admin';

export type AccountStatus = 'active' | 'inactive' | 'pending';
export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  organisationId?: string;
  organisationName?: string;
  location: string;
  status: AccountStatus;
  verificationStatus: VerificationStatus;
  joinedAt: string;
  skills?: string[];
  availability?: 'available' | 'busy' | 'offline';
  preferredAreas?: string[];
  completedTasks?: number;
  distanceKm?: number;
}

export interface Organisation {
  id: string;
  name: string;
  type: 'restaurant' | 'hotel' | 'hostel' | 'canteen' | 'event' | 'ngo' | 'shelter' | 'community_kitchen';
  role: 'provider' | 'ngo';
  registrationNumber: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  contactPerson: string;
  email: string;
  phone: string;
  operatingHours: string;
  verificationStatus: VerificationStatus;
  submittedAt: string;
  documents: { name: string; type: string; verified: boolean }[];
  rejectionReason?: string;
  serviceArea?: string;
  foodRequirements?: string[];
  maxStorageCapacityKg?: number;
  rating?: number;
  totalImpactKg?: number;
}

export type FoodCategory =
  | 'Cooked Meals'
  | 'Bakery & Bread'
  | 'Fresh Produce'
  | 'Dairy & Chilled'
  | 'Packaged & Dry'
  | 'Beverages'
  | 'Banquet Surplus';

export type DietaryType = 'vegetarian' | 'non-vegetarian' | 'vegan';

export type ListingStatus =
  | 'active'
  | 'partially_reserved'
  | 'reserved'
  | 'completed'
  | 'expired'
  | 'cancelled'
  | 'draft'
  | 'flagged';

export interface FoodListing {
  id: string;
  providerId: string;
  providerName: string;
  providerType: string;
  title: string;
  description: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  images: string[];
  portions: number;
  totalQuantityKg: number;
  reservedQuantityKg: number;
  unit: 'kg' | 'portions' | 'boxes' | 'trays';
  preparationDate: string;
  preparationTime: string;
  availableFrom: string;
  pickupStartTime: string;
  pickupDeadline: string;
  pickupAddress: string;
  lat: number;
  lng: number;
  distanceKm: number;
  storageConditions: string;
  packagingCondition: string;
  allergens: string[];
  ingredients: string;
  safetyDeclarationAccepted: boolean;
  specialInstructions?: string;
  contactPhone: string;
  status: ListingStatus;
  createdAt: string;
  aiSuggested?: boolean;
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'assigned'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export interface ReservationTimelineStep {
  status: ReservationStatus;
  label: string;
  timestamp: string;
  note?: string;
}

export interface Reservation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  category: FoodCategory;
  providerId: string;
  providerName: string;
  pickupAddress: string;
  ngoId: string;
  ngoName: string;
  deliveryAddress: string;
  reservedQuantityKg: number;
  reservedPortions: number;
  intendedCollectionTime: string;
  pickupDeadline: string;
  specialInstructions?: string;
  volunteerPreference: 'ngo_volunteer' | 'platform_volunteer' | 'self_pickup';
  volunteerId?: string;
  volunteerName?: string;
  volunteerPhone?: string;
  status: ReservationStatus;
  qrCode: string;
  qrVerified: boolean;
  createdAt: string;
  timeline: ReservationTimelineStep[];
  feedbackRating?: number;
  feedbackComment?: string;
}

export type VolunteerTaskStatus =
  | 'open'
  | 'assigned'
  | 'reached_pickup'
  | 'food_collected'
  | 'pickup_verified'
  | 'en_route_delivery'
  | 'reached_ngo'
  | 'delivered'
  | 'cancelled';

export interface VolunteerTask {
  id: string;
  reservationId: string;
  listingTitle: string;
  foodImage?: string;
  category?: FoodCategory;
  priority?: 'normal' | 'high' | 'urgent';
  providerName: string;
  providerPhone: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  pickupInstructions?: string;
  ngoName: string;
  ngoContactPerson?: string;
  ngoPhone: string;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLng: number;
  deliveryInstructions?: string;
  quantityKg: number;
  portions: number;
  scheduledPickupTime?: string;
  pickupDeadline: string;
  estimatedDistanceKm: number;
  estimatedDurationMin?: number;
  status: VolunteerTaskStatus;
  volunteerId?: string;
  qrCode: string;
  qrVerified: boolean;
  deliveryVerified?: boolean;
  completedAt?: string;
}

export interface Pickup {
  id: string;
  reservationId: string;
  listingTitle: string;
  providerName: string;
  ngoName: string;
  volunteerName: string;
  scheduledTime: string;
  status: 'upcoming' | 'active' | 'delayed' | 'completed';
  qrVerified: boolean;
  quantityKg: number;
}

export type NotificationCategory =
  | 'food_alerts'
  | 'reservations'
  | 'pickups'
  | 'volunteer'
  | 'organisation'
  | 'system';

export interface Notification {
  id: string;
  role: UserRole | 'all';
  category?: NotificationCategory;
  title: string;
  message: string;
  entityName?: string;
  type: 'info' | 'success' | 'warning' | 'urgent';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface NotificationPreferences {
  foodAlerts: boolean;
  reservationUpdates: boolean;
  pickupReminders: boolean;
  deliveryUpdates: boolean;
  urgentAlerts: boolean;
  organisationAnnouncements: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: 'APPROVE' | 'REJECT' | 'SUSPEND' | 'FLAG' | 'RESOLVE' | 'CREATE' | 'UPDATE';
  entityType: 'Organisation' | 'User' | 'FoodListing' | 'Reservation' | 'Complaint' | 'Settings';
  entityId: string;
  description: string;
}

export interface ImpactRecord {
  month: string;
  mealsRescued: number;
  foodKg: number;
  co2SavedKg: number;
  donations: number;
}

export interface Complaint {
  id: string;
  reporterName: string;
  reporterRole: UserRole;
  organisationName: string;
  category:
    | 'Unsafe Food'
    | 'Incorrect Food Information'
    | 'Fake Organisation'
    | 'Pickup Issues'
    | 'Delivery Issues'
    | 'Volunteer Misconduct'
    | 'NGO Misconduct'
    | 'Late Pickup'
    | 'Packaging'
    | 'Platform Issue'
    | 'Other';
  priority?: 'low' | 'medium' | 'high';
  description: string;
  relatedEntityId?: string;
  status: 'open' | 'investigating' | 'resolved' | 'rejected';
  createdAt: string;
  resolutionNotes?: string;
  adminNotes?: string;
}
