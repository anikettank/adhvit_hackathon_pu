import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Phone, Truck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { QrScannerMock } from '@/components/common/QrScannerMock';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

const STEP_ORDER = [
  { key: 'assigned', label: 'Assigned' },
  { key: 'en_route_pickup', label: 'En Route to Kitchen' },
  { key: 'picked_up', label: 'QR Verified & Picked Up' },
  { key: 'en_route_delivery', label: 'En Route to NGO' },
  { key: 'delivered', label: 'Delivered' },
];

export const VolunteerActivePickupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const taskId = searchParams.get('task');
  const navigate = useNavigate();
  const { volunteerTasks, advanceVolunteerTask } = useApp();
  const { toast } = useToast();

  const task =
    (taskId ? volunteerTasks.find((t) => t.id === taskId) : undefined) ||
    volunteerTasks.find((t) => t.status !== 'open' && t.status !== 'delivered');

  if (!task) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={Truck}
          title="No active pickup in progress"
          description="Accept an available task to begin a pickup & QR handover route."
          actionLabel="Browse Available Tasks"
          onAction={() => navigate('/volunteer/tasks')}
        />
      </div>
    );
  }

  const currentIdx = STEP_ORDER.findIndex((s) => s.key === task.status);

  const handleAdvance = (qrVerified = false) => {
    advanceVolunteerTask(task.id, qrVerified);
    toast({
      title: qrVerified ? 'QR Verified & Handover Logged' : 'Task status updated',
      type: 'success',
    });
  };

  return (
    <PageTransition className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Active Pickup</h1>
          <p className="mt-1 text-sm text-muted-foreground">{task.listingTitle}</p>
        </div>
        <StatusBadge status={task.status} />
      </div>

      {/* Progress Timeline */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Task Timeline
        </h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-5">
          {STEP_ORDER.map((step, idx) => {
            const done = idx <= currentIdx;
            return (
              <div
                key={step.key}
                className={`rounded-xl border p-2.5 text-center text-xs font-medium ${
                  done
                    ? 'border-emerald/40 bg-mint/50 text-forest dark:text-mint'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                <CheckCircle2
                  className={`mx-auto mb-1 h-4 w-4 ${done ? 'text-emerald' : 'text-muted-foreground/40'}`}
                />
                {step.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pickup & Delivery Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald">
            1. Pickup Location
          </span>
          <h3 className="font-heading text-base font-bold">{task.providerName}</h3>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
            {task.pickupAddress}
          </p>
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Phone className="h-3.5 w-3.5 text-emerald" />
            {task.providerPhone}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-forest dark:text-mint">
            2. Delivery Location
          </span>
          <h3 className="font-heading text-base font-bold">{task.ngoName}</h3>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest dark:text-mint" />
            {task.deliveryAddress}
          </p>
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Phone className="h-3.5 w-3.5 text-emerald" />
            {task.ngoPhone}
          </p>
        </div>
      </div>

      {/* Simulated QR Scanner */}
      <QrScannerMock
        expectedCode={task.qrCode}
        isVerified={task.qrVerified}
        onVerify={() => handleAdvance(true)}
      />

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        {task.status === 'assigned' && (
          <Button size="lg" className="w-full" onClick={() => handleAdvance(false)}>
            Start Route to Pickup
          </Button>
        )}
        {task.status === 'en_route_pickup' && (
          <Button size="lg" variant="emerald" className="w-full" onClick={() => handleAdvance(true)}>
            Confirm Pickup Collection
          </Button>
        )}
        {task.status === 'picked_up' && (
          <Button size="lg" className="w-full" onClick={() => handleAdvance(false)}>
            Start Delivery to NGO
          </Button>
        )}
        {task.status === 'en_route_delivery' && (
          <Button size="lg" variant="emerald" className="w-full" onClick={() => handleAdvance(true)}>
            Confirm Delivery Complete
          </Button>
        )}
        {task.status === 'delivered' && (
          <Button size="lg" variant="outline" className="w-full" onClick={() => navigate('/volunteer/history')}>
            View Completed History
          </Button>
        )}
      </div>
    </PageTransition>
  );
};
