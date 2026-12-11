import React from 'react';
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
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';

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

const COLORS = ['#123B2A', '#15966A', '#F4B740', '#EA7864'];

export const ProviderAnalyticsPage: React.FC = () => {
  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Provider Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Illustrative demo metrics for donation volume, category breakdown, and waste reduction.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Monthly Food Donations (kg)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_IMPACT_RECORDS}>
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
              <LineChart data={MONTHLY_IMPACT_RECORDS}>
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
              <BarChart data={ACTIVE_DAYS}>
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
