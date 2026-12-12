/**
 * Browser Web Speech API wrapper for Speech-to-Text (SpeechRecognition)
 * and Text-to-Speech (SpeechSynthesis) with singleton instance cleanup,
 * real onStart lifecycle, and English/Hindi voice selection.
 */
import { VoiceLanguage } from '@/types/ai.types';

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<
    ArrayLike<{ transcript: string }> & {
      isFinal?: boolean;
    }
  >;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

let activeRecognition: SpeechRecognitionInstance | null = null;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const voiceService = {
  isRecognitionSupported(): boolean {
    return Boolean(getRecognitionCtor());
  },

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  startListening(opts: {
    lang: VoiceLanguage;
    onStart?: () => void;
    onTranscript: (text: string) => void;
    onError: (code: string) => void;
    onEnd: () => void;
  }): (() => void) | null {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      opts.onError('not-supported');
      return null;
    }

    // Prevent duplicate recognition instances
    if (activeRecognition) {
      try {
        activeRecognition.abort();
      } catch {
        // ignore abort error
      }
      activeRecognition = null;
    }

    const recognition = new Ctor();
    recognition.lang = opts.lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    activeRecognition = recognition;

    let finalTranscript = '';

    recognition.onstart = () => {
      opts.onStart?.();
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex || 0; i < event.results.length; i++) {
        const res = event.results[i];
        const piece = res[0]?.transcript || '';
        if (res.isFinal) {
          finalTranscript += `${piece} `;
        } else {
          interim += piece;
        }
      }
      const combined = `${finalTranscript}${interim}`.trim();
      if (combined) {
        opts.onTranscript(combined);
      }
    };

    recognition.onerror = (event) => {
      if (activeRecognition === recognition) {
        activeRecognition = null;
      }
      opts.onError(event.error || 'recognition-error');
    };

    recognition.onend = () => {
      if (activeRecognition === recognition) {
        activeRecognition = null;
      }
      opts.onEnd();
    };

    try {
      recognition.start();
    } catch {
      if (activeRecognition === recognition) {
        activeRecognition = null;
      }
      opts.onError('start-failed');
      return null;
    }

    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
      if (activeRecognition === recognition) {
        activeRecognition = null;
      }
    };
  },

  speak(text: string, lang: VoiceLanguage, onEnd?: () => void): void {
    if (!this.isSynthesisSupported()) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#`_]/g, '').trim();
    if (!clean) {
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = lang;
    utterance.rate = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = lang.split('-')[0].toLowerCase();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  },

  stopSpeaking(): void {
    if (this.isSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  },
};
