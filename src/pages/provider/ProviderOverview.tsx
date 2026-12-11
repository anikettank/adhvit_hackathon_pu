import React from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  ClipboardList,
  Leaf,
  Package,
  PlusCircle,
  Truck,
  Utensils,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { formatDateTime } from '@/utils/formatters';

export const ProviderOverview: React.FC = () => {
  const { listings, reservations, pickups, currentUser } = useApp();

  const activeListings = listings.filter((l) => l.status === 'active').length;
  const completedDonations = listings.filter((l) => l.status === 'completed').length;
  const pendingReservations = reservations.filter((r) => r.status === 'pending').length;
  const totalKg = listings.reduce((acc, l) => acc + l.totalQuantityKg, 0);
  const totalMeals = listings.reduce((acc, l) => acc + l.portions, 0);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Provider Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {currentUser?.organisationName || 'The Green Leaf Bistro & Banquets'} • Operations &amp;
            surplus metrics
          </p>
        </div>
        <Link to="/provider/create">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Create Food Listing
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Food Listed"
          value={`${totalKg} kg`}
          subtitle="Across active & past batches"
          trend="+18% this month"
          icon={Package}
          accent="forest"
        />
        <StatCard
          title="Active Listings"
          value={activeListings}
          subtitle="Open for NGO reservation"
          icon={Utensils}
          accent="emerald"
        />
        <StatCard
          title="Pending Reservations"
          value={pendingReservations}
          subtitle="Awaiting kitchen approval"
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Completed Donations"
          value={completedDonations + 24}
          subtitle="Verified handovers (Demo)"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Total Meals Rescued"
          value={(totalMeals + 1240).toLocaleString('en-IN')}
          subtitle="Cumulative community impact"
          icon={Utensils}
          accent="forest"
        />
        <StatCard
          title="Estimated CO₂ Avoided"
          value={`${Math.round((totalKg + 520) * 2.5)} kg`}
          subtitle="Landfill methane prevented"
          icon={Leaf}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                Monthly Donation Activity (kg)
              </h2>
              <p className="text-xs text-muted-foreground">Demo redistribution trend</p>
            </div>
            <Link to="/provider/analytics" className="text-xs font-semibold text-emerald hover:underline">
              Full Analytics →
            </Link>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                <defs>
                  <linearGradient id="provGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15966A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#15966A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="foodKg"
                  stroke="#123B2A"
                  strokeWidth={2.5}
                  fill="url(#provGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">Upcoming Pickups</h2>
            <Link to="/provider/pickups" className="text-xs font-semibold text-emerald hover:underline">
              Manage →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {pickups.map((pk) => (
              <div
                key={pk.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-ivory/50 p-3.5 dark:bg-muted/25"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mint text-forest">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground line-clamp-1">
                      {pk.listingTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {pk.ngoName} • {pk.volunteerName}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateTime(pk.scheduledTime)} • {pk.quantityKg} kg
                    </p>
                  </div>
                </div>
                <StatusBadge status={pk.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-foreground">Recent Reservations</h2>
          <Link to="/provider/reservations" className="text-xs font-semibold text-emerald hover:underline">
            View All →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {reservations.slice(0, 4).map((res) => (
            <div
              key={res.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{res.ngoName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {res.reservedQuantityKg} kg • {res.listingTitle}
                </p>
              </div>
              <StatusBadge status={res.status} />
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};
