/**
 * Displays clickable role-based prompt chips inside AIChatWindow.
 */
import React from 'react';
import { UserRole } from '@/types';

const PROMPTS_BY_ROLE: Record<UserRole | 'guest', string[]> = {
  provider: [
    'I have 40 vegetarian lunch boxes available until 6 PM',
    'Which NGOs can accept 100 meals nearby?',
    'Show my reservations',
  ],
  ngo: ['Show available food', 'Show my reservations', 'Show my impact report'],
  volunteer: ['Show my upcoming tasks', 'How does QR verification work?', 'Open notifications'],
  admin: ['Show my impact report', 'Which NGOs can accept 100 meals nearby?', 'Open notifications'],
  guest: ['How does Share Dish work?', 'Open my dashboard', 'Namaste, madad chahiye'],
};

export const SuggestedPrompts: React.FC<{
  role: UserRole | 'guest';
  onSelect: (prompt: string) => void;
}> = ({ role, onSelect }) => {
  const prompts = PROMPTS_BY_ROLE[role] || PROMPTS_BY_ROLE.guest;

  return (
    <div className="flex flex-wrap gap-1.5">
      {prompts.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onSelect(p)}
          className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition hover:border-[#BC6C29]"
        >
          {p}
        </button>
      ))}
    </div>
  );
};
