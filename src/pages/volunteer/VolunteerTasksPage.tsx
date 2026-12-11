import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Navigation, Package } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/formatters';

export const VolunteerTasksPage: React.FC = () => {
  const { volunteerTasks, acceptVolunteerTask } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const openTasks = volunteerTasks.filter((t) => t.status === 'open');

  const handleAccept = (id: string, title: string) => {
    acceptVolunteerTask(id);
    toast({
      title: 'Task accepted!',
      description: `You are now assigned to ${title}.`,
      type: 'success',
    });
    navigate(`/volunteer/active-pickup?task=${id}`);
  };

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Available Pickup Tasks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Accept nearby food rescue routes and help deliver surplus safely to NGOs.
        </p>
      </div>

      {openTasks.length === 0 ? (
        <EmptyState
          title="No open tasks right now"
          description="Check your assigned pickups or check back shortly for new kitchen listings."
          actionLabel="View My Assignments"
          onAction={() => navigate('/volunteer/assignments')}
        />
      ) : (
        <div className="space-y-4">
          {openTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {task.listingTitle}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {task.quantityKg} kg ({task.portions} portions)
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>

              <div className="grid gap-3 rounded-xl bg-ivory/70 p-4 text-xs dark:bg-muted/30 sm:grid-cols-2">
                <div>
                  <p className="font-semibold uppercase text-muted-foreground">Pickup From</p>
                  <p className="mt-1 font-bold text-foreground">{task.providerName}</p>
                  <p className="mt-0.5 flex items-start gap-1 text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
                    {task.pickupAddress}
                  </p>
                </div>
                <div>
                  <p className="font-semibold uppercase text-muted-foreground">Deliver To</p>
                  <p className="mt-1 font-bold text-foreground">{task.ngoName}</p>
                  <p className="mt-0.5 flex items-start gap-1 text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest dark:text-mint" />
                    {task.deliveryAddress}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Navigation className="h-3.5 w-3.5 text-emerald" />
                    {task.estimatedDistanceKm} km route
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-amber-dark" />
                    By {formatDateTime(task.pickupDeadline)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-3.5 w-3.5" />
                    {task.quantityKg} kg
                  </span>
                </div>
                <Button onClick={() => handleAccept(task.id, task.listingTitle)} className="w-full sm:w-auto">
                  Accept Task
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};
