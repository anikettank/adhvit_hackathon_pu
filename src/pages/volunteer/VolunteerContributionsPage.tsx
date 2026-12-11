import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Clock, HeartHandshake, Navigation, Package } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { cn } from '@/utils/cn';

const WEEKLY_DATA = [
  { week: 'W1', kg: 52, deliveries: 4 },
  { week: 'W2', kg: 78, deliveries: 6 },
  { week: 'W3', kg: 64, deliveries: 5 },
  { week: 'W4', kg: 95, deliveries: 8 },
];

const MONTHLY_DATA = [
  { month: 'Aug', deliveries: 6, kg: 110 },
  { month: 'Sep', deliveries: 9, kg: 165 },
  { month: 'Oct', deliveries: 11, kg: 210 },
  { month: 'Nov', deliveries: 12, kg: 245 },
  { month: 'Dec', deliveries: 10, kg: 195 },
];

export const VolunteerContributionsPage: React.FC = () => {
  const { volunteerTasks } = useApp();
  const completedCount = volunteerTasks.filter((t) => t.status === 'delivered').length + 47;

  const badges = [
    {
      title: 'First Delivery',
      condition: 'Complete 1 verified food rescue delivery',
      unlocked: completedCount >= 1,
    },
    {
      title: '10 Successful Deliveries',
      condition: 'Complete 10 verified deliveries',
      unlocked: completedCount >= 10,
    },
    {
      title: '50 Successful Deliveries',
      condition: 'Complete 50 verified deliveries',
      unlocked: completedCount >= 50,
    },
    {
      title: 'Community Champion',
      condition: 'Deliver 500+ kg of surplus food (Demo)',
      unlocked: true,
    },
  ];

  return (
    <PageTransition className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl bg-forest p-6 text-ivory shadow-card">
        <span className="text-xs font-semibold uppercase tracking-wider text-mint/80">
          Volunteer Impact (Demo)
        </span>
        <h1 className="mt-1 font-heading text-2xl font-extrabold sm:text-3xl">
          “Every delivery makes a difference.”
        </h1>
        <p className="mt-2 max-w-xl text-sm text-mint/80">
          Your consistent evening and weekend routes have helped local shelters serve fresh,
          nutritious meals with zero spoilage.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard title="Food Delivered" value="640 kg" icon={Package} accent="forest" />
        <StatCard title="Meals Helped" value="1,840" icon={HeartHandshake} accent="emerald" />
        <StatCard title="Completed Pickups" value={completedCount} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Total Distance" value="312 km" icon={Navigation} accent="amber" />
        <StatCard title="Volunteering Hours" value="64 hrs" icon={Clock} accent="forest" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Weekly Contributions (kg)</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="week" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="kg" fill="#15966A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Monthly Deliveries &amp; Volume</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="kg"
                  stroke="#123B2A"
                  fill="#DDF4E8"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
        <h2 className="font-heading text-lg font-bold">Achievements &amp; Badges (Demo)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((b) => (
            <div
              key={b.title}
              className={cn(
                'rounded-2xl border p-4 transition',
                b.unlocked
                  ? 'border-emerald/40 bg-mint/40 dark:bg-emerald/15'
                  : 'border-border bg-muted/40 opacity-65'
              )}
            >
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  b.unlocked ? 'bg-forest text-ivory' : 'bg-muted text-muted-foreground'
                )}
              >
                <Award className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-heading text-sm font-bold text-foreground">{b.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{b.condition}</p>
              <span className="mt-2 inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {b.unlocked ? 'Unlocked ✓' : 'In Progress'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};
