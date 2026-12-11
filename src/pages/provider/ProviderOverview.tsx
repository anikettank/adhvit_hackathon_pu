import React from 'react';
import { Link } from 'react-router-dom';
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
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Leaf,
  Package,
  PlusCircle,
  Truck,
  Utensils,
  X,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';
import { formatDateTime, getRemainingQuantity, getTimeRemainingLabel } from '@/utils/formatters';

const CATEGORY_SPLIT = [
  { name: 'Cooked Meals', value: 48 },
  { name: 'Bakery & Bread', value: 22 },
  { name: 'Fresh Produce', value: 16 },
  { name: 'Dairy & Chilled', value: 14 },
];
const WEEKLY_TREND = [
  { day: 'Mon', kg: 34 },
  { day: 'Tue', kg: 41 },
  { day: 'Wed', kg: 52 },
  { day: 'Thu', kg: 48 },
  { day: 'Fri', kg: 76 },
  { day: 'Sat', kg: 92 },
  { day: 'Sun', kg: 84 },
];
const PIE_COLORS = ['#29505B', '#BC6C29', '#D8E1E3', '#6E8F98'];

export const ProviderOverview: React.FC = () => {
  const { listings, reservations, pickups, currentUser, updateReservationStatus } = useApp();
  const { toast } = useToast();

  const activeListings = listings.filter((l) => l.status === 'active' || l.status === 'partially_reserved').length;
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
        <div className="flex flex-wrap gap-2">
          <Link to="/provider/reservations">
            <Button variant="outline" size="sm">
              <ClipboardList className="h-4 w-4" />
              View Reservations
            </Button>
          </Link>
          <Link to="/provider/analytics">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4" />
              View Analytics
            </Button>
          </Link>
          <Link to="/provider/create">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" />
              Create Food Listing
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Food Donated"
          value={`${totalKg + 520} kg`}
          subtitle="vs 590 kg last month"
          trend="+18%"
          icon={Package}
          accent="forest"
        />
        <StatCard
          title="Active Listings"
          value={activeListings}
          subtitle="Open for NGO reservation"
          trend="Live"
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
          trend="+12%"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Meals Rescued"
          value={(totalMeals + 1240).toLocaleString('en-IN')}
          subtitle="Cumulative community impact"
          trend="+21%"
          icon={Utensils}
          accent="forest"
        />
        <StatCard
          title="Estimated Waste Avoided"
          value={`${Math.round((totalKg + 520) * 2.5)} kg CO₂`}
          subtitle="Landfill methane prevented"
          icon={Leaf}
          accent="emerald"
        />
      </div>

      {/* Donation Activity Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-5">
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
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                <defs>
                  <linearGradient id="provGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#BC6C29" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#BC6C29" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="foodKg"
                  stroke="#BC6C29"
                  strokeWidth={2.5}
                  fill="url(#provGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-4">
          <h2 className="font-heading text-base font-bold text-foreground">Weekly Donation Trends</h2>
          <p className="text-xs text-muted-foreground">Last 7 days (kg)</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_TREND}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="kg" fill="#29505B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-3">
          <h2 className="font-heading text-base font-bold text-foreground">Category Split</h2>
          <p className="text-xs text-muted-foreground">Share by food type (%)</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_SPLIT}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {CATEGORY_SPLIT.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Listings + Upcoming Pickups */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">Recent Food Listings</h2>
            <Link to="/provider/listings" className="text-xs font-semibold text-emerald hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {listings.slice(0, 4).map((l) => {
              const remaining = getRemainingQuantity(l.totalQuantityKg, l.reservedQuantityKg);
              return (
                <Link
                  key={l.id}
                  to={`/provider/listings/${l.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 transition hover:border-emerald/40 hover:bg-muted/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={l.images[0]}
                      alt={l.title}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{l.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          <strong>{remaining} kg</strong> / {l.totalQuantityKg} kg left
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-amber-dark" />
                          {getTimeRemainingLabel(l.pickupDeadline)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={l.status} />
                </Link>
              );
            })}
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
                      {pk.ngoName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Volunteer: {pk.volunteerName} • {pk.quantityKg} kg
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateTime(pk.scheduledTime)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={pk.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reservations with Inline Accept/Reject */}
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
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{res.ngoName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {res.reservedQuantityKg} kg • {res.listingTitle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {res.status === 'pending' ? (
                  <>
                    <Button
                      size="sm"
                      variant="emerald"
                      onClick={() => {
                        updateReservationStatus(res.id, 'confirmed', 'usr-vol-1');
                        toast({ title: 'Reservation accepted', type: 'success' });
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateReservationStatus(res.id, 'cancelled');
                        toast({ title: 'Reservation rejected', type: 'info' });
                      }}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </>
                ) : (
                  <StatusBadge status={res.status} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};
