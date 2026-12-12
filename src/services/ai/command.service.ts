/**
 * Maps natural-language voice or chat commands to controlled navigation actions.
 * Enforces authentication & role checks before routing to protected pages.
 */
import { UserRole } from '@/types';
import { VoiceCommandAction } from '@/types/ai.types';

export function matchVoiceCommand(
  input: string,
  role: UserRole | 'guest'
): VoiceCommandAction | null {
  const q = input.toLowerCase().trim();
  const baseRole = role === 'guest' ? 'login' : role;

  if (
    q.includes('become a volunteer') ||
    q.includes('volunteer page') ||
    q.includes('join as volunteer') ||
    q.includes('volunteer register')
  ) {
    return {
      id: 'cmd-volunteer-register',
      label: 'Open Volunteer Registration',
      route: '/auth/volunteer/register',
      requiresConfirmation: true,
    };
  }

  if (q === 'login' || q === 'log in' || q.includes('sign in') || q.includes('open login')) {
    return {
      id: 'cmd-login',
      label: 'Open Sign In Portal',
      route: '/login',
      requiresConfirmation: true,
    };
  }

  if (
    q.includes('open my dashboard') ||
    q.includes('open dashboard') ||
    q.includes('go to dashboard') ||
    q.includes('dashboard kholo') ||
    q === 'dashboard'
  ) {
    return {
      id: 'cmd-dashboard',
      label: role === 'guest' ? 'Sign In to Open Dashboard' : `Open ${role} Dashboard`,
      route: role === 'guest' ? '/login' : `/${baseRole}`,
      requiresConfirmation: true,
    };
  }

  if (
    q.includes('available food') ||
    q.includes('show food') ||
    q.includes('food listing') ||
    q.includes('my listings') ||
    q.includes('khana dikhao')
  ) {
    if (role === 'guest') {
      return {
        id: 'cmd-discover-auth',
        label: 'Sign In as NGO to Discover Food',
        route: '/auth/ngo/login?redirect=%2Fngo%2Fdiscover',
        requiresConfirmation: true,
      };
    }
    return {
      id: 'cmd-discover',
      label: role === 'provider' ? 'Open My Food Listings' : 'Open Available Food Discovery',
      route: role === 'provider' ? '/provider/listings' : role === 'admin' ? '/admin/listings' : '/ngo/discover',
      requiresConfirmation: true,
    };
  }

  if (q.includes('create a food listing') || q.includes('create listing') || q.includes('new listing')) {
    if (role === 'guest') {
      return {
        id: 'cmd-create-auth',
        label: 'Sign In as Provider to Create Listing',
        route: '/auth/provider/login?redirect=%2Fprovider%2Fcreate',
        requiresConfirmation: true,
      };
    }
    if (role !== 'provider' && role !== 'admin') return null;
    return {
      id: 'cmd-create-listing',
      label: 'Open Create Food Listing Wizard',
      route: '/provider/create',
      requiresConfirmation: true,
    };
  }

  if (q.includes('my reservations') || q.includes('show reservations')) {
    if (role === 'guest') {
      return {
        id: 'cmd-reservations-auth',
        label: 'Sign In to View Reservations',
        route: '/auth/ngo/login?redirect=%2Fngo%2Freservations',
        requiresConfirmation: true,
      };
    }
    if (role === 'volunteer') return null;
    return {
      id: 'cmd-reservations',
      label: 'Open Reservations',
      route: role === 'provider' ? '/provider/reservations' : role === 'admin' ? '/admin/reservations' : '/ngo/reservations',
      requiresConfirmation: true,
    };
  }

  if (q.includes('nearby ngos') || q.includes('find ngos')) {
    return {
      id: 'cmd-ngos',
      label: 'Open Live Sharing Map',
      route: role === 'ngo' ? '/ngo/map' : '/#live-map',
      requiresConfirmation: true,
    };
  }

  if (q.includes('upcoming tasks') || q.includes('my tasks') || q.includes('assignments')) {
    if (role === 'guest') {
      return {
        id: 'cmd-tasks-auth',
        label: 'Sign In as Volunteer for Tasks',
        route: '/auth/volunteer/login?redirect=%2Fvolunteer%2Fassignments',
        requiresConfirmation: true,
      };
    }
    if (role !== 'volunteer') return null;
    return {
      id: 'cmd-tasks',
      label: 'Open Volunteer Assignments',
      route: '/volunteer/assignments',
      requiresConfirmation: true,
    };
  }

  if (q.includes('open notifications') || q.includes('notifications')) {
    if (role === 'guest') {
      return {
        id: 'cmd-notifications-auth',
        label: 'Sign In to Open Notifications',
        route: '/login',
        requiresConfirmation: true,
      };
    }
    return {
      id: 'cmd-notifications',
      label: 'Open Notification Center',
      route: `/${baseRole}/notifications`,
      requiresConfirmation: true,
    };
  }

  if (q.includes('impact report') || q.includes('show impact')) {
    if (role === 'guest') {
      return {
        id: 'cmd-impact-auth',
        label: 'Sign In for Role Impact Report',
        route: '/login',
        requiresConfirmation: true,
      };
    }
    const route =
      role === 'provider'
        ? '/provider/analytics'
        : role === 'ngo'
        ? '/ngo/impact'
        : role === 'volunteer'
        ? '/volunteer/contributions'
        : '/admin/analytics';
    return {
      id: 'cmd-impact',
      label: 'Open Impact Report',
      route,
      requiresConfirmation: true,
    };
  }

  return null;
}
