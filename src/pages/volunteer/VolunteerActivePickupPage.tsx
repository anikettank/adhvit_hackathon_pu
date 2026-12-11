/**
 * Mobile-first active delivery execution screen at "/volunteer/active-pickup".
 * Displays a 6-step progress timeline, route map, kitchen/NGO contact cards,
 * simulated QR handover scanner, and one-handed delivery confirmation controls.
 */
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, MapPin, Navigation, Phone, Truck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { QrScannerMock } from '@/components/common/QrScannerMock';
import { VolunteerRouteMap } from '@/components/maps/VolunteerRouteMap';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { VolunteerTaskStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const SIX_STEPS: { key: VolunteerTaskStatus; label: string }[] = [
  { key: 'assigned', label: 'Task Accepted' },
  { key: 'reached_pickup', label: 'Reached Pickup' },
  { key: 'food_collected', label: 'Food Collected' },
  { key: 'pickup_verified', label: 'Pickup Verified' },
  { key: 'reached_ngo', label: 'Reached NGO' },
  { key: 'delivered', label: 'Delivery Confirmed' },
];

export const VolunteerActivePickupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const taskId = searchParams.get('task');
  const navigate = useNavigate();
  const { volunteerTasks, setVolunteerTaskStatus } = useApp();
  const { toast } = useToast();
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [deliverySuccess, setDeliverySuccess] = useState(false);

  const task =
    (taskId ? volunteerTasks.find((t) => t.id === taskId) : undefined) ||
    volunteerTasks.find((t) => t.status !== 'open' && t.status !== 'delivered' && t.status !== 'cancelled');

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

  const currentIdx = SIX_STEPS.findIndex((s) => s.key === task.status);

  const moveStep = (next: VolunteerTaskStatus, qrVerified = false, message?: string) => {
    setVolunteerTaskStatus(task.id, next, qrVerified);
    toast({ title: message || 'Pickup status updated', type: 'success' });
  };

  const handleConfirmDelivery = () => {
    setVolunteerTaskStatus(task.id, 'delivered', true);
    setDeliveryModalOpen(false);
    setDeliverySuccess(true);
    toast({
      title: 'Delivery confirmed!',
      description: 'Task added to Completed Tasks & contribution stats updated.',
      type: 'success',
    });
  };

  return (
    <PageTransition className="mx-auto max-w-3xl space-y-5 pb-6">
      {/* Task Header */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                {task.id.toUpperCase()}
              </span>
              <StatusBadge status={task.priority || 'normal'} />
              <StatusBadge status={task.status} />
            </div>
            <h1 className="mt-2 font-heading text-xl font-bold text-foreground sm:text-2xl">
              {task.listingTitle}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-amber-dark" />
              Deadline: {formatDateTime(task.pickupDeadline)} • {task.quantityKg} kg (
              {task.portions} portions)
            </p>
          </div>
        </div>
      </div>

      {/* 6-Step Progress Timeline */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
        <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Pickup &amp; Delivery Progress
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {SIX_STEPS.map((step, idx) => {
            const done = idx <= currentIdx;
            return (
              <div
                key={step.key}
                className={cn(
                  'rounded-xl border p-2.5 text-center text-[11px] font-semibold transition',
                  done
                    ? 'border-emerald/40 bg-mint/55 text-forest dark:bg-emerald/20 dark:text-mint'
                    : 'border-border bg-background text-muted-foreground'
                )}
              >
                <CheckCircle2
                  className={cn(
                    'mx-auto mb-1 h-4 w-4',
                    done ? 'text-emerald' : 'text-muted-foreground/35'
                  )}
                />
                {step.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Route Map */}
      <VolunteerRouteMap
        pickupLat={task.pickupLat}
        pickupLng={task.pickupLng}
        providerName={task.providerName}
        deliveryLat={task.deliveryLat}
        deliveryLng={task.deliveryLng}
        ngoName={task.ngoName}
        distanceKm={task.estimatedDistanceKm}
        heightClass="h-56"
      />

      {/* Pickup & Delivery Info Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald">
            1. Pickup Information
          </span>
          <h3 className="font-heading text-base font-bold">{task.providerName}</h3>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
            {task.pickupAddress}
          </p>
          {task.pickupInstructions && (
            <p className="rounded-lg bg-ivory/70 p-2 text-[11px] text-foreground dark:bg-muted/30">
              {task.pickupInstructions}
            </p>
          )}
          <a
            href={`tel:${task.providerPhone}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            {task.providerPhone}
          </a>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-forest dark:text-mint">
            2. Delivery Information
          </span>
          <h3 className="font-heading text-base font-bold">{task.ngoName}</h3>
          <p className="text-xs text-muted-foreground">
            Contact: {task.ngoContactPerson || 'Shelter Coordinator'}
          </p>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest dark:text-mint" />
            {task.deliveryAddress}
          </p>
          {task.deliveryInstructions && (
            <p className="rounded-lg bg-ivory/70 p-2 text-[11px] text-foreground dark:bg-muted/30">
              {task.deliveryInstructions}
            </p>
          )}
          <a
            href={`tel:${task.ngoPhone}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            {task.ngoPhone}
          </a>
        </div>
      </div>

      {/* Simulated QR Scanner when at pickup */}
      {(task.status === 'food_collected' ||
        task.status === 'reached_pickup' ||
        task.status === 'pickup_verified') && (
        <QrScannerMock
          expectedCode={task.qrCode}
          isVerified={task.qrVerified}
          onVerify={() =>
            moveStep('pickup_verified', true, 'Pickup QR verified! Ready to navigate to NGO.')
          }
        />
      )}

      {/* One-Handed Contextual Primary Actions */}
      <div className="sticky bottom-16 z-20 rounded-2xl border border-border bg-card/95 p-4 shadow-elevated backdrop-blur-md lg:bottom-4">
        {task.status === 'assigned' && (
          <Button
            size="lg"
            className="w-full"
            onClick={() => moveStep('reached_pickup', false, 'Arrived at pickup kitchen')}
          >
            Mark as Arrived at Pickup
          </Button>
        )}
        {task.status === 'reached_pickup' && (
          <Button
            size="lg"
            className="w-full"
            onClick={() => moveStep('food_collected', false, 'Food collected — scan QR to verify')}
          >
            Confirm Food Collection
          </Button>
        )}
        {task.status === 'food_collected' && (
          <Button
            size="lg"
            variant="emerald"
            className="w-full"
            onClick={() => moveStep('pickup_verified', true, 'QR verified!')}
          >
            Scan Pickup QR / Verify Handover
          </Button>
        )}
        {task.status === 'pickup_verified' && (
          <Button
            size="lg"
            className="w-full"
            onClick={() => moveStep('reached_ngo', true, 'Marked arrived at NGO')}
          >
            <Navigation className="h-4 w-4" />
            Navigate to NGO &amp; Mark Arrived
          </Button>
        )}
        {task.status === 'reached_ngo' && (
          <Button
            size="lg"
            variant="emerald"
            className="w-full"
            onClick={() => setDeliveryModalOpen(true)}
          >
            Confirm Delivery to NGO
          </Button>
        )}
        {task.status === 'delivered' && (
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            onClick={() => navigate('/volunteer/history')}
          >
            View Completed Tasks
          </Button>
        )}
      </div>

      {/* Delivery Verification Confirmation Modal */}
      {deliveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <h3 className="font-heading text-xl font-bold">Confirm Delivery to {task.ngoName}?</h3>
            <p className="text-sm text-muted-foreground">
              Confirm that <strong>{task.quantityKg} kg</strong> ({task.portions} portions) of{' '}
              {task.listingTitle} were safely handed over to {task.ngoContactPerson || 'shelter staff'}.
            </p>
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setDeliveryModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="emerald" className="flex-1" onClick={handleConfirmDelivery}>
                Confirm Delivery
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Success Modal */}
      {deliverySuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-elevated"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-heading text-xl font-bold">Delivery Completed!</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Every delivery makes a difference. {task.portions} meals delivered to {task.ngoName}.
            </p>
            <div className="mt-6 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setDeliverySuccess(false);
                  navigate('/volunteer/contributions');
                }}
              >
                View Impact
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setDeliverySuccess(false);
                  navigate('/volunteer');
                }}
              >
                Dashboard
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
};
