import React, { useState } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const AdminVerificationPage: React.FC = () => {
  const { organisations, verifyOrganisation } = useApp();
  const { toast } = useToast();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState('Incomplete FSSAI / Trust registration document.');

  const sorted = [...organisations].sort((a, b) =>
    a.verificationStatus === 'pending' ? -1 : b.verificationStatus === 'pending' ? 1 : 0
  );

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Organisation Verification
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review submitted registration documents and approve or reject partner applications.
        </p>
      </div>

      <div className="space-y-4">
        {sorted.map((org) => (
          <div
            key={org.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-lg font-bold text-foreground">{org.name}</h2>
                  <StatusBadge status={org.verificationStatus} />
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase text-muted-foreground">
                    {org.role} • {org.type}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Reg: {org.registrationNumber} • {org.address}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Contact: {org.contactPerson} ({org.email}, {org.phone})
                </p>
              </div>

              {org.verificationStatus === 'pending' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="emerald"
                    onClick={() => {
                      verifyOrganisation(org.id, 'verified');
                      toast({ title: `${org.name} verified`, type: 'success' });
                    }}
                  >
                    <Check className="h-4 w-4" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setRejectId(org.id)}
                  >
                    <X className="h-4 w-4" /> Reject
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              {org.documents.map((doc) => (
                <span
                  key={doc.name}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-ivory/70 px-3 py-1.5 text-xs dark:bg-muted/30"
                >
                  <FileText className="h-3.5 w-3.5 text-emerald" />
                  {doc.name}
                </span>
              ))}
            </div>

            {org.rejectionReason && (
              <p className="text-xs text-coral-dark">Rejection reason: {org.rejectionReason}</p>
            )}
          </div>
        ))}
      </div>

      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <h3 className="font-heading text-lg font-bold">Rejection Reason</h3>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRejectId(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  verifyOrganisation(rejectId, 'rejected', reason);
                  setRejectId(null);
                  toast({ title: 'Organisation rejected', type: 'info' });
                }}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
