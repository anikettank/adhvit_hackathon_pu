import React from 'react';
import { cn } from '@/utils/cn';
import { DietaryType } from '@/types';

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-mint text-forest border-emerald/25',
  verified: 'bg-mint text-forest border-emerald/25',
  confirmed: 'bg-mint text-forest border-emerald/25',
  delivered: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  completed: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  resolved: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  available: 'bg-mint text-forest border-emerald/25',
  open: 'bg-amber-soft text-amber-dark border-amber/40',
  pending: 'bg-amber-soft text-amber-dark border-amber/40',
  assigned: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300',
  ready_for_pickup: 'bg-amber-soft text-amber-dark border-amber/40',
  en_route_pickup: 'bg-amber-soft text-amber-dark border-amber/40',
  reached_pickup: 'bg-amber-soft text-amber-dark border-amber/40',
  food_collected: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300',
  pickup_verified: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  picked_up: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  en_route_delivery: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  reached_ngo: 'bg-emerald/15 text-emerald-700 border-emerald/30',
  partially_reserved: 'bg-amber-soft text-amber-dark border-amber/40',
  reserved: 'bg-beige text-charcoal border-border',
  investigating: 'bg-amber-soft text-amber-dark border-amber/40',
  delayed: 'bg-coral-soft text-coral-dark border-coral/30',
  flagged: 'bg-coral-soft text-coral-dark border-coral/30',
  rejected: 'bg-coral-soft text-coral-dark border-coral/30',
  cancelled: 'bg-coral-soft text-coral-dark border-coral/30',
  expired: 'bg-muted text-muted-foreground border-border',
  inactive: 'bg-muted text-muted-foreground border-border',
  draft: 'bg-muted text-muted-foreground border-border',
  busy: 'bg-amber-soft text-amber-dark border-amber/40',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className,
}) => {
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
        STATUS_STYLES[status] || 'bg-muted text-foreground border-border',
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
};

export const DietaryBadge: React.FC<{ type: DietaryType; className?: string }> = ({
  type,
  className,
}) => {
  const styles: Record<DietaryType, string> = {
    vegetarian: 'border-emerald/40 text-emerald-700 bg-mint/60',
    vegan: 'border-forest/30 text-forest bg-mint',
    'non-vegetarian': 'border-coral/40 text-coral-dark bg-coral-soft',
  };
  const dotColor: Record<DietaryType, string> = {
    vegetarian: 'bg-emerald-600',
    vegan: 'bg-forest',
    'non-vegetarian': 'bg-coral-dark',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize',
        styles[type],
        className
      )}
    >
      <span className={cn('h-2 w-2 rounded-sm', dotColor[type])} />
      {type}
    </span>
  );
};
