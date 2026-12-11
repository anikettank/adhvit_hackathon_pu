import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Leaf, Package, Utensils } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { cn } from '@/utils/cn';

type DateRange = '7d' | '30d' | '3m' | 'year';

const RANGE_LABELS: { value: DateRange; label: string; factor: number }[] = [
  { value: '7d', label: 'Last 7 Days', factor: 0.25 },
  { value: '30d', label: 'Last 30 Days', factor: 0.55 },
  { value: '3m', label: 'Last 3 Months', factor: 0.8 },
  { value: 'year', label: 'This Year', factor: 1 },
];

const CATEGORY_DATA = [
  { name: 'Cooked Meals', value: 48 },
  { name: 'Bakery & Bread', value: 22 },
  { name: 'Fresh Produce', value: 15 },
  { name: 'Dairy & Chilled', value: 15 },
];

const ACTIVE_DAYS = [
  { day: 'Mon', kg: 42 },
  { day: 'Tue', kg: 38 },
  { day: 'Wed', kg: 54 },
  { day: 'Thu', kg: 61 },
  { day: 'Fri', kg: 88 },
  { day: 'Sat', kg: 105 },
  { day: 'Sun', kg: 94 },
];

const COLORS = ['#29505B', '#BC6C29', '#D8E1E3', '#6E8F98'];

export const ProviderAnalyticsPage: React.FC = () => {
  const [range, setRange] = useState<DateRange>('year');
  const currentRange = RANGE_LABELS.find((r) => r.value === range)!;

  const filteredSeries = useMemo(() => {
    const sliceCount = range === '7d' ? 2 : range === '30d' ? 3 : range === '3m' ? 4 : 6;
    return MONTHLY_IMPACT_RECORDS.slice(-sliceCount).map((r) => ({
      ...r,
      foodKg: Math.round(r.foodKg * currentRange.factor),
      mealsRescued: Math.round(r.mealsRescued * currentRange.factor),
      co2SavedKg: Math.round(r.co2SavedKg * currentRange.factor),
    }));
  }, [range, currentRange.factor]);

  const weeklyScaled = useMemo(
    () => ACTIVE_DAYS.map((d) => ({ ...d, kg: Math.round(d.kg * currentRange.factor) })),
    [currentRange.factor]
  );

  const totalKg = filteredSeries.reduce((s, r) => s + r.foodKg, 0);
  const totalMeals = filteredSeries.reduce((s, r) => s + r.mealsRescued, 0);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Provider Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Interactive demo metrics for donation volume, success rate, and waste avoided.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1">
          {RANGE_LABELS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                range === r.value
                  ? 'bg-forest text-ivory'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Food Donated"
          value={`${totalKg.toLocaleString('en-IN')} kg`}
          icon={Package}
          accent="forest"
        />
        <StatCard
          title="Meals Rescued"
          value={totalMeals.toLocaleString('en-IN')}
          icon={Utensils}
          accent="emerald"
        />
        <StatCard
          title="Donation Success Rate"
          value={range === '7d' ? '98.2%' : '96.4%'}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Waste Avoided (CO₂)"
          value={`${Math.round(totalKg * 2.5).toLocaleString('en-IN')} kg`}
          icon={Leaf}
          accent="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">
            Monthly Food Donations ({currentRange.label})
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredSeries}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="foodKg" fill="#15966A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Food Categories Split (%)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DATA}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {CATEGORY_DATA.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Meals Redistributed &amp; CO₂ Saved</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredSeries}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="mealsRescued" stroke="#123B2A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="co2SavedKg" stroke="#F4B740" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Most Active Donation Days (kg)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyScaled}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="kg" fill="#123B2A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
