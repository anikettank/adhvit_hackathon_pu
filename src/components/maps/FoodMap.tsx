/**
 * Interactive OpenStreetMap component powered by Leaflet.
 * Supports browser Geolocation (with explicit permission & refresh), Nominatim address search,
 * OSRM road route previews, and clickable food listing / verified NGO pins from Supabase.
 */
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, Navigation, RefreshCw, Search, X } from 'lucide-react';
import { FoodListing, Organisation } from '@/types';
import { attachMapResizeObserver, ensureLeafletDefaults } from '@/lib/leafletSetup';
import {
  GeocodedLocation,
  GeolocationServiceError,
  mapService,
  RoutePreviewResult,
} from '@/services/external/mapService';
import { getRemainingQuantity, getTimeRemainingLabel } from '@/utils/formatters';

interface FoodMapProps {
  listings?: FoodListing[];
  organisations?: Organisation[];
  heightClass?: string;
  onSelectListing?: (listingId: string) => void;
  userLocation?: { lat: number; lng: number } | null;
  onUserLocationChange?: (coords: { lat: number; lng: number; label?: string } | null) => void;
  showLocationControls?: boolean;
}

export const FoodMap: React.FC<FoodMapProps> = ({
  listings = [],
  organisations = [],
  heightClass = 'h-[440px]',
  onSelectListing,
  userLocation: controlledUserLocation,
  onUserLocationChange,
  showLocationControls = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const [internalCoords, setInternalCoords] = useState<{ lat: number; lng: number } | null>(null);
  const activeCoords = controlledUserLocation !== undefined ? controlledUserLocation : internalCoords;

  const [locating, setLocating] = useState(false);
  const [locationLabel, setLocationLabel] = useState<string>('');
  const [locationError, setLocationError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GeocodedLocation[]>([]);
  const [activeRoute, setActiveRoute] = useState<{
    listingTitle: string;
    route: RoutePreviewResult;
  } | null>(null);

  const updateUserCoords = (coords: { lat: number; lng: number } | null, label?: string) => {
    if (controlledUserLocation === undefined) {
      setInternalCoords(coords);
    }
    onUserLocationChange?.(coords ? { ...coords, label } : null);
  };

  const handleRequestGps = async () => {
    setLocating(true);
    setLocationError('');
    try {
      const coords = await mapService.getCurrentPosition();
      const areaLabel = await mapService.reverseGeocode(coords.lat, coords.lng);
      const shortLabel = areaLabel ? areaLabel.split(',').slice(0, 2).join(', ') : 'Your GPS Location';
      setLocationLabel(shortLabel);
      updateUserCoords(coords, shortLabel);
      mapRef.current?.setView([coords.lat, coords.lng], 13, { animate: true });
    } catch (err) {
      if (err instanceof GeolocationServiceError) {
        setLocationError(err.message);
      } else {
        setLocationError((err as Error).message || 'Unable to access your location.');
      }
    } finally {
      setLocating(false);
    }
  };

  const handleAddressSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 3) return;
    setSearching(true);
    setLocationError('');
    const results = await mapService.searchAddress(searchQuery);
    setSearchResults(results);
    if (results.length === 0) {
      setLocationError('No matching address found on OpenStreetMap. Try a nearby landmark or city.');
    }
    setSearching(false);
  };

  const handlePickSearchResult = (loc: GeocodedLocation) => {
    const shortLabel = loc.displayName.split(',').slice(0, 2).join(', ');
    setLocationLabel(shortLabel);
    setSearchResults([]);
    setSearchQuery(shortLabel);
    updateUserCoords({ lat: loc.lat, lng: loc.lng }, shortLabel);
    mapRef.current?.setView([loc.lat, loc.lng], 13, { animate: true });
  };

  const handlePreviewRoute = async (listing: FoodListing) => {
    const origin = activeCoords;
    if (!origin) {
      setLocationError('Enable GPS or search your address above to preview the route to this pickup.');
      return;
    }
    const route = await mapService.getRoutePreview(origin.lat, origin.lng, listing.lat, listing.lng);
    setActiveRoute({ listingTitle: listing.title, route });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    ensureLeafletDefaults();

    const firstValid = listings.find((l) => Number.isFinite(l.lat) && Number.isFinite(l.lng));
    const initialCenter: [number, number] = firstValid
      ? [firstValid.lat, firstValid.lng]
      : [20.5937, 78.9629];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: firstValid ? 12 : 5,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const detachResize = attachMapResizeObserver(containerRef.current, map);
    mapRef.current = map;

    // Auto-fetch live GPS only if browser permission was already granted by the user
    if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'granted') {
            void handleRequestGps();
          }
        })
        .catch(() => {});
    }

    return () => {
      detachResize();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layerGroup = L.layerGroup().addTo(map);
    const boundsPoints: [number, number][] = [];

    const createIcon = (color: string, label: string) =>
      L.divIcon({
        className: 'custom-foodbridge-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${color};color:#fff;font-weight:700;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.22);">${label}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

    if (activeCoords) {
      boundsPoints.push([activeCoords.lat, activeCoords.lng]);
      L.circle([activeCoords.lat, activeCoords.lng], {
        radius: 350,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(layerGroup);

      L.marker([activeCoords.lat, activeCoords.lng], {
        icon: createIcon('#2563eb', 'You'),
      })
        .addTo(layerGroup)
        .bindPopup(
          `<div style="padding:8px;"><div style="font-weight:700;color:#1e40af;font-size:13px;">Your Location</div><div style="font-size:11px;color:#475569;margin-top:2px;">${
            locationLabel || `${activeCoords.lat.toFixed(4)}, ${activeCoords.lng.toFixed(4)}`
          }</div></div>`
        );
    }

    listings.forEach((listing) => {
      if (!Number.isFinite(listing.lat) || !Number.isFinite(listing.lng)) return;
      boundsPoints.push([listing.lat, listing.lng]);
      const remaining = getRemainingQuantity(listing.totalQuantityKg, listing.reservedQuantityKg);
      const distKm = activeCoords
        ? mapService.calculateDistanceKm(activeCoords.lat, activeCoords.lng, listing.lat, listing.lng)
        : listing.distanceKm;

      const marker = L.marker([listing.lat, listing.lng], {
        icon: createIcon('#BC6C29', 'F'),
      }).addTo(layerGroup);

      const popupEl = document.createElement('div');
      popupEl.className = 'p-3 bg-white text-slate-900 min-w-[200px]';
      popupEl.innerHTML = `
        <div style="font-size:11px;font-weight:600;color:#BC6C29;text-transform:uppercase;">${listing.category}</div>
        <div style="font-size:14px;font-weight:700;margin-top:2px;color:#29505B;">${listing.title}</div>
        <div style="font-size:12px;color:#4B6168;margin-top:4px;">${listing.providerName}</div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;padding-top:8px;border-top:1px solid #D8E1E3;">
          <span><strong>${remaining} kg</strong> left • ${distKm} km</span>
          <span style="color:#BC6C29;font-weight:600;">${getTimeRemainingLabel(listing.pickupDeadline)}</span>
        </div>
      `;

      const actionsRow = document.createElement('div');
      actionsRow.style.cssText = 'display:flex;gap:6px;margin-top:10px;';

      const routeBtn = document.createElement('button');
      routeBtn.textContent = 'Route';
      routeBtn.style.cssText =
        'flex:1;padding:6px 8px;border-radius:8px;background:#F0EEE5;color:#29505B;font-size:12px;font-weight:600;cursor:pointer;border:1px solid #D8E1E3;';
      routeBtn.onclick = () => {
        void handlePreviewRoute(listing);
      };
      actionsRow.appendChild(routeBtn);

      if (onSelectListing) {
        const btn = document.createElement('button');
        btn.textContent = 'Reserve →';
        btn.style.cssText =
          'flex:1.4;padding:6px 10px;border-radius:8px;background:#29505B;color:#D8E1E3;font-size:12px;font-weight:600;cursor:pointer;border:none;';
        btn.onclick = () => onSelectListing(listing.id);
        actionsRow.appendChild(btn);
      }

      popupEl.appendChild(actionsRow);
      marker.bindPopup(popupEl);
    });

    organisations
      .filter((o) => o.role === 'ngo' && Number.isFinite(o.lat) && Number.isFinite(o.lng))
      .forEach((ngo) => {
        boundsPoints.push([ngo.lat, ngo.lng]);
        const marker = L.marker([ngo.lat, ngo.lng], {
          icon: createIcon('#29505B', 'N'),
        }).addTo(layerGroup);

        marker.bindPopup(`
          <div style="padding:12px;">
            <div style="font-size:11px;font-weight:600;color:#123B2A;text-transform:uppercase;">Verified NGO</div>
            <div style="font-size:14px;font-weight:700;margin-top:2px;">${ngo.name}</div>
            <div style="font-size:12px;color:#526057;margin-top:4px;">${ngo.address}</div>
            <div style="font-size:11px;color:#15966A;margin-top:6px;">Capacity: ${ngo.maxStorageCapacityKg || 150} kg</div>
          </div>
        `);
      });

    if (boundsPoints.length > 1 && !activeRoute) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 13 });
    }

    return () => {
      layerGroup.remove();
    };
  }, [listings, organisations, onSelectListing, activeCoords, locationLabel]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }

    if (!activeRoute) return;
    const rg = L.layerGroup().addTo(map);
    const poly = L.polyline(activeRoute.route.coordinates, {
      color: '#2563eb',
      weight: 4,
      opacity: 0.85,
      dashArray: activeRoute.route.source === 'osrm' ? undefined : '8 6',
    }).addTo(rg);
    map.fitBounds(poly.getBounds(), { padding: [44, 44] });
    routeLayerRef.current = rg;
  }, [activeRoute]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      {showLocationControls && (
        <div className="space-y-2 border-b border-border bg-card/95 p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <form onSubmit={handleAddressSearch} className="relative flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search area or address (OpenStreetMap)..."
                  aria-label="Search area or address"
                  className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-xs sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={searching || searchQuery.trim().length < 3}
                className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-50"
              >
                {searching ? '...' : 'Search'}
              </button>
            </form>

            <button
              type="button"
              onClick={handleRequestGps}
              disabled={locating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#29505B] px-3.5 py-2 text-xs font-semibold text-[#D8E1E3] transition hover:opacity-95 disabled:opacity-60"
            >
              {activeCoords ? (
                <RefreshCw className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
              ) : (
                <LocateFixed className="h-3.5 w-3.5" />
              )}
              {locating ? 'Locating...' : activeCoords ? 'Refresh GPS' : 'Use My Location'}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="max-h-40 overflow-y-auto rounded-lg border border-border bg-background p-1 text-xs">
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.lat}-${res.lng}-${idx}`}
                  type="button"
                  onClick={() => handlePickSearchResult(res)}
                  className="block w-full truncate rounded-md px-2.5 py-1.5 text-left text-foreground hover:bg-muted"
                >
                  {res.displayName}
                </button>
              ))}
            </div>
          )}

          {locationError && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800">
              <span>{locationError}</span>
              <button
                type="button"
                onClick={() => setLocationError('')}
                aria-label="Dismiss location error"
                className="shrink-0 rounded p-0.5 hover:bg-amber-500/20"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {activeRoute && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-900">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Navigation className="h-3.5 w-3.5 text-blue-600" />
                Route to <strong>{activeRoute.listingTitle}</strong>: {activeRoute.route.distanceKm} km (~
                {activeRoute.route.durationMin} min via{' '}
                {activeRoute.route.source === 'osrm' ? 'OSRM roads' : 'direct line'})
              </span>
              <button
                type="button"
                onClick={() => setActiveRoute(null)}
                className="font-semibold underline hover:no-underline"
              >
                Clear route
              </button>
            </div>
          )}
        </div>
      )}

      <div ref={containerRef} className={heightClass} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#BC6C29]" /> Food Pickup
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#29505B]" /> Verified NGO
          </span>
          {activeCoords && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-blue-600" /> Your Location
            </span>
          )}
        </div>
        <span>OpenStreetMap • Nominatim • OSRM (No API key required)</span>
      </div>
    </div>
  );
};
