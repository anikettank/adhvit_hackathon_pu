/**
 * Maps frontend TypeScript models to PostgreSQL table columns and handles
 * non-blocking Supabase reads/writes when a real Supabase Auth session is active.
 */
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DietaryType, FoodCategory, FoodListing, ListingStatus, Organisation } from '@/types';

const CATEGORY_TO_DB: Record<FoodCategory, string> = {
  'Cooked Meals': 'cooked_meals',
  'Bakery & Bread': 'bakery',
  'Fresh Produce': 'fruits',
  'Dairy & Chilled': 'dairy',
  'Packaged & Dry': 'packaged_food',
  Beverages: 'other',
  'Banquet Surplus': 'cooked_meals',
};

const DB_TO_CATEGORY: Record<string, FoodCategory> = {
  cooked_meals: 'Cooked Meals',
  bakery: 'Bakery & Bread',
  fruits: 'Fresh Produce',
  vegetables: 'Fresh Produce',
  dairy: 'Dairy & Chilled',
  packaged_food: 'Packaged & Dry',
  other: 'Beverages',
};

const DIET_TO_DB: Record<DietaryType, string> = {
  vegetarian: 'vegetarian',
  'non-vegetarian': 'non_vegetarian',
  vegan: 'vegan',
};

const DB_TO_DIET: Record<string, DietaryType> = {
  vegetarian: 'vegetarian',
  non_vegetarian: 'non-vegetarian',
  vegan: 'vegan',
};

const STATUS_TO_DB: Record<ListingStatus, string> = {
  active: 'available',
  partially_reserved: 'partially_reserved',
  reserved: 'fully_reserved',
  completed: 'completed',
  expired: 'expired',
  cancelled: 'cancelled',
  draft: 'draft',
  flagged: 'pending_review',
};

const DB_TO_STATUS: Record<string, ListingStatus> = {
  available: 'active',
  partially_reserved: 'partially_reserved',
  fully_reserved: 'reserved',
  completed: 'completed',
  expired: 'expired',
  cancelled: 'cancelled',
  draft: 'draft',
  pending_review: 'flagged',
  rejected: 'cancelled',
};

export function isUuid(val?: string): boolean {
  if (!val) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
}

