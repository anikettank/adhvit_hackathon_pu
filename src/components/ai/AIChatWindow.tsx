/**
 * Expandable chat window for FoodBridge AI Chatbot (full-screen on mobile, floating panel on desktop).
 * Includes conversation history switcher, new/clear/minimize controls, typing indicator, and voice trigger.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Maximize2, Mic, Minimize2, Plus, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useAIChat } from '@/hooks/useAIChat';
import { useToast } from '@/context/ToastContext';
import { ChatActionButton } from '@/types/ai.types';
import { AIMessage } from './AIMessage';
import { SuggestedPrompts } from './SuggestedPrompts';
import { cn } from '@/utils/cn';

export const AIChatWindow: React.FC<{
  onClose: () => void;
  onOpenVoice: () => void;
}> = ({ onClose, onOpenVoice }) => {
  const chat = useAIChat();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [input, setInput] = useState('');
  const [expanded, setExpanded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.activeThread?.messages.length, chat.isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput('');
    void chat.sendMessage(text);
  };

  const handleAction = (action: ChatActionButton) => {
    if (action.type === 'apply_listing' && action.listingDraft) {
      sessionStorage.setItem('sharedish_ai_listing_draft', JSON.stringify(action.listingDraft));
      toast({ title: 'Draft sent to Create Listing form', type: 'success' });
      onClose();
      navigate('/provider/create');
      return;
    }
    if (action.route) {
      onClose();
      navigate(action.route);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className={cn(
        'fixed z-[75] flex flex-col overflow-hidden border border-border bg-card shadow-elevated',
        'inset-0 sm:inset-auto sm:bottom-20 sm:right-5 sm:rounded-3xl',
        expanded ? 'sm:h-[620px] sm:w-[480px]' : 'sm:h-[520px] sm:w-[390px]'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-[#29505B] px-4 py-3 text-[#D8E1E3]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#BC6C29] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold leading-none">ShareDish AI</p>
            <p className="mt-0.5 text-[10px] capitalize text-[#D8E1E3]/80">
              {chat.role} assistant •{' '}
              {chat.backendStatus === 'gemini_live'
                ? 'Gemini Live'
                : chat.backendStatus === 'checking'
                ? 'Checking AI...'
                : 'Offline Fallback'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="New conversation"
            aria-label="New conversation"
            onClick={chat.startNewConversation}
            className="rounded-lg p-1.5 hover:bg-white/10"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Clear conversation"
            aria-label="Clear conversation"
            onClick={chat.clearCurrentConversation}
            className="rounded-lg p-1.5 hover:bg-white/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title={expanded ? 'Compact' : 'Expand'}
            aria-label="Toggle size"
            onClick={() => setExpanded((v) => !v)}
            className="hidden rounded-lg p-1.5 hover:bg-white/10 sm:inline-flex"
          >
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            title="Close chat"
            aria-label="Close chat"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Thread Switcher */}
      {chat.threads.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border bg-muted/30 px-3 py-1.5">
          {chat.threads.slice(0, 4).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => chat.setActiveThreadId(t.id)}
              className={cn(
                'max-w-[130px] truncate rounded-md px-2 py-1 text-[10px] font-medium',
                t.id === chat.activeThreadId
                  ? 'bg-[#29505B] text-white'
                  : 'bg-background text-muted-foreground'
              )}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {chat.activeThread?.messages.map((msg) => (
          <AIMessage
            key={msg.id}
            message={msg}
            onCopy={(txt) => {
              void navigator.clipboard?.writeText(txt);
              toast({ title: 'Copied to clipboard', type: 'info' });
            }}
            onRetry={chat.retryLast}
            onReport={(id) => {
              chat.reportMessage(id);
              toast({ title: 'Feedback logged for AI response', type: 'info' });
            }}
            onFollowUp={(q) => void chat.sendMessage(q)}
            onAction={handleAction}
          />
        ))}

        {chat.isTyping && (
          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-background px-3.5 py-2 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-[#BC6C29] animate-bounce" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#BC6C29] animate-bounce [animation-delay:0.15s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#BC6C29] animate-bounce [animation-delay:0.3s]" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Prompts */}
      <div className="border-t border-border bg-muted/25 px-3 py-2">
        <SuggestedPrompts role={chat.role} onSelect={(p) => void chat.sendMessage(p)} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
        <button
          type="button"
          onClick={onOpenVoice}
          aria-label="Open voice assistant"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-[#BC6C29] hover:bg-muted"
        >
          <Mic className="h-4 w-4" />
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask in English, Hindi, or Hinglish..."
          className="h-9 flex-1 rounded-xl border border-input bg-background px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#BC6C29]"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#BC6C29] text-white transition hover:brightness-110"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </motion.div>
  );
};
