import { DietaryType, FoodCategory, FoodListing, Organisation, Reservation, UserRole, VolunteerTask } from '@/types';

export type VoiceState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'responding'
  | 'speaking'
  | 'error'
  | 'permission_denied';

export type VoiceLanguage = 'en-IN' | 'hi-IN';

export interface VoiceCommandAction {
  id: string;
  label: string;
  route: string;
  requiresConfirmation: boolean;
}

export interface ExtractedListingFields {
  title: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  totalQuantityKg: number;
  portions: number;
  pickupDeadlineHours: number;
  description: string;
}

export interface ChatActionButton {
  label: string;
  type: 'navigate' | 'apply_listing';
  route?: string;
  listingDraft?: ExtractedListingFields;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
  reported?: boolean;
  followUps?: string[];
  actions?: ChatActionButton[];
  extractedListing?: ExtractedListingFields;
}

export interface ConversationThread {
  id: string;
  title: string;
  role: UserRole | 'guest';
  createdAt: string;
  messages: ChatMessage[];
}

export interface RoleContextSnapshot {
  role: UserRole | 'guest';
  pathname: string;
  userName: string;
  listings: FoodListing[];
  organisations: Organisation[];
  reservations: Reservation[];
  volunteerTasks: VolunteerTask[];
}
