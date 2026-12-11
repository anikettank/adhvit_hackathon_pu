import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, MapPin, Navigation, Package, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { VolunteerRouteMap } from '@/components/maps/VolunteerRouteMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { VolunteerTask } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const VolunteerTasksPage: React.FC = () => {
  const { volunteerTasks, acceptVolunteerTask } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [maxDistance, setMaxDistance] = useState(15);
  const [minQty, setMinQty] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'distance' | 'quantity'>('distance');
  const [detailTask, setDetailTask] = useState<VolunteerTask | null>(null);
  const [acceptConfirmTask, setAcceptConfirmTask] = useState<VolunteerTask | null>(null);

  const openTasks = useMemo(() => {
    return volunteerTasks
      .filter((t) => {
        if (t.status !== 'open') return false;
        const matchesSearch =
          t.listingTitle.toLowerCase().includes(search.toLowerCase()) ||
          t.providerName.toLowerCase().includes(search.toLowerCase()) ||
          t.ngoName.toLowerCase().includes(search.toLowerCase());
        const matchesDist = t.estimatedDistanceKm <= maxDistance;
        const matchesQty = t.quantityKg >= minQty;
        const matchesPrio = priorityFilter === 'all' || t.priority === priorityFilter;
        return matchesSearch && matchesDist && matchesQty && matchesPrio;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') return a.estimatedDistanceKm - b.estimatedDistanceKm;
        if (sortBy === 'quantity') return b.quantityKg - a.quantityKg;
        return new Date(a.pickupDeadline).getTime() - new Date(b.pickupDeadline).getTime();
      });
  }, [volunteerTasks, search, maxDistance, minQty, priorityFilter, sortBy]);

  const confirmAccept = () => {
    if (!acceptConfirmTask) return;
    const ok = acceptVolunteerTask(acceptConfirmTask.id);
    if (!ok) {
      toast({
        title: 'Task already assigned',
        description: 'This task cannot be accepted twice.',
        type: 'warning',
      });
      setAcceptConfirmTask(null);
      return;
    }
    toast({
      title: 'Task accepted!',
      description: `Moved to My Assignments. Opening Active Pickup.`,
      type: 'success',
    });
    const acceptedId = acceptConfirmTask.id;
    setAcceptConfirmTask(null);
    setDetailTask(null);
    navigate(`/volunteer/active-pickup?task=${acceptedId}`);
  };

  return (
    <PageTransition className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Available Pickup Tasks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover nearby rescue routes, inspect pickup details, and claim assignments.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search food, provider, or NGO..."
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="distance">Sort: Nearest</option>
            <option value="deadline">Sort: Pickup Deadline</option>
            <option value="quantity">Sort: Quantity</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-border pt-3 text-xs text-muted-foreground">
          <label className="flex items-center gap-2">
            <span>
              Nearby Radius: <strong>{maxDistance} km</strong>
            </span>
            <input
              type="range"
              min={2}
              max={20}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="accent-forest"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>
              Min Quantity: <strong>{minQty} kg</strong>
            </span>
            <input
              type="range"
              min={0}
              max={30}
              step={5}
              value={minQty}
              onChange={(e) => setMinQty(Number(e.target.value))}
              className="accent-forest"
            />
          </label>
        </div>
      </div>

      {openTasks.length === 0 ? (
        <EmptyState
          title="No open tasks match your filters"
          description="Try expanding your distance radius or check My Assignments for active routes."
          actionLabel="View My Assignments"
          onAction={() => navigate('/volunteer/assignments')}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {openTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-subtle transition hover:-translate-y-0.5 hover:shadow-card"
            >
              <div>
                <div className="relative h-40 w-full bg-muted">
                  <img
                    src={
                      task.foodImage ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80'
                    }
                    alt={task.listingTitle}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <StatusBadge status={task.priority || 'normal'} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      {task.listingTitle}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {task.providerName} → {task.ngoName}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
                      <span>Pickup: {task.pickupAddress}</span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest dark:text-mint" />
                      <span>Delivery: {task.deliveryAddress}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Navigation className="h-3.5 w-3.5 text-emerald" />
                      {task.estimatedDistanceKm} km (~{task.estimatedDurationMin || 25} min)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Package className="h-3.5 w-3.5" />
                      {task.quantityKg} kg ({task.portions} portions)
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-dark font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(task.pickupDeadline)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 border-t border-border p-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setDetailTask(task)}
                >
                  View Details
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => setAcceptConfirmTask(task)}
                >
                  Accept Task
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Details Modal with Map Preview */}
      {detailTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading text-xl font-bold">{detailTask.listingTitle}</h3>
                <p className="text-xs text-muted-foreground">
                  {detailTask.quantityKg} kg ({detailTask.portions} portions) •{' '}
                  {detailTask.estimatedDistanceKm} km
                </p>
              </div>
              <StatusBadge status={detailTask.priority || 'normal'} />
            </div>

            <VolunteerRouteMap
              pickupLat={detailTask.pickupLat}
              pickupLng={detailTask.pickupLng}
              providerName={detailTask.providerName}
              deliveryLat={detailTask.deliveryLat}
              deliveryLng={detailTask.deliveryLng}
              ngoName={detailTask.ngoName}
              distanceKm={detailTask.estimatedDistanceKm}
              heightClass="h-52"
            />

            <div className="grid gap-3 rounded-xl bg-ivory/70 p-4 text-xs dark:bg-muted/30 sm:grid-cols-2">
              <div>
                <p className="font-semibold uppercase text-muted-foreground">Provider</p>
                <p className="mt-1 font-bold text-foreground">{detailTask.providerName}</p>
                <p className="text-muted-foreground">{detailTask.pickupAddress}</p>
                <p className="mt-1 text-emerald-700">{detailTask.pickupInstructions}</p>
              </div>
              <div>
                <p className="font-semibold uppercase text-muted-foreground">NGO Destination</p>
                <p className="mt-1 font-bold text-foreground">{detailTask.ngoName}</p>
                <p className="text-muted-foreground">{detailTask.deliveryAddress}</p>
                <p className="mt-1 text-emerald-700">{detailTask.deliveryInstructions}</p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setDetailTask(null)}>
                Back
              </Button>
              <Button className="flex-1" onClick={() => setAcceptConfirmTask(detailTask)}>
                Accept Task
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(acceptConfirmTask)}
        variant="primary"
        title="Accept Pickup Assignment?"
        description={`You are claiming "${acceptConfirmTask?.listingTitle}" (${acceptConfirmTask?.quantityKg} kg) from ${acceptConfirmTask?.providerName}.`}
        confirmLabel="Confirm & Accept"
        onConfirm={confirmAccept}
        onCancel={() => setAcceptConfirmTask(null)}
      />
    </PageTransition>
  );
};
