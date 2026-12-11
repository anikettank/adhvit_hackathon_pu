import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, MapPin, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';
import { createFallbackArtwork } from '@/lib/visuals';
import { getRemainingQuantity, getTimeRemainingLabel } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export const UrgentFoodAlert: React.FC = () => {
  const { listings, dismissedAlertIds, dismissUrgentAlert, currentUser } = useApp();
  const navigate = useNavigate();

  const urgentListings = listings
    .filter((l) => l.status === 'active' && !dismissedAlertIds.includes(l.id))
    .map((l) => {
      const hrsLeft = (new Date(l.pickupDeadline).getTime() - Date.now()) / 3600000;
      const urgency: 'critical' | 'urgent' | 'normal' =
        hrsLeft <= 2.5 ? 'critical' : hrsLeft <= 4.5 ? 'urgent' : 'normal';
      return { ...l, urgency };
    })
    .filter((l) => l.urgency !== 'normal');

  if (urgentListings.length === 0) return null;

  return (
    <div className="space-y-3 rounded-2xl border border-[#BC6C29]/35 bg-[#BC6C29]/10 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[#BC6C29]" />
          <h2 className="font-heading text-sm font-bold text-foreground">
            Urgent Surplus Food Alerts (Demo Deadline Triggers)
          </h2>
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          {urgentListings.length} active
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {urgentListings.map((item) => {
          const remaining = getRemainingQuantity(item.totalQuantityKg, item.reservedQuantityKg);
          const role = currentUser?.role || 'ngo';
          const detailPath =
            role === 'provider' ? `/provider/listings/${item.id}` : `/ngo/food/${item.id}`;

          return (
            <div
              key={item.id}
              className="relative flex gap-3 rounded-xl border border-border bg-card p-3 shadow-subtle"
            >
              <img
                src={item.images[0] || createFallbackArtwork(item.title)}
                alt={item.title}
                onError={(e) => {
                  e.currentTarget.src = createFallbackArtwork(item.title);
                }}
                className="h-20 w-20 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                      item.urgency === 'critical'
                        ? 'bg-[#BC6C29] text-white'
                        : 'bg-[#29505B] text-[#D8E1E3]'
                    )}
                  >
                    {item.urgency}
                  </span>
                  <button
                    type="button"
                    aria-label="Dismiss alert"
                    onClick={() => dismissUrgentAlert(item.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-muted"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="truncate font-heading text-sm font-bold text-foreground">
                  {item.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.providerName} • {remaining} kg left
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#BC6C29]" />
                    {getTimeRemainingLabel(item.pickupDeadline)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {item.distanceKm} km
                  </span>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" onClick={() => navigate(detailPath)}>
                    View Food
                  </Button>
                  {role === 'ngo' && (
                    <Button size="sm" onClick={() => navigate(`/ngo/food/${item.id}`)}>
                      Reserve Food
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
