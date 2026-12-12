import React from 'react';
import { cn } from '@/utils/cn';

interface SectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ id, children, className }) => {
  return (
    <section id={id} className={cn('relative w-full overflow-x-clip', className)}>
      {children}
    </section>
  );
};

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, glow = false }) => {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#29505B]/15 bg-white/80 backdrop-blur-xl shadow-subtle transition-all duration-300 dark:border-white/10 dark:bg-[#162A30]/85',
        glow && 'hover:border-[#BC6C29]/45 hover:shadow-card',
        className
      )}
    >
      {children}
    </div>
  );
};
