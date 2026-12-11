import React from 'react';
import { Bookmark, Clock, MapPin, Package, ShieldCheck } from 'lucide-react';
import { FoodListing } from '@/types';
import { DietaryBadge, StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { getRemainingQuantity, getTimeRemainingLabel } from '@/utils/formatters';
import { createFallbackArtwork } from '@/lib/visuals';
import { cn } from '@/utils/cn';

interface FoodListingCardProps {
  listing: FoodListing;
  viewMode?: 'grid' | 'list';
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  onPrimaryAction?: (listing: FoodListing) => void;
  primaryActionLabel?: string;
  secondaryAction?: React.ReactNode;
}

export const FoodListingCard: React.FC<FoodListingCardProps> = ({
  listing,
  viewMode = 'grid',
  saved = false,
  onToggleSave,
  onPrimaryAction,
  primaryActionLabel = 'View Details',
  secondaryAction,
}) => {
  const remainingKg = getRemainingQuantity(listing.totalQuantityKg, listing.reservedQuantityKg);
  const progressPct = Math.min(100, Math.round((remainingKg / listing.totalQuantityKg) * 100));

  return (
    <article
      className={cn(
        'group overflow-hidden rounded-2xl border border-border bg-card shadow-subtle transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald/35 hover:shadow-card',
        viewMode === 'list' && 'flex flex-col sm:flex-row'
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-muted',
          viewMode === 'grid' ? 'h-48 w-full' : 'h-48 w-full sm:h-auto sm:w-64 shrink-0'
        )}
      >
        <img
          src={listing.images[0] || createFallbackArtwork(listing.title)}
          alt={listing.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = createFallbackArtwork(listing.title);
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <DietaryBadge type={listing.dietaryType} />
          <StatusBadge status={listing.status} />
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(listing.id);
            }}
            aria-label={saved ? 'Remove from saved' : 'Save listing'}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-forest shadow-subtle backdrop-blur-xs transition hover:scale-105"
          >
            <Bookmark className={cn('h-4 w-4', saved && 'fill-forest text-forest')} />
          </button>
        )}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/45 px-2 py-0.5 backdrop-blur-xs">
            <Clock className="h-3.5 w-3.5 text-amber" />
            {getTimeRemainingLabel(listing.pickupDeadline)}
          </span>
          <span className="rounded-md bg-black/45 px-2 py-0.5 backdrop-blur-xs">
            {listing.distanceKm} km away
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {listing.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Safety Verified
            </span>
          </div>

          <h3 className="mt-1.5 font-heading text-lg font-semibold leading-snug text-foreground line-clamp-1">
            {listing.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-muted-foreground">{listing.providerName}</p>
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{listing.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Package className="h-3.5 w-3.5 text-forest dark:text-emerald-400" />
              <strong className="text-foreground">{remainingKg} kg</strong> of {listing.totalQuantityKg} kg available ({listing.portions} portions)
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-forest dark:text-emerald-400" />
              <span className="line-clamp-1">{listing.pickupAddress}</span>
            </span>
          </div>

          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
          <div className="text-[11px] text-muted-foreground">
            Storage: <span className="font-medium text-foreground">{listing.storageConditions.split(' ')[0]}</span>
          </div>
          <div className="flex items-center gap-2">
            {secondaryAction}
            {onPrimaryAction && (
              <Button size="sm" onClick={() => onPrimaryAction(listing)}>
                {primaryActionLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
