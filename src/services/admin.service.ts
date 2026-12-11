import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export const adminService = {
  async listUsers(): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    return error ? fail(error.message) : ok(data || []);
  },

  async listAuditLogs(limit = 50): Promise<ApiResponse<Record<string, unknown>[]>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    return error ? fail(error.message) : ok(data || []);
  },

  async resolveReport(
    reportId: string,
    status: 'under_review' | 'resolved' | 'rejected',
    adminNotes: string
  ): Promise<ApiResponse<Record<string, unknown>>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase is not configured');
    const { data, error } = await supabase
      .from('reports')
      .update({
        status,
        admin_notes: adminNotes,
        resolved_at: status === 'resolved' || status === 'rejected' ? new Date().toISOString() : null,
      })
      .eq('id', reportId)
      .select()
      .single();
    return error ? fail(error.message) : ok(data, `Report ${status}`);
  },
};
