/**
 * Role-aware & context-aware conversational AI service for Share Dish.
 * Routes requests to live Gemini backend (/api/ai-assistant on Vercel or Supabase ai-assistant Edge Function),
 * verifies real backend readiness, and falls back transparently only when backend AI is unconfigured.
 */
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  ChatActionButton,
  ExtractedListingFields,
  RoleContextSnapshot,
} from '@/types/ai.types';
import { matchVoiceCommand } from './command.service';

export interface ChatResponsePayload {
  text: string;
  followUps: string[];
  actions?: ChatActionButton[];
  extractedListing?: ExtractedListingFields;
  source?: 'gemini' | 'fallback';
}

export type BackendAIStatus = 'checking' | 'gemini_live' | 'fallback';

export function extractListingFromText(input: string): ExtractedListingFields | null {
  const lower = input.toLowerCase();
  const qtyMatch = lower.match(/(\d+)\s*(kg|kgs|kilograms?|boxes|portions|meals|plates|trays)/i);
  const looksLikeListing =
    Boolean(qtyMatch) ||
    lower.includes('i have') ||
    lower.includes('mere paas') ||
    lower.includes('available until') ||
    lower.includes('surplus');

  if (
    !looksLikeListing ||
    (!lower.includes('lunch') &&
      !lower.includes('meal') &&
      !lower.includes('food') &&
      !lower.includes('bread') &&
      !lower.includes('veg') &&
      !qtyMatch)
  ) {
    return null;
  }

  const rawNum = qtyMatch ? Number(qtyMatch[1]) : 30;
  const unit = qtyMatch ? qtyMatch[2].toLowerCase() : 'portions';
  const portions = unit.startsWith('kg') ? Math.round(rawNum * 2.5) : rawNum;
  const totalQuantityKg = unit.startsWith('kg') ? rawNum : Math.max(2, Math.round(rawNum * 0.4));

  const dietaryType = lower.includes('vegan')
    ? 'vegan'
    : lower.includes('non-veg') || lower.includes('chicken') || lower.includes('egg')
    ? 'non-vegetarian'
    : 'vegetarian';

  const category = lower.includes('bread') || lower.includes('bakery')
    ? 'Bakery & Bread'
    : lower.includes('fruit') || lower.includes('salad')
    ? 'Fresh Produce'
    : lower.includes('dairy') || lower.includes('milk') || lower.includes('yogurt')
    ? 'Dairy & Chilled'
    : 'Cooked Meals';

  const deadlineMatch = lower.match(/(\d{1,2})\s*(pm|am)/i);
  const pickupDeadlineHours = deadlineMatch ? 4 : 3;

  return {
    title:
      input.length > 55
        ? `${category} Surplus (${portions} portions)`
        : input.replace(/^i have\s+/i, '').trim(),
    category,
    dietaryType,
    totalQuantityKg,
    portions,
    pickupDeadlineHours,
    description: `${input.trim()}. Packed in clean food-grade containers. Provider must verify temperature and allergens before publishing.`,
  };
}

