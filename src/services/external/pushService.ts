/**
 * Firebase Cloud Messaging & browser Push Notification service.
 * Uses the Firebase Web SDK (getMessaging, getToken, onMessage) when configured,
 * with graceful browser-permission and backend-endpoint fallbacks.
 */
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage, type MessagePayload } from 'firebase/messaging';
import { apiConfig, fetchWithTimeout, integrationStatus } from '@/config/apiConfig';

export interface PushRegistrationResult {
  permission: NotificationPermission | 'unsupported';
  fcmConfigured: boolean;
  token: string | null;
  registeredWithBackend: boolean;
  message: string;
}

function getFirebaseApp(): FirebaseApp | null {
  if (!integrationStatus.firebase) return null;
  if (getApps().length > 0) return getApps()[0];
  return initializeApp({
    apiKey: apiConfig.firebase.apiKey,
    authDomain: apiConfig.firebase.authDomain,
    projectId: apiConfig.firebase.projectId,
    messagingSenderId: apiConfig.firebase.messagingSenderId,
    appId: apiConfig.firebase.appId,
  });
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
        token: null,
        registeredWithBackend: false,
        message: 'Browser notifications are not supported on this device.',
      };
    }

    const permission = await window.Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        permission,
        fcmConfigured: integrationStatus.firebase,
        token: null,
        registeredWithBackend: false,
        message:
          permission === 'denied'
            ? 'Notification permission denied in browser settings.'
            : 'Notification permission dismissed.',
      };
    }

    if (!integrationStatus.firebase) {
      return {
        permission,
        fcmConfigured: false,
        token: null,
        registeredWithBackend: false,
        message:
          'Browser permission granted. Add VITE_FIREBASE_* keys to generate an FCM device token.',
      };
    }

    let fcmToken: string | null = null;
    try {
      const supported = await isSupported();
      const app = getFirebaseApp();
      if (supported && app && 'serviceWorker' in navigator) {
        const swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        const messaging = getMessaging(app);
        fcmToken = await getToken(messaging, {
          vapidKey: apiConfig.firebase.vapidKey || undefined,
          serviceWorkerRegistration: swRegistration,
        });
      }
    } catch {
      return {
        permission,
        fcmConfigured: true,
        token: null,
        registeredWithBackend: false,
        message: 'Permission granted, but FCM token generation failed (check VAPID key & service worker).',
      };
    }

    if (!integrationStatus.backendApi) {
      return {
        permission,
        fcmConfigured: true,
        token: fcmToken,
        registeredWithBackend: false,
        message: fcmToken
          ? 'FCM token generated. Set VITE_API_BASE_URL to sync this token with your backend.'
          : 'Permission granted. Set VITE_API_BASE_URL to register device tokens.',
      };
    }

    try {
      const res = await fetchWithTimeout(`${apiConfig.apiBaseUrl}/api/notifications/register-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          token: fcmToken,
          platform: 'web',
          userAgent: navigator.userAgent,
          projectId: apiConfig.firebase.projectId,
        }),
      });
      if (!res.ok) {
        return {
          permission,
          fcmConfigured: true,
          token: fcmToken,
          registeredWithBackend: false,
          message: `Token generated, but backend returned HTTP ${res.status}.`,
        };
      }
      return {
        permission,
        fcmConfigured: true,
        token: fcmToken,
        registeredWithBackend: true,
        message: 'FCM device token generated and registered with backend.',
      };
    } catch {
      return {
        permission,
        fcmConfigured: true,
        token: fcmToken,
        registeredWithBackend: false,
        message: 'FCM token generated, but backend token endpoint is unreachable.',
      };
    }
  },

  async subscribeForegroundMessages(onReceive: (payload: MessagePayload) => void): Promise<() => void> {
    if (!integrationStatus.firebase) return () => {};
    try {
      const supported = await isSupported();
      const app = getFirebaseApp();
      if (!supported || !app) return () => {};
      const messaging = getMessaging(app);
      return onMessage(messaging, onReceive);
    } catch {
      return () => {};
    }
  },
};
