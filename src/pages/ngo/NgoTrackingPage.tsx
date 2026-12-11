import React from 'react';
import { CheckCircle2, MapPin, QrCode, Truck } from 'lucide-react';
import { StatusBadge } from '@/components/common/Badge';
import { FoodMap } from '@/components/maps/FoodMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';

export const NgoTrackingPage: React.FC = () => {
  const { reservations, listings, organisations } = useApp();
  const active = reservations.filter(
    (r) => !['delivered', 'cancelled'].includes(r.status)
  );

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Pickup Tracking</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor volunteer dispatch, QR handover status, and incoming shelter deliveries.
        </p>
      </div>

      <FoodMap
        listings={listings.filter((l) => l.status === 'active')}
        organisations={organisations}
        heightClass="h-[320px]"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {active.map((res) => (
          <div
            key={res.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  {res.listingTitle}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {res.reservedQuantityKg} kg • Deadline {formatDateTime(res.pickupDeadline)}
                </p>
              </div>
              <StatusBadge status={res.status} />
            </div>

            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald" />
                <span>From: {res.pickupAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-forest dark:text-mint" />
                <span>
                  Volunteer: <strong className="text-foreground">{res.volunteerName || 'Assigning'}</strong>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <QrCode className="h-3.5 w-3.5 text-emerald" />
                <span>
                  QR Status:{' '}
                  <strong className={res.qrVerified ? 'text-emerald-700' : 'text-amber-dark'}>
                    {res.qrVerified ? 'Verified at Pickup' : `Pending (${res.qrCode})`}
                  </strong>
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 border-t border-border pt-3 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Latest: {res.timeline[res.timeline.length - 1]?.label}</span>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
