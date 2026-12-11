import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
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

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const isHistory = ['delivered', 'picked_up', 'cancelled'].includes(r.status);
      if (!isHistory) return false;
      const matchesSearch =
        r.listingTitle.toLowerCase().includes(search.toLowerCase()) ||
        r.ngoName.toLowerCase().includes(search.toLowerCase());
      const matchesCat = categoryFilter === 'all' || r.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchesDate = !dateFilter || r.createdAt.startsWith(dateFilter);
      return matchesSearch && matchesCat && matchesStatus && matchesDate;
    });
  }, [reservations, search, categoryFilter, statusFilter, dateFilter]);

  const exportCsv = () => {
    const rows = [
      ['ID', 'Date', 'Dish', 'Category', 'Quantity (kg)', 'Receiving NGO', 'Status'],
      ...filtered.map((r) => [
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
    {
      key: 'title',
      header: 'Food Item',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.listingImage}
            alt={r.listingTitle}
            className="h-10 w-10 shrink-0 rounded-lg object-cover"
          />
          <div>
            <p className="font-semibold text-foreground">{r.listingTitle}</p>
            <p className="text-xs text-muted-foreground">{r.category}</p>
          </div>
        </div>
      ),
    },
    { key: 'ngo', header: 'Receiving NGO', render: (r) => r.ngoName },
    {
      key: 'qty',
      header: 'Quantity Donated',
      render: (r) => `${r.reservedQuantityKg} kg (${r.reservedPortions} portions)`,
    },
    { key: 'date', header: 'Completion Date', render: (r) => formatDateOnly(r.createdAt) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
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
          Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dish or NGO..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          <option value="Cooked Meals">Cooked Meals</option>
          <option value="Bakery & Bread">Bakery &amp; Bread</option>
          <option value="Fresh Produce">Fresh Produce</option>
          <option value="Dairy & Chilled">Dairy &amp; Chilled</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="delivered">Delivered</option>
          <option value="picked_up">Picked Up</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} />
    </PageTransition>
  );
};
