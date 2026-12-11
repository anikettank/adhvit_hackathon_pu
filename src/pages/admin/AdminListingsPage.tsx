import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DietaryBadge, StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { FoodListing } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const AdminListingsPage: React.FC = () => {
  const { listings, updateListing } = useApp();
  const { toast } = useToast();
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'all' ? listings : listings.filter((l) => l.status === filter);

  const columns: Column<FoodListing>[] = [
    {
      key: 'title',
      header: 'Food Listing',
      render: (l) => (
        <div>
          <p className="font-semibold text-foreground">{l.title}</p>
          <p className="text-xs text-muted-foreground">{l.providerName}</p>
        </div>
      ),
    },
    {
      key: 'diet',
      header: 'Dietary',
      render: (l) => <DietaryBadge type={l.dietaryType} />,
    },
    {
      key: 'qty',
      header: 'Quantity',
      render: (l) => `${l.totalQuantityKg} kg (${l.portions} portions)`,
    },
    {
      key: 'safety',
      header: 'Storage',
      render: (l) => <span className="text-xs text-muted-foreground">{l.storageConditions}</span>,
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (l) => <span className="text-xs">{formatDateTime(l.pickupDeadline)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => <StatusBadge status={l.status} />,
    },
    {
      key: 'action',
      header: 'Moderation',
      render: (l) => (
        <Button
          size="sm"
          variant={l.status === 'flagged' ? 'emerald' : 'outline'}
          onClick={() => {
            const next = l.status === 'flagged' ? 'active' : 'flagged';
            updateListing(l.id, { status: next });
            toast({ title: `Listing marked ${next}`, type: 'info' });
          }}
        >
          <Flag className="h-3.5 w-3.5" />
          {l.status === 'flagged' ? 'Restore' : 'Flag'}
        </Button>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Food Listing Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor active, expired, and flagged surplus food listings across all providers.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-input bg-card px-3 py-2 text-sm"
        >
          <option value="all">All Listings</option>
          <option value="active">Active</option>
          <option value="reserved">Reserved</option>
          <option value="completed">Completed</option>
          <option value="expired">Expired</option>
          <option value="flagged">Flagged</option>
        </select>
      </div>

      <DataTable data={filtered} columns={columns} keyExtractor={(l) => l.id} />
    </PageTransition>
  );
};
