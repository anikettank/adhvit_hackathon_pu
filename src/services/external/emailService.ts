/**
 * Resend transactional email client calling the secure Supabase Edge Function
 * (`send-email`) or optional custom backend (`POST /api/email/send`).
 * Never embeds RESEND_API_KEY in frontend code.
 */
import { apiConfig, fetchWithTimeout, integrationStatus } from '@/config/apiConfig';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type EmailEventType =
  | 'registration_welcome'
  | 'listing_created'
  | 'donation_confirmed'
  | 'reservation_confirmed'
  | 'volunteer_assigned'
  | 'pickup_confirmed'
  | 'delivery_confirmed'
  | 'account_notice';

export interface EmailRequestPayload {
  to: string;
  event: EmailEventType;
  subject: string;
  data: Record<string, string | number>;
}

export interface EmailResponse {
  sent: boolean;
  mocked: boolean;
  id?: string | null;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailService = {
  async sendTransactionalEmail(payload: EmailRequestPayload): Promise<EmailResponse> {
    if (!EMAIL_REGEX.test(payload.to.trim())) {
      return { sent: false, mocked: false, message: 'Invalid recipient email address.' };
    }

    // 1. Prefer Supabase Edge Function ("send-email") when user has an active session
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          const { data, error } = await supabase.functions.invoke<{
            success?: boolean;
            id?: string | null;
            code?: string;
            message?: string;
          }>('send-email', { body: payload });

          if (!error && data?.success) {
            return {
              sent: true,
              mocked: false,
              id: data.id ?? null,
              message: data.message || 'Email dispatched via Resend.',
            };
          }

          if (data?.code === 'RESEND_NOT_CONFIGURED') {
            return {
              sent: false,
              mocked: true,
              message:
                'Email queued in demo mode (set RESEND_API_KEY in Supabase Edge Function Secrets to send live emails).',
            };
          }

          if (error) {
            return {
              sent: false,
              mocked: true,
              message: `Edge Function "send-email" unavailable (${error.message}); simulated in demo mode.`,
            };
          }

          return {
            sent: false,
            mocked: false,
            message: data?.message || 'Failed to send email.',
          };
        }
      } catch (err) {
        return {
          sent: false,
          mocked: true,
          message: `Email Edge Function unreachable (${(err as Error).message}); simulated in demo mode.`,
        };
      }
    }

    // 2. Fallback to optional custom backend API if VITE_API_BASE_URL is configured
    if (integrationStatus.backendApi) {
      try {
        const res = await fetchWithTimeout(
          `${apiConfig.apiBaseUrl}/api/email/send`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          },
          8000
        );
        if (!res.ok) {
          return { sent: false, mocked: false, message: `Email endpoint returned HTTP ${res.status}` };
        }
        return { sent: true, mocked: false, message: 'Email sent via backend Resend service.' };
      } catch (err) {
        return {
          sent: false,
          mocked: false,
          message: (err as Error).message || 'Email request failed.',
        };
      }
    }

    return {
      sent: false,
      mocked: true,
      message: `Email workflow "${payload.event}" simulated in demo mode (sign in & deploy "send-email" Edge Function with RESEND_API_KEY).`,
    };
  },

  sendRegistrationEmail(to: string, name: string, role: string) {
    return this.sendTransactionalEmail({
      to,
      event: 'registration_welcome',
      subject: 'Welcome to FoodBridge',
      data: { name, role },
    });
  },

  sendDonationConfirmationEmail(
    to: string,
    params: { partner: string; listingTitle: string; quantityKg: number; pickupDeadline: string }
  ) {
    return this.sendTransactionalEmail({
      to,
      event: 'donation_confirmed',
      subject: `Donation Confirmed: ${params.listingTitle}`,
      data: params,
    });
  },

  sendPickupNotificationEmail(
    to: string,
    params: { partner: string; listingTitle: string; status: string; pickupAddress: string }
  ) {
    return this.sendTransactionalEmail({
      to,
      event: 'pickup_confirmed',
      subject: `Food Pickup Update: ${params.listingTitle}`,
      data: params,
    });
  },

  sendGeneralNotificationEmail(to: string, subject: string, message: string) {
    return this.sendTransactionalEmail({
      to,
      event: 'account_notice',
      subject,
      data: { message },
    });
  },
};
