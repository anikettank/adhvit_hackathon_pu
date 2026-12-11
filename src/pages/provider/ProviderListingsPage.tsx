import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, LayoutGrid, List, PlusCircle, Search, Trash2, XCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FoodListingCard } from '@/components/cards/FoodListingCard';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

const PAGE_SIZE = 6;

export const ProviderListingsPage: React.FC = () => {
  const { listings, deleteListing, duplicateListing, updateListing } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'quantity'>('newest');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const confirmDelete = () => {
    if (!deleteId) return;
    deleteListing(deleteId);
    setDeleteId(null);
    toast({ title: 'Listing deleted', type: 'info' });
  };

  const confirmCancel = () => {
    if (!cancelId) return;
    updateListing(cancelId, { status: 'cancelled' });
    setCancelId(null);
    toast({ title: 'Listing cancelled', type: 'warning' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">My Food Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage available, partially reserved, completed, draft, and cancelled batches.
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
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search listings..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Available</option>
          <option value="partially_reserved">Partially Reserved</option>
          <option value="reserved">Fully Reserved</option>
          <option value="completed">Completed</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
          <option value="draft">Draft</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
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

      {paginated.length === 0 ? (
        <EmptyState
          title="No matching food listings"
          description="Adjust your filters or publish a new surplus batch for nearby NGOs."
          actionLabel="Create Food Listing"
          onAction={() => navigate('/provider/create')}
        />
      ) : (
        <>
          <div
            className={
              viewMode === 'grid'
                ? 'grid gap-6 md:grid-cols-2 xl:grid-cols-3'
                : 'flex flex-col gap-4'
            }
          >
            {paginated.map((listing) => (
              <FoodListingCard
                key={listing.id}
                listing={listing}
                viewMode={viewMode}
                primaryActionLabel="View Details"
                onPrimaryAction={(l) => navigate(`/provider/listings/${l.id}`)}
                secondaryAction={
                  <div className="flex items-center gap-1">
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
                      title="Duplicate listing"
                      aria-label="Duplicate listing"
                      onClick={() => {
                        duplicateListing(listing.id);
                        toast({ title: 'Listing duplicated as draft', type: 'info' });
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    {listing.status === 'active' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        title="Cancel listing"
                        aria-label="Cancel listing"
                        onClick={() => setCancelId(listing.id)}
                        className="text-amber-dark hover:bg-amber-soft"
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Delete listing"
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

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages} ({filtered.length} listings)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Food Listing?"
        description="This will permanently remove the surplus listing from your workspace."
        confirmLabel="Delete Listing"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />

      <ConfirmModal
        open={Boolean(cancelId)}
        title="Cancel Active Listing?"
        description="Cancelling stops new NGO reservations for this batch."
        confirmLabel="Cancel Listing"
        onConfirm={confirmCancel}
        onCancel={() => setCancelId(null)}
      />
    </PageTransition>
  );
};
