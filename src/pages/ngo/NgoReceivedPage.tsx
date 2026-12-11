import React, { useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateOnly } from '@/utils/formatters';

export const NgoReceivedPage: React.FC = () => {
  const { reservations, updateReservationStatus } = useApp();
  const { toast } = useToast();
  const [feedbackSent, setFeedbackSent] = useState<Record<string, boolean>>({});

  const received = reservations.filter(
    (r) => r.status === 'delivered' || r.status === 'picked_up'
  );

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Received Donations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirm shelter intake and share quality feedback with partner kitchens.
        </p>
      </div>

      <div className="space-y-4">
        {received.map((res) => (
          <div
            key={res.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-subtle sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <img
                src={res.listingImage}
                alt={res.listingTitle}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {res.listingTitle}
                  </h2>
                  <StatusBadge status={res.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  From {res.providerName} • {res.reservedQuantityKg} kg ({res.reservedPortions}{' '}
                  portions) • {formatDateOnly(res.createdAt)}
                </p>
                {res.feedbackComment && (
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                    <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                    “{res.feedbackComment}”
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              {res.status === 'picked_up' && (
                <Button
                  size="sm"
                  variant="emerald"
                  onClick={() => {
                    updateReservationStatus(res.id, 'delivered');
                    toast({ title: 'Delivery confirmed at shelter', type: 'success' });
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Receipt
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                disabled={feedbackSent[res.id] || Boolean(res.feedbackRating)}
                onClick={() => {
                  setFeedbackSent((prev) => ({ ...prev, [res.id]: true }));
                  toast({ title: 'Thank-you feedback sent to provider', type: 'success' });
                }}
              >
                {feedbackSent[res.id] || res.feedbackRating ? 'Feedback Sent ✓' : 'Send Feedback'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
