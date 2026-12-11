import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: 'provider' | 'ngo' | 'volunteer' | 'admin';
  account_status: 'active' | 'suspended' | 'pending';
}

export const profileService = {
  async getMyProfile(userId: string): Promise<ApiResponse<ProfileRow>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    return error ? fail(error.message) : ok(data as ProfileRow);
  },

  async updateMyProfile(
    userId: string,
    updates: Partial<Pick<ProfileRow, 'full_name' | 'phone' | 'avatar_url'>>
  ): Promise<ApiResponse<ProfileRow>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    return error ? fail(error.message) : ok(data as ProfileRow, 'Profile updated');
  },
};
