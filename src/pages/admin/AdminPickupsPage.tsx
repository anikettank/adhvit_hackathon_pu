import React from 'react';
import { QrCode } from 'lucide-react';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { Reservation } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const AdminPickupsPage: React.FC = () => {
  const { reservations } = useApp();

  const columns: Column<Reservation>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (r) => <span className="font-mono text-xs">{r.id}</span>,
    },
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
    {
      key: 'ngo',
      header: 'Receiving NGO',
      render: (r) => r.ngoName,
    },
    {
      key: 'volunteer',
      header: 'Volunteer',
      render: (r) => r.volunteerName || 'Unassigned',
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (r) => <span className="text-xs">{formatDateTime(r.pickupDeadline)}</span>,
    },
    {
      key: 'qr',
      header: 'QR Verification',
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-xs">
          <QrCode className="h-3.5 w-3.5 text-emerald" />
          {r.qrVerified ? 'Verified' : 'Pending'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Reservation &amp; Pickup Monitoring
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time oversight of active reservations, volunteer pickups, and QR verification records.
        </p>
      </div>

      <DataTable data={reservations} columns={columns} keyExtractor={(r) => r.id} />
    </PageTransition>
  );
};
