import React from 'react';
import { Phone, Truck } from 'lucide-react';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const NgoVolunteersPage: React.FC = () => {
  const { users, reservations, updateReservationStatus } = useApp();
  const { toast } = useToast();

  const volunteers = users.filter((u) => u.role === 'volunteer');
  const unassigned = reservations.filter(
    (r) => !r.volunteerId && !['delivered', 'cancelled'].includes(r.status)
  );

  const assignVolunteer = (volunteerId: string, volunteerName: string) => {
    const target = unassigned[0];
    if (!target) {
      toast({
        title: 'No unassigned reservations',
        description: 'All active reservations already have a volunteer.',
        type: 'info',
      });
      return;
    }
    updateReservationStatus(target.id, 'assigned', volunteerId);
    toast({
      title: `Assigned ${volunteerName}`,
      description: `Dispatched to ${target.listingTitle}`,
      type: 'success',
    });
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Volunteer Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Directory of nearby volunteers, skills, availability, and rapid task assignment.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {volunteers.map((vol) => (
          <div
            key={vol.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-subtle"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint font-heading font-bold text-forest">
                    {vol.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold text-foreground">{vol.name}</h2>
                    <p className="text-xs text-muted-foreground">{vol.location}</p>
                  </div>
                </div>
                <StatusBadge status={vol.availability || 'available'} />
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(vol.skills || ['Insulated transport']).map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-ivory px-2 py-0.5 text-[11px] font-medium text-charcoal-muted dark:bg-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-emerald" />
                  {vol.completedTasks || 0} completed pickups
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {vol.phone}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-3.5">
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => assignVolunteer(vol.id, vol.name)}
              >
                Assign to Next Open Pickup
              </Button>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
