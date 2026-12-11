import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';
import { UserRole } from '@/types';

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: Extract<UserRole, 'provider' | 'ngo' | 'volunteer'>;
}

export const authService = {
  async signUp(input: RegisterInput): Promise<ApiResponse<{ userId: string }>> {
    if (!isSupabaseConfigured || !supabase) {
      return fail('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
    }

    // Never allow public registration as admin
    const safeRole: RegisterInput['role'] =
      input.role === 'ngo' || input.role === 'volunteer' ? input.role : 'provider';

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName,
          phone: input.phone,
          role: safeRole,
        },
      },
    });

    if (error || !data.user) {
      return fail(error?.message || 'Unable to register account');
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      role: safeRole,
      account_status: 'active',
    });

    if (profileError) {
      return fail(profileError.message);
    }

    return ok({ userId: data.user.id }, 'Account created. Verify your email if required.');
  },

  async signIn(email: string, password: string): Promise<ApiResponse<{ userId: string }>> {
    if (!isSupabaseConfigured || !supabase) {
      return fail('Supabase is not configured');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return fail(error?.message || 'Invalid credentials');
    }
    return ok({ userId: data.user.id }, 'Signed in successfully');
  },

  async signOut(): Promise<ApiResponse<null>> {
    if (!isSupabaseConfigured || !supabase) return ok(null);
    const { error } = await supabase.auth.signOut();
    return error ? fail(error.message) : ok(null, 'Signed out');
  },

  async resetPassword(email: string): Promise<ApiResponse<null>> {
    if (!isSupabaseConfigured || !supabase) {
      return fail('Supabase is not configured');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return error ? fail(error.message) : ok(null, 'Password reset email sent');
  },

  async getSession() {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
};
