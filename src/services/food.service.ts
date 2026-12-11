import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export const foodService = {
  async listAvailable(): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('food_listings')
      .select('*')
      .in('listing_status', ['available', 'partially_reserved'])
      .gt('pickup_deadline', new Date().toISOString())
      .order('created_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },

  async listByProvider(providerId: string): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('food_listings')
      .select('*')
      .eq('provider_id', providerId)
      .order('created_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },

  async createListing(payload: Record<string, unknown>): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('food_listings')
      .insert(payload)
      .select()
      .single();
    return error ? fail(error.message) : ok(data, 'Food listing created');
  },

  async updateListing(
    listingId: string,
    updates: Record<string, unknown>
  ): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('food_listings')
      .update(updates)
      .eq('id', listingId)
      .select()
      .single();
    return error ? fail(error.message) : ok(data, 'Food listing updated');
  },

  async deleteDraft(listingId: string): Promise<ApiResponse<null>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { error } = await supabase
      .from('food_listings')
      .delete()
      .eq('id', listingId)
      .eq('listing_status', 'draft');
    return error ? fail(error.message) : ok(null, 'Draft deleted');
  },
};
