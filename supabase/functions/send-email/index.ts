import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { renderEmailTemplate, type EmailEventType } from './templates.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VALID_EVENTS = new Set<EmailEventType>([
  'registration_welcome',
  'listing_created',
  'donation_confirmed',
  'reservation_confirmed',
  'volunteer_assigned',
  'pickup_confirmed',
  'delivery_confirmed',
  'account_notice',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return Response.json(
      { success: false, message: 'Method not allowed' },
      { status: 405, headers: corsHeaders }
    );
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json(
        { success: false, message: 'Missing Authorization header' },
        { status: 401, headers: corsHeaders }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json(
        { success: false, message: 'Unauthorized: invalid or expired session' },
        { status: 401, headers: corsHeaders }
      );
    }

    const body = (await req.json()) as {
      to?: string;
      event?: EmailEventType;
      subject?: string;
      data?: Record<string, string | number>;
    };

    const to = body.to?.trim() || '';
    const event = body.event;
    const subject = body.subject?.trim() || 'FoodBridge Update';
    const data = body.data && typeof body.data === 'object' ? body.data : {};

    if (!EMAIL_REGEX.test(to)) {
      return Response.json(
        { success: false, message: 'Invalid recipient email address' },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!event || !VALID_EVENTS.has(event)) {
      return Response.json(
        { success: false, message: 'Unsupported email event template' },
        { status: 400, headers: corsHeaders }
      );
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.warn('[send-email] RESEND_API_KEY is not configured in Supabase Edge Function secrets.');
      return Response.json(
        {
          success: false,
          code: 'RESEND_NOT_CONFIGURED',
          message: 'RESEND_API_KEY is not configured on the server.',
        },
        { status: 503, headers: corsHeaders }
      );
    }

    const fromAddress =
      Deno.env.get('RESEND_FROM_EMAIL') || 'FoodBridge <onboarding@resend.dev>';
    const rendered = renderEmailTemplate(event, subject, data);

    console.log(`[send-email] Dispatching event=${event} user=${user.id} to=${to}`);

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [to],
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
      }),
    });

    const resendBody = await resendRes.json().catch(() => ({}));

    if (!resendRes.ok) {
      console.error('[send-email] Resend API error:', resendRes.status, resendBody);
      return Response.json(
        {
          success: false,
          message: resendBody?.message || `Resend API returned HTTP ${resendRes.status}`,
        },
        { status: 502, headers: corsHeaders }
      );
    }

    console.log(`[send-email] Sent id=${resendBody?.id ?? 'unknown'} event=${event}`);

    return Response.json(
      {
        success: true,
        id: resendBody?.id ?? null,
        message: 'Email dispatched via Resend.',
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    console.error('[send-email] Unexpected error:', err);
    return Response.json(
      { success: false, message: (err as Error).message || 'Internal server error' },
      { status: 500, headers: corsHeaders }
    );
  }
});
