import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, List, LocateFixed, MapPin, Search } from 'lucide-react';
import { FoodListingCard } from '@/components/cards/FoodListingCard';
import { FoodMap } from '@/components/maps/FoodMap';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { mapService } from '@/services/external/mapService';
import { getRemainingQuantity } from '@/utils/formatters';

export const DiscoverFoodPage: React.FC = () => {
  const { listings, organisations, savedListingIds, toggleSaveListing } = useApp();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [dietary, setDietary] = useState('all');
  const [maxDistance, setMaxDistance] = useState(15);
  const [minQty, setMinQty] = useState(0);
  const [sortBy, setSortBy] = useState<'distance' | 'deadline' | 'quantity'>('distance');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState('');

  const handleUseMyLocation = async () => {
    setLocating(true);
    setLocationNote('');
    try {
      const coords = await mapService.getCurrentPosition();
      setUserCoords(coords);
      setSortBy('distance');
      setLocationNote(`Sorted from your GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`);
    } catch (err) {
      setLocationNote((err as Error).message || 'Location permission denied.');
    } finally {
      setLocating(false);
    }
  };

  const filtered = useMemo(() => {
    return listings
      .map((l) => ({
        ...l,
        distanceKm: userCoords
          ? mapService.calculateDistanceKm(userCoords.lat, userCoords.lng, l.lat, l.lng)
          : l.distanceKm,
      }))
      .filter((l) => {
        const remaining = getRemainingQuantity(l.totalQuantityKg, l.reservedQuantityKg);
        if (l.status !== 'active' || remaining <= 0) return false;
        const matchesSearch =
          l.title.toLowerCase().includes(search.toLowerCase()) ||
          l.providerName.toLowerCase().includes(search.toLowerCase()) ||
          l.pickupAddress.toLowerCase().includes(search.toLowerCase());
        const matchesCat = category === 'all' || l.category === category;
        const matchesDiet = dietary === 'all' || l.dietaryType === dietary;
        const matchesDist = l.distanceKm <= maxDistance;
        const matchesQty = remaining >= minQty;
        return matchesSearch && matchesCat && matchesDiet && matchesDist && matchesQty;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
        if (sortBy === 'deadline')
          return new Date(a.pickupDeadline).getTime() - new Date(b.pickupDeadline).getTime();
        return (
          getRemainingQuantity(b.totalQuantityKg, b.reservedQuantityKg) -
          getRemainingQuantity(a.totalQuantityKg, a.reservedQuantityKg)
        );
      });
      }, [listings, search, category, dietary, maxDistance, minQty, sortBy, userCoords]);

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Discover Surplus Food</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Filter nearby verified kitchens by distance, dietary preference, and remaining quantity.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish, provider, or area..."
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All Categories</option>
            <option value="Cooked Meals">Cooked Meals</option>
            <option value="Bakery & Bread">Bakery &amp; Bread</option>
            <option value="Fresh Produce">Fresh Produce</option>
            <option value="Banquet Surplus">Banquet Surplus</option>
          </select>

          <select
            value={dietary}
            onChange={(e) => setDietary(e.target.value)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All Dietary</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="non-vegetarian">Non-Vegetarian</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="distance">Sort: Nearest</option>
            <option value="deadline">Sort: Urgent Deadline</option>
            <option value="quantity">Sort: Largest Qty</option>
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
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-label="Map view"
              className={`rounded-md p-1.5 ${viewMode === 'map' ? 'bg-forest text-ivory' : 'text-muted-foreground'}`}
            >
              <MapPin className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-border pt-3 text-xs text-muted-foreground">
          <label className="flex items-center gap-2">
            <span>Max Distance: <strong>{maxDistance} km</strong></span>
            <input
              type="range"
              min={2}
              max={20}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="accent-forest"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Min Available: <strong>{minQty} kg</strong></span>
            <input
              type="range"
              min={0}
              max={30}
              step={5}
              value={minQty}
              onChange={(e) => setMinQty(Number(e.target.value))}
              className="accent-forest"
            />
          </label>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
          >
            <LocateFixed className="h-3.5 w-3.5 text-forest" />
            {locating ? 'Locating...' : userCoords ? 'Refresh GPS' : 'Use My Location'}
          </button>
          {locationNote && <span className="text-forest">{locationNote}</span>}
        </div>
      </div>

      {viewMode === 'map' ? (
        <FoodMap
          listings={filtered}
          organisations={organisations}
          heightClass="h-[520px]"
          userLocation={userCoords}
          onUserLocationChange={(coords) => {
            if (!coords) {
              setUserCoords(null);
              setLocationNote('');
              return;
            }
            setUserCoords({ lat: coords.lat, lng: coords.lng });
            setSortBy('distance');
            setLocationNote(
              coords.label
                ? `Sorted from ${coords.label}`
                : `Sorted from GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
            );
          }}
          onSelectListing={(id) => navigate(`/ngo/food/${id}`)}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No available food matches your filters"
          description="Try increasing your distance radius or clearing category filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('all');
            setDietary('all');
            setMaxDistance(15);
            setMinQty(0);
          }}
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
              saved={savedListingIds.includes(listing.id)}
              onToggleSave={toggleSaveListing}
              primaryActionLabel="Reserve Food"
              onPrimaryAction={(l) => navigate(`/ngo/food/${l.id}`)}
            />
          ))}
        </div>
      )}
    </PageTransition>
  );
};
