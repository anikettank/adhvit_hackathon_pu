import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Phone, Play } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { VolunteerTask } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS = [
  { label: 'All', value: 'all' },
  { label: 'Accepted', value: 'assigned' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

export const VolunteerAssignmentsPage: React.FC = () => {
  const { volunteerTasks } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('all');
  const [detailTask, setDetailTask] = useState<VolunteerTask | null>(null);

  const assigned = useMemo(() => {
    const base = volunteerTasks.filter((t) => t.status !== 'open');
    if (tab === 'all') return base;
    if (tab === 'assigned' || tab === 'upcoming') return base.filter((t) => t.status === 'assigned');
    if (tab === 'in_progress') {
      return base.filter((t) =>
        ['reached_pickup', 'food_collected', 'pickup_verified', 'en_route_delivery', 'reached_ngo'].includes(t.status)
      );
    }
    return base.filter((t) => t.status === tab);
  }, [volunteerTasks, tab]);

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">My Assignments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage accepted pickups, contact kitchen or shelter coordinators, and launch active routes.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 w-fit">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              tab === t.value
                ? 'bg-forest text-ivory'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {assigned.length === 0 ? (
        <EmptyState
          title="No assignments in this tab"
          description="Browse available pickup tasks to claim a nearby rescue route."
          actionLabel="Find Available Tasks"
          onAction={() => navigate('/volunteer/tasks')}
        />
      ) : (
        <div className="space-y-3.5">
          {assigned.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      {task.id.toUpperCase()}
                    </span>
                    <h2 className="font-heading text-base font-bold">{task.listingTitle}</h2>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {task.providerName} → {task.ngoName} • {task.quantityKg} kg •{' '}
                    {task.estimatedDistanceKm} km
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-dark">
                    Deadline: {formatDateTime(task.pickupDeadline)}
                  </p>
                </div>

                {task.status !== 'delivered' && task.status !== 'cancelled' && (
                  <Button
                    size="sm"
                    onClick={() => navigate(`/volunteer/active-pickup?task=${task.id}`)}
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Pickup
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                <Button size="sm" variant="outline" onClick={() => setDetailTask(task)}>
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    toast({
                      title: `Provider Contact: ${task.providerName}`,
                      description: task.providerPhone,
                      type: 'info',
                    })
                  }
                >
                  <Phone className="h-3.5 w-3.5 text-emerald" />
                  Contact Provider
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    toast({
                      title: `NGO Contact: ${task.ngoName}`,
                      description: `${task.ngoContactPerson || 'Coordinator'} • ${task.ngoPhone}`,
                      type: 'info',
                    })
                  }
                >
                  <Phone className="h-3.5 w-3.5 text-forest dark:text-mint" />
                  Contact NGO
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detailTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">{detailTask.listingTitle}</h3>
              <StatusBadge status={detailTask.status} />
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Pickup:</strong> {detailTask.providerName} (
                {detailTask.pickupAddress})
              </p>
              <p>
                <strong className="text-foreground">Delivery:</strong> {detailTask.ngoName} (
                {detailTask.deliveryAddress})
              </p>
              <p>
                <strong className="text-foreground">Quantity:</strong> {detailTask.quantityKg} kg (
                {detailTask.portions} portions)
              </p>
              <p>
                <strong className="text-foreground">QR Token:</strong> {detailTask.qrCode}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setDetailTask(null)}>
                Close
              </Button>
              {detailTask.status !== 'delivered' && (
                <Button
                  size="sm"
                  onClick={() => navigate(`/volunteer/active-pickup?task=${detailTask.id}`)}
                >
                  Open Active Pickup
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
