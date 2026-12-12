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
      <img
        src="/logo.svg"
        alt="Share Dish logo"
        className="h-10 w-10 shrink-0 rounded-full shadow-sm transition-transform duration-200 group-hover:scale-105"
      />
      <div className="flex flex-col">
        <span
          className={cn(
            'font-heading text-lg font-extrabold tracking-tight leading-none',
            variant === 'dark'
              ? 'text-[#29505B] dark:text-[#D8E1E3]'
              : 'text-[#FAF7F2]'
          )}
        >
          Share<span className="text-[#BC6C29]">Dish</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-wide',
              variant === 'dark'
                ? 'text-[#4B6168] dark:text-[#D8E1E3]/70'
                : 'text-[#D8E1E3]/80'
            )}
          >
            Good Food. Right Place. Zero Waste.
          </span>
        )}
      </div>
    </div>
  );

  return to ? (
    <Link to={to} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
      {content}
    </Link>
  ) : (
    content
  );
};
