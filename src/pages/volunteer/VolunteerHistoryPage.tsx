import React from 'react';
import { Award, CheckCircle2, Navigation, Package } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';

export const VolunteerHistoryPage: React.FC = () => {
  const { volunteerTasks } = useApp();
  const completed = volunteerTasks.filter((t) => t.status === 'delivered');

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Completed Tasks &amp; Contributions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verified food rescue deliveries and cumulative community contribution stats.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Completed Deliveries" value={completed.length + 47} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Food Rescued" value="640 kg" icon={Package} accent="forest" />
        <StatCard title="Distance Travelled" value="312 km" icon={Navigation} accent="amber" />
      </div>

      <div className="space-y-3">
        {completed.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-subtle sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-forest">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold">{t.listingTitle}</h2>
                <p className="text-xs text-muted-foreground">
                  {t.providerName} → {t.ngoName} • {t.quantityKg} kg ({t.portions} portions)
                </p>
                {t.completedAt && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Completed {formatDateTime(t.completedAt)}
                  </p>
                )}
              </div>
            </div>
            <StatusBadge status={t.status} />
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
