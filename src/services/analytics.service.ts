import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface PlatformImpactSummary {
  total_food_kg: number;
  total_meals_redistributed: number;
  estimated_co2_avoided_kg: number;
  completed_donations: number;
}

export const analyticsService = {
  async getPlatformSummary(): Promise<ApiResponse<PlatformImpactSummary>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('platform_impact_summary')
      .select('*')
      .single();
    return error ? fail(error.message) : ok(data as PlatformImpactSummary);
  },

  async getImpactRecords(): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('impact_records')
      .select('*')
      .order('completed_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },
};
