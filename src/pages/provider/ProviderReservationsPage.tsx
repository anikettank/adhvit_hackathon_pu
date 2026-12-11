import React, { useMemo, useState } from 'react';
import { Building2, Check, Eye, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { ConfirmModal } from '@/components/common/ConfirmModal';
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
  { label: 'Completed', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

export const ProviderReservationsPage: React.FC = () => {
  const { reservations, organisations, updateReservationStatus } = useApp();
  const { toast } = useToast();

  const [tab, setTab] = useState('all');
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
  const [ngoModalId, setNgoModalId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    status: Reservation['status'];
    title: string;
    msg: string;
  } | null>(null);

  const filtered = useMemo(() => {
    if (tab === 'all') return reservations;
    return reservations.filter((r) => r.status === tab);
  }, [reservations, tab]);

  const ngoProfile = ngoModalId ? organisations.find((o) => o.id === ngoModalId) : undefined;

  const columns: Column<Reservation>[] = [
    {
      key: 'ngo',
      header: 'NGO / Receiver',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint font-heading text-xs font-bold text-forest">
            {r.ngoName.charAt(0)}
          </div>
          <div>
            <button
              type="button"
              onClick={() => setNgoModalId(r.ngoId)}
              className="font-semibold text-foreground hover:text-emerald hover:underline text-left"
            >
              {r.ngoName}
            </button>
            <p className="text-xs text-muted-foreground">{r.listingTitle}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Requested Qty',
      render: (r) => (
        <span className="font-medium">
          {r.reservedQuantityKg} kg ({r.reservedPortions} portions)
        </span>
      ),
    },
    {
      key: 'deadline',
      header: 'Pickup Deadline',
      render: (r) => <span className="text-xs">{formatDateTime(r.pickupDeadline)}</span>,
    },
    {
      key: 'volunteer',
      header: 'Volunteer',
      render: (r) => (
        <span className="text-xs text-muted-foreground">
          {r.volunteerName || 'Awaiting assignment'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            title="View Reservation"
            onClick={() => setSelectedRes(r)}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {r.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="emerald"
                onClick={() =>
                  setConfirmAction({
                    id: r.id,
                    status: 'confirmed',
                    title: 'Accept NGO Reservation?',
                    msg: `Confirm ${r.reservedQuantityKg} kg allocation for ${r.ngoName}.`,
                  })
                }
              >
                <Check className="h-3.5 w-3.5" /> Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setConfirmAction({
                    id: r.id,
                    status: 'cancelled',
                    title: 'Reject Reservation?',
                    msg: `This will decline ${r.ngoName}'s request.`,
                  })
                }
              >
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
            </>
          )}
          {(r.status === 'confirmed' || r.status === 'assigned') && (
            <Button
              size="sm"
              onClick={() => {
                updateReservationStatus(r.id, 'ready_for_pickup');
                toast({ title: 'Marked ready for pickup', type: 'success' });
              }}
            >
              Mark Ready
            </Button>
          )}
          {r.status === 'ready_for_pickup' && (
            <Button
              size="sm"
              variant="emerald"
              onClick={() => {
                updateReservationStatus(r.id, 'picked_up');
                toast({ title: 'Handover confirmed', type: 'success' });
              }}
            >
              Confirm Handover
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Reservations Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review NGO reservation requests, inspect NGO profiles, and confirm kitchen handovers.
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
              tab === t.value
                ? 'bg-forest text-ivory'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} />

      {/* Reservation Detail Modal */}
      {selectedRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">Reservation {selectedRes.id}</h3>
              <StatusBadge status={selectedRes.status} />
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Food:</strong> {selectedRes.listingTitle}
              </p>
              <p>
                <strong className="text-foreground">NGO:</strong> {selectedRes.ngoName}
              </p>
              <p>
                <strong className="text-foreground">Quantity:</strong>{' '}
                {selectedRes.reservedQuantityKg} kg ({selectedRes.reservedPortions} portions)
              </p>
              <p>
                <strong className="text-foreground">QR Token:</strong> {selectedRes.qrCode}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setNgoModalId(selectedRes.ngoId)}>
                View NGO Profile
              </Button>
              <Button size="sm" onClick={() => setSelectedRes(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* NGO Profile Modal */}
      {ngoModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint text-forest">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold">
                  {ngoProfile?.name || 'Verified NGO Partner'}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  {ngoProfile?.verificationStatus || 'verified'} • {ngoProfile?.registrationNumber}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Contact:</strong> {ngoProfile?.contactPerson} (
                {ngoProfile?.phone})
              </p>
              <p>
                <strong className="text-foreground">Address:</strong> {ngoProfile?.address}
              </p>
              <p>
                <strong className="text-foreground">Storage Capacity:</strong>{' '}
                {ngoProfile?.maxStorageCapacityKg || 200} kg
              </p>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setNgoModalId(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ''}
        description={confirmAction?.msg || ''}
        variant={confirmAction?.status === 'cancelled' ? 'destructive' : 'primary'}
        confirmLabel={confirmAction?.status === 'cancelled' ? 'Reject' : 'Accept'}
        onConfirm={() => {
          if (!confirmAction) return;
          updateReservationStatus(
            confirmAction.id,
            confirmAction.status,
            confirmAction.status === 'confirmed' ? 'usr-vol-1' : undefined
          );
          toast({
            title:
              confirmAction.status === 'confirmed'
                ? 'Reservation accepted'
                : 'Reservation rejected',
            type: confirmAction.status === 'confirmed' ? 'success' : 'info',
          });
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </PageTransition>
  );
};
