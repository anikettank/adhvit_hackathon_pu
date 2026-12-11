/**
 * Meta WhatsApp Cloud API frontend adapter.
 * Routes all template messages through backend endpoints; never stores access tokens in frontend.
 */
import { apiConfig, fetchWithTimeout, integrationStatus } from '@/config/apiConfig';

export type WhatsAppTemplate =
  | 'new_donation_alert'
  | 'ngo_reservation_alert'
  | 'volunteer_assignment'
  | 'pickup_reminder'
  | 'delivery_status_update';

export const whatsappService = {
  async sendTemplateAlert(params: {
    phone: string;
    template: WhatsAppTemplate;
    consentGranted: boolean;
    variables: string[];
  }): Promise<{ sent: boolean; mocked: boolean; message: string }> {
    if (!params.consentGranted) {
      return {
        sent: false,
        mocked: false,
        message: 'User has not opted in to WhatsApp notifications.',
      };
    }

    if (!integrationStatus.backendApi) {
      return {
        sent: false,
        mocked: true,
        message: `WhatsApp template "${params.template}" simulated in dev mode (backend endpoint required).`,
      };
    }

    try {
      const res = await fetchWithTimeout(`${apiConfig.apiBaseUrl}/api/whatsapp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        return { sent: false, mocked: false, message: `WhatsApp endpoint returned HTTP ${res.status}` };
      }
      return { sent: true, mocked: false, message: 'WhatsApp alert dispatched via backend.' };
    } catch (err) {
      return { sent: false, mocked: false, message: (err as Error).message };
    }
  },
};
