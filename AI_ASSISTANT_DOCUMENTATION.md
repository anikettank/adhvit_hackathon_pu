# FoodBridge AI Chatbot & Voice Assistant Documentation

## 1. Architecture Overview
- **UI Components (`src/components/ai/`)**:
  - `AIChatbot.tsx`: Floating launcher for both the Chatbot and Voice Assistant rendered globally in `src/App.tsx`.
  - `AIChatWindow.tsx`: Expandable chat panel (full-screen on mobile) with thread history, new/clear controls, suggested prompts, and voice trigger.
  - `AIMessage.tsx`: Formatted message bubble with timestamps, Copy, Retry, Report inaccurate response, Smart Listing preview cards, and confirmation action buttons.
  - `AIVoiceAssistant.tsx`, `VoiceControls.tsx`, `VoiceWaveform.tsx`: Dedicated voice interface supporting 7 states (`idle`, `listening`, `processing`, `responding`, `speaking`, `error`, `permission_denied`).
- **Hooks (`src/hooks/`)**:
  - `useAIChat.ts`: Manages `localStorage`-persisted conversation threads and authorised context injection.
  - `useVoiceAssistant.ts`: Manages Web Speech API recognition/synthesis and voice history.
- **Services (`src/services/ai/`)**:
  - `context.service.ts`: Filters listings, organisations, reservations, and tasks strictly by the logged-in user's role.
  - `command.service.ts`: Maps voice/text commands (e.g., *"Open my dashboard"*, *"Show available food"*) to confirmation-gated navigation actions.
  - `chat.service.ts` & `ai.service.ts`: Supports English, Hindi, and Hinglish responses, Smart Food Listing natural-language extraction, and Smart NGO Matching using verified demo data.
  - `voice.service.ts`: Browser `SpeechRecognition` + `SpeechSynthesis` wrapper (`en-IN` and `hi-IN`).

## 2. Backend & API Integration
- No AI API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) are stored in frontend `VITE_*` variables.
- When Supabase is configured and `generate-ai-listing-suggestions` Edge Function is deployed with a server-side `GEMINI_API_KEY`, `chat.service.ts` invokes it over HTTPS. Otherwise, it uses the built-in deterministic demo assistant.

## 3. Browser Support & Known Limitations
- **SpeechRecognition**: Supported in Chromium-based browsers (Chrome, Edge) over `localhost` or HTTPS; Firefox/Safari may show the quick-command fallback when `SpeechRecognition` is unavailable.
- **SpeechSynthesis**: Voice availability (especially `hi-IN`) depends on OS/browser installed voices.
- **Safety Guardrails**: AI suggestions never certify food safety, never execute arbitrary SQL, and require explicit user confirmation before navigating or filling forms.
