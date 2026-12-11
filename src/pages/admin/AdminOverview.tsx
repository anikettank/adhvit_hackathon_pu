import React from 'react';
import { Link } from 'react-router-dom';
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
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileCheck2,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { FoodMap } from '@/components/maps/FoodMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';

export const AdminOverview: React.FC = () => {
  const { users, organisations, listings, reservations, complaints } = useApp();

  const activeProviders = organisations.filter(
    (o) => o.role === 'provider' && o.verificationStatus === 'verified'
  ).length;
  const verifiedNgos = organisations.filter(
    (o) => o.role === 'ngo' && o.verificationStatus === 'verified'
  ).length;
  const activeVolunteers = users.filter((u) => u.role === 'volunteer' && u.status === 'active').length;
  const pendingVerifications = organisations.filter((o) => o.verificationStatus === 'pending').length;
  const openComplaints = complaints.filter((c) => c.status !== 'resolved').length;

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Operations Control Centre
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-wide health, organisation verification queue, and redistribution telemetry.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={users.length + 134} icon={Users} accent="forest" />
        <StatCard title="Active Providers" value={activeProviders + 42} icon={Building2} accent="emerald" />
        <StatCard title="Verified NGOs" value={verifiedNgos + 28} icon={ShieldCheck} accent="emerald" />
        <StatCard title="Active Volunteers" value={activeVolunteers + 64} icon={Truck} accent="forest" />
        <StatCard title="Total Food Listings" value={listings.length + 310} icon={Package} accent="forest" />
        <StatCard
          title="Redistributions"
          value={reservations.filter((r) => r.status === 'delivered').length + 284}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Verifications"
          value={pendingVerifications}
          icon={FileCheck2}
          accent="amber"
        />
        <StatCard title="Reported Issues" value={openComplaints} icon={AlertTriangle} accent="coral" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold">Platform Redistribution Volume (kg)</h2>
            <Link to="/admin/analytics" className="text-xs font-semibold text-emerald hover:underline">
              Analytics →
            </Link>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="foodKg" stroke="#123B2A" fill="#DDF4E8" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-base font-bold">Completed Donations Growth</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_IMPACT_RECORDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="donations" fill="#15966A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-base font-bold">Geographic Distribution (Bengaluru Demo)</h2>
        <FoodMap
          listings={listings.filter((l) => l.status === 'active')}
          organisations={organisations}
          heightClass="h-[340px]"
        />
      </div>
    </PageTransition>
  );
};
