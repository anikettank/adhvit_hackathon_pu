import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { ReservationStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS: { label: string; value: 'all' | ReservationStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Ready', value: 'ready_for_pickup' },
  { label: 'Picked Up', value: 'picked_up' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

export const NgoReservationsPage: React.FC = () => {
  const { reservations, updateReservationStatus } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState<'all' | ReservationStatus>('all');

  const filtered =
    tab === 'all' ? reservations : reservations.filter((r) => r.status === tab);

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">My Reservations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track reservation approvals, volunteer assignments, and handover timelines.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              tab === t.value
                ? 'bg-forest text-ivory'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reservations in this status"
          description="Select another status tab or discover available surplus food nearby."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <img
                    src={res.listingImage}
                    alt={res.listingTitle}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <h2 className="font-heading text-base font-bold text-foreground">
                      {res.listingTitle}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {res.providerName} • <strong>{res.reservedQuantityKg} kg</strong> (
                      {res.reservedPortions} portions)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={res.status} />
                  {(res.status === 'pending' || res.status === 'confirmed') && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateReservationStatus(res.id, 'cancelled');
                        toast({ title: 'Reservation cancelled', type: 'info' });
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-border pt-3 text-xs">
                {res.timeline.map((step, i) => (
                  <div
                    key={step.status + i}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-ivory/80 px-2.5 py-1 dark:bg-muted/40"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald" />
                    <span className="font-medium text-foreground">{step.label}</span>
                    <span className="text-muted-foreground">({formatDateTime(step.timestamp)})</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};
