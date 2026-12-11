import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Package, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DietaryBadge, StatusBadge } from '@/components/common/Badge';
import { FoodMap } from '@/components/maps/FoodMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, getRemainingQuantity } from '@/utils/formatters';

export const ProviderListingDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, reservations, updateListing } = useApp();
  const { toast } = useToast();

  const listing = listings.find((l) => l.id === id);

  if (!listing) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <p className="font-heading text-lg font-bold">Listing not found</p>
        <Button className="mt-4" onClick={() => navigate('/provider/listings')}>
          Back to Listings
        </Button>
      </div>
    );
  }

  const relatedReservations = reservations.filter((r) => r.listingId === listing.id);
  const remaining = getRemainingQuantity(listing.totalQuantityKg, listing.reservedQuantityKg);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/provider/create?edit=${listing.id}`)}
          >
            Edit Listing
          </Button>
          {listing.status === 'active' && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                updateListing(listing.id, { status: 'expired' });
                toast({ title: 'Listing closed', type: 'info' });
              }}
            >
              Close Listing
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-subtle">
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="h-72 w-full object-cover"
            />
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <DietaryBadge type={listing.dietaryType} />
                <StatusBadge status={listing.status} />
                <span className="text-xs font-semibold text-emerald">{listing.category}</span>
              </div>
              <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
                {listing.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {listing.description}
              </p>

              <div className="mt-5 grid gap-3 rounded-xl border border-border bg-ivory/60 p-4 dark:bg-muted/25 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] uppercase text-muted-foreground">Total Batch</p>
                  <p className="font-heading text-lg font-bold">
                    {listing.totalQuantityKg} {listing.unit}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-muted-foreground">Reserved</p>
                  <p className="font-heading text-lg font-bold text-amber-dark">
                    {listing.reservedQuantityKg} {listing.unit}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-muted-foreground">Remaining</p>
                  <p className="font-heading text-lg font-bold text-emerald">{remaining} kg</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-3">
            <h2 className="font-heading text-base font-bold flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald" /> Food Safety &amp; Handling
            </h2>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Storage Conditions</p>
                <p className="font-medium">{listing.storageConditions}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Packaging</p>
                <p className="font-medium">{listing.packagingCondition}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Allergens</p>
                <p className="font-medium">{listing.allergens.join(', ') || 'None declared'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ingredients</p>
                <p className="font-medium">{listing.ingredients}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-3 text-sm">
            <h2 className="font-heading text-base font-bold">Collection Logistics</h2>
            <p className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
              <span>{listing.pickupAddress}</span>
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0 text-emerald" />
              <span>Deadline: {formatDateTime(listing.pickupDeadline)}</span>
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-4 w-4 shrink-0 text-emerald" />
              <span>{listing.contactPhone}</span>
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Package className="h-4 w-4 shrink-0 text-emerald" />
              <span>{listing.portions} estimated meal portions</span>
            </p>
          </div>

          <FoodMap listings={[listing]} heightClass="h-[250px]" />

          <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
            <h2 className="font-heading text-base font-bold">Reservations ({relatedReservations.length})</h2>
            <div className="mt-3 space-y-2.5">
              {relatedReservations.length === 0 ? (
                <p className="text-xs text-muted-foreground">No NGO reservations yet.</p>
              ) : (
                relatedReservations.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-xs">
                    <div>
                      <p className="font-semibold text-foreground">{r.ngoName}</p>
                      <p className="text-muted-foreground">{r.reservedQuantityKg} kg reserved</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
