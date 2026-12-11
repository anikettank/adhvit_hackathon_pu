import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, QrCode, Truck } from 'lucide-react';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const PICKUP_TABS = [
  { label: 'All', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Delayed', value: 'delayed' },
];

export const ProviderPickupsPage: React.FC = () => {
  const { reservations } = useApp();
  const [tab, setTab] = useState('all');

  const activePickups = useMemo(() => {
    const base = reservations.filter((r) => r.status !== 'cancelled');
    if (tab === 'all') return base;
    if (tab === 'upcoming') return base.filter((r) => ['pending', 'confirmed', 'assigned'].includes(r.status));
    if (tab === 'active') return base.filter((r) => ['ready_for_pickup', 'picked_up'].includes(r.status));
    if (tab === 'completed') return base.filter((r) => r.status === 'delivered');
    if (tab === 'delayed') return base.filter((r) => new Date(r.pickupDeadline).getTime() < Date.now() && r.status !== 'delivered');
    return base;
  }, [reservations, tab]);

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Pickup Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track upcoming, active, completed, and delayed pickups with QR verification timelines.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 w-fit">
        {PICKUP_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
              tab === t.value
                ? 'bg-forest text-ivory'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activePickups.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No pickups in this category"
          description="Select another status tab to view scheduled or completed collections."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {activePickups.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-forest">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold text-foreground">
                      {res.listingTitle}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      NGO: {res.ngoName} • {res.reservedQuantityKg} kg
                    </p>
                  </div>
                </div>
                <StatusBadge status={res.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-ivory/70 p-3 text-xs dark:bg-muted/30">
                <div>
                  <p className="text-muted-foreground">Assigned Volunteer</p>
                  <p className="font-semibold text-foreground">
                    {res.volunteerName || 'Pending volunteer'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Scheduled Time</p>
                  <p className="font-semibold text-foreground">
                    {formatDateTime(res.intendedCollectionTime)}
                  </p>
                </div>
                <div className="col-span-2 flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-emerald" />
                  <span className="truncate">{res.pickupAddress}</span>
                </div>
              </div>

              {/* Detailed Pickup Timeline */}
              <div className="space-y-1.5 border-t border-border pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Pickup Timeline
                </p>
                {res.timeline.map((step, i) => (
                  <div key={step.status + i} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald" />
                      {step.label}
                    </span>
                    <span className="text-muted-foreground">{formatDateTime(step.timestamp)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
                  <QrCode className="h-3.5 w-3.5 text-forest dark:text-emerald-400" />
                  {res.qrCode}
                </span>
                <span
                  className={
                    res.qrVerified
                      ? 'font-semibold text-emerald-700'
                      : 'text-amber-dark font-medium'
                  }
                >
                  {res.qrVerified ? 'QR Verified ✓' : 'Awaiting QR Scan'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};
