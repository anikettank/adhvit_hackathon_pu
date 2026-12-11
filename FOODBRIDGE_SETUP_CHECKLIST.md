# FoodBridge – External API Setup Checklist

This checklist summarises every external service in **FoodBridge**, what is already implemented in the frontend, what still needs credentials or backend deployment, exact environment variables, and one consolidated list of actions.

---

## 1. Service-by-Service Status

| Service | Purpose | Implementation Status | Credentials / Setup Needed |
| --- | --- | --- | --- |
| **Supabase** (`@supabase/supabase-js`) | Auth, PostgreSQL DB, Storage, Realtime | **Completely Implemented & Configured** (`.env.local` has URL & Anon Key) | None for local dev; add Google OAuth in Dashboard if using Google Sign-In |
| **OpenStreetMap + Leaflet + Nominatim + Browser GPS** | Interactive maps, address search, GPS distance sorting | **Completely Implemented** (`src/services/external/mapService.ts`, `DiscoverFoodPage.tsx`, `CreateListingPage.tsx`, `FoodMap.tsx`) | **None (Free, no API key required)** |
| **Web Speech API + SpeechSynthesis** | Voice-to-text & text-to-speech in AI Voice Assistant | **Completely Implemented** (`src/services/ai/voice.service.ts`) | **None (Browser-native, graceful fallback if unsupported)** |
| **Google Gemini AI (Foodie AI Chatbot & Smart Listing)** | Conversational AI, Hindi/Hinglish/English, Smart Listing extraction | **Frontend & Edge Function Ready** (Demo fallback active until key is set) | `GEMINI_API_KEY` in Supabase Edge Function secrets |
| **Cloudinary** | Surplus food image upload with progress & validation | **Frontend Ready** (`src/services/external/cloudinaryService.ts`, `CreateListingPage.tsx`, DataURL fallback active) | `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` |
| **Firebase Cloud Messaging (FCM)** | Web push notifications, token generation & background worker | **Frontend Ready** (`firebase` SDK installed, `src/services/external/pushService.ts`, `public/firebase-messaging-sw.js`) | `VITE_FIREBASE_*` keys + `VITE_FIREBASE_VAPID_KEY` + backend token endpoint |
| **Resend** | Transactional emails (registration, donation, pickup, notifications) | **Frontend + Supabase Edge Function Ready** (`supabase/functions/send-email/`, `src/services/external/emailService.ts`) | `RESEND_API_KEY` (and optional `RESEND_FROM_EMAIL`) in Supabase Edge Function Secrets |
| **Google OAuth** | One-click Google sign-in via Supabase Auth | **Frontend Ready** (`src/services/external/oauthService.ts`, `LoginPage.tsx`) | Google Client ID & Secret configured in Supabase Dashboard |
| **Meta WhatsApp Cloud API (Optional)** | Opt-in template alerts for pickups & reservations | **Frontend Adapter Ready** (`src/services/external/whatsappService.ts`, `NotificationPreferences.tsx`) | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, backend endpoint `POST /api/whatsapp/send` |

---

## 2. Exact Environment Variable Names

### Frontend Variables (`.env.local` — safe for browser)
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
VITE_FIREBASE_VAPID_KEY=
```

### Backend-Only Secrets (NEVER put in `VITE_*` or frontend code)
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `RESEND_API_KEY`
- `CLOUDINARY_API_SECRET` (optional, only for signed uploads)
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`

---

## 3. Where to Obtain Each Required Credential

1. **Google Gemini (`GEMINI_API_KEY`)**: Google AI Studio (`https://aistudio.google.com/app/apikey`) — free tier available.
2. **Cloudinary (`VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`)**: Cloudinary Console (`https://console.cloudinary.com/`) -> Dashboard (Cloud Name) -> Settings -> Upload -> Add Upload Preset (set Signing Mode to **Unsigned**).
3. **Firebase (`VITE_FIREBASE_*`, `VITE_FIREBASE_VAPID_KEY`)**: Firebase Console (`https://console.firebase.google.com/`) -> Project Settings -> General -> Your Apps (Web App config) + Cloud Messaging -> Web Push Certificates (Generate Key Pair for `VAPID_KEY`).
4. **Resend (`RESEND_API_KEY`)**: Resend Dashboard (`https://resend.com/api-keys`) — free tier available.
5. **Google OAuth**: Google Cloud Console (`https://console.cloud.google.com/apis/credentials`) -> Create OAuth 2.0 Client ID -> Paste Client ID & Secret into Supabase Dashboard -> Authentication -> Providers -> Google.
6. **WhatsApp Cloud API (Optional)**: Meta for Developers (`https://developers.facebook.com/`) -> WhatsApp -> API Setup.

---

## 4. Consolidated Action List

### Actions Requiring Your Input / Account Setup
1. Create free accounts (only for the services you want live beyond demo fallbacks) and copy the public `VITE_*` keys into `.env.local`:
   - Cloudinary (`VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`)
   - Firebase Web Config + VAPID Key (`VITE_FIREBASE_*`, `VITE_FIREBASE_VAPID_KEY`)
   - Backend API URL once deployed (`VITE_API_BASE_URL`)
2. In **Supabase Dashboard -> Authentication -> Providers -> Google**, toggle Google ON and paste your Google OAuth Client ID & Secret (and add `http://localhost:5173` to Redirect URLs).
3. In **Supabase Dashboard -> Edge Functions -> Secrets**, add:
   - `GEMINI_API_KEY` so `ai-assistant` switches from demo mode to live Gemini responses.
   - `RESEND_API_KEY` (and optionally `RESEND_FROM_EMAIL`, defaulting to `FoodBridge <onboarding@resend.dev>`) so `send-email` sends live Resend emails, then deploy `supabase/functions/send-email`.

### Actions for Your Backend Teammate
1. Host the backend API at `VITE_API_BASE_URL` with CORS enabled for the frontend origin and implement:
   - `POST /api/email/send` (using `RESEND_API_KEY`)
   - `POST /api/notifications/register-token` (persisting FCM web tokens per `auth.uid()`)
   - `POST /api/whatsapp/send` (optional, using `WHATSAPP_ACCESS_TOKEN` & `WHATSAPP_PHONE_NUMBER_ID`)
2. Deploy the Supabase Edge Functions in `supabase/functions/` and ensure database migrations (`supabase/migrations/001`–`004`) are applied.

---

## 5. Testing & Deployment Instructions

```bash
# 1. Install dependencies
npm install

# 2. Type-check and build for production
npm run build

# 3. Start local development server
npm run dev
```

- **Maps & GPS**: Test **Discover Food -> Use My Location** and **Provider -> Create Listing -> Step 5 (Address Search / GPS)** (works immediately without keys).
- **Cloudinary**: Upload an image in **Create Listing -> Step 1** (uses DataURL fallback until Cloudinary `VITE_*` vars are set).
- **Push / Email / WhatsApp**: Test in **Dashboard -> Notifications -> Preferences** (`Enable Browser Push`, `Test Email`, `Test WhatsApp`).
- **Google OAuth**: Click **Continue with Google (OAuth)** on `/login`.
