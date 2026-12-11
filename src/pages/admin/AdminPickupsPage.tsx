import React, { useMemo, useState } from 'react';
import { Eye, QrCode } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Reservation } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Picked Up', value: 'picked_up' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

export const AdminPickupsPage: React.FC = () => {
  const { reservations, updateReservationStatus, addAuditLog } = useApp();
  const { toast } = useToast();

  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<Reservation | null>(null);
  const [interveneTarget, setInterveneTarget] = useState<Reservation | null>(null);
  const [interveneReason, setInterveneReason] = useState('');

  const filtered = useMemo(() => {
    if (tab === 'all') return reservations;
    return reservations.filter((r) => r.status === tab);
  }, [reservations, tab]);

  const columns: Column<Reservation>[] = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    {
      key: 'food',
      header: 'Listing & Provider',
      render: (r) => (
        <div>
          <p className="font-semibold text-foreground">{r.listingTitle}</p>
          <p className="text-xs text-muted-foreground">{r.providerName}</p>
        </div>
      ),
    },
    { key: 'ngo', header: 'NGO', render: (r) => r.ngoName },
    { key: 'qty', header: 'Qty', render: (r) => `${r.reservedQuantityKg} kg` },
    { key: 'volunteer', header: 'Volunteer', render: (r) => r.volunteerName || 'Unassigned' },
    { key: 'deadline', header: 'Deadline', render: (r) => <span className="text-xs">{formatDateTime(r.pickupDeadline)}</span> },
    {
      key: 'qr',
      header: 'QR',
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-xs">
          <QrCode className="h-3.5 w-3.5 text-[#BC6C29]" />
          {r.qrVerified ? 'Verified' : 'Pending'}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Inspect',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setSelected(r)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {r.status !== 'cancelled' && r.status !== 'delivered' && (
            <Button size="sm" variant="outline" onClick={() => setInterveneTarget(r)}>
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Reservation &amp; Pickup Monitoring
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect active reservations, volunteer handovers, and QR verification records.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 w-fit">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              tab === t.value ? 'bg-[#29505B] text-white' : 'text-muted-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} />

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">Reservation {selected.id}</h3>
              <StatusBadge status={selected.status} />
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Listing:</strong> {selected.listingTitle}</p>
              <p><strong className="text-foreground">Provider:</strong> {selected.providerName}</p>
              <p><strong className="text-foreground">NGO:</strong> {selected.ngoName}</p>
              <p><strong className="text-foreground">Volunteer:</strong> {selected.volunteerName || 'Unassigned'}</p>
              <p><strong className="text-foreground">QR Token:</strong> {selected.qrCode}</p>
            </div>
            <div className="space-y-1.5 border-t border-border pt-3 text-xs">
              <p className="font-semibold text-foreground">Timeline</p>
              {selected.timeline.map((step, i) => (
                <p key={i} className="text-muted-foreground">
                  • {step.label} ({formatDateTime(step.timestamp)})
                </p>
              ))}
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {interveneTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <h3 className="font-heading text-lg font-bold">
              Admin Intervention: Cancel {interveneTarget.id}?
            </h3>
            <p className="text-xs text-muted-foreground">
              An audit reason is required before cancelling an active reservation.
            </p>
            <textarea
              rows={3}
              value={interveneReason}
              onChange={(e) => setInterveneReason(e.target.value)}
              placeholder="Enter intervention reason..."
              className="w-full rounded-lg border border-input bg-background p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setInterveneTarget(null)}>
                Back
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (!interveneReason.trim()) {
                    toast({ title: 'Intervention reason is required', type: 'error' });
                    return;
                  }
                  updateReservationStatus(interveneTarget.id, 'cancelled');
                  addAuditLog({
                    actorName: 'Dr. Kavita Rao',
                    actorRole: 'admin',
                    action: 'UPDATE',
                    entityType: 'Reservation',
                    entityId: interveneTarget.id,
                    description: `Admin cancelled reservation: ${interveneReason}`,
                  });
                  toast({ title: 'Reservation cancelled & logged', type: 'info' });
                  setInterveneTarget(null);
                  setInterveneReason('');
                }}
              >
                Confirm Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
