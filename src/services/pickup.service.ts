import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export const pickupService = {
  async generatePickupToken(
    reservationId: string,
    taskId?: string
  ): Promise<ApiResponse<{ token: string; expires_at: string }>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.functions.invoke('generate-pickup-token', {
      body: { reservation_id: reservationId, task_id: taskId },
    });
    if (error || !data?.success) {
      return fail(error?.message || data?.message || 'Failed to generate pickup token');
    }
    return ok(data.data, data.message);
  },

  async verifyPickupToken(
    reservationId: string,
    token: string
  ): Promise<ApiResponse<{ verified_at: string }>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.functions.invoke('verify-pickup-token', {
      body: { reservation_id: reservationId, token },
    });
    if (error || !data?.success) {
      return fail(error?.message || data?.message || 'Pickup verification failed');
    }
    return ok(data.data, data.message);
  },

  async confirmDelivery(reservationId: string): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.rpc('confirm_delivery', {
      p_reservation_id: reservationId,
    });
    return error ? fail(error.message) : ok(data, 'Delivery confirmed & impact recorded');
  },
};
