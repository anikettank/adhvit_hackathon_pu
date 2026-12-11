/**
 * Renders a single user or AI chat message bubble with basic markdown formatting,
 * timestamp, copy/retry/report buttons, Smart Listing preview, and action buttons.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Flag, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ChatActionButton, ChatMessage } from '@/types/ai.types';
import { formatTimeOnly } from '@/utils/formatters';
import { cn } from '@/utils/cn';

function formatMessageText(text: string): React.ReactNode {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : undefined}>
        {parts.map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export const AIMessage: React.FC<{
  message: ChatMessage;
  onCopy: (text: string) => void;
  onRetry: () => void;
  onReport: (id: string) => void;
  onFollowUp: (text: string) => void;
  onAction: (action: ChatActionButton) => void;
}> = ({ message, onCopy, onRetry, onReport, onFollowUp, onAction }) => {
  const isUser = message.sender === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex flex-col gap-1.5', isUser ? 'items-end' : 'items-start')}
    >
      <div
        className={cn(
          'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-subtle',
          isUser
            ? 'bg-[#29505B] text-[#D8E1E3]'
            : message.isError
            ? 'border border-[#BC6C29]/40 bg-[#BC6C29]/10 text-foreground'
            : 'border border-border bg-background text-foreground'
        )}
      >
        <div>{formatMessageText(message.text)}</div>

        {/* Smart Food Listing Preview Card */}
        {message.extractedListing && (
          <div className="mt-2.5 rounded-xl border border-[#BC6C29]/35 bg-[#D8E1E3]/30 p-3 text-[11px] dark:bg-[#29505B]/30">
            <p className="font-bold text-[#BC6C29]">Smart Listing Draft Preview</p>
            <p className="mt-1"><strong>Title:</strong> {message.extractedListing.title}</p>
            <p><strong>Category:</strong> {message.extractedListing.category} • {message.extractedListing.dietaryType}</p>
            <p><strong>Quantity:</strong> {message.extractedListing.totalQuantityKg} kg ({message.extractedListing.portions} portions)</p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Note: AI does not certify food safety. Review before publishing.
            </p>
          </div>
        )}

        {message.actions && message.actions.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {message.actions.map((act) => (
              <Button key={act.label} size="sm" onClick={() => onAction(act)}>
                {act.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 px-1 text-[10px] text-muted-foreground">
        <span>{formatTimeOnly(message.timestamp)}</span>
        {!isUser && (
          <>
            <button
              type="button"
              onClick={() => onCopy(message.text)}
              className="inline-flex items-center gap-0.5 hover:text-foreground"
            >
              <Copy className="h-3 w-3" /> Copy
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-0.5 hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" /> Retry
            </button>
            <button
              type="button"
              onClick={() => onReport(message.id)}
              disabled={message.reported}
              className="inline-flex items-center gap-0.5 hover:text-[#BC6C29]"
            >
              {message.reported ? <Check className="h-3 w-3 text-[#BC6C29]" /> : <Flag className="h-3 w-3" />}
              {message.reported ? 'Reported' : 'Report'}
            </button>
          </>
        )}
      </div>

      {!isUser && message.followUps && message.followUps.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {message.followUps.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFollowUp(f)}
              className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:border-[#BC6C29] hover:text-foreground"
            >
              {f}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};
