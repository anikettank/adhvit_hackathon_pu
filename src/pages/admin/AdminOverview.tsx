import React from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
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
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { formatDateTime } from '@/utils/formatters';

const REG_TRENDS = [
  { month: 'Jul', providers: 12, ngos: 8 },
  { month: 'Aug', providers: 19, ngos: 13 },
  { month: 'Sep', providers: 25, ngos: 18 },
  { month: 'Oct', providers: 33, ngos: 24 },
  { month: 'Nov', providers: 41, ngos: 29 },
  { month: 'Dec', providers: 48, ngos: 34 },
];

const CAT_DATA = [
  { name: 'Cooked', value: 45 },
  { name: 'Bakery', value: 20 },
  { name: 'Produce', value: 18 },
  { name: 'Dairy', value: 17 },
];
const COLORS = ['#29505B', '#BC6C29', '#D8E1E3', '#527782'];

export const AdminOverview: React.FC = () => {
  const { users, organisations, listings, reservations, complaints, auditLogs } = useApp();

  const activeProviders = organisations.filter((o) => o.role === 'provider').length;
  const verifiedNgos = organisations.filter((o) => o.role === 'ngo').length;
  const activeVolunteers = users.filter((u) => u.role === 'volunteer').length;
  const pendingVerifications = organisations.filter((o) => o.verificationStatus === 'pending').length;
  const activeListings = listings.filter((l) => l.status === 'active').length;
  const completedRes = reservations.filter((r) => r.status === 'delivered').length;
  const openComplaints = complaints.filter((c) => c.status !== 'resolved').length;

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Operations Control Centre
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Platform-wide health, verification queue, and redistribution telemetry (Demo).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/verification">
            <Button size="sm">Verify Organisations</Button>
          </Link>
          <Link to="/admin/users">
            <Button size="sm" variant="outline">
              Manage Users
            </Button>
          </Link>
          <Link to="/admin/complaints">
            <Button size="sm" variant="outline">
              Review Complaints
            </Button>
          </Link>
          <Link to="/admin/listings">
            <Button size="sm" variant="outline">
              Food Listings
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Registered Users" value={users.length + 134} icon={Users} accent="forest" />
        <StatCard title="Total Providers" value={activeProviders + 42} icon={Building2} accent="emerald" />
        <StatCard title="Total NGOs" value={verifiedNgos + 28} icon={ShieldCheck} accent="emerald" />
        <StatCard title="Total Volunteers" value={activeVolunteers + 64} icon={Truck} accent="forest" />
        <StatCard title="Pending Verifications" value={pendingVerifications} icon={FileCheck2} accent="amber" />
        <StatCard title="Active Food Listings" value={activeListings} icon={Package} accent="forest" />
        <StatCard title="Completed Reservations" value={completedRes + 284} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Open Complaints" value={openComplaints} icon={AlertTriangle} accent="coral" />
      </div>

      {/* 6 Recharts Visualizations */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-sm font-bold">Provider vs NGO Growth</h2>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REG_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="providers" stroke="#BC6C29" strokeWidth={2.5} />
                <Line type="monotone" dataKey="ngos" stroke="#29505B" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-sm font-bold">Food Donation Trends (kg)</h2>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="foodKg" stroke="#BC6C29" fill="#BC6C29" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-sm font-bold">Reservation Activity</h2>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_IMPACT_RECORDS}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="donations" fill="#29505B" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
          <h2 className="font-heading text-sm font-bold">Redistribution by Category</h2>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CAT_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70}>
                  {CAT_DATA.map((e, i) => (
                    <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold">Latest Platform Activity (Audit Feed)</h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-[#BC6C29] hover:underline">
              Full Audit Logs →
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#BC6C29]">{log.action}</span>{' '}
                  <span className="font-semibold text-foreground">{log.entityType}</span> —{' '}
                  <span className="text-muted-foreground">{log.description}</span>
                </div>
                <span className="shrink-0 text-muted-foreground">{formatDateTime(log.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
