import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Reservation } from '@/types';
import { formatDateOnly } from '@/utils/formatters';

export const ProviderHistoryPage: React.FC = () => {
  const { reservations } = useApp();
  const { toast } = useToast();

  const completed = reservations.filter(
    (r) => r.status === 'delivered' || r.status === 'picked_up'
  );

  const exportCsv = () => {
    const rows = [
      ['ID', 'Date', 'Dish', 'Category', 'Quantity (kg)', 'Receiving NGO', 'Status'],
      ...completed.map((r) => [
        r.id,
        formatDateOnly(r.createdAt),
        r.listingTitle,
        r.category,
        String(r.reservedQuantityKg),
        r.ngoName,
        r.status,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foodbridge-donation-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Donation report exported (CSV)', type: 'success' });
  };

  const columns: Column<Reservation>[] = [
    { key: 'date', header: 'Date', render: (r) => formatDateOnly(r.createdAt) },
    { key: 'title', header: 'Food Item', render: (r) => <span className="font-semibold">{r.listingTitle}</span> },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'qty', header: 'Quantity', render: (r) => `${r.reservedQuantityKg} kg` },
    { key: 'ngo', header: 'Receiving NGO', render: (r) => r.ngoName },
    { key: 'status', header: 'Delivery Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Donation History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Auditable record of completed surplus food handovers and deliveries.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export Report (CSV)
        </Button>
      </div>

      <DataTable data={completed} columns={columns} keyExtractor={(r) => r.id} />
    </PageTransition>
  );
};
