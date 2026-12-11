/**
 * Unified AI service facade separating UI hooks from chat, voice, and command modules.
 */
import { RoleContextSnapshot } from '@/types/ai.types';
import { chatService, ChatResponsePayload } from './chat.service';

export const aiAssistantService = {
  async sendMessage(message: string, ctx: RoleContextSnapshot): Promise<ChatResponsePayload> {
    if (!message.trim()) {
      return {
        text: 'Please enter a question or describe your surplus food.',
        followUps: ['Open my dashboard'],
      };
    }
    return chatService.generateReply(message, ctx);
  },
};
