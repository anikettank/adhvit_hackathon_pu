import React, { useMemo, useState } from 'react';
import { Building2, Check, FileText, Info, PauseCircle, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Organisation, VerificationStatus } from '@/types';
import { cn } from '@/utils/cn';

const TABS: { value: VerificationStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
];

export const AdminVerificationPage: React.FC = () => {
  const { organisations, verifyOrganisation } = useApp();
  const { toast } = useToast();

  const [tab, setTab] = useState<VerificationStatus>('pending');
  const [detailOrg, setDetailOrg] = useState<Organisation | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState('Incomplete FSSAI / Trust registration document.');

  const filtered = useMemo(
    () => organisations.filter((o) => o.verificationStatus === tab),
    [organisations, tab]
  );

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Organisation Verification
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review submitted registration documents (demo workflow — does not perform legal/regulatory
          verification).
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 w-fit">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
              tab === t.value ? 'bg-[#29505B] text-white' : 'text-muted-foreground'
            )}
          >
            {t.label} ({organisations.filter((o) => o.verificationStatus === t.value).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${tab} organisations`}
          description="Switch tabs above to inspect other verification queues."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((org) => (
            <div
              key={org.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#29505B] text-[#D8E1E3]">
                    <Building2 className="h-5 w-5" />
                  </div>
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
                      Contact: {org.contactPerson} ({org.email}, {org.phone}) • Submitted{' '}
                      {org.submittedAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDetailOrg(org)}>
                    Review Details
                  </Button>
                  {org.verificationStatus === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="emerald"
                        onClick={() => {
                          verifyOrganisation(org.id, 'verified');
                          toast({ title: `${org.name} verified (Demo)`, type: 'success' });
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
                    </>
                  )}
                  {org.verificationStatus === 'verified' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        verifyOrganisation(org.id, 'suspended', 'Suspended by Admin review.');
                        toast({ title: `${org.name} suspended`, type: 'warning' });
                      }}
                    >
                      <PauseCircle className="h-4 w-4" /> Suspend
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                {org.documents.map((doc) => (
                  <span
                    key={doc.name}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#BC6C29]" />
                    {doc.name}
                  </span>
                ))}
              </div>

              {org.rejectionReason && (
                <p className="text-xs text-[#BC6C29]">Note: {org.rejectionReason}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {detailOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">{detailOrg.name}</h3>
              <StatusBadge status={detailOrg.verificationStatus} />
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Registration No:</strong> {detailOrg.registrationNumber}</p>
              <p><strong className="text-foreground">Address:</strong> {detailOrg.address}</p>
              <p><strong className="text-foreground">Operating Hours:</strong> {detailOrg.operatingHours}</p>
              <p><strong className="text-foreground">Submitted:</strong> {detailOrg.submittedAt}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3 text-xs">
              <p className="font-semibold text-foreground">Uploaded Documents (Demo Previews)</p>
              <ul className="mt-1.5 space-y-1">
                {detailOrg.documents.map((d) => (
                  <li key={d.name}>• {d.name} ({d.type})</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  toast({ title: 'Additional info requested (Demo)', type: 'info' });
                  setDetailOrg(null);
                }}
              >
                <Info className="h-3.5 w-3.5" /> Request Info
              </Button>
              <Button size="sm" onClick={() => setDetailOrg(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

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
