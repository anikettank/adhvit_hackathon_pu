import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Compass, HeartHandshake, Truck, Users } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { Button } from '@/components/common/Button';
import { FoodListingCard } from '@/components/cards/FoodListingCard';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';

export const NgoOverview: React.FC = () => {
  const { listings, reservations, currentUser, savedListingIds, toggleSaveListing } = useApp();
  const navigate = useNavigate();

  const available = listings.filter((l) => l.status === 'active');
  const activeRes = reservations.filter((r) => !['delivered', 'cancelled'].includes(r.status));
  const completedRes = reservations.filter((r) => r.status === 'delivered');

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            NGO Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {currentUser?.organisationName || 'HopeHands Community Kitchen'} • Nearby surplus &amp;
            active intake
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/ngo/map">
            <Button variant="outline">Open Live Map</Button>
          </Link>
          <Link to="/ngo/discover">
            <Button>
              <Compass className="h-4 w-4" />
              Discover Food
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Available Food Nearby"
          value={available.length}
          subtitle="Active surplus batches"
          icon={Compass}
          accent="emerald"
        />
        <StatCard
          title="Active Reservations"
          value={activeRes.length}
          subtitle="In progress or ready"
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Upcoming Pickups"
          value={reservations.filter((r) => r.status === 'ready_for_pickup' || r.status === 'assigned').length}
          subtitle="Volunteers dispatched"
          icon={Truck}
          accent="forest"
        />
        <StatCard
          title="Completed Collections"
          value={completedRes.length + 38}
          subtitle="Verified deliveries (Demo)"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Total Meals Received"
          value="4,180"
          subtitle="Demo cumulative intake"
          icon={HeartHandshake}
          accent="forest"
        />
        <StatCard
          title="People Served"
          value="1,640"
          subtitle="Across 4 shelter centres"
          icon={Users}
          accent="emerald"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Recommended Surplus Opportunities
          </h2>
          <Link to="/ngo/discover" className="text-xs font-semibold text-emerald hover:underline">
            View All →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {available.slice(0, 3).map((l) => (
            <FoodListingCard
              key={l.id}
              listing={l}
              saved={savedListingIds.includes(l.id)}
              onToggleSave={toggleSaveListing}
              primaryActionLabel="Reserve Portions"
              onPrimaryAction={(item) => navigate(`/ngo/food/${item.id}`)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-foreground">Recent Reservations</h2>
          <Link to="/ngo/reservations" className="text-xs font-semibold text-emerald hover:underline">
            Manage All →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {reservations.slice(0, 4).map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{r.listingTitle}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.providerName} • {r.reservedQuantityKg} kg
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};
