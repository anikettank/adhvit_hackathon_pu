/**
 * Google OAuth login integration using the existing Supabase Auth system.
 * Avoids creating a separate auth system; backend validates tokens and assigns roles.
 */
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export const oauthService = {
  async signInWithGoogle(): Promise<{ ok: boolean; message: string }> {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/provider`,
      },
    });

    if (error) {
      return {
        ok: false,
        message: `${error.message}. Enable Google Provider in Supabase Auth → Sign In / Providers.`,
      };
    }

    return { ok: true, message: 'Redirecting to Google sign-in...' };
  },
};