export function mapDbListingToFrontend(row: Record<string, unknown>): FoodListing {
  return {
    id: String(row.id),
    providerId: String(row.provider_id),
    providerName: String((row.organisations as { organisation_name?: string } | undefined)?.organisation_name || 'Verified Partner'),
    providerType: 'Restaurant',
    title: String(row.title || ''),
    description: String(row.description || ''),
    category: DB_TO_CATEGORY[String(row.category)] || 'Cooked Meals',
    dietaryType: DB_TO_DIET[String(row.food_type)] || 'vegetarian',
    images: Array.isArray(row.image_urls) && row.image_urls.length > 0 ? (row.image_urls as string[]) : [],
    portions: Number(row.meal_portions || 1),
    totalQuantityKg: Number(row.total_quantity || 1),
    reservedQuantityKg: Number(row.reserved_quantity || 0),
    unit: (row.quantity_unit as FoodListing['unit']) || 'kg',
    preparationDate: String(row.preparation_date || '2026-12-12'),
    preparationTime: String(row.preparation_time || '12:00'),
    availableFrom: String(row.pickup_start_time || new Date().toISOString()),
    pickupStartTime: String(row.pickup_start_time || new Date().toISOString()),
    pickupDeadline: String(row.pickup_deadline || new Date().toISOString()),
    pickupAddress: String(row.pickup_address || ''),
    lat: Number(row.latitude || 12.9784),
    lng: Number(row.longitude || 77.6408),
    distanceKm: 2.5,
    storageConditions: String(row.storage_condition || ''),
    packagingCondition: String(row.packaging_condition || ''),
    allergens: Array.isArray(row.allergen_information) ? (row.allergen_information as string[]) : [],
    ingredients: String(row.ingredient_information || ''),
    safetyDeclarationAccepted: Boolean(row.safety_declaration),
    specialInstructions: row.special_instructions ? String(row.special_instructions) : undefined,
    contactPhone: '',
    status: DB_TO_STATUS[String(row.listing_status)] || 'active',
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export async function insertListingToSupabase(
  listing: FoodListing,
  fallbackUser?: { name: string; email: string; phone: string }
): Promise<{ id?: string; orgId?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase not configured' };
  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  if (!session) return { error: 'Not signed in with a real Supabase Auth account (using local demo mode)' };

  let providerOrgId = isUuid(listing.providerId) ? listing.providerId : undefined;

  if (!providerOrgId) {
    // Ensure profile exists without triggering role-escalation trigger on existing rows
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('id', session.user.id)
      .maybeSingle();

    if (!existingProfile) {
      const { error: profErr } = await supabase.from('profiles').insert({
        id: session.user.id,
        full_name: fallbackUser?.name || session.user.email?.split('@')[0] || 'Provider',
        email: fallbackUser?.email || session.user.email || '',
        phone: fallbackUser?.phone || listing.contactPhone || '',
        role: 'provider',
        account_status: 'active',
      });
      if (profErr) {
        return { error: `Profile creation failed: ${profErr.message}` };
      }
    }

    // Look up or create organisation for this user
    const { data: existingOrg } = await supabase
      .from('organisations')
      .select('id')
      .eq('owner_id', session.user.id)
      .maybeSingle();

    if (existingOrg?.id) {
      providerOrgId = existingOrg.id;
    } else {
      const { data: newOrg, error: orgErr } = await supabase
        .from('organisations')
        .insert({
          owner_id: session.user.id,
          organisation_name: listing.providerName || 'Share Dish Partner Kitchen',
          organisation_type: 'restaurant',
          email: fallbackUser?.email || session.user.email || '',
          phone: fallbackUser?.phone || listing.contactPhone || '+91 98450 00000',
          address: listing.pickupAddress || 'Local Hub',
          city: 'Local Hub',
          verification_status: 'verified',
        })
        .select('id')
        .single();

      if (orgErr || !newOrg?.id) {
        return { error: `Organisation setup failed: ${orgErr?.message || 'unknown error'}` };
      }
      providerOrgId = newOrg.id;
    }
  }

  // Ensure pickup_deadline > pickup_start_time to satisfy chk_valid_deadline
  const startMs = new Date(listing.pickupStartTime).getTime();
  const endMs = new Date(listing.pickupDeadline).getTime();
  const safeDeadline =
    Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
      ? listing.pickupDeadline
      : new Date((Number.isFinite(startMs) ? startMs : Date.now()) + 3 * 3600 * 1000).toISOString();

  const { data, error } = await supabase
    .from('food_listings')
    .insert({
      provider_id: providerOrgId,
      title: listing.title,
      description: listing.description,
      category: CATEGORY_TO_DB[listing.category] || 'cooked_meals',
      food_type: DIET_TO_DB[listing.dietaryType] || 'vegetarian',
      image_urls: listing.images.filter((img) => !img.startsWith('data:')),
      total_quantity: listing.totalQuantityKg,
      reserved_quantity: 0,
      quantity_unit: listing.unit,
      meal_portions: listing.portions,
      preparation_date: listing.preparationDate,
      preparation_time: listing.preparationTime,
      pickup_start_time: listing.pickupStartTime,
      pickup_deadline: safeDeadline,
      storage_condition: listing.storageConditions,
      packaging_condition: listing.packagingCondition,
      ingredient_information: listing.ingredients,
      allergen_information: listing.allergens,
      safety_declaration: listing.safetyDeclarationAccepted,
      pickup_address: listing.pickupAddress,
      latitude: listing.lat,
      longitude: listing.lng,
      special_instructions: listing.specialInstructions || null,
      listing_status: STATUS_TO_DB[listing.status] || 'available',
    })
    .select('id')
    .single();

  if (error) return { error: error.message };
  return { id: data?.id, orgId: providerOrgId };
}


export async function updateListingInSupabase(
  id: string,
  updates: Partial<FoodListing>
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase || !isUuid(id)) return {};
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.totalQuantityKg !== undefined) payload.total_quantity = updates.totalQuantityKg;
  if (updates.reservedQuantityKg !== undefined) payload.reserved_quantity = updates.reservedQuantityKg;
  if (updates.pickupDeadline !== undefined) payload.pickup_deadline = updates.pickupDeadline;
  if (updates.status !== undefined) {
    payload.listing_status = STATUS_TO_DB[updates.status] || 'available';
  }
  if (Object.keys(payload).length === 0) return {};
  const { error } = await supabase.from('food_listings').update(payload).eq('id', id);
  return error ? { error: error.message } : {};
}

export async function updateReservationStatusInSupabase(
  id: string,
  status: string,
  volunteerId?: string
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase || !isUuid(id)) return {};
  const payload: Record<string, unknown> = { reservation_status: status };
  if (volunteerId && isUuid(volunteerId)) payload.assigned_volunteer_id = volunteerId;
  const { error } = await supabase.from('reservations').update(payload).eq('id', id);
  return error ? { error: error.message } : {};
}

export async function updateVolunteerTaskStatusInSupabase(
  taskId: string,
  status: string
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase || !isUuid(taskId)) return {};
  const { error } = await supabase
    .from('volunteer_tasks')
    .update({ task_status: status })
    .eq('id', taskId);
  return error ? { error: error.message } : {};
}

