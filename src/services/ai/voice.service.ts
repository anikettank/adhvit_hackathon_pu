/**
 * Browser Web Speech API wrapper for Speech-to-Text (SpeechRecognition)
 * and Text-to-Speech (SpeechSynthesis) with English & Hindi support and safe fallbacks.
 */
import { VoiceLanguage } from '@/types/ai.types';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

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
    onTranscript: (text: string) => void;
    onError: (code: string) => void;
    onEnd: () => void;
  }): (() => void) | null {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      opts.onError('not-supported');
      return null;
    }

    const recognition = new Ctor();
    recognition.lang = opts.lang;
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0]?.transcript || '';
      }
      opts.onTranscript(full.trim());
    };

    recognition.onerror = (event) => {
      opts.onError(event.error || 'recognition-error');
    };

    recognition.onend = () => {
      opts.onEnd();
    };

    try {
      recognition.start();
    } catch {
      opts.onError('start-failed');
      return null;
    }

    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    };
  },

  speak(text: string, lang: VoiceLanguage, onEnd?: () => void): void {
    if (!this.isSynthesisSupported()) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#`_]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = lang;
    utterance.rate = 1.02;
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
