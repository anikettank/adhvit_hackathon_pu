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
          'relative flex h-9 w-9 items-center justify-center rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-105',
          variant === 'dark'
            ? 'bg-[#29505B] text-[#FAF7F2] dark:bg-[#BC6C29] dark:text-white'
            : 'bg-[#FAF7F2] text-[#29505B]'
        )}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="stroke-current"
        >
          {/* Shared Dish Bowl */}
          <path
            d="M4 13.5C4 17.6421 7.58172 20 12 20C16.4183 20 20 17.6421 20 13.5H4Z"
            fill="currentColor"
            fillOpacity="0.2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Rising Leaf / Sharing Arc */}
          <path
            d="M8.5 10C8.5 7.5 10.2 5.5 12 4.5C13.8 5.5 15.5 7.5 15.5 10"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="12" cy="9.5" r="1.4" fill="#BC6C29" stroke="none" />
        </svg>
      </div>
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