export async function verifyOrganisationInSupabase(
  orgId: string,
  status: string
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase || !isUuid(orgId)) return {};
  const { error } = await supabase
    .from('organisations')
    .update({ verification_status: status })
    .eq('id', orgId);
  return error ? { error: error.message } : {};
}


export async function createReservationInSupabase(params: {
  listingId: string;
  ngoId?: string;
  reservedQuantityKg: number;
  intendedCollectionTime: string;
  specialInstructions?: string;
}): Promise<{ id?: string; ngoId?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { error: 'Supabase not configured' };
  if (!isUuid(params.listingId)) return { error: 'Listing is not synced to Supabase yet' };

  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  if (!session) return { error: 'Not signed in with a real Supabase Auth account' };

  let resolvedNgoId = isUuid(params.ngoId) ? params.ngoId : undefined;
  if (!resolvedNgoId) {
    const { data: org } = await supabase
      .from('organisations')
      .select('id')
      .eq('owner_id', session.user.id)
      .maybeSingle();
    resolvedNgoId = org?.id;
  }

  if (!resolvedNgoId) {
    return { error: 'NGO organisation profile not found for your account.' };
  }

  const { data, error } = await supabase.rpc('create_food_reservation', {
    p_listing_id: params.listingId,
    p_ngo_id: resolvedNgoId,
    p_reserved_quantity: params.reservedQuantityKg,
    p_requested_pickup_time: params.intendedCollectionTime,
    p_special_instructions: params.specialInstructions || null,
  });

  if (error) return { error: error.message };
  const row = data as { id?: string } | null;
  return { id: row?.id, ngoId: resolvedNgoId };
}

export async function claimVolunteerTaskInSupabase(taskId: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase || !isUuid(taskId)) return {};
  const { error } = await supabase.rpc('claim_volunteer_task', { p_task_id: taskId });
  return error ? { error: error.message } : {};
}


export async function fetchVerifiedOrganisationsFromSupabase(): Promise<Organisation[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data } = await supabase
    .from('organisations')
    .select('*')
    .order('created_at', { ascending: false });
  if (!data) return [];
  return data.map((row) => {
    const rawType = String(row.organisation_type || 'restaurant');
    const isNgo = ['ngo', 'shelter', 'community_kitchen', 'food_bank'].includes(rawType);
    const mappedType: Organisation['type'] =
      rawType === 'event_organiser'
        ? 'event'
        : rawType === 'food_bank'
        ? 'ngo'
        : (['ngo', 'restaurant', 'hotel', 'hostel', 'canteen', 'event', 'shelter', 'community_kitchen'].includes(
            rawType
          )
            ? (rawType as Organisation['type'])
            : isNgo
            ? 'ngo'
            : 'restaurant');
    return {
      id: String(row.id),
      name: String(row.organisation_name || 'Organisation'),
      role: (isNgo ? 'ngo' : 'provider') as 'provider' | 'ngo',
      type: mappedType,
      category: rawType,
      description: String(row.description || ''),
      contactPerson: String(row.organisation_name || ''),
      email: String(row.email || ''),
      phone: String(row.phone || ''),
      address: String(row.address || ''),
      city: String(row.city || ''),
      lat: Number(row.latitude || 12.9716),
      lng: Number(row.longitude || 77.5946),
      operatingHours: String(row.operating_hours || '09:00 - 22:00'),
      registrationNumber: String(row.registration_number || ''),
      verificationStatus:
        (row.verification_status as 'pending' | 'verified' | 'rejected' | 'suspended') || 'pending',
      submittedAt: String(row.created_at || new Date().toISOString()),
      documents: Array.isArray(row.verification_documents)
        ? (row.verification_documents as unknown[]).map((d) =>
            typeof d === 'string'
              ? { name: d, type: 'document', verified: true }
              : (d as { name: string; type: string; verified: boolean })
          )
        : [],
      joinedAt: String(row.created_at || new Date().toISOString()).split('T')[0],
      maxStorageCapacityKg: row.storage_capacity ? Number(row.storage_capacity) : undefined,
    };
  });
}

export async function fetchNotificationsFromSupabase(userId: string) {
  if (!isSupabaseConfigured || !supabase || !isUuid(userId)) return [];
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (!data) return [];
  return data.map((n) => ({
    id: String(n.id),
    role: 'all' as const,
    title: String(n.title || ''),
    message: String(n.message || ''),
    type: 'info' as const,
    read: Boolean(n.is_read),
    createdAt: String(n.created_at || new Date().toISOString()),
  }));
}
