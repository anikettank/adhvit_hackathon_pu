import React from 'react';
import { QrCode, Truck } from 'lucide-react';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';

export const ProviderPickupsPage: React.FC = () => {
  const { reservations } = useApp();

  const activePickups = reservations.filter((r) => r.status !== 'cancelled');

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Pickup Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track upcoming, active, and completed volunteer collections with QR verification status.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {activePickups.map((res) => (
          <div
            key={res.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-3"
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
                <p className="text-muted-foreground">Collection Window</p>
                <p className="font-semibold text-foreground">
                  {formatDateTime(res.intendedCollectionTime)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
                <QrCode className="h-3.5 w-3.5 text-forest dark:text-emerald-400" />
                {res.qrCode}
              </span>
              <span
                className={
                  res.qrVerified ? 'font-semibold text-emerald-700' : 'text-amber-dark font-medium'
                }
              >
                {res.qrVerified ? 'QR Verified ✓' : 'Awaiting QR Scan'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
