/**
 * Route preview map for volunteers, showing the Provider pickup pin (P), NGO delivery pin (N),
 * real OSRM road route geometry, and optional volunteer GPS location on request.
 */
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, RefreshCw } from 'lucide-react';
import { attachMapResizeObserver, ensureLeafletDefaults } from '@/lib/leafletSetup';
import { mapService, RoutePreviewResult } from '@/services/external/mapService';

interface VolunteerRouteMapProps {
  pickupLat: number;
  pickupLng: number;
  providerName: string;
  deliveryLat: number;
  deliveryLng: number;
  ngoName: string;
  distanceKm: number;
  heightClass?: string;
}

export const VolunteerRouteMap: React.FC<VolunteerRouteMapProps> = ({
  pickupLat,
  pickupLng,
  providerName,
  deliveryLat,
  deliveryLng,
  ngoName,
  distanceKm,
  heightClass = 'h-60',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [routeInfo, setRouteInfo] = useState<RoutePreviewResult | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState('');
  const [locating, setLocating] = useState(false);

  const handleGetGps = async () => {
    setLocating(true);
    setGpsError('');
    try {
      const coords = await mapService.getCurrentPosition();
      setGpsCoords(coords);
    } catch (err) {
      setGpsError((err as Error).message || 'Location permission denied.');
    } finally {
      setLocating(false);
    }
  };

  useEffect(() => {
    let active = true;
    void mapService.getRoutePreview(pickupLat, pickupLng, deliveryLat, deliveryLng).then((res) => {
      if (active) setRouteInfo(res);
    });
    return () => {
      active = false;
    };
  }, [pickupLat, pickupLng, deliveryLat, deliveryLng]);

  useEffect(() => {
    if (!containerRef.current) return;
    ensureLeafletDefaults();

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const detachResize = attachMapResizeObserver(containerRef.current, map);

    const makeIcon = (bg: string, text: string) =>
      L.divIcon({
        className: 'vol-route-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${bg};color:#fff;font-weight:700;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.25);">${text}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

    const pMarker = L.marker([pickupLat, pickupLng], { icon: makeIcon('#BC6C29', 'P') })
      .addTo(map)
      .bindPopup(`<strong>Pickup:</strong> ${providerName}`);
    const dMarker = L.marker([deliveryLat, deliveryLng], { icon: makeIcon('#29505B', 'N') })
      .addTo(map)
      .bindPopup(`<strong>NGO:</strong> ${ngoName}`);

    const lineCoords: [number, number][] = routeInfo?.coordinates || [
      [pickupLat, pickupLng],
      [deliveryLat, deliveryLng],
    ];

    L.polyline(lineCoords, {
      color: '#BC6C29',
      weight: 4,
      dashArray: routeInfo?.source === 'osrm' ? undefined : '8 6',
    }).addTo(map);

    const bounds = L.latLngBounds(lineCoords);
    if (gpsCoords) {
      L.marker([gpsCoords.lat, gpsCoords.lng], { icon: makeIcon('#2563eb', 'You') })
        .addTo(map)
        .bindPopup('<strong>Your GPS Location</strong>');
      bounds.extend([gpsCoords.lat, gpsCoords.lng]);
    }

    map.fitBounds(bounds, { padding: [36, 36] });
    pMarker.openPopup();
    mapRef.current = map;

    return () => {
      detachResize();
      dMarker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [pickupLat, pickupLng, deliveryLat, deliveryLng, providerName, ngoName, routeInfo, gpsCoords]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2 text-xs">
        <span className="font-medium text-foreground">
          Route Preview:{' '}
          {routeInfo
            ? `${routeInfo.distanceKm} km (~${routeInfo.durationMin} min via ${
                routeInfo.source === 'osrm' ? 'OSRM' : 'direct'
              })`
            : `Est. ${distanceKm} km`}
        </span>
        <button
          type="button"
          onClick={handleGetGps}
          disabled={locating}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-medium text-foreground hover:bg-muted disabled:opacity-60"
        >
          {gpsCoords ? (
            <RefreshCw className={`h-3 w-3 ${locating ? 'animate-spin' : ''}`} />
          ) : (
            <LocateFixed className="h-3 w-3 text-[#29505B]" />
          )}
          {locating ? 'Locating...' : gpsCoords ? 'Refresh GPS' : 'Show My GPS'}
        </button>
      </div>
      {gpsError && (
        <div className="border-b border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-800">
          {gpsError}
        </div>
      )}
      <div ref={containerRef} className={heightClass} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2 text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#BC6C29]" /> Provider (P)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#29505B]" /> NGO (N)
          </span>
          {gpsCoords && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> You
            </span>
          )}
        </div>
        <span>OpenStreetMap • OSRM</span>
      </div>
    </div>
  );
};
