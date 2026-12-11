import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Navigation,
  QrCode,
  Truck,
  Utensils,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/formatters';

const WEEKLY_CONTRIB = [
  { day: 'Mon', meals: 45 },
  { day: 'Tue', meals: 30 },
  { day: 'Wed', meals: 72 },
  { day: 'Thu', meals: 55 },
  { day: 'Fri', meals: 90 },
  { day: 'Sat', meals: 120 },
  { day: 'Sun', meals: 85 },
];

export const VolunteerOverview: React.FC = () => {
  const { volunteerTasks, currentUser, updateCurrentUser } = useApp();
  const { toast } = useToast();

  const myTasks = volunteerTasks.filter((t) => t.status !== 'open' && t.status !== 'cancelled');
  const activeTask = myTasks.find((t) => t.status !== 'delivered');
  const pendingAssignments = myTasks.filter((t) => t.status === 'assigned').length;
  const activePickups = myTasks.filter((t) =>
    ['reached_pickup', 'food_collected', 'pickup_verified', 'en_route_delivery', 'reached_ngo'].includes(t.status)
  ).length;
  const openTasks = volunteerTasks.filter((t) => t.status === 'open');
  const completedTasks = volunteerTasks.filter((t) => t.status === 'delivered');

  const cycleAvailability = () => {
    const order: Array<'available' | 'busy' | 'offline'> = ['available', 'busy', 'offline'];
    const current = currentUser?.availability || 'available';
    const next = order[(order.indexOf(current) + 1) % order.length];
    updateCurrentUser({ availability: next });
    toast({ title: `Availability updated to ${next}`, type: 'info' });
  };

  return (
    <PageTransition className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Hi, {currentUser?.name || 'Rohan Kulkarni'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mobile-first rescue dispatch • Status:{' '}
            <span className="font-semibold capitalize text-emerald-700 dark:text-emerald-400">
              {currentUser?.availability || 'available'}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/volunteer/tasks">
            <Button variant="outline" size="sm">
              <Compass className="h-4 w-4" />
              Find Tasks
            </Button>
          </Link>
          <Link to="/volunteer/assignments">
            <Button variant="outline" size="sm">
              <ClipboardList className="h-4 w-4" />
              View Assignments
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={cycleAvailability}>
            Update Availability
          </Button>
          <Link to="/volunteer/active-pickup">
            <Button size="sm">
              <QrCode className="h-4 w-4" />
              Active Pickup
            </Button>
          </Link>
        </div>
      </div>

      {activeTask && (
        <div className="rounded-2xl border border-emerald/40 bg-mint/45 p-5 shadow-card dark:bg-emerald/15">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest dark:text-mint">
              Active Route In Progress • {activeTask.id.toUpperCase()}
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
          <div className="mt-4">
            <Link to={`/volunteer/active-pickup?task=${activeTask.id}`}>
              <Button size="sm" className="w-full sm:w-auto">
                Continue Active Pickup &amp; QR Scan
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard title="Completed" value={completedTasks.length + 47} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Pending" value={pendingAssignments} icon={ClipboardList} accent="amber" />
        <StatCard title="Active Pickups" value={activePickups} icon={Truck} accent="forest" />
        <StatCard title="Meals Delivered" value="1,840" icon={Utensils} accent="emerald" />
        <StatCard title="Distance" value="312 km" icon={Navigation} accent="forest" />
        <StatCard title="Hours" value="64 hrs" icon={Clock} accent="amber" />
      </div>

      {/* Today's Tasks + Weekly Contribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold">Today’s Tasks</h2>
            <Link to="/volunteer/assignments" className="text-xs font-semibold text-emerald hover:underline">
              All Assignments →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {myTasks.filter((t) => t.status !== 'delivered').map((t) => (
              <Link
                key={t.id}
                to={`/volunteer/active-pickup?task=${t.id}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-border p-3.5 transition hover:border-emerald/40 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                      {t.id.toUpperCase()}
                    </span>
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {t.listingTitle}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t.providerName} → {t.ngoName} • {t.estimatedDistanceKm} km
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-dark">
                    Deadline: {formatDateTime(t.pickupDeadline)}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold">Weekly Contribution (Meals)</h2>
            <Link to="/volunteer/contributions" className="text-xs font-semibold text-emerald hover:underline">
              Impact →
            </Link>
          </div>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_CONTRIB}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="meals" fill="#BC6C29" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Nearby Opportunities + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold">Nearby Opportunities</h2>
            <Link to="/volunteer/tasks" className="text-xs font-semibold text-emerald hover:underline">
              Browse All →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {openTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground">All nearby tasks are claimed.</p>
            ) : (
              openTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold">{t.listingTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.quantityKg} kg • {t.estimatedDistanceKm} km • {t.providerName}
                    </p>
                  </div>
                  <Link to="/volunteer/tasks">
                    <Button size="sm">View</Button>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Recent Activity</h2>
          <div className="mt-4 space-y-3">
            {completedTasks.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-ivory/60 p-3.5 dark:bg-muted/25"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.listingTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    Delivered {t.quantityKg} kg to {t.ngoName}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
