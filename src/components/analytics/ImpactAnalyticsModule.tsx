import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  Download,
  HeartHandshake,
  Leaf,
  Package,
  Printer,
  Search,
  Truck,
  Utensils,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatCard } from '@/components/common/StatCard';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

export type ImpactDateFilter = 'today' | '7d' | '30d' | '3m' | 'year' | 'custom';

const FILTER_SCALE: Record<ImpactDateFilter, number> = {
  today: 0.08,
  '7d': 0.24,
  '30d': 0.52,
  '3m': 0.78,
  year: 1,
  custom: 0.65,
};

const CATEGORY_BREAKDOWN = [
  { name: 'Cooked Meals', value: 42 },
  { name: 'Bakery', value: 18 },
  { name: 'Fruits & Veg', value: 16 },
  { name: 'Packaged', value: 10 },
  { name: 'Dairy', value: 9 },
  { name: 'Other', value: 5 },
];

const PIE_COLORS = ['#29505B', '#BC6C29', '#D8E1E3', '#527782', '#D48442', '#7E9AA2'];

export const ImpactStatCard = StatCard;

export const DonationTrendChart: React.FC<{ factor: number }> = ({ factor }) => {
  const data = useMemo(
    () =>
      MONTHLY_IMPACT_RECORDS.map((r) => ({
        ...r,
        foodKg: Math.round(r.foodKg * factor),
        mealsRescued: Math.round(r.mealsRescued * factor),
      })),
    [factor]
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
      <h3 className="font-heading text-base font-bold">Monthly Food Redistribution (kg &amp; Meals)</h3>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Area type="monotone" dataKey="foodKg" stroke="#BC6C29" fill="#BC6C29" fillOpacity={0.22} strokeWidth={2.5} />
            <Area type="monotone" dataKey="mealsRescued" stroke="#29505B" fill="#29505B" fillOpacity={0.14} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const FoodCategoryChart: React.FC = () => (
  <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
    <h3 className="font-heading text-base font-bold">Food Category Distribution (%)</h3>
    <div className="mt-4 h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={CATEGORY_BREAKDOWN}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={86}
            paddingAngle={3}
          >
            {CATEGORY_BREAKDOWN.map((entry, idx) => (
              <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export const WasteAvoidanceChart: React.FC<{ factor: number }> = ({ factor }) => {
  const data = useMemo(
    () =>
      MONTHLY_IMPACT_RECORDS.map((r) => ({
        month: r.month,
        co2SavedKg: Math.round(r.co2SavedKg * factor),
      })),
    [factor]
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-base font-bold">
          Estimated Waste Avoidance Trend (CO₂e kg)
        </h3>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          Estimate Only
        </span>
      </div>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Bar dataKey="co2SavedKg" fill="#29505B" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const OrganisationLeaderboard: React.FC = () => {
  const { organisations, users } = useApp();
  const [search, setSearch] = useState('');
  const [roleTab, setRoleTab] = useState<'provider' | 'ngo' | 'volunteer'>('provider');

  const items = useMemo(() => {
    if (roleTab === 'volunteer') {
      return users
        .filter((u) => u.role === 'volunteer' && u.name.toLowerCase().includes(search.toLowerCase()))
        .map((u) => ({
          id: u.id,
          name: u.name,
          subtitle: u.location,
          metric: `${(u.completedTasks || 12) * 14} kg delivered`,
          count: `${u.completedTasks || 12} deliveries`,
        }));
    }
    return organisations
      .filter(
        (o) =>
          o.role === roleTab &&
          o.verificationStatus === 'verified' &&
          o.name.toLowerCase().includes(search.toLowerCase())
      )
      .map((o) => ({
        id: o.id,
        name: o.name,
        subtitle: o.city,
        metric: `${o.totalImpactKg || 1200} kg rescued`,
        count: `${Math.round((o.totalImpactKg || 1200) / 18)} handovers`,
      }));
  }, [organisations, users, roleTab, search]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-base font-bold">Organisation &amp; Volunteer Leaderboard</h3>
        <div className="flex gap-1.5 rounded-xl border border-border p-1">
          {(['provider', 'ngo', 'volunteer'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setRoleTab(t)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold capitalize',
                roleTab === t ? 'bg-[#29505B] text-white' : 'text-muted-foreground'
              )}
            >
              {t === 'ngo' ? 'NGOs' : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search leaderboard..."
          className="w-full rounded-lg border border-input bg-background py-1.5 pl-8 pr-3 text-xs"
        />
      </div>

      <div className="space-y-2">
        {items.map((row, idx) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-xs"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#BC6C29]/15 font-bold text-[#BC6C29]">
                #{idx + 1}
              </span>
              <div>
                <p className="font-semibold text-foreground">{row.name}</p>
                <p className="text-muted-foreground">{row.subtitle}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-foreground">{row.metric}</p>
              <p className="text-muted-foreground">{row.count}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ImpactReportCard: React.FC<{ role: UserRole; periodLabel: string; factor: number }> = ({
  role,
  periodLabel,
  factor,
}) => {
  const { currentUser } = useApp();
  const { toast } = useToast();

  const orgName =
    currentUser?.organisationName || currentUser?.name || 'FoodBridge Demo Partner';
  const totalKg = Math.round(19450 * factor);
  const meals = Math.round(48620 * factor);
  const wasteAvoided = Math.round(totalKg * 2.5);

  const exportCsv = () => {
    const csv = [
      ['Organisation', 'Role', 'Period', 'Food (kg)', 'Meals Supported', 'Estimated CO2 Avoided (kg)'],
      [orgName, role, periodLabel, String(totalKg), String(meals), String(wasteAvoided)],
    ]
      .map((r) => r.map((c) => `"${c}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodbridge-${role}-impact-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Impact report exported (CSV)', type: 'success' });
  };

  return (
    <div className="rounded-2xl border border-[#29505B]/25 bg-card p-6 shadow-subtle space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#BC6C29]">
            Official Demo Report • {role.toUpperCase()}
          </span>
          <h3 className="font-heading text-lg font-bold text-foreground">{orgName}</h3>
          <p className="text-xs text-muted-foreground">Reporting Period: {periodLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => {
              window.print();
            }}
          >
            <Printer className="h-3.5 w-3.5" /> Print Report
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl bg-muted/40 p-3.5">
          <p className="text-muted-foreground">Food Redistributed</p>
          <p className="mt-1 font-heading text-xl font-bold text-foreground">
            {totalKg.toLocaleString('en-IN')} kg
          </p>
        </div>
        <div className="rounded-xl bg-muted/40 p-3.5">
          <p className="text-muted-foreground">Estimated Meals Supported</p>
          <p className="mt-1 font-heading text-xl font-bold text-[#BC6C29]">
            {meals.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-muted/40 p-3.5">
          <p className="text-muted-foreground">Est. Waste Avoided (CO₂e)</p>
          <p className="mt-1 font-heading text-xl font-bold text-foreground">
            {wasteAvoided.toLocaleString('en-IN')} kg
          </p>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Disclaimer: Environmental impact figures are illustrative estimates based on demo data and
        are not scientifically audited calculations.
      </p>
    </div>
  );
};

export const GlobalImpactAnalyticsPage: React.FC<{ role?: UserRole }> = ({ role = 'admin' }) => {
  const [dateFilter, setDateFilter] = useState<ImpactDateFilter>('year');
  const [customStart, setCustomStart] = useState('2026-11-01');
  const [customEnd, setCustomEnd] = useState('2026-12-11');

  const factor = FILTER_SCALE[dateFilter];
  const periodLabel =
    dateFilter === 'custom'
      ? `${customStart} to ${customEnd}`
      : dateFilter === 'today'
      ? 'Today'
      : dateFilter === '7d'
      ? 'Last 7 Days'
      : dateFilter === '30d'
      ? 'Last 30 Days'
      : dateFilter === '3m'
      ? 'Last 3 Months'
      : 'This Year';

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Impact Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Redistribution trends, waste avoidance estimates, leaderboards, and exportable reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1">
          {(
            [
              { v: 'today', l: 'Today' },
              { v: '7d', l: '7 Days' },
              { v: '30d', l: '30 Days' },
              { v: '3m', l: '3 Months' },
              { v: 'year', l: 'This Year' },
              { v: 'custom', l: 'Custom' },
            ] as const
          ).map((item) => (
            <button
              key={item.v}
              type="button"
              onClick={() => setDateFilter(item.v)}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                dateFilter === item.v ? 'bg-[#29505B] text-white' : 'text-muted-foreground'
              )}
            >
              {item.l}
            </button>
          ))}
        </div>
      </div>

      {dateFilter === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3 text-xs">
          <label className="flex items-center gap-2">
            From:
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-lg border border-input bg-background px-2.5 py-1.5"
            />
          </label>
          <label className="flex items-center gap-2">
            To:
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-lg border border-input bg-background px-2.5 py-1.5"
            />
          </label>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ImpactStatCard
          title="Meals Redistributed"
          value={Math.round(48620 * factor).toLocaleString('en-IN')}
          trend="+18%"
          icon={Utensils}
          accent="forest"
        />
        <ImpactStatCard
          title="Food Rescued"
          value={`${Math.round(19450 * factor).toLocaleString('en-IN')} kg`}
          trend="+14%"
          icon={Package}
          accent="emerald"
        />
        <ImpactStatCard
          title="Completed Donations"
          value={Math.round(3890 * factor).toLocaleString('en-IN')}
          icon={CheckCircle2}
          accent="emerald"
        />
        <ImpactStatCard
          title="Est. Waste Avoided"
          value={`${Math.round(48620 * factor).toLocaleString('en-IN')} kg CO₂e`}
          subtitle="Estimated demo metric"
          icon={Leaf}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <ImpactStatCard title="Total Food Listings" value={Math.round(412 * factor)} icon={Award} accent="forest" />
        <ImpactStatCard title="Active NGOs" value="32" icon={HeartHandshake} accent="emerald" />
        <ImpactStatCard title="Active Volunteers" value="68" icon={Truck} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DonationTrendChart factor={factor} />
        <FoodCategoryChart />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <WasteAvoidanceChart factor={factor} />
        <OrganisationLeaderboard />
      </div>

      <ImpactReportCard role={role} periodLabel={periodLabel} factor={factor} />
    </PageTransition>
  );
};
