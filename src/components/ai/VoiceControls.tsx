/**
 * Controls bar for AIVoiceAssistant: animated microphone toggle, mute/unmute,
 * stop speaking, repeat response, and English/Hindi language selector.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { VoiceLanguage, VoiceState } from '@/types/ai.types';

interface VoiceControlsProps {
  voiceState: VoiceState;
  language: VoiceLanguage;
  muted: boolean;
  hasResponse: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  onToggleMute: () => void;
  onRepeat: () => void;
  onChangeLanguage: (lang: VoiceLanguage) => void;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  voiceState,
  language,
  muted,
  hasResponse,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  onToggleMute,
  onRepeat,
  onChangeLanguage,
}) => {
  const isListening = voiceState === 'listening';
  const isSpeaking = voiceState === 'speaking';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <motion.span
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="absolute h-20 w-20 rounded-full bg-[#BC6C29]"
          />
        )}
        <button
          type="button"
          onClick={isListening ? onStopListening : onStartListening}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
          className={`relative flex h-20 w-20 items-center justify-center rounded-full shadow-elevated transition ${
            isListening
              ? 'bg-[#BC6C29] text-white'
              : 'bg-[#29505B] text-[#D8E1E3] hover:brightness-110'
          }`}
        >
          {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <select
          aria-label="Voice language"
          value={language}
          onChange={(e) => onChangeLanguage(e.target.value as VoiceLanguage)}
          className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs font-medium"
        >
          <option value="en-IN">English (IN)</option>
          <option value="hi-IN">Hindi (hi-IN)</option>
        </select>

        <Button type="button" size="sm" variant="outline" onClick={onToggleMute}>
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          {muted ? 'Unmute' : 'Mute'}
        </Button>

        {isSpeaking && (
          <Button type="button" size="sm" variant="destructive" onClick={onStopSpeaking}>
            <Square className="h-3.5 w-3.5" /> Stop
          </Button>
        )}

        {hasResponse && !isSpeaking && (
          <Button type="button" size="sm" variant="outline" onClick={onRepeat}>
            <RotateCcw className="h-3.5 w-3.5" /> Repeat
          </Button>
        )}
      </div>
    </div>
  );
};
