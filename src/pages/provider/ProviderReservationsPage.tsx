import React from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Reservation } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const ProviderReservationsPage: React.FC = () => {
  const { reservations, updateReservationStatus } = useApp();
  const { toast } = useToast();

  const handleAction = (id: string, status: Reservation['status'], msg: string) => {
    updateReservationStatus(id, status, status === 'confirmed' ? 'usr-vol-1' : undefined);
    toast({ title: msg, type: 'success' });
  };

  const columns: Column<Reservation>[] = [
    {
      key: 'ngo',
      header: 'NGO / Receiver',
      render: (r) => (
        <div>
          <p className="font-semibold text-foreground">{r.ngoName}</p>
          <p className="text-xs text-muted-foreground">{r.listingTitle}</p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Reserved Qty',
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
          {r.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="emerald"
                onClick={() => handleAction(r.id, 'confirmed', 'Reservation confirmed')}
              >
                <Check className="h-3.5 w-3.5" /> Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction(r.id, 'cancelled', 'Reservation rejected')}
              >
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
            </>
          )}
          {(r.status === 'confirmed' || r.status === 'assigned') && (
            <Button
              size="sm"
              onClick={() => handleAction(r.id, 'ready_for_pickup', 'Marked ready for pickup')}
            >
              Mark Ready
            </Button>
          )}
          {r.status === 'ready_for_pickup' && (
            <Button
              size="sm"
              variant="emerald"
              onClick={() => handleAction(r.id, 'picked_up', 'Handover confirmed')}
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
          Review NGO reservation requests, prepare batches, and confirm kitchen handovers.
        </p>
      </div>

      <DataTable data={reservations} columns={columns} keyExtractor={(r) => r.id} />
    </PageTransition>
  );
};
