import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DietaryBadge, StatusBadge } from '@/components/common/Badge';
import { FoodMap } from '@/components/maps/FoodMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, getRemainingQuantity } from '@/utils/formatters';

export const NgoFoodDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, createReservation } = useApp();
  const { toast } = useToast();

  const listing = listings.find((l) => l.id === id);
  const remainingKg = listing
    ? getRemainingQuantity(listing.totalQuantityKg, listing.reservedQuantityKg)
    : 0;

  const [qtyKg, setQtyKg] = useState(Math.min(10, Math.max(1, remainingKg)));
  const [collectionTime, setCollectionTime] = useState('17:30');
  const [instructions, setInstructions] = useState('');
  const [volunteerPref, setVolunteerPref] = useState<
    'platform_volunteer' | 'ngo_volunteer' | 'self_pickup'
  >('platform_volunteer');
  const [confirmedResId, setConfirmedResId] = useState<string | null>(null);

  if (!listing) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <p className="font-heading text-lg font-bold">Food listing not found</p>
        <Button className="mt-4" onClick={() => navigate('/ngo/discover')}>
          Back to Discovery
        </Button>
      </div>
    );
  }

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyKg <= 0 || qtyKg > remainingKg) {
      toast({
        title: 'Invalid reservation quantity',
        description: `Please enter between 1 and ${remainingKg} kg.`,
        type: 'error',
      });
      return;
    }

    const res = createReservation({
      listingId: listing.id,
      reservedQuantityKg: qtyKg,
      intendedCollectionTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      specialInstructions: instructions,
      volunteerPreference: volunteerPref,
    });

    if (res) {
      setConfirmedResId(res.id);
      toast({
        title: 'Reservation submitted!',
        description: `${qtyKg} kg reserved from ${listing.providerName}.`,
        type: 'success',
      });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Discover Food
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-subtle">
            <img src={listing.images[0]} alt={listing.title} className="h-72 w-full object-cover" />
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <DietaryBadge type={listing.dietaryType} />
                <StatusBadge status={listing.status} />
                <span className="text-xs font-semibold text-emerald">{listing.category}</span>
              </div>
              <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
                {listing.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{listing.providerName}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {listing.description}
              </p>

              <div className="mt-5 grid gap-3 rounded-xl border border-border bg-ivory/70 p-4 dark:bg-muted/25 sm:grid-cols-2">
                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                  <span>{listing.pickupAddress}</span>
                </p>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0 text-emerald" />
                  <span>Pickup before {formatDateTime(listing.pickupDeadline)}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-3">
            <h2 className="font-heading text-base font-bold flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald" /> Safety &amp; Allergen Details
            </h2>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Storage</p>
                <p className="font-medium">{listing.storageConditions}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Packaging</p>
                <p className="font-medium">{listing.packagingCondition}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Allergens</p>
                <p className="font-medium">{listing.allergens.join(', ') || 'None'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ingredients</p>
                <p className="font-medium">{listing.ingredients}</p>
              </div>
            </div>
          </div>

          <FoodMap listings={[listing]} heightClass="h-[240px]" />
        </div>

        {/* Reservation Form */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Reserve Surplus Portions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Real-time remaining quantity:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">{remainingKg} kg</strong>{' '}
              of {listing.totalQuantityKg} kg
            </p>

            {remainingKg <= 0 ? (
              <div className="mt-5 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
                All portions of this batch have been reserved.
              </div>
            ) : (
              <form onSubmit={handleReserve} className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-muted-foreground">
                    <span>Required Quantity (kg)</span>
                    <span className="text-foreground">{qtyKg} kg</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={remainingKg}
                    value={qtyKg}
                    onChange={(e) => setQtyKg(Number(e.target.value))}
                    className="mt-2 w-full accent-forest"
                  />
                  <input
                    type="number"
                    min={1}
                    max={remainingKg}
                    value={qtyKg}
                    onChange={(e) => setQtyKg(Number(e.target.value))}
                    className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-muted-foreground">
                    Intended Collection Time
                  </label>
                  <input
                    type="time"
                    value={collectionTime}
                    onChange={(e) => setCollectionTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-muted-foreground">
                    Volunteer Assignment Preference
                  </label>
                  <select
                    value={volunteerPref}
                    onChange={(e) => setVolunteerPref(e.target.value as typeof volunteerPref)}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="platform_volunteer">Request FoodBridge Volunteer</option>
                    <option value="ngo_volunteer">Assign Our NGO Volunteer</option>
                    <option value="self_pickup">Self-Pickup by Kitchen Van</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-muted-foreground">
                    Special Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Bringing insulated crates..."
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full">
                  Confirm Partial Reservation ({qtyKg} kg)
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmedResId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-elevated">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mint text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-heading text-xl font-bold">Reservation Confirmed!</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Reservation ID <code className="font-mono font-semibold">{confirmedResId}</code> has
              been sent to {listing.providerName}.
            </p>
            <div className="mt-6 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setConfirmedResId(null);
                  navigate('/ngo/discover');
                }}
              >
                Browse More
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setConfirmedResId(null);
                  navigate('/ngo/reservations');
                }}
              >
                View Reservations
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
