/**
 * Maps natural-language voice or chat commands to controlled navigation actions.
 * Always requires user confirmation before navigating or triggering sensitive flows.
 */
import { UserRole } from '@/types';
import { VoiceCommandAction } from '@/types/ai.types';

export function matchVoiceCommand(
  input: string,
  role: UserRole | 'guest'
): VoiceCommandAction | null {
  const q = input.toLowerCase().trim();
  const baseRole = role === 'guest' ? 'login' : role;

  if (q === 'login' || q === 'log in' || q.includes('sign in') || q.includes('open login')) {
    return {
      id: 'cmd-login',
      label: 'Open Sign In Portal',
      route: '/login',
      requiresConfirmation: true,
    };
  }

  if (q.includes('open my dashboard') || q.includes('dashboard kholo') || q === 'dashboard') {
    return {
      id: 'cmd-dashboard',
      label: `Open ${role === 'guest' ? 'Login' : `${role} Dashboard`}`,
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
    return {
      id: 'cmd-discover',
      label: role === 'provider' ? 'Open My Food Listings' : 'Open Available Food Discovery',
      route: role === 'provider' ? '/provider/listings' : role === 'admin' ? '/admin/listings' : '/ngo/discover',
      requiresConfirmation: true,
    };
  }

  if (q.includes('create a food listing') || q.includes('create listing') || q.includes('new listing')) {
    if (role !== 'provider' && role !== 'admin') return null;
    return {
      id: 'cmd-create-listing',
      label: 'Open Create Food Listing Wizard',
      route: '/provider/create',
      requiresConfirmation: true,
    };
  }

  if (q.includes('my reservations') || q.includes('show reservations')) {
    if (role === 'volunteer' || role === 'guest') return null;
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
      label: 'Open Nearby Map',
      route: role === 'ngo' ? '/ngo/map' : '/#live-map',
      requiresConfirmation: true,
    };
  }

  if (q.includes('upcoming tasks') || q.includes('my tasks') || q.includes('assignments')) {
    if (role !== 'volunteer') return null;
    return {
      id: 'cmd-tasks',
      label: 'Open Volunteer Assignments',
      route: '/volunteer/assignments',
      requiresConfirmation: true,
    };
  }

  if (q.includes('open notifications') || q.includes('notifications')) {
    if (role === 'guest') return null;
    return {
      id: 'cmd-notifications',
      label: 'Open Notification Center',
      route: `/${baseRole}/notifications`,
      requiresConfirmation: true,
    };
  }

  if (q.includes('impact report') || q.includes('show my impact')) {
    if (role === 'guest') return null;
    return {
      id: 'cmd-impact',
      label: 'Open Impact Report',
      route: role === 'admin' ? '/admin/analytics' : `/${baseRole}/impact-report`,
      requiresConfirmation: true,
    };
  }

  return null;
}
