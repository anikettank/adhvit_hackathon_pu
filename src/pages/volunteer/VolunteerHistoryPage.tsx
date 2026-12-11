import React, { useMemo, useState } from 'react';
import { Award, Eye, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { VolunteerTask } from '@/types';
import { formatDateOnly, formatDateTime } from '@/utils/formatters';

export const VolunteerHistoryPage: React.FC = () => {
  const { volunteerTasks } = useApp();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'quantity'>('newest');
  const [selected, setSelected] = useState<VolunteerTask | null>(null);

  const completed = useMemo(() => {
    return volunteerTasks
      .filter((t) => {
        if (t.status !== 'delivered') return false;
        const matchesSearch =
          t.listingTitle.toLowerCase().includes(search.toLowerCase()) ||
          t.providerName.toLowerCase().includes(search.toLowerCase()) ||
          t.ngoName.toLowerCase().includes(search.toLowerCase());
        const matchesDate = !dateFilter || (t.completedAt || t.pickupDeadline).startsWith(dateFilter);
        return matchesSearch && matchesDate;
      })
      .sort((a, b) =>
        sortBy === 'quantity'
          ? b.quantityKg - a.quantityKg
          : new Date(b.completedAt || b.pickupDeadline).getTime() -
            new Date(a.completedAt || a.pickupDeadline).getTime()
      );
  }, [volunteerTasks, search, dateFilter, sortBy]);

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Completed Tasks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verified food rescue deliveries with dates, quantities, and task summaries.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food, provider, or NGO..."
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
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'quantity')}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="newest">Sort: Newest</option>
          <option value="quantity">Sort: Quantity</option>
        </select>
      </div>

      {completed.length === 0 ? (
        <EmptyState
          title="No completed tasks match your filter"
          description="Clear search or date filters to view all completed deliveries."
        />
      ) : (
        <div className="space-y-3">
          {completed.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-subtle sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-forest">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold">{t.listingTitle}</h2>
                  <p className="text-xs text-muted-foreground">
                    {t.providerName} → {t.ngoName} • {t.quantityKg} kg ({t.portions} portions)
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Delivered {t.completedAt ? formatDateOnly(t.completedAt) : 'Today'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                <Button size="sm" variant="outline" onClick={() => setSelected(t)}>
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">{selected.listingTitle}</h3>
              <StatusBadge status={selected.status} />
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Provider:</strong> {selected.providerName}
              </p>
              <p>
                <strong className="text-foreground">Receiving NGO:</strong> {selected.ngoName}
              </p>
              <p>
                <strong className="text-foreground">Quantity Delivered:</strong>{' '}
                {selected.quantityKg} kg ({selected.portions} portions)
              </p>
              <p>
                <strong className="text-foreground">Completed At:</strong>{' '}
                {selected.completedAt ? formatDateTime(selected.completedAt) : 'Verified'}
              </p>
              <p>
                <strong className="text-foreground">QR Token:</strong> {selected.qrCode} (Verified)
              </p>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
