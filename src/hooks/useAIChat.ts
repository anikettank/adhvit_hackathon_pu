/**
 * React hook managing ShareDish AI conversation threads, typing state,
 * retry/report actions, and authorised role/page context.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { aiAssistantService } from '@/services/ai/ai.service';
import { BackendAIStatus, chatService } from '@/services/ai/chat.service';
import { buildAuthorisedContext } from '@/services/ai/context.service';
import { ChatMessage, ConversationThread } from '@/types/ai.types';
import { UserRole } from '@/types';

const CHAT_STORAGE_KEY = 'sharedish_ai_threads_v1';

function makeWelcomeMessage(role: string): ChatMessage {
  return {
    id: `msg-welcome-${Date.now()}`,
    sender: 'assistant',
    text: `Hi! I'm **ShareDish AI** in **${role.toUpperCase()}** mode.\n\nAsk me in English, Hindi, or Hinglish—or describe surplus food to draft a listing.`,
    timestamp: new Date().toISOString(),
    followUps:
      role === 'provider'
        ? ['I have 40 vegetarian lunch boxes available until 6 PM', 'Which NGOs can accept 100 meals nearby?']
        : role === 'ngo'
        ? ['Show available food', 'Show my reservations']
        : role === 'volunteer'
        ? ['Show my upcoming tasks', 'Open notifications']
        : ['Open my dashboard', 'Show available food'],
  };
}

export function useAIChat() {
  const { currentUser, listings, organisations, reservations, volunteerTasks } = useApp();
  const location = useLocation();
  const role: UserRole | 'guest' = currentUser?.role ?? 'guest';

  const [threads, setThreads] = useState<ConversationThread[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ConversationThread[];
        if (parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        id: 'thread-1',
        title: 'New Conversation',
        role,
        createdAt: new Date().toISOString(),
        messages: [makeWelcomeMessage(role)],
      },
    ];
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(threads[0]?.id || 'thread-1');
  const [isTyping, setIsTyping] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendAIStatus>('checking');

  useEffect(() => {
    let active = true;
    void chatService.checkBackendReadiness().then((status) => {
      if (active) setBackendStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // ignore storage quota errors
    }
  }, [threads]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !activeThread) return;

      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                title: t.messages.length <= 1 ? trimmed.slice(0, 32) : t.title,
                messages: [...t.messages, userMsg],
              }
            : t
        )
      );

      setIsTyping(true);
      await new Promise((r) => setTimeout(r, 480));

      try {
        const ctx = buildAuthorisedContext({
          currentUser,
          pathname: location.pathname,
          listings,
          organisations,
          reservations,
          volunteerTasks,
        });
        const history = activeThread.messages.map((m) => ({
          sender: m.sender,
          text: m.text,
        }));
        const reply = await aiAssistantService.sendMessage(trimmed, ctx, history);
        if (reply.source === 'gemini') {
          setBackendStatus('gemini_live');
        }

        const aiMsg: ChatMessage = {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          timestamp: new Date().toISOString(),
          followUps: reply.followUps,
          actions: reply.actions,
          extractedListing: reply.extractedListing,
        };

        setThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id ? { ...t, messages: [...t.messages, aiMsg] } : t
          )
        );
      } catch {
        const errMsg: ChatMessage = {
          id: `msg-e-${Date.now()}`,
          sender: 'assistant',
          text: 'Sorry, the AI service could not process that request right now. Please retry.',
          timestamp: new Date().toISOString(),
          isError: true,
        };
        setThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id ? { ...t, messages: [...t.messages, errMsg] } : t
          )
        );
      } finally {
        setIsTyping(false);
      }
    },
    [activeThread, currentUser, location.pathname, listings, organisations, reservations, volunteerTasks]
  );

  const retryLast = useCallback(() => {
    if (!activeThread) return;
    const lastUser = [...activeThread.messages].reverse().find((m) => m.sender === 'user');
    if (lastUser) void sendMessage(lastUser.text);
  }, [activeThread, sendMessage]);

  const reportMessage = useCallback(
    (messageId: string) => {
      if (!activeThread) return;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === messageId ? { ...m, reported: true } : m
                ),
              }
            : t
        )
      );
    },
    [activeThread]
  );

  const startNewConversation = useCallback(() => {
    const id = `thread-${Date.now()}`;
    const newThread: ConversationThread = {
      id,
      title: 'New Conversation',
      role,
      createdAt: new Date().toISOString(),
      messages: [makeWelcomeMessage(role)],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(id);
  }, [role]);

  const clearCurrentConversation = useCallback(() => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, title: 'New Conversation', messages: [makeWelcomeMessage(role)] }
          : t
      )
    );
  }, [activeThread, role]);

  return {
    role,
    threads,
    activeThread,
    activeThreadId,
    setActiveThreadId,
    isTyping,
    backendStatus,
    sendMessage,
    retryLast,
    reportMessage,
    startNewConversation,
    clearCurrentConversation,
  };
}
