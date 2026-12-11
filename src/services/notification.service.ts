import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export const notificationService = {
  async listForUser(userId: string): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },

  async markAsRead(notificationId: string): Promise<ApiResponse<null>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
    return error ? fail(error.message) : ok(null, 'Marked as read');
  },

  subscribeToUserNotifications(
    userId: string,
    onInsert: (payload: Record<string, unknown>) => void
  ): () => void {
    if (!isSupabaseConfigured || !supabase) return () => {};
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => onInsert(payload.new as Record<string, unknown>)
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  },
};
