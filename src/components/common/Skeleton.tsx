import React from 'react';
import { cn } from '@/utils/cn';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse-soft rounded-lg bg-muted', className)} />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-xl border border-border bg-card p-4 space-y-3">
    <Skeleton className="h-44 w-full rounded-lg" />
    <Skeleton className="h-5 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
    <div className="flex gap-2 pt-2">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-8 w-24" />
    </div>
  </div>
);
