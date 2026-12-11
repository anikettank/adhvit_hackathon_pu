import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Compass, Navigation, QrCode, Truck } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { formatDateTime } from '@/utils/formatters';

export const VolunteerOverview: React.FC = () => {
  const { volunteerTasks, currentUser } = useApp();

  const myTasks = volunteerTasks.filter((t) => t.status !== 'open');
  const activeTask = myTasks.find((t) => t.status !== 'delivered');
  const openTasks = volunteerTasks.filter((t) => t.status === 'open');
  const completedCount = volunteerTasks.filter((t) => t.status === 'delivered').length;

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Hi, {currentUser?.name || 'Rohan Kulkarni'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mobile-first rescue dispatch • Status:{' '}
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {currentUser?.availability || 'Available'}
            </span>
          </p>
        </div>
        <Link to="/volunteer/active-pickup">
          <Button size="lg" className="w-full sm:w-auto">
            <QrCode className="h-4 w-4" />
            Open Active Pickup
          </Button>
        </Link>
      </div>

      {activeTask && (
        <div className="rounded-2xl border border-emerald/40 bg-mint/45 p-5 shadow-card dark:bg-emerald/15">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest dark:text-mint">
              Active Route In Progress
            </span>
            <StatusBadge status={activeTask.status} />
          </div>
          <h2 className="mt-2 font-heading text-lg font-bold text-foreground">
            {activeTask.listingTitle}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {activeTask.providerName} → {activeTask.ngoName} ({activeTask.quantityKg} kg •{' '}
            {activeTask.estimatedDistanceKm} km)
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={`/volunteer/active-pickup?task=${activeTask.id}`} className="flex-1 sm:flex-none">
              <Button size="sm" className="w-full">
                Continue Pickup &amp; QR Scan
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <StatCard title="Assigned" value={myTasks.filter((t) => t.status !== 'delivered').length} icon={Truck} accent="amber" />
        <StatCard title="Open Nearby" value={openTasks.length} icon={Compass} accent="emerald" />
        <StatCard title="Completed" value={completedCount + 47} icon={CheckCircle2} accent="forest" />
        <StatCard title="Distance" value="312 km" icon={Navigation} accent="emerald" />
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold">Open Pickup Tasks Nearby</h2>
          <Link to="/volunteer/tasks" className="text-xs font-semibold text-emerald hover:underline">
            Browse All →
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {openTasks.length === 0 ? (
            <p className="text-xs text-muted-foreground">All nearby tasks are currently claimed.</p>
          ) : (
            openTasks.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-heading text-sm font-bold">{t.listingTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.providerName} → {t.ngoName} • {t.quantityKg} kg • {t.estimatedDistanceKm} km
                  </p>
                  <p className="mt-1 text-[11px] text-amber-dark font-medium">
                    Pickup by {formatDateTime(t.pickupDeadline)}
                  </p>
                </div>
                <Link to="/volunteer/tasks">
                  <Button size="sm">View Task</Button>
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-xs text-muted-foreground">
        <Award className="h-5 w-5 shrink-0 text-amber-dark" />
        <span>
          Community Badge: <strong>Silver Food Rescuer (Demo)</strong> — 48 verified shelter
          deliveries completed.
        </span>
      </div>
    </PageTransition>
  );
};
