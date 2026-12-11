import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export const Logo: React.FC<{
  to?: string;
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
}> = ({ to = '/', variant = 'dark', showTagline = false, className }) => {
  const content = (
    <div className={cn('inline-flex items-center gap-2.5 group', className)}>
      <div
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
          variant === 'dark' ? 'bg-forest text-ivory' : 'bg-mint text-forest'
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="stroke-current"
        >
          <path
            d="M4 16C4 11.5817 7.58172 8 12 8C16.4183 8 20 11.5817 20 16"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M12 8C12 5.23858 14.2386 3 17 3C17 5.76142 14.7614 8 12 8Z"
            fill="currentColor"
            fillOpacity="0.25"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M2 19H22" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span
          className={cn(
            'font-heading text-lg font-bold tracking-tight leading-none',
            variant === 'dark' ? 'text-foreground' : 'text-ivory'
          )}
        >
          Food<span className="text-emerald">Bridge</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'text-[10px] font-medium tracking-wide mt-0.5',
              variant === 'dark' ? 'text-muted-foreground' : 'text-mint/80'
            )}
          >
            Good Food. Right Place. Zero Waste.
          </span>
        )}
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
};
