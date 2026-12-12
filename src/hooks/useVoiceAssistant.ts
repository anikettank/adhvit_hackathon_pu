/**
 * React hook managing the 7-state Voice Assistant lifecycle (idle, listening, processing,
 * responding, speaking, error, permission_denied) with Speech-to-Text and Text-to-Speech.
 */
import { useCallback, useRef, useState } from 'react';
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
    setLiveTranscript('');

    if (!voiceService.isRecognitionSupported()) {
      setErrorMessage('Speech recognition is not supported in this browser. Use quick voice prompts below.');
      setVoiceState('error');
      return;
    }

    setVoiceState('listening');
    stopListeningRef.current = voiceService.startListening({
      lang: language,
      onTranscript: (text) => {
        transcriptRef.current = text;
        setLiveTranscript(text);
      },
      onError: (code) => {
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setErrorMessage('Microphone permission denied. Please allow mic access or type below.');
          setVoiceState('permission_denied');
        } else if (code === 'no-speech') {
          setErrorMessage('No speech heard — tap the mic and speak clearly, or type your query below.');
          setVoiceState('idle');
        } else {
          setErrorMessage(`Voice recognition error (${code}).`);
          setVoiceState('error');
        }
      },
      onEnd: () => {
        if (transcriptRef.current.trim()) {
          void processTranscript(transcriptRef.current);
        } else {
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
