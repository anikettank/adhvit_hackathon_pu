/**
 * Global floating AI Chatbot & Voice Assistant launcher rendered across all routes in App.tsx.
 */
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Mic, Sparkles } from 'lucide-react';
import { AIChatWindow } from './AIChatWindow';
import { AIVoiceAssistant } from './AIVoiceAssistant';

export const AIChatbot: React.FC = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-20 right-4 z-[65] flex items-center gap-2 lg:bottom-5 lg:right-5">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={() => setVoiceOpen(true)}
          aria-label="Open FoodBridge Voice Assistant"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-[#29505B]/25 bg-card text-[#29505B] shadow-card transition hover:border-[#BC6C29] hover:text-[#BC6C29] dark:text-[#D8E1E3]"
        >
          <Mic className="h-5 w-5" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Open FoodBridge AI Assistant"
          className="flex h-12 items-center gap-2 rounded-full bg-[#BC6C29] px-4 text-sm font-semibold text-white shadow-elevated transition hover:brightness-110"
        >
          {chatOpen ? <MessageSquare className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          <span className="hidden sm:inline">AI Assistant</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {chatOpen && (
          <AIChatWindow
            onClose={() => setChatOpen(false)}
            onOpenVoice={() => {
              setChatOpen(false);
              setVoiceOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      <AIVoiceAssistant open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </>
  );
};
