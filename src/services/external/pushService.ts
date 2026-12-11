/**
 * Firebase Cloud Messaging & browser Push Notification helper.
 * Handles permission requests, graceful fallbacks, and backend token registration.
 */
import { apiConfig, fetchWithTimeout, integrationStatus } from '@/config/apiConfig';

export interface PushRegistrationResult {
  permission: NotificationPermission | 'unsupported';
  fcmConfigured: boolean;
  registeredWithBackend: boolean;
  message: string;
}

export const pushService = {
  getPermissionState(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return window.Notification.permission;
  },

  async requestPermissionAndRegister(userId?: string): Promise<PushRegistrationResult> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return {
        permission: 'unsupported',
        fcmConfigured: integrationStatus.firebase,
        registeredWithBackend: false,
        message: 'Browser notifications are not supported on this device.',
      };
    }

    const permission = await window.Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        permission,
        fcmConfigured: integrationStatus.firebase,
        registeredWithBackend: false,
        message:
          permission === 'denied'
            ? 'Notification permission denied in browser settings.'
            : 'Notification permission dismissed.',
      };
    }

    if (!integrationStatus.firebase || !integrationStatus.backendApi) {
      return {
        permission,
        fcmConfigured: integrationStatus.firebase,
        registeredWithBackend: false,
        message:
          'Browser permission granted. Add Firebase VITE_FIREBASE_* keys and VITE_API_BASE_URL to register FCM device tokens.',
      };
    }

    try {
      await fetchWithTimeout(`${apiConfig.apiBaseUrl}/api/notifications/register-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, platform: 'web', projectId: apiConfig.firebase.projectId }),
      });
      return {
        permission,
        fcmConfigured: true,
        registeredWithBackend: true,
        message: 'Push notification preferences synced with backend.',
      };
    } catch {
      return {
        permission,
        fcmConfigured: true,
        registeredWithBackend: false,
        message: 'Permission granted, but backend token endpoint is unreachable.',
      };
    }
  },
};
