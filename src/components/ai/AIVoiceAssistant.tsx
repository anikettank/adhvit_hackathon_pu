/**
 * Full Voice Assistant overlay modal accessible from the chatbot mic or global voice button.
 * Shows live transcription, AI transcript, 7 voice states, quick voice commands, and history.
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Send, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { VoiceWaveform } from './VoiceWaveform';
import { VoiceControls } from './VoiceControls';

const QUICK_COMMANDS = [
  'Open my dashboard',
  'Show available food',
  'Show my reservations',
  'Open notifications',
  'Show my impact report',
];

export const AIVoiceAssistant: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const voice = useVoiceAssistant();
  const [typedVoiceInput, setTypedVoiceInput] = useState('');

  const handleClose = () => {
    voice.stopListening();
    voice.stopSpeaking();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-elevated space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  ShareDish Voice Assistant
                </h2>
                <p className="text-xs capitalize text-[#BC6C29] font-semibold">
                  State: {voice.voiceState.replace('_', ' ')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close voice mode"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <VoiceWaveform state={voice.voiceState} />

            <VoiceControls
              voiceState={voice.voiceState}
              language={voice.language}
              muted={voice.muted}
              hasResponse={Boolean(voice.aiResponse)}
              onStartListening={voice.startListening}
              onStopListening={voice.stopListening}
              onStopSpeaking={voice.stopSpeaking}
              onToggleMute={() => voice.setMuted(!voice.muted)}
              onRepeat={voice.repeatResponse}
              onChangeLanguage={voice.setLanguage}
            />

            {voice.errorMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-[#BC6C29]/40 bg-[#BC6C29]/10 p-3 text-xs text-foreground">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#BC6C29]" />
                <span>{voice.errorMessage}</span>
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-border bg-muted/35 p-4 text-xs">
              <div>
                <p className="font-semibold uppercase text-muted-foreground">Live Transcript</p>
                <p className="mt-0.5 text-foreground">
                  {voice.liveTranscript || 'Tap the microphone or try a quick voice command below.'}
                </p>
              </div>
              {voice.aiResponse && (
                <div className="border-t border-border pt-2">
                  <p className="font-semibold uppercase text-[#BC6C29]">AI Response</p>
                  <p className="mt-0.5 whitespace-pre-line text-foreground">{voice.aiResponse}</p>
                </div>
              )}
            </div>

            {voice.pendingActions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {voice.pendingActions.map((act) => (
                  <Button
                    key={act.label}
                    size="sm"
                    onClick={() => {
                      if (act.route) {
                        handleClose();
                        navigate(act.route);
                      }
                    }}
                  >
                    {act.label}
                  </Button>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typedVoiceInput.trim()) return;
                  void voice.simulateVoiceQuery(typedVoiceInput);
                  setTypedVoiceInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={typedVoiceInput}
                  onChange={(e) => setTypedVoiceInput(e.target.value)}
                  placeholder="Type to speak or ask ShareDish Voice..."
                  className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground"
                />
                <Button type="submit" size="sm" aria-label="Send voice query">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
              <p className="text-[11px] font-semibold uppercase text-muted-foreground">
                Quick Voice Commands
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => void voice.simulateVoiceQuery(cmd)}
                    className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-medium hover:border-[#BC6C29]"
                  >
                    “{cmd}”
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
