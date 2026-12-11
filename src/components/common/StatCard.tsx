import React from 'react';
import { LucideIcon, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon: LucideIcon;
  accent?: 'forest' | 'emerald' | 'amber' | 'coral';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  accent = 'forest',
  className,
}) => {
  const accentMap = {
    forest: 'bg-forest/10 text-forest dark:bg-emerald/20 dark:text-mint',
    emerald: 'bg-mint text-emerald-700 dark:bg-emerald/20 dark:text-mint',
    amber: 'bg-amber-soft text-amber-dark',
    coral: 'bg-coral-soft text-coral-dark',
  };

  return (
    <div
      className={cn(
        'group rounded-xl border border-border bg-card p-5 shadow-subtle transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald/30 hover:shadow-card',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</p>
          <p className="mt-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">{value}</p>
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', accentMap[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
          {trend && (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
