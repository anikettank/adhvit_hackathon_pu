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
import { Download } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatCard } from '@/components/common/StatCard';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { useToast } from '@/context/ToastContext';
import { CheckCircle2, Leaf, MapPin, Utensils } from 'lucide-react';

const ZONE_DATA = [
  { zone: 'Indiranagar', kg: 1420 },
  { zone: 'Koramangala', kg: 1290 },
  { zone: 'MG Road', kg: 1120 },
  { zone: 'Bellandur', kg: 1580 },
  { zone: 'Jayanagar', kg: 890 },
];

export const AdminAnalyticsPage: React.FC = () => {
  const { toast } = useToast();

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Platform Impact Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            City-wide surplus rescue performance, completion rates, and zone leaderboards (Demo).
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            toast({ title: 'City-wide ESG summary downloaded (Demo)', type: 'success' })
          }
        >
          <Download className="h-4 w-4" />
          Export ESG Report
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Food Redistributed" value="19,450 kg" icon={Leaf} accent="forest" />
        <StatCard title="Meals Rescued" value="48,620" icon={Utensils} accent="emerald" />
        <StatCard title="Completion Rate" value="96.4%" icon={CheckCircle2} accent="emerald" />
        <StatCard title="Most Active Zone" value="Bellandur" icon={MapPin} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Monthly Meals &amp; CO₂ Saved</h2>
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
                  stroke="#123B2A"
                  fill="#DDF4E8"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Redistribution by City Zone (kg)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ZONE_DATA}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="zone" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="kg" fill="#BC6C29" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
