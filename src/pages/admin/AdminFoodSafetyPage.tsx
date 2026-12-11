import React, { useState } from 'react';
import { AlertTriangle, Flag, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const AdminFoodSafetyPage: React.FC = () => {
  const { listings, updateListing, addAuditLog } = useApp();
  const { toast } = useToast();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const flaggedOrAttention = listings.map((l) => {
    const warnings: string[] = [];
    if (!l.safetyDeclarationAccepted) warnings.push('Incomplete safety declaration');
    if (!l.allergens.length) warnings.push('Missing allergen details');
    if (new Date(l.pickupDeadline).getTime() < Date.now()) warnings.push('Pickup deadline expired');
    if (l.status === 'flagged') warnings.push('Flagged for admin review');
    return { listing: l, warnings };
  });

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Food Safety Review Center
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Audit incomplete declarations, allergen disclosures, and expired listings.
        </p>
      </div>

      <div className="rounded-2xl border border-[#BC6C29]/40 bg-[#BC6C29]/10 p-4 text-xs">
        <p className="flex items-center gap-2 font-bold text-foreground">
          <ShieldAlert className="h-4 w-4 text-[#BC6C29]" />
          Platform Safety Disclaimer
        </p>
        <p className="mt-1 text-muted-foreground">
          FoodBridge does not automatically inspect or certify food as safe. Providers remain solely
          responsible for hygiene, temperature control, and accurate allergen declarations.
        </p>
      </div>

      <div className="space-y-4">
        {flaggedOrAttention.map(({ listing, warnings }) => (
          <div
            key={listing.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {listing.title}
                  </h2>
                  <StatusBadge status={listing.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Provider: {listing.providerName} • Storage: {listing.storageConditions}
                </p>
              </div>
              <Button
                size="sm"
                variant={listing.status === 'flagged' ? 'emerald' : 'outline'}
                onClick={() => {
                  const next = listing.status === 'flagged' ? 'active' : 'flagged';
                  updateListing(listing.id, { status: next });
                  addAuditLog({
                    actorName: 'Dr. Kavita Rao',
                    actorRole: 'admin',
                    action: 'FLAG',
                    entityType: 'FoodListing',
                    entityId: listing.id,
                    description: `Safety review marked ${listing.id} as ${next}`,
                  });
                  toast({ title: `Listing marked ${next}`, type: 'info' });
                }}
              >
                <Flag className="h-3.5 w-3.5" />
                {listing.status === 'flagged' ? 'Clear Flag' : 'Flag Listing'}
              </Button>
            </div>

            {warnings.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {warnings.map((w) => (
                  <span
                    key={w}
                    className="inline-flex items-center gap-1 rounded-full bg-[#BC6C29]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#BC6C29]"
                  >
                    <AlertTriangle className="h-3 w-3" /> {w}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                All required declaration fields present (provider self-declared).
              </p>
            )}

            <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
              <input
                value={notes[listing.id] || ''}
                onChange={(e) => setNotes((p) => ({ ...p, [listing.id]: e.target.value }))}
                placeholder="Add safety review note or request info..."
                className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-xs"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  toast({
                    title: 'Review note logged (Demo)',
                    description: notes[listing.id] || 'Requested additional safety details.',
                    type: 'success',
                  })
                }
              >
                Save Review Note
              </Button>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
