import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface OrganisationInput {
  owner_id: string;
  organisation_name: string;
  organisation_type:
    | 'restaurant'
    | 'hotel'
    | 'hostel'
    | 'canteen'
    | 'event_organiser'
    | 'ngo'
    | 'shelter'
    | 'community_kitchen'
    | 'food_bank';
  registration_number?: string;
  description?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  operating_hours?: string;
  service_radius?: number;
  storage_capacity?: number;
}

export const organisationService = {
  async create(input: OrganisationInput): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('organisations')
      .insert({ ...input, verification_status: 'pending' })
      .select()
      .single();
    return error ? fail(error.message) : ok(data, 'Organisation submitted for verification');
  },

  async listVerified(): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('organisations')
      .select('*')
      .eq('verification_status', 'verified');
    return error ? fail(error.message) : ok(data || []);
  },

  async updateVerification(
    orgId: string,
    status: 'verified' | 'rejected' | 'suspended'
  ): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('organisations')
      .update({ verification_status: status })
      .eq('id', orgId)
      .select()
      .single();
    return error ? fail(error.message) : ok(data, `Organisation ${status}`);
  },
};
