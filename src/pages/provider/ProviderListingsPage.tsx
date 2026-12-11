import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, List, PlusCircle, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FoodListingCard } from '@/components/cards/FoodListingCard';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const ProviderListingsPage: React.FC = () => {
  const { listings, deleteListing } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'quantity'>('newest');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return listings
      .filter((l) => {
        const matchesSearch =
          l.title.toLowerCase().includes(search.toLowerCase()) ||
          l.description.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
        const matchesCat = categoryFilter === 'all' || l.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCat;
      })
      .sort((a, b) =>
        sortBy === 'newest'
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : b.totalQuantityKg - a.totalQuantityKg
      );
  }, [listings, search, statusFilter, categoryFilter, sortBy]);

  const confirmDelete = () => {
    if (!deleteId) return;
    deleteListing(deleteId);
    setDeleteId(null);
    toast({ title: 'Listing deleted', type: 'info' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">My Food Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage active, reserved, completed, and draft surplus food batches.
          </p>
        </div>
        <Link to="/provider/create">
          <Button>
            <PlusCircle className="h-4 w-4" />
            New Listing
          </Button>
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="reserved">Reserved</option>
          <option value="completed">Completed</option>
          <option value="expired">Expired</option>
          <option value="draft">Draft</option>
        </select>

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
          <option value="Banquet Surplus">Banquet Surplus</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'quantity')}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="newest">Sort: Newest</option>
          <option value="quantity">Sort: Quantity</option>
        </select>

        <div className="flex rounded-lg border border-border p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`rounded-md p-1.5 ${viewMode === 'grid' ? 'bg-forest text-ivory' : 'text-muted-foreground'}`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`rounded-md p-1.5 ${viewMode === 'list' ? 'bg-forest text-ivory' : 'text-muted-foreground'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching food listings"
          description="Adjust your filters or publish a new surplus batch for nearby NGOs."
          actionLabel="Create Food Listing"
          onAction={() => navigate('/provider/create')}
        />
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid gap-6 md:grid-cols-2 xl:grid-cols-3'
              : 'flex flex-col gap-4'
          }
        >
          {filtered.map((listing) => (
            <FoodListingCard
              key={listing.id}
              listing={listing}
              viewMode={viewMode}
              primaryActionLabel="View Details"
              onPrimaryAction={(l) => navigate(`/provider/listings/${l.id}`)}
              secondaryAction={
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/provider/create?edit=${listing.id}`)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete listing"
                    onClick={() => setDeleteId(listing.id)}
                    className="text-coral-dark hover:bg-coral-soft"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Food Listing?"
        description="This will remove the surplus listing from the platform. Active reservations should be cancelled first."
        confirmLabel="Delete Listing"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </PageTransition>
  );
};
