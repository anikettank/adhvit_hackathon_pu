import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/formatters';

export const AdminComplaintsPage: React.FC = () => {
  const { complaints, updateComplaint } = useApp();
  const { toast } = useToast();
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Complaint Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Investigate operational issues, packaging disputes, or delayed pickups.
        </p>
      </div>

      <div className="space-y-4">
        {complaints.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-subtle space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-base font-bold text-foreground">
                    {c.category} — {c.organisationName}
                  </h2>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Reported by {c.reporterName} ({c.reporterRole}) • {formatDateTime(c.createdAt)}
                </p>
              </div>
            </div>

            <p className="text-sm text-foreground">{c.description}</p>

            {c.resolutionNotes && (
              <p className="rounded-xl bg-mint/40 p-3 text-xs text-forest dark:bg-emerald/15 dark:text-mint">
                <strong>Resolution Note:</strong> {c.resolutionNotes}
              </p>
            )}

            {c.status !== 'resolved' && (
              <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
                <input
                  value={notes[c.id] ?? ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [c.id]: e.target.value }))}
                  placeholder="Add resolution notes..."
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      updateComplaint(c.id, 'investigating', notes[c.id]);
                      toast({ title: 'Marked investigating', type: 'info' });
                    }}
                  >
                    Investigate
                  </Button>
                  <Button
                    size="sm"
                    variant="emerald"
                    onClick={() => {
                      updateComplaint(
                        c.id,
                        'resolved',
                        notes[c.id] || 'Resolved by FoodBridge Operations.'
                      );
                      toast({ title: 'Complaint resolved', type: 'success' });
                    }}
                  >
                    Resolve
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
