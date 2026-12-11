import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json(
        { success: false, data: null, message: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      );
    }

    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData } = await userClient.auth.getUser();
    if (!userData.user) {
      return Response.json(
        { success: false, data: null, message: 'Invalid session' },
        { status: 401, headers: corsHeaders }
      );
    }

    const { reservation_id, token } = await req.json();
    if (!reservation_id || !token) {
      return Response.json(
        { success: false, data: null, message: 'reservation_id and token are required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: record, error } = await adminClient
      .from('pickup_verifications')
      .select('*')
      .eq('reservation_id', reservation_id)
      .single();

    if (error || !record) {
      return Response.json(
        { success: false, data: null, message: 'Verification record not found' },
        { status: 404, headers: corsHeaders }
      );
    }

    if (record.verification_status !== 'pending') {
      return Response.json(
        { success: false, data: null, message: 'QR token already used or invalidated' },
        { status: 409, headers: corsHeaders }
      );
    }

    if (new Date(record.token_expires_at).getTime() <= Date.now()) {
      return Response.json(
        { success: false, data: null, message: 'QR token has expired' },
        { status: 410, headers: corsHeaders }
      );
    }

    const providedHash = await sha256Hex(token);
    if (providedHash !== record.pickup_qr_token_hash) {
      return Response.json(
        { success: false, data: null, message: 'Invalid QR token' },
        { status: 403, headers: corsHeaders }
      );
    }

    const now = new Date().toISOString();
    await adminClient
      .from('pickup_verifications')
      .update({
        verification_status: 'pickup_verified',
        pickup_verified_at: now,
        pickup_confirmed_by: userData.user.id,
      })
      .eq('id', record.id);

    await adminClient
      .from('reservations')
      .update({ reservation_status: 'picked_up' })
      .eq('id', reservation_id);

    await adminClient
      .from('volunteer_tasks')
      .update({ task_status: 'pickup_verified' })
      .eq('reservation_id', reservation_id);

    return Response.json(
      { success: true, data: { verified_at: now }, message: 'Pickup verified securely' },
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return Response.json(
      { success: false, data: null, message: (err as Error).message },
      { status: 500, headers: corsHeaders }
    );
  }
});
