import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLog,
  Complaint,
  FoodListing,
  Notification,
  NotificationPreferences,
  Organisation,
  Pickup,
  Reservation,
  ReservationStatus,
  User,
  UserRole,
  VolunteerTask,
  VolunteerTaskStatus,
} from '@/types';
import { DEMO_USERS, INITIAL_USERS } from '@/data/mock/users';
import { INITIAL_ORGANISATIONS } from '@/data/mock/organisations';
import { INITIAL_LISTINGS } from '@/data/mock/listings';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PICKUPS,
  INITIAL_RESERVATIONS,
  INITIAL_VOLUNTEER_TASKS,
} from '@/data/mock/reservations';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  claimVolunteerTaskInSupabase,
  createReservationInSupabase,
  fetchNotificationsFromSupabase,
  fetchVerifiedOrganisationsFromSupabase,
  insertListingToSupabase,
  isUuid,
  mapDbListingToFrontend,
  updateListingInSupabase,
  updateReservationStatusInSupabase,
  updateVolunteerTaskStatusInSupabase,
} from '@/lib/supabaseSync';

const STORAGE_KEY = 'sharedish_state_v1';

interface AppState {
  currentUser: User | null;
  users: User[];
  organisations: Organisation[];
  listings: FoodListing[];
  reservations: Reservation[];
  volunteerTasks: VolunteerTask[];
  pickups: Pickup[];
  notifications: Notification[];
  complaints: Complaint[];
  auditLogs: AuditLog[];
  notificationPreferences: NotificationPreferences;
  dismissedAlertIds: string[];
  savedListingIds: string[];
  theme: 'light' | 'dark';
}

const DEFAULT_PREFS: NotificationPreferences = {
  foodAlerts: true,
  reservationUpdates: true,
  pickupReminders: true,
  deliveryUpdates: true,
  urgentAlerts: true,
  organisationAnnouncements: true,
  emailEnabled: true,
  pushEnabled: false,
};

