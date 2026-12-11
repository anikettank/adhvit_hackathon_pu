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
import { HeartHandshake, PackageCheck, Users, Utensils } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';

const SOURCE_DATA = [
  { source: 'Restaurants', kg: 1420 },
  { source: 'Hotels', kg: 1180 },
  { source: 'Tech Canteens', kg: 1650 },
  { source: 'Events', kg: 640 },
];

export const NgoImpactPage: React.FC = () => {
  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">NGO Impact Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Demo impact overview for community meals distributed and partner kitchen contributions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Meals Received" value="4,180" icon={Utensils} accent="forest" />
        <StatCard title="People Served" value="1,640" icon={Users} accent="emerald" />
        <StatCard title="Food Rescued" value="1,890 kg" icon={PackageCheck} accent="amber" />
        <StatCard title="Partner Kitchens" value="18" icon={HeartHandshake} accent="forest" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Monthly Meals Received</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="mealsRescued"
                  stroke="#15966A"
                  fill="#DDF4E8"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Donation Sources (kg)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SOURCE_DATA}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="source" fontSize={12} />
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
