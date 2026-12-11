/**
 * Animated audio waveform visualizer used inside AIVoiceAssistant.
 * Pulses gently when the voice assistant is listening or speaking.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { VoiceState } from '@/types/ai.types';

const BAR_HEIGHTS = [16, 28, 42, 24, 48, 32, 44, 22, 36, 18];

export const VoiceWaveform: React.FC<{ state: VoiceState }> = ({ state }) => {
  const active = state === 'listening' || state === 'speaking';

  return (
    <div className="flex h-14 items-center justify-center gap-1.5" aria-hidden="true">
      {BAR_HEIGHTS.map((h, idx) => (
        <motion.span
          key={idx}
          animate={
            active
              ? { height: [10, h, 14, h * 0.7, 12] }
              : { height: 8 }
          }
          transition={
            active
              ? {
                  repeat: Infinity,
                  duration: 0.9 + (idx % 3) * 0.2,
                  delay: idx * 0.05,
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
          className={`w-1.5 rounded-full ${
            state === 'listening' ? 'bg-[#BC6C29]' : 'bg-[#29505B] dark:bg-[#D8E1E3]'
          }`}
        />
      ))}
    </div>
  );
};