const defaultState: AppState = {
  currentUser: null,
  users: INITIAL_USERS,
  organisations: INITIAL_ORGANISATIONS,
  listings: INITIAL_LISTINGS,
  reservations: INITIAL_RESERVATIONS,
  volunteerTasks: INITIAL_VOLUNTEER_TASKS,
  pickups: INITIAL_PICKUPS,
  notifications: INITIAL_NOTIFICATIONS,
  complaints: INITIAL_COMPLAINTS,
  auditLogs: INITIAL_AUDIT_LOGS,
  notificationPreferences: DEFAULT_PREFS,
  dismissedAlertIds: [],
  savedListingIds: ['lst-101', 'lst-102'],
  theme: 'light',
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

interface AppContextValue extends AppState {
  loginAsDemo: (role: UserRole) => User;
  loginWithCredentials: (
    email: string,
    role?: UserRole,
    password?: string
  ) => Promise<{ user: User | null; error?: string }>;
  registerDemoUser: (payload: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    location: string;
    organisationName?: string;
    password?: string;
  }) => Promise<{ user: User | null; needsEmailConfirmation?: boolean; error?: string }>;
  logout: () => void;
  updateCurrentUser: (updates: Partial<User>) => void;
  toggleTheme: () => void;
  toggleSaveListing: (listingId: string) => void;
  createListing: (listing: Omit<FoodListing, 'id' | 'createdAt' | 'reservedQuantityKg'>) => FoodListing;
  duplicateListing: (id: string) => FoodListing | null;
  updateListing: (id: string, updates: Partial<FoodListing>) => void;
  deleteListing: (id: string) => void;
  createReservation: (payload: {
    listingId: string;
    reservedQuantityKg: number;
    intendedCollectionTime: string;
    specialInstructions?: string;
    volunteerPreference: 'ngo_volunteer' | 'platform_volunteer' | 'self_pickup';
  }) => Reservation | null;
  updateReservationStatus: (id: string, status: ReservationStatus, volunteerId?: string) => void;
  acceptVolunteerTask: (taskId: string) => boolean;
  advanceVolunteerTask: (taskId: string, qrVerified?: boolean) => void;
  setVolunteerTaskStatus: (taskId: string, status: VolunteerTaskStatus, qrVerified?: boolean) => void;
  verifyOrganisation: (
    orgId: string,
    decision: 'verified' | 'rejected' | 'suspended' | 'pending',
    reason?: string
  ) => void;
  toggleUserStatus: (userId: string) => void;
  updateComplaint: (id: string, status: Complaint['status'], resolutionNotes?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  dismissUrgentAlert: (listingId: string) => void;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => void;
  resetNotificationPreferences: () => void;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Hydrate from Supabase when configured and authenticated
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;

    const hydrateFromSupabase = async () => {
      const { data: sessionData } = await supabase!.auth.getSession();
      const session = sessionData.session;
      if (!session || cancelled) return;

      const { data: profile } = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      const { data: org } = await supabase!
        .from('organisations')
        .select('*')
        .eq('owner_id', session.user.id)
        .maybeSingle();

      const [dbListingsRes, dbOrgs, dbNotifications] = await Promise.all([
        supabase!
          .from('food_listings')
          .select('*, organisations(organisation_name)')
          .order('created_at', { ascending: false }),
        fetchVerifiedOrganisationsFromSupabase(),
        fetchNotificationsFromSupabase(session.user.id),
      ]);

      const dbListings = dbListingsRes.data;

      if (cancelled) return;

      setState((prev) => ({
        ...prev,
        currentUser: profile
          ? {
              id: profile.id,
              name: profile.full_name,
              email: profile.email,
              phone: profile.phone || '',
              role: profile.role,
              organisationId: org?.id,
              organisationName: org?.organisation_name,
              location: org?.city || 'Local Hub',
              status: profile.account_status === 'suspended' ? 'inactive' : 'active',
              verificationStatus: org?.verification_status || 'verified',
              joinedAt: profile.created_at?.split('T')[0] || '2026-12-12',
            }
          : prev.currentUser,
        listings:
          dbListings && dbListings.length > 0
            ? dbListings.map((row) => mapDbListingToFrontend(row as Record<string, unknown>))
            : prev.listings,
        organisations: dbOrgs.length > 0 ? dbOrgs : prev.organisations,
        notifications: dbNotifications.length > 0 ? dbNotifications : prev.notifications,
      }));
    };

    void hydrateFromSupabase();
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        void hydrateFromSupabase();
      }
    });
    return () => {
      cancelled = true;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loginAsDemo = (role: UserRole): User => {
    const user = DEMO_USERS[role];
    setState((prev) => ({ ...prev, currentUser: user }));
    return user;
  };

  const loginWithCredentials = async (
    email: string,
    role?: UserRole,
    password?: string
  ): Promise<{ user: User | null; error?: string }> => {
    const isDemoEmail = email.toLowerCase().endsWith('.demo');

    if (isSupabaseConfigured && supabase && password && !isDemoEmail) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return {
          user: null,
          error: error?.message || 'Invalid email or password.',
        };
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      const { data: org } = await supabase
        .from('organisations')
        .select('*')
        .eq('owner_id', data.user.id)
        .maybeSingle();

      const resolvedRole = (profile?.role as UserRole) || role || 'provider';
      if (role && resolvedRole !== role) {
        await supabase.auth.signOut();
        return {
          user: null,
          error: `This account is registered as "${resolvedRole}". Please sign in via the ${resolvedRole} portal.`,
        };
      }

      const liveUser: User = {
        id: data.user.id,
        name: profile?.full_name || data.user.user_metadata?.full_name || email.split('@')[0],
        email,
        phone: profile?.phone || '',
        role: resolvedRole,
        organisationId: org?.id,
        organisationName: org?.organisation_name,
        location: org?.city || 'Local Hub',
        status: 'active',
        verificationStatus: org?.verification_status || 'verified',
        joinedAt: new Date().toISOString().split('T')[0],
      };
      setState((prev) => ({ ...prev, currentUser: liveUser }));
      return { user: liveUser };
    }

    const existing = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      setState((prev) => ({ ...prev, currentUser: existing }));
      return { user: existing };
    }
    if (isDemoEmail) {
      const fallback = DEMO_USERS[role || 'provider'];
      const sessionUser: User = { ...fallback, email };
      setState((prev) => ({ ...prev, currentUser: sessionUser }));
      return { user: sessionUser };
    }
    return { user: null, error: 'Account not found. Please register first.' };
  };

  const registerDemoUser: AppContextValue['registerDemoUser'] = async (payload) => {
    let userId = `usr-${Date.now()}`;
    let orgId: string | undefined;

    if (isSupabaseConfigured && supabase && payload.password) {
      const safeRole = payload.role === 'admin' ? 'provider' : payload.role;
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: { full_name: payload.name, phone: payload.phone, role: safeRole },
        },
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (!data.session) {
        return {
          user: null,
          needsEmailConfirmation: true,
        };
      }

      if (data.user) {
        userId = data.user.id;
        await supabase.from('profiles').upsert({
          id: userId,
          full_name: payload.name,
          email: payload.email,
          phone: payload.phone,
          role: safeRole,
          account_status: 'active',
        });

        if (safeRole === 'provider' || safeRole === 'ngo') {
          const { data: orgRow } = await supabase
            .from('organisations')
            .insert({
              owner_id: userId,
              organisation_name: payload.organisationName || `${payload.name} Org`,
              organisation_type: safeRole === 'provider' ? 'restaurant' : 'ngo',
              email: payload.email,
              phone: payload.phone,
              address: payload.location,
              city: payload.location,
              verification_status: 'pending',
            })
            .select('id')
            .maybeSingle();
          orgId = orgRow?.id;
        } else if (safeRole === 'volunteer') {
          await supabase.from('volunteers').insert({
            user_id: userId,
            phone: payload.phone,
            availability_status: 'available',
            service_area: payload.location,
          });
        }
      }
    }

    const newUser: User = {
      id: userId,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      location: payload.location,
      organisationId: orgId,
      organisationName: payload.organisationName,
      status: 'active',
      verificationStatus: payload.role === 'volunteer' ? 'verified' : 'pending',
      joinedAt: new Date().toISOString().split('T')[0],
      availability: payload.role === 'volunteer' ? 'available' : undefined,
      completedTasks: payload.role === 'volunteer' ? 0 : undefined,
      distanceKm: payload.role === 'volunteer' ? 0 : undefined,
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUser: newUser,
    }));
    return { user: newUser };
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  const updateCurrentUser = (updates: Partial<User>) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updated = { ...prev.currentUser, ...updates };
      return {
        ...prev,
        currentUser: updated,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      };
    });
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const toggleSaveListing = (listingId: string) => {
    setState((prev) => {
      const exists = prev.savedListingIds.includes(listingId);
      return {
        ...prev,
        savedListingIds: exists
          ? prev.savedListingIds.filter((id) => id !== listingId)
          : [...prev.savedListingIds, listingId],
      };
    });
  };

  const createListing: AppContextValue['createListing'] = (payload) => {
    const newListing: FoodListing = {
      ...payload,
      id: `lst-${Date.now().toString().slice(-4)}`,
      reservedQuantityKg: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          role: 'ngo',
          title: 'New Surplus Food Listed',
          message: `${newListing.providerName} posted ${newListing.totalQuantityKg} kg of ${newListing.title}.`,
          type: 'success',
          read: false,
          createdAt: new Date().toISOString(),
          link: '/ngo/discover',
        },
        ...prev.notifications,
      ],
    }));

    // Sync to Supabase food_listings when authenticated
    void insertListingToSupabase(
      newListing,
      state.currentUser
        ? {
            name: state.currentUser.name,
            email: state.currentUser.email,
            phone: state.currentUser.phone,
          }
        : undefined
    ).then((res) => {
      if (res.id) {
        setState((prev) => ({
          ...prev,
          currentUser:
            prev.currentUser && res.orgId
              ? { ...prev.currentUser, organisationId: res.orgId }
              : prev.currentUser,
          listings: prev.listings.map((l) =>
            l.id === newListing.id
              ? { ...l, id: res.id!, providerId: res.orgId || l.providerId }
              : l
          ),
        }));
      } else if (res.error && !res.error.includes('Not signed in with a real Supabase Auth account')) {
        console.error('[Supabase] Listing insert failed:', res.error);
        setState((prev) => ({
          ...prev,
          listings: prev.listings.filter((l) => l.id !== newListing.id),
          notifications: [
            {
              id: `notif-err-${Date.now()}`,
              role: 'provider',
              title: 'Database Save Failed',
              message: `Could not save "${newListing.title}" to Supabase: ${res.error}`,
              type: 'warning',
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
        }));
      }
    });

    return newListing;
  };

  const updateListing = (id: string, updates: Partial<FoodListing>) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }));
    void updateListingInSupabase(id, updates).then((res) => {
      if (res.error) console.warn('[Supabase] Listing update failed:', res.error);
    });
  };

  const duplicateListing = (id: string): FoodListing | null => {
    const source = state.listings.find((l) => l.id === id);
    if (!source) return null;
    const copy: FoodListing = {
      ...source,
      id: `lst-${Date.now().toString().slice(-4)}`,
      title: `${source.title} (Copy)`,
      reservedQuantityKg: 0,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      listings: [copy, ...prev.listings],
    }));
    return copy;
  };

  const deleteListing = (id: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.filter((l) => l.id !== id),
    }));
    if (isSupabaseConfigured && supabase && isUuid(id)) {
      void supabase.from('food_listings').delete().eq('id', id);
    }
  };

  const createReservation: AppContextValue['createReservation'] = ({
    listingId,
    reservedQuantityKg,
    intendedCollectionTime,
    specialInstructions,
    volunteerPreference,
  }) => {
    const listing = state.listings.find((l) => l.id === listingId);
    if (!listing) return null;
    const remaining = Math.max(0, listing.totalQuantityKg - listing.reservedQuantityKg);
    if (reservedQuantityKg <= 0 || reservedQuantityKg > remaining) return null;

    const ngoName = state.currentUser?.organisationName || 'HopeHands Community Kitchen';
    const ngoId = state.currentUser?.organisationId || 'org-ngo-1';
    const ratio = reservedQuantityKg / listing.totalQuantityKg;
    const reservedPortions = Math.max(1, Math.round(listing.portions * ratio));
    const resId = `res-${Date.now().toString().slice(-4)}`;
    const qrCode = `FB-QR-${resId.toUpperCase()}`;

    const newReservation: Reservation = {
      id: resId,
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.images[0],
      category: listing.category,
      providerId: listing.providerId,
      providerName: listing.providerName,
      pickupAddress: listing.pickupAddress,
      ngoId,
      ngoName,
      deliveryAddress: '4th Block, Koramangala, Bengaluru 560034',
      reservedQuantityKg,
      reservedPortions,
      intendedCollectionTime,
      pickupDeadline: listing.pickupDeadline,
      specialInstructions,
      volunteerPreference,
      status: 'pending',
      qrCode,
      qrVerified: false,
      createdAt: new Date().toISOString(),
      timeline: [
        {
          status: 'pending',
          label: 'Reservation Requested',
          timestamp: new Date().toISOString(),
        },
      ],
    };

    const newTask: VolunteerTask = {
      id: `tsk-${Date.now().toString().slice(-4)}`,
      reservationId: resId,
      listingTitle: listing.title,
      providerName: listing.providerName,
      providerPhone: listing.contactPhone,
      pickupAddress: listing.pickupAddress,
      pickupLat: listing.lat,
      pickupLng: listing.lng,
      ngoName,
      ngoPhone: state.currentUser?.phone || '+91 98450 44556',
      deliveryAddress: '4th Block, Koramangala, Bengaluru 560034',
      deliveryLat: 12.9352,
      deliveryLng: 77.6245,
      quantityKg: reservedQuantityKg,
      portions: reservedPortions,
      pickupDeadline: listing.pickupDeadline,
      estimatedDistanceKm: listing.distanceKm + 2.1,
      status: 'open',
      qrCode,
      qrVerified: false,
    };

    const updatedReserved = Number((listing.reservedQuantityKg + reservedQuantityKg).toFixed(1));
    const nextListingStatus = updatedReserved >= listing.totalQuantityKg ? 'reserved' : listing.status;

    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listingId
          ? { ...l, reservedQuantityKg: updatedReserved, status: nextListingStatus }
          : l
      ),
      reservations: [newReservation, ...prev.reservations],
      volunteerTasks: [newTask, ...prev.volunteerTasks],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          role: 'provider',
          title: 'New Reservation Received',
          message: `${ngoName} reserved ${reservedQuantityKg} kg of ${listing.title}.`,
          type: 'info',
          read: false,
          createdAt: new Date().toISOString(),
          link: '/provider/reservations',
        },
        ...prev.notifications,
      ],
    }));

    if (isSupabaseConfigured && supabase && isUuid(listing.id)) {
      void createReservationInSupabase({
        listingId: listing.id,
        ngoId: state.currentUser?.organisationId,
        reservedQuantityKg,
        intendedCollectionTime,
        specialInstructions,
      }).then((res) => {
        if (res.id) {
          setState((prev) => ({
            ...prev,
            currentUser:
              prev.currentUser && res.ngoId
                ? { ...prev.currentUser, organisationId: res.ngoId }
                : prev.currentUser,
            reservations: prev.reservations.map((r) =>
              r.id === resId ? { ...r, id: res.id!, ngoId: res.ngoId || r.ngoId } : r
            ),
          }));
        } else if (res.error && !res.error.includes('Not signed in with a real Supabase Auth account')) {
          console.error('[Supabase] Reservation RPC failed:', res.error);
          setState((prev) => ({
            ...prev,
            listings: prev.listings.map((l) =>
              l.id === listingId
                ? { ...l, reservedQuantityKg: listing.reservedQuantityKg, status: listing.status }
                : l
            ),
            reservations: prev.reservations.filter((r) => r.id !== resId),
            volunteerTasks: prev.volunteerTasks.filter((t) => t.id !== newTask.id),
            notifications: [
              {
                id: `notif-res-err-${Date.now()}`,
                role: 'ngo',
                title: 'Reservation Failed',
                message: res.error!,
                type: 'warning',
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ],
          }));
        }
      });
    }

    return newReservation;
  };

  const updateReservationStatus = (id: string, status: ReservationStatus, volunteerId?: string) => {
    setState((prev) => {
      const volunteer = volunteerId ? prev.users.find((u) => u.id === volunteerId) : undefined;
      return {
        ...prev,
        reservations: prev.reservations.map((r) => {
          if (r.id !== id) return r;
          const labelMap: Record<ReservationStatus, string> = {
            pending: 'Pending Review',
            confirmed: 'Confirmed by Provider',
            assigned: volunteer ? `Volunteer ${volunteer.name} Assigned` : 'Volunteer Assigned',
            ready_for_pickup: 'Packed & Ready for Pickup',
            picked_up: 'QR Verified & Picked Up',
            delivered: 'Delivered to NGO',
            cancelled: 'Reservation Cancelled',
          };
          return {
            ...r,
            status,
            volunteerId: volunteer?.id ?? r.volunteerId,
            volunteerName: volunteer?.name ?? r.volunteerName,
            volunteerPhone: volunteer?.phone ?? r.volunteerPhone,
            qrVerified: status === 'picked_up' || status === 'delivered' ? true : r.qrVerified,
            timeline: [
              ...r.timeline,
              { status, label: labelMap[status], timestamp: new Date().toISOString() },
            ],
          };
        }),
      };
    });
    void updateReservationStatusInSupabase(id, status, volunteerId).then((res) => {
      if (res.error) console.warn('[Supabase] Reservation update failed:', res.error);
    });
  };

  const acceptVolunteerTask = (taskId: string): boolean => {
    const existing = state.volunteerTasks.find((t) => t.id === taskId);
    if (!existing || existing.status !== 'open') return false;

    setState((prev) => {
      const vol = prev.currentUser || DEMO_USERS.volunteer;
      return {
        ...prev,
        volunteerTasks: prev.volunteerTasks.map((t) =>
          t.id === taskId ? { ...t, status: 'assigned', volunteerId: vol.id } : t
        ),
        reservations: prev.reservations.map((r) => {
          const task = prev.volunteerTasks.find((t) => t.id === taskId);
          if (!task || r.id !== task.reservationId) return r;
          return {
            ...r,
            status: 'assigned',
            volunteerId: vol.id,
            volunteerName: vol.name,
            volunteerPhone: vol.phone,
            timeline: [
              ...r.timeline,
              { status: 'assigned', label: `Volunteer ${vol.name} Assigned`, timestamp: new Date().toISOString() },
            ],
          };
        }),
      };
    });
    void claimVolunteerTaskInSupabase(taskId).then((res) => {
      if (res.error) console.warn('[Supabase] Task claim failed:', res.error);
    });
    return true;
  };

  const setVolunteerTaskStatus = (
    taskId: string,
    nextStatus: VolunteerTaskStatus,
    qrVerified = false
  ) => {
    setState((prev) => {
      const task = prev.volunteerTasks.find((t) => t.id === taskId);
      if (!task) return prev;
      return {
        ...prev,
        volunteerTasks: prev.volunteerTasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                qrVerified:
                  qrVerified ||
                  t.qrVerified ||
                  nextStatus === 'pickup_verified' ||
                  nextStatus === 'delivered',
                deliveryVerified: nextStatus === 'delivered' ? true : t.deliveryVerified,
                completedAt: nextStatus === 'delivered' ? new Date().toISOString() : t.completedAt,
              }
            : t
        ),
        reservations: prev.reservations.map((r) => {
          if (r.id !== task.reservationId) return r;
          if (nextStatus === 'pickup_verified' || nextStatus === 'food_collected') {
            return {
              ...r,
              status: 'picked_up',
              qrVerified: nextStatus === 'pickup_verified' ? true : r.qrVerified,
              timeline: [
                ...r.timeline,
                {
                  status: 'picked_up',
                  label:
                    nextStatus === 'pickup_verified'
                      ? 'QR Verified & Picked Up'
                      : 'Food Collected from Provider',
                  timestamp: new Date().toISOString(),
                },
              ],
            };
          }
          if (nextStatus === 'delivered') {
            return {
              ...r,
              status: 'delivered',
              qrVerified: true,
              timeline: [
                ...r.timeline,
                { status: 'delivered', label: 'Delivered to NGO', timestamp: new Date().toISOString() },
              ],
            };
          }
          if (nextStatus === 'cancelled') {
            return {
              ...r,
              status: 'cancelled',
              timeline: [
                ...r.timeline,
                { status: 'cancelled', label: 'Assignment Cancelled', timestamp: new Date().toISOString() },
              ],
            };
          }
          return r;
        }),
      };
    });
  };

  const advanceVolunteerTask = (taskId: string, qrVerified = false) => {
    const order: VolunteerTaskStatus[] = [
      'assigned',
      'reached_pickup',
      'food_collected',
      'pickup_verified',
      'reached_ngo',
      'delivered',
    ];
    const task = state.volunteerTasks.find((t) => t.id === taskId);
    if (!task) return;
    const idx = order.indexOf(task.status);
    const nextStatus = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : 'delivered';
    setVolunteerTaskStatus(taskId, nextStatus, qrVerified);
  };

  const verifyOrganisation = (
    orgId: string,
    decision: 'verified' | 'rejected' | 'suspended' | 'pending',
    reason?: string
  ) => {
    if (isSupabaseConfigured && supabase && isUuid(orgId)) {
      void supabase
        .from('organisations')
        .update({ verification_status: decision })
        .eq('id', orgId);
    }
    setState((prev) => ({
      ...prev,
      organisations: prev.organisations.map((o) =>
        o.id === orgId
          ? {
              ...o,
              verificationStatus: decision,
              rejectionReason: decision === 'rejected' || decision === 'suspended' ? reason : undefined,
            }
          : o
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: prev.currentUser?.name || 'Dr. Kavita Rao',
          actorRole: prev.currentUser?.role || 'admin',
          action:
            decision === 'verified' ? 'APPROVE' : decision === 'suspended' ? 'SUSPEND' : 'REJECT',
          entityType: 'Organisation',
          entityId: orgId,
          description: `Organisation ${orgId} marked ${decision}${reason ? `: ${reason}` : ''}`,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const toggleUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: prev.currentUser?.name || 'Dr. Kavita Rao',
          actorRole: prev.currentUser?.role || 'admin',
          action: 'UPDATE',
          entityType: 'User',
          entityId: userId,
          description: `Toggled account active/suspended status for user ${userId}`,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const updateComplaint = (id: string, status: Complaint['status'], resolutionNotes?: string) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status, resolutionNotes: resolutionNotes ?? c.resolutionNotes } : c
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: prev.currentUser?.name || 'Dr. Kavita Rao',
          actorRole: prev.currentUser?.role || 'admin',
          action: status === 'resolved' ? 'RESOLVE' : 'UPDATE',
          entityType: 'Complaint',
          entityId: id,
          description: `Updated complaint ${id} to ${status}`,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const deleteNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const dismissUrgentAlert = (listingId: string) => {
    setState((prev) => ({
      ...prev,
      dismissedAlertIds: [...prev.dismissedAlertIds, listingId],
    }));
  };

  const updateNotificationPreferences = (prefs: Partial<NotificationPreferences>) => {
    setState((prev) => ({
      ...prev,
      notificationPreferences: { ...prev.notificationPreferences, ...prefs },
    }));
  };

  const resetNotificationPreferences = () => {
    setState((prev) => ({
      ...prev,
      notificationPreferences: DEFAULT_PREFS,
    }));
  };

  const addAuditLog: AppContextValue['addAuditLog'] = (log) => {
    setState((prev) => ({
      ...prev,
      auditLogs: [
        {
          ...log,
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        loginAsDemo,
        loginWithCredentials,
        registerDemoUser,
        logout,
        updateCurrentUser,
        toggleTheme,
        toggleSaveListing,
        createListing,
        duplicateListing,
        updateListing,
        deleteListing,
        createReservation,
        updateReservationStatus,
        acceptVolunteerTask,
        advanceVolunteerTask,
        setVolunteerTaskStatus,
        verifyOrganisation,
        toggleUserStatus,
        updateComplaint,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        dismissUrgentAlert,
        updateNotificationPreferences,
        resetNotificationPreferences,
        addAuditLog,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
