# FoodBridge – External API Integration Guide

This document describes all frontend-side external API integrations implemented in **FoodBridge**, their current status, required credentials, environment variables, backend endpoint contracts, and testing instructions.

---

## 1. Integration Status Overview

| Integration | Provider / Tech | Frontend Status | Backend / Credential Status | Notes |
| --- | --- | --- | --- | --- |
| **Database & Auth** | Supabase (`@supabase/supabase-js`) | **Ready** (`src/lib/supabase.ts`, `src/lib/supabaseSync.ts`) | **Configured** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in `.env.local`) | Auth, listings, reservations, tasks, notifications sync. |
| **Google OAuth** | Supabase Auth (`signInWithOAuth`) | **Ready** (`src/services/external/oauthService.ts`, `LoginPage.tsx`) | **Awaiting Supabase Dashboard Setup** | Enable Google provider & Client ID/Secret in Supabase Auth -> Providers -> Google. |
| **Maps & Geocoding** | Leaflet + OpenStreetMap + Nominatim + Browser Geolocation | **Ready** (`src/services/external/mapService.ts`, `CreateListingPage.tsx`, `MapPreview`) | **No API key required** | Uses OSM tiles, Nominatim search (rate-limited for client use), and `navigator.geolocation`. |
| **AI Assistant & Voice** | Gemini AI Adapter + Web Speech API + SpeechSynthesis | **Ready** (`src/services/ai/*`, `src/components/ai/*`, `supabase/functions/ai-assistant`) | **Awaiting `GEMINI_API_KEY`** | Edge Function `/functions/v1/ai-assistant` falls back to local demo adapter until `GEMINI_API_KEY` is set in Supabase secrets. |
| **Image Upload** | Cloudinary Unsigned Upload | **Ready** (`src/services/external/cloudinaryService.ts`, `CreateListingPage.tsx`) | **Awaiting `VITE_CLOUDINARY_CLOUD_NAME` & `VITE_CLOUDINARY_UPLOAD_PRESET`** | Validates JPEG/PNG/WEBP <= 5 MB, tracks progress via XHR, falls back to local DataURL when unconfigured. |
| **Email Notifications** | Resend (via Backend Endpoint) | **Ready** (`src/services/external/emailService.ts`) | **Awaiting Backend Endpoint & `RESEND_API_KEY`** | Calls `POST ${VITE_API_BASE_URL}/api/email/send`; uses dev fallback when `VITE_API_BASE_URL` is unset. |
| **Push Notifications** | Browser Notifications + Firebase Cloud Messaging (FCM) | **Ready** (`src/services/external/pushService.ts`, `NotificationPreferences.tsx`) | **Awaiting Firebase Config & Backend Token Endpoint** | Requests browser permission; registers token via `POST ${VITE_API_BASE_URL}/api/notifications/register-token`. |
| **WhatsApp Alerts (Optional)** | Meta WhatsApp Cloud API (via Backend Endpoint) | **Ready** (`src/services/external/whatsappService.ts`) | **Awaiting Backend Endpoint & Meta Credentials** | Enforces consent check; calls `POST ${VITE_API_BASE_URL}/api/whatsapp/send`; dev fallback when unset. |

---

## 2. Environment Variables

### Frontend Public Variables (`.env.local`, safe for browser)
All browser-exposed variables must use the `VITE_` prefix (documented in `.env.example`):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_BASE_URL=
VITE_GOOGLE_CLIENT_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Backend-Only Secrets (NEVER add `VITE_` prefix or commit to Git)
Configure these in your backend server or Supabase Edge Function secrets:

- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `RESEND_API_KEY`
- `CLOUDINARY_API_SECRET` (only needed if switching from unsigned to signed uploads)
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`

---

## 3. Backend Endpoint Contracts

All backend endpoints are called via `${VITE_API_BASE_URL}` with `Content-Type: application/json` and an authenticated user's Supabase JWT (`Authorization: Bearer <access_token>`) where applicable.

### A. Send Email Notification (`POST /api/email/send`)
Used by `src/services/external/emailService.ts`.

**Request JSON:**
```json
{
  "to": "ngo@example.org",
  "template": "reservation_confirmed",
  "subject": "Reservation Confirmed: 40 Veg Meal Boxes",
  "data": {
    "listingTitle": "Veg Meal Boxes",
    "providerName": "Spice Garden Kitchen",
    "pickupDeadline": "2026-12-12T18:00:00Z",
    "quantity": "40 portions"
  }
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "messageId": "re_123456789"
}
```

**Error Response (`4xx` / `5xx`):**
```json
{
  "success": false,
  "error": "Invalid recipient email or Resend API failure"
}
```

### B. Register Push Notification Token (`POST /api/notifications/register-token`)
Used by `src/services/external/pushService.ts`.

**Request JSON:**
```json
{
  "userId": "uuid-of-user",
  "token": "fcm-or-web-push-device-token",
  "platform": "web",
  "userAgent": "Mozilla/5.0 ..."
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "registeredAt": "2026-12-12T01:30:00Z"
}
```

### C. Send WhatsApp Template Message (`POST /api/whatsapp/send`)
Used by `src/services/external/whatsappService.ts`.

**Request JSON:**
```json
{
  "recipientPhone": "+919876543210",
  "templateName": "pickup_reminder",
  "languageCode": "en",
  "parameters": ["Spice Garden Kitchen", "6:00 PM"],
  "consentGranted": true
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "messageId": "wamid.HBgM..."
}
```

### D. Supabase Edge Functions (Existing in `supabase/functions/`)
- `ai-assistant`: Accepts `{ prompt, role, currentPath, contextData }` and calls Gemini using server-side `GEMINI_API_KEY`.
- `create-reservation`, `verify-qr`, `expire-listings`: Handle transactional reservation, QR verification, and listing expiry.

---

## 4. Credentials You Need to Obtain

1. **Google Cloud Console**: OAuth 2.0 Client ID & Client Secret (configured inside Supabase Dashboard -> Authentication -> Providers -> Google, plus optional `VITE_GOOGLE_CLIENT_ID`).
2. **Google AI Studio**: `GEMINI_API_KEY` (stored in Supabase Edge Function secrets, never in `VITE_*`).
3. **Cloudinary**: `Cloud Name` (`VITE_CLOUDINARY_CLOUD_NAME`) and an **Unsigned Upload Preset** (`VITE_CLOUDINARY_UPLOAD_PRESET`).
4. **Resend**: `RESEND_API_KEY` and a verified sender domain (stored on backend).
5. **Firebase Console**: Web app config (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
6. **Meta Developer Portal (Optional)**: `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and approved WhatsApp message templates (stored on backend).

---

## 5. Tasks for Backend Teammate

1. Deploy/host API server at `VITE_API_BASE_URL` implementing:
   - `POST /api/email/send` (Resend SDK + Supabase JWT verification).
   - `POST /api/notifications/register-token` (store device tokens in a `push_tokens` table scoped by `auth.uid()`).
   - `POST /api/whatsapp/send` (Meta Graph API call + consent verification).
2. Set `GEMINI_API_KEY` in Supabase Edge Function secrets and deploy `supabase/functions/ai-assistant`.
3. Enable Google OAuth provider in Supabase Authentication settings and add `http://localhost:5173` (and production URL) to Redirect URLs.
4. Configure CORS on `VITE_API_BASE_URL` to allow the frontend origin.

---

## 6. Testing Instructions

1. **Local Build & Dev Server**:
   ```bash
   npm install
   npm run build
   npm run dev
   ```
2. **Maps & Geolocation**: Open **Provider -> Create Food Listing -> Step 5 (Pickup Details)**, search an address via Nominatim, or click **Use Current Location** and verify browser geolocation permission + coordinates update.
3. **Cloudinary Upload**: Set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` in `.env.local`, upload a JPEG/PNG/WEBP image (< 5 MB) in Step 1 of Create Food Listing, and confirm progress bar and returned `https://res.cloudinary.com/...` URL. Without env vars, confirm graceful DataURL fallback.
4. **Google OAuth**: Click **Continue with Google (OAuth)** on `/login` and verify redirect to Supabase OAuth flow (requires Google provider enabled in Supabase Dashboard).
5. **Browser Push**: Go to **Dashboard -> Notifications -> Preferences**, click **Enable Browser Push**, grant permission, and verify permission state updates.
6. **AI Chatbot & Voice**: Open the floating Foodie AI button, test English/Hindi/Hinglish prompts, Smart Listing extraction, and Voice Assistant microphone permissions.
