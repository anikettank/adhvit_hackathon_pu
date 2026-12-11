import React, { useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Complaint } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS: { value: 'all' | Complaint['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'investigating', label: 'Under Review' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
];

export const AdminComplaintsPage: React.FC = () => {
  const { complaints, updateComplaint } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState<'all' | Complaint['status']>('all');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () => (tab === 'all' ? complaints : complaints.filter((c) => c.status === tab)),
    [complaints, tab]
  );

  const handleDecision = (id: string, status: Complaint['status']) => {
    const note = notes[id]?.trim();
    if ((status === 'resolved' || status === 'rejected') && !note) {
      toast({
        title: 'Resolution note required',
        description: 'Enter a clear resolution or rejection note first.',
        type: 'warning',
      });
      return;
    }
    updateComplaint(id, status, note);
    toast({ title: `Complaint marked ${status}`, type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Complaint Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Investigate safety, delivery, misconduct, and operational complaints.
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
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No complaints in this view" description="Switch status tabs above." />
      ) : (
        <div className="space-y-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                    <h2 className="font-heading text-base font-bold text-foreground">
                      {c.category} — {c.organisationName}
                    </h2>
                    <StatusBadge status={c.status} />
                    {c.priority && (
                      <span className="rounded-full bg-[#BC6C29]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#BC6C29]">
                        {c.priority} priority
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Reported by {c.reporterName} ({c.reporterRole}) • {formatDateTime(c.createdAt)}
                    {c.relatedEntityId && ` • Ref: ${c.relatedEntityId}`}
                  </p>
                </div>
              </div>

              <p className="text-sm text-foreground">{c.description}</p>

              {c.resolutionNotes && (
                <p className="rounded-xl bg-muted/40 p-3 text-xs text-foreground">
                  <strong>Resolution Note:</strong> {c.resolutionNotes}
                </p>
              )}

              {c.status !== 'resolved' && c.status !== 'rejected' && (
                <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
                  <input
                    value={notes[c.id] ?? ''}
                    onChange={(e) => setNotes((p) => ({ ...p, [c.id]: e.target.value }))}
                    placeholder="Add internal or resolution note (required to resolve/reject)..."
                    className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDecision(c.id, 'investigating')}
                    >
                      Under Review
                    </Button>
                    <Button
                      size="sm"
                      variant="emerald"
                      onClick={() => handleDecision(c.id, 'resolved')}
                    >
                      Resolve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDecision(c.id, 'rejected')}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};
