/**
 * Resend transactional email client calling a secure backend endpoint.
 * Never embeds RESEND_API_KEY in frontend code.
 */
import { apiConfig, fetchWithTimeout, integrationStatus } from '@/config/apiConfig';

export type EmailEventType =
  | 'listing_created'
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
  message: string;
}

export const emailService = {
  async sendTransactionalEmail(payload: EmailRequestPayload): Promise<EmailResponse> {
    if (!integrationStatus.backendApi) {
      return {
        sent: false,
        mocked: true,
        message: `Email workflow "${payload.event}" queued in demo mode (VITE_API_BASE_URL not configured).`,
      };
    }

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
  },
};
