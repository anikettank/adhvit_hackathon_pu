import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface CreateReservationPayload {
  listingId: string;
  ngoId: string;
  reservedQuantity: number;
  requestedPickupTime: string;
  specialInstructions?: string;
}

export const reservationService = {
  async createAtomic(payload: CreateReservationPayload): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.rpc('create_food_reservation', {
      p_listing_id: payload.listingId,
      p_ngo_id: payload.ngoId,
      p_reserved_quantity: payload.reservedQuantity,
      p_requested_pickup_time: payload.requestedPickupTime,
      p_special_instructions: payload.specialInstructions ?? null,
    });
    return error ? fail(error.message) : ok(data, 'Reservation created atomically');
  },

  async cancelAtomic(reservationId: string, reason?: string): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.rpc('cancel_reservation', {
      p_reservation_id: reservationId,
      p_reason: reason ?? 'Cancelled by user',
    });
    return error ? fail(error.message) : ok(data, 'Reservation cancelled');
  },

  async listForNgo(ngoId: string): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .eq('ngo_id', ngoId)
      .order('created_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },
};
