import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Complaint,
  FoodListing,
  Notification,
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
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PICKUPS,
  INITIAL_RESERVATIONS,
  INITIAL_VOLUNTEER_TASKS,
} from '@/data/mock/reservations';

const STORAGE_KEY = 'foodbridge_demo_state_v1';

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
  savedListingIds: string[];
  theme: 'light' | 'dark';
}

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
  loginWithCredentials: (email: string, role?: UserRole) => User | null;
  registerDemoUser: (payload: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    location: string;
    organisationName?: string;
  }) => User;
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
  verifyOrganisation: (orgId: string, decision: 'verified' | 'rejected', reason?: string) => void;
  toggleUserStatus: (userId: string) => void;
  updateComplaint: (id: string, status: Complaint['status'], resolutionNotes?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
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

  const loginAsDemo = (role: UserRole): User => {
    const user = DEMO_USERS[role];
    setState((prev) => ({ ...prev, currentUser: user }));
    return user;
  };

  const loginWithCredentials = (email: string, role?: UserRole): User | null => {
    const existing = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      setState((prev) => ({ ...prev, currentUser: existing }));
      return existing;
    }
    const fallback = DEMO_USERS[role || 'provider'];
    const sessionUser: User = { ...fallback, email };
    setState((prev) => ({ ...prev, currentUser: sessionUser }));
    return sessionUser;
  };

  const registerDemoUser: AppContextValue['registerDemoUser'] = (payload) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      location: payload.location,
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
    return newUser;
  };

  const logout = () => setState((prev) => ({ ...prev, currentUser: null }));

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
    return newListing;
  };

  const updateListing = (id: string, updates: Partial<FoodListing>) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }));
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

  const verifyOrganisation = (orgId: string, decision: 'verified' | 'rejected', reason?: string) => {
    setState((prev) => ({
      ...prev,
      organisations: prev.organisations.map((o) =>
        o.id === orgId
          ? {
              ...o,
              verificationStatus: decision,
              rejectionReason: decision === 'rejected' ? reason : undefined,
            }
          : o
      ),
    }));
  };

  const toggleUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
      ),
    }));
  };

  const updateComplaint = (id: string, status: Complaint['status'], resolutionNotes?: string) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status, resolutionNotes: resolutionNotes ?? c.resolutionNotes } : c
      ),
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
