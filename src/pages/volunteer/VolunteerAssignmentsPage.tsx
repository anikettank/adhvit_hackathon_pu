import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { cn } from '@/utils/cn';

export const VolunteerAssignmentsPage: React.FC = () => {
  const { volunteerTasks } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');

  const assigned = volunteerTasks.filter((t) => {
    if (t.status === 'open') return false;
    if (filter === 'active') return t.status !== 'delivered';
    if (filter === 'delivered') return t.status === 'delivered';
    return true;
  });

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">My Assignments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All pickup and delivery tasks assigned to you.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-xl border border-border bg-card p-1">
          {(['all', 'active', 'delivered'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize',
                filter === f ? 'bg-forest text-ivory' : 'text-muted-foreground'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {assigned.map((task) => (
          <div
            key={task.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-subtle sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-base font-bold">{task.listingTitle}</h2>
                <StatusBadge status={task.status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {task.providerName} → {task.ngoName} • {task.quantityKg} kg •{' '}
                {task.estimatedDistanceKm} km
              </p>
            </div>
            {task.status !== 'delivered' && (
              <Button
                size="sm"
                onClick={() => navigate(`/volunteer/active-pickup?task=${task.id}`)}
              >
                Open Execution View
              </Button>
            )}
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
