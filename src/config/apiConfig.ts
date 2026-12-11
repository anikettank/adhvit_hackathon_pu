/**
 * Centralised public API configuration and timeout-safe fetch helper.
 * Reads only public VITE_* environment variables; never stores backend secrets.
 */

export const apiConfig = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '',
  cloudinary: {
    cloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined) || '',
    uploadPreset: (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined) || '',
  },
  firebase: {
    apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) || '',
    authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) || '',
    projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) || '',
    messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) || '',
    appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) || '',
    vapidKey: (import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined) || '',
  },
  googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '',
};

export const integrationStatus = {
  backendApi: Boolean(apiConfig.apiBaseUrl),
  cloudinary: Boolean(apiConfig.cloudinary.cloudName && apiConfig.cloudinary.uploadPreset),
  firebase: Boolean(
    apiConfig.firebase.apiKey &&
      apiConfig.firebase.projectId &&
      apiConfig.firebase.messagingSenderId &&
      apiConfig.firebase.appId
  ),
};

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}