async function callGeminiBackend(
  userMessage: string,
  ctx: RoleContextSnapshot,
  history: Array<{ sender: string; text: string }> = []
): Promise<{ reply: string; source: 'gemini' } | null> {
  const verifiedNgos = ctx.organisations.filter(
    (o) => o.role === 'ngo' && o.verificationStatus === 'verified'
  );
  const verifiedNgosSummary = verifiedNgos
    .slice(0, 6)
    .map((o) => `${o.name} (${o.city}, cap ${o.maxStorageCapacityKg || 150}kg)`);

  const payload = {
    message: userMessage,
    history: history.slice(-6),
    context: {
      role: ctx.role,
      pathname: ctx.pathname,
      userName: ctx.userName,
      activeListingsCount: ctx.listings.filter((l) => l.status === 'active').length,
      verifiedNgosCount: verifiedNgos.length,
      pendingReservationsCount: ctx.reservations.filter((r) => r.status === 'pending').length,
      openTasksCount: ctx.volunteerTasks.filter((t) => t.status === 'open').length,
      verifiedNgosSummary,
    },
  };

  // 1. Try Vercel Serverless Function (/api/ai-assistant)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    const res = await fetch('/api/ai-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { success?: boolean; reply?: string };
      if (data.success && data.reply) {
        return { reply: data.reply, source: 'gemini' };
      }
    }
  } catch {
    // Try Supabase Edge Function next
  }

  // 2. Try Supabase Edge Function ("ai-assistant")
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.functions.invoke<{
        success?: boolean;
        reply?: string;
      }>('ai-assistant', { body: payload });
      if (!error && data?.success && data.reply) {
        return { reply: data.reply, source: 'gemini' };
      }
    } catch {
      // Fall through cleanly
    }
  }

  return null;
}

export const chatService = {
  async checkBackendReadiness(): Promise<BackendAIStatus> {
    try {
      const res = await fetch('/api/ai-assistant', { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as { configured?: boolean };
        if (data.configured) return 'gemini_live';
      }
    } catch {
      // ignore local Vite 404
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.functions.invoke<{ success?: boolean }>('ai-assistant', {
          body: { message: 'ping' },
        });
        if (!error && data?.success) return 'gemini_live';
      } catch {
        // not deployed
      }
    }

    return 'fallback';
  },

  async generateReply(
    userMessage: string,
    ctx: RoleContextSnapshot,
    history: Array<{ sender: string; text: string }> = []
  ): Promise<ChatResponsePayload> {
    const lower = userMessage.toLowerCase();
    const command = matchVoiceCommand(userMessage, ctx.role);

    // Smart Food Listing extraction for providers
    if (ctx.role === 'provider' && (lower.includes('i have') || lower.includes('mere paas'))) {
      const extracted = extractListingFromText(userMessage);
      if (extracted) {
        return {
          text: `Here is a **Smart Listing Preview**. Please review all fields and confirm food safety declarations before publishing:`,
          extractedListing: extracted,
          actions: [
            {
              label: 'Review & Fill Listing Form',
              type: 'apply_listing',
              route: '/provider/create',
              listingDraft: extracted,
            },
          ],
          followUps: ['Which NGOs can accept this nearby?', 'Explain food safety rules'],
          source: 'fallback',
        };
      }
    }

    // Call real Gemini backend first for all natural-language requests
    const geminiResult = await callGeminiBackend(userMessage, ctx, history);
    if (geminiResult) {
      return {
        text: geminiResult.reply,
        actions: command
          ? [{ label: `Confirm: ${command.label}`, type: 'navigate', route: command.route }]
          : undefined,
        followUps: ['How does Share Dish work?', 'Show available food', 'Open my dashboard'],
        source: 'gemini',
      };
    }

    // Controlled navigation action when Gemini backend is not yet configured
    if (command) {
      return {
        text: `I can **${command.label}** for you. Click below to confirm.\n\n*(Local fallback: configure \`GEMINI_API_KEY\` in Vercel or deploy \`ai-assistant\` on Supabase for live Gemini answers.)*`,
        actions: [{ label: `Confirm: ${command.label}`, type: 'navigate', route: command.route }],
        followUps: ['How does Share Dish work?', 'Open my dashboard'],
        source: 'fallback',
      };
    }

    return {
      text: `**ShareDish Local Fallback** — Live Gemini is not yet connected on this deployment (set \`GEMINI_API_KEY\` in Vercel Environment Variables and redeploy, or deploy \`ai-assistant\` on Supabase).\n\nMeanwhile, you can use quick commands like **"Open my dashboard"**, **"Show available food"**, or **"login"**.`,
      followUps: ['How does Share Dish work?', 'Open my dashboard', 'Show available food'],
      source: 'fallback',
    };
  },
};
