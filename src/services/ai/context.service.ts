/**
 * Builds an authorised, role-aware context snapshot for the AI assistant.
 * Ensures the assistant only sees listings, organisations, reservations, and tasks
 * that the currently logged-in role is permitted to access.
 */
import { RoleContextSnapshot } from '@/types/ai.types';
import { FoodListing, Organisation, Reservation, User, VolunteerTask } from '@/types';

export function buildAuthorisedContext(params: {
  currentUser: User | null;
  pathname: string;
  listings: FoodListing[];
  organisations: Organisation[];
  reservations: Reservation[];
  volunteerTasks: VolunteerTask[];
}): RoleContextSnapshot {
  const role = params.currentUser?.role ?? 'guest';

  // Filter data strictly by role so AI never leaks restricted records
  if (role === 'guest') {
    return {
      role,
      pathname: params.pathname,
      userName: 'Guest',
      listings: params.listings.filter((l) => l.status === 'active').slice(0, 4),
      organisations: [],
      reservations: [],
      volunteerTasks: [],
    };
  }

  if (role === 'provider') {
    return {
      role,
      pathname: params.pathname,
      userName: params.currentUser?.name || 'Provider',
      listings: params.listings,
      organisations: params.organisations.filter((o) => o.verificationStatus === 'verified'),
      reservations: params.reservations,
      volunteerTasks: [],
    };
  }

  if (role === 'ngo') {
    return {
      role,
      pathname: params.pathname,
      userName: params.currentUser?.name || 'NGO Coordinator',
      listings: params.listings.filter((l) => l.status === 'active' || l.status === 'partially_reserved'),
      organisations: params.organisations.filter((o) => o.verificationStatus === 'verified'),
      reservations: params.reservations,
      volunteerTasks: [],
    };
  }

  if (role === 'volunteer') {
    return {
      role,
      pathname: params.pathname,
      userName: params.currentUser?.name || 'Volunteer',
      listings: [],
      organisations: [],
      reservations: [],
      volunteerTasks: params.volunteerTasks,
    };
  }

  // Admin has platform oversight
  return {
    role: 'admin',
    pathname: params.pathname,
    userName: params.currentUser?.name || 'Admin',
    listings: params.listings,
    organisations: params.organisations,
    reservations: params.reservations,
    volunteerTasks: params.volunteerTasks,
  };
}
