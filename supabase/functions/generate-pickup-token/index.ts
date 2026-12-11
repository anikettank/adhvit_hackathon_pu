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

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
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

    const { reservation_id, task_id } = await req.json();
    if (!reservation_id) {
      return Response.json(
        { success: false, data: null, message: 'reservation_id is required' },
        { status: 400, headers: corsHeaders }
      );
    }

    const rawBytes = new Uint8Array(24);
    crypto.getRandomValues(rawBytes);
    const token = Array.from(rawBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const tokenHash = await sha256Hex(token);
    const expiresAt = new Date(Date.now() + 4 * 3600 * 1000).toISOString();

    const { error } = await adminClient.from('pickup_verifications').upsert(
      {
        reservation_id,
        task_id: task_id ?? null,
        pickup_qr_token_hash: tokenHash,
        token_expires_at: expiresAt,
        verification_status: 'pending',
      },
      { onConflict: 'reservation_id' }
    );

    if (error) {
      return Response.json(
        { success: false, data: null, message: error.message },
        { status: 400, headers: corsHeaders }
      );
    }

    return Response.json(
      { success: true, data: { token, expires_at: expiresAt }, message: 'Short-lived QR token generated' },
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return Response.json(
      { success: false, data: null, message: (err as Error).message },
      { status: 500, headers: corsHeaders }
    );
  }
});
