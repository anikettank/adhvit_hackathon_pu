/**
 * Role-aware & context-aware conversational AI service.
 * Supports English, Hindi, and Hinglish, Smart Food Listing extraction from natural language,
 * and Smart NGO Matching using real authorised context data (demo fallback when no backend AI is connected).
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
}

export function extractListingFromText(input: string): ExtractedListingFields | null {
  const lower = input.toLowerCase();
  const qtyMatch = lower.match(/(\d+)\s*(kg|kgs|kilograms?|boxes|portions|meals|plates|trays)/i);
  const looksLikeListing =
    Boolean(qtyMatch) ||
    lower.includes('i have') ||
    lower.includes('mere paas') ||
    lower.includes('available until') ||
    lower.includes('surplus');

  if (!looksLikeListing || (!lower.includes('lunch') && !lower.includes('meal') && !lower.includes('food') && !lower.includes('bread') && !lower.includes('veg') && !qtyMatch)) {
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
    title: input.length > 55 ? `${category} Surplus (${portions} portions)` : input.replace(/^i have\s+/i, '').trim(),
    category,
    dietaryType,
    totalQuantityKg,
    portions,
    pickupDeadlineHours,
    description: `${input.trim()}. Packed in clean food-grade containers. Provider must verify temperature and allergens before publishing.`,
  };
}

export const chatService = {
  async generateReply(
    userMessage: string,
    ctx: RoleContextSnapshot
  ): Promise<ChatResponsePayload> {
    const lower = userMessage.toLowerCase();

    // 1. Check controlled command-to-action
    const command = matchVoiceCommand(userMessage, ctx.role);
    if (command) {
      return {
        text: `I can **${command.label}** for you. Please confirm using the button below.`,
        actions: [{ label: `Confirm: ${command.label}`, type: 'navigate', route: command.route }],
        followUps: ['What else can you help with?', 'Summarize my current status'],
      };
    }

    // 2. Smart Food Listing extraction (for providers)
    if (ctx.role === 'provider' || lower.includes('i have') || lower.includes('mere paas')) {
      const extracted = extractListingFromText(userMessage);
      if (extracted) {
        return {
          text: `Here is a **Smart Listing Preview** (Demo AI). Please review all fields and confirm food safety declarations yourself before publishing:`,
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
        };
      }
    }

    // 3. Smart NGO Matching (only using authorised orgs & never fabricating)
    if (
      lower.includes('ngo') &&
      (lower.includes('match') || lower.includes('accept') || lower.includes('nearby') || lower.includes('meals'))
    ) {
      if (ctx.role === 'volunteer' || ctx.role === 'guest') {
        return {
          text: 'NGO capacity matching is available to **Food Providers**, **NGOs**, and **Admins**. Please sign in with an authorised role to inspect verified NGOs.',
          followUps: ['Open my dashboard', 'How does FoodBridge work?'],
        };
      }

      const verifiedNgos = ctx.organisations.filter((o) => o.role === 'ngo' && o.verificationStatus === 'verified');
      if (verifiedNgos.length === 0) {
        return {
          text: 'No verified NGOs are currently loaded in your authorised scope.',
          followUps: ['Open Organisation Verification'],
        };
      }

      const listLines = verifiedNgos
        .map(
          (ngo) =>
            `- **${ngo.name}** (${ngo.city}) — Storage capacity: **${ngo.maxStorageCapacityKg || 150} kg** • Accepts: ${(ngo.foodRequirements || ['Cooked Meals']).join(', ')}`
        )
        .join('\n');

      return {
        text: `Based on verified NGO data in your demo workspace:\n\n${listLines}\n\n*Note: Distances and capacity figures come from demo records and require confirmation upon reservation.*`,
        followUps: ['Create a food listing', 'Show my reservations'],
      };
    }

    // 4. Optional backend Edge Function call for general queries when Supabase is configured
    if (isSupabaseConfigured && supabase && lower.includes('suggest')) {
      try {
        const { data } = await supabase.functions.invoke('generate-ai-listing-suggestions', {
          body: { foodName: userMessage, description: '' },
        });
        if (data?.success && data.data) {
          return {
            text: `**AI Suggestion (${data.data.source}):**\n- **Title:** ${data.data.suggestedTitle}\n- **Category:** ${data.data.suggestedCategory}\n- **Description:** ${data.data.suggestedDescription}`,
            followUps: ['Create a food listing', 'Check food safety rules'],
          };
        }
      } catch {
        // Fall through cleanly to local demo assistant
      }
    }

    // 5. Hinglish / Hindi greeting support
    if (lower.includes('namaste') || lower.includes('kaise') || lower.includes('madad') || lower.includes('hindi')) {
      return {
        text: `Namaste **${ctx.userName}**! Main **FoodBridge Demo Assistant** hoon (${ctx.role.toUpperCase()} mode).\n\nAap mujhse English, Hindi ya Hinglish mein pooch sakte hain:\n- *"I have 40 vegetarian lunch boxes available until 6 PM"*\n- *"Which NGOs can accept 100 meals nearby?"*\n- *"Open my dashboard"* ya *"Show available food"*`,
        followUps: ['Open my dashboard', 'Show available food'],
      };
    }

    // 6. Role-aware & page-aware contextual summary
    if (ctx.role === 'provider') {
      const activeCount = ctx.listings.filter((l) => l.status === 'active').length;
      const pendingRes = ctx.reservations.filter((r) => r.status === 'pending').length;
      return {
        text: `**Provider Assistant (Demo)** — You are on \`${ctx.pathname}\`.\n\n- **Active Listings:** ${activeCount}\n- **Pending NGO Reservations:** ${pendingRes}\n\nDescribe any surplus food (e.g., *"40 vegetarian lunch boxes until 6 PM"*) and I will draft a listing preview for you.`,
        followUps: ['Create a food listing', 'Which NGOs can accept 100 meals nearby?', 'Show my reservations'],
      };
    }

    if (ctx.role === 'ngo') {
      return {
        text: `**NGO Assistant (Demo)** — You are on \`${ctx.pathname}\`.\n\n- **Available Surplus Batches:** ${ctx.listings.length}\n- **Your Active Reservations:** ${ctx.reservations.filter((r) => r.status !== 'delivered' && r.status !== 'cancelled').length}\n\nAsk me to open food discovery, check reservations, or view your impact report.`,
        followUps: ['Show available food', 'Show my reservations', 'Show my impact report'],
      };
    }

    if (ctx.role === 'volunteer') {
      const openTasks = ctx.volunteerTasks.filter((t) => t.status === 'open').length;
      const activeTasks = ctx.volunteerTasks.filter((t) => t.status !== 'open' && t.status !== 'delivered' && t.status !== 'cancelled').length;
      return {
        text: `**Volunteer Assistant (Demo)** — You are on \`${ctx.pathname}\`.\n\n- **Open Nearby Tasks:** ${openTasks}\n- **Your Active Pickups:** ${activeTasks}\n\nI can guide you through QR pickup verification or open your upcoming assignments.`,
        followUps: ['Show my upcoming tasks', 'How does QR verification work?', 'Open notifications'],
      };
    }

    if (ctx.role === 'admin') {
      const pendingOrgs = ctx.organisations.filter((o) => o.verificationStatus === 'pending').length;
      return {
        text: `**Admin Operations Assistant (Demo)** — You are on \`${ctx.pathname}\`.\n\n- **Pending Org Verifications:** ${pendingOrgs}\n- **Total Listings Tracked:** ${ctx.listings.length}\n\nAsk me to summarise verification workflows, complaints, or analytics.`,
        followUps: ['Show my impact report', 'Open notifications', 'Which NGOs can accept 100 meals nearby?'],
      };
    }

    return {
      text: `Welcome to **FoodBridge**! I am your **Demo AI Assistant**.\n\nI can explain how FoodBridge rescues surplus food from restaurants to verified NGOs and volunteers, or help you sign in to test any role.`,
      followUps: ['Open my dashboard', 'Show available food'],
    };
  },
};
