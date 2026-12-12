/**
 * React hook managing the 7-state Voice Assistant lifecycle (idle, listening, processing,
 * responding, speaking, error, permission_denied) with real SpeechRecognition events.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { aiAssistantService } from '@/services/ai/ai.service';
import { buildAuthorisedContext } from '@/services/ai/context.service';
import { voiceService } from '@/services/ai/voice.service';
import { ChatActionButton, VoiceLanguage, VoiceState } from '@/types/ai.types';

export interface VoiceHistoryItem {
  id: string;
  transcript: string;
  response: string;
  timestamp: string;
}

export function useVoiceAssistant() {
  const { currentUser, listings, organisations, reservations, volunteerTasks } = useApp();
  const location = useLocation();

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [language, setLanguage] = useState<VoiceLanguage>('en-IN');
  const [muted, setMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [pendingActions, setPendingActions] = useState<ChatActionButton[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [history, setHistory] = useState<VoiceHistoryItem[]>([]);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const transcriptRef = useRef('');
  const hadErrorRef = useRef(false);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
      voiceService.stopSpeaking();
    };
  }, []);

  const processTranscript = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setVoiceState('idle');
        return;
      }
      setVoiceState('processing');
      try {
        const ctx = buildAuthorisedContext({
          currentUser,
          pathname: location.pathname,
          listings,
          organisations,
          reservations,
          volunteerTasks,
        });
        const reply = await aiAssistantService.sendMessage(text, ctx);
        setVoiceState('responding');
        setAiResponse(reply.text);
        setPendingActions(reply.actions || []);
        setHistory((prev) => [
          {
            id: `vh-${Date.now()}`,
            transcript: text,
            response: reply.text,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ]);

        if (!muted && voiceService.isSynthesisSupported()) {
          setVoiceState('speaking');
          voiceService.speak(reply.text, language, () => {
            setVoiceState('idle');
          });
        } else {
          setVoiceState('idle');
        }
      } catch {
        setErrorMessage('Failed to process voice query.');
        setVoiceState('error');
      }
    },
    [currentUser, location.pathname, listings, organisations, reservations, volunteerTasks, muted, language]
  );

  const startListening = useCallback(() => {
    setErrorMessage('');
    setPendingActions([]);
    voiceService.stopSpeaking();
    transcriptRef.current = '';
    hadErrorRef.current = false;
    setLiveTranscript('');

    if (!voiceService.isRecognitionSupported()) {
      setErrorMessage(
        'Speech recognition is not supported in this browser (try Chrome or Edge), or type your query below.'
      );
      setVoiceState('error');
      return;
    }

    stopListeningRef.current = voiceService.startListening({
      lang: language,
      onStart: () => {
        setVoiceState('listening');
      },
      onTranscript: (text) => {
        transcriptRef.current = text;
        setLiveTranscript(text);
      },
      onError: (code) => {
        hadErrorRef.current = true;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setErrorMessage(
            'Microphone permission denied. Allow mic access in your browser address bar, or type below.'
          );
          setVoiceState('permission_denied');
        } else if (code === 'no-speech') {
          setErrorMessage(
            'No speech was detected. Tap the microphone and speak close to your mic, or type below.'
          );
          setVoiceState('idle');
        } else if (code === 'audio-capture') {
          setErrorMessage('No working microphone was detected on this device.');
          setVoiceState('error');
        } else if (code === 'network') {
          setErrorMessage('Browser speech service network error. Check your internet or type below.');
          setVoiceState('error');
        } else {
          setErrorMessage(`Voice recognition error (${code}). You can type your query below.`);
          setVoiceState('error');
        }
      },
      onEnd: () => {
        stopListeningRef.current = null;
        if (transcriptRef.current.trim()) {
          void processTranscript(transcriptRef.current);
        } else if (!hadErrorRef.current) {
          setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
        }
      },
    });
  }, [language, processTranscript]);

  const stopListening = useCallback(() => {
    stopListeningRef.current?.();
    stopListeningRef.current = null;
  }, []);

  const stopSpeaking = useCallback(() => {
    voiceService.stopSpeaking();
    setVoiceState('idle');
  }, []);

  const repeatResponse = useCallback(() => {
    if (!aiResponse || muted) return;
    setVoiceState('speaking');
    voiceService.speak(aiResponse, language, () => setVoiceState('idle'));
  }, [aiResponse, language, muted]);

  return {
    voiceState,
    language,
    setLanguage,
    muted,
    setMuted,
    liveTranscript,
    aiResponse,
    pendingActions,
    errorMessage,
    history,
    startListening,
    stopListening,
    stopSpeaking,
    repeatResponse,
    simulateVoiceQuery: processTranscript,
  };
}
