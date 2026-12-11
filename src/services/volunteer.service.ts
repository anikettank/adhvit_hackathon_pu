import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export const volunteerService = {
  async listOpenTasks(): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('volunteer_tasks')
      .select('*')
      .eq('task_status', 'open')
      .order('pickup_deadline', { ascending: true });
    return error ? fail(error.message) : ok(data || []);
  },

  async acceptTask(taskId: string, volunteerId: string): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('volunteer_tasks')
      .update({
        volunteer_id: volunteerId,
        task_status: 'assigned',
        accepted_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('task_status', 'open')
      .select()
      .single();
    return error ? fail(error.message) : ok(data, 'Task accepted');
  },

  async updateAvailability(
    volunteerId: string,
    availabilityStatus: 'available' | 'busy' | 'offline'
  ): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('volunteers')
      .update({ availability_status: availabilityStatus })
      .eq('id', volunteerId)
      .select()
      .single();
    return error ? fail(error.message) : ok(data, 'Availability updated');
  },
};
