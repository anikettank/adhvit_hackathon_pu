/**
 * Route preview map for volunteers, showing the Provider pickup pin (P), NGO delivery pin (N),
 * and a dashed route line between them using static demo coordinates.
 * Used in VolunteerTasksPage and VolunteerActivePickupPage.
 */
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { attachMapResizeObserver, ensureLeafletDefaults } from '@/lib/leafletSetup';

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

    L.polyline(
      [
        [pickupLat, pickupLng],
        [deliveryLat, deliveryLng],
      ],
      { color: '#BC6C29', weight: 4, dashArray: '8 6' }
    ).addTo(map);

    const bounds = L.latLngBounds([pickupLat, pickupLng], [deliveryLat, deliveryLng]);
    map.fitBounds(bounds, { padding: [36, 36] });

    pMarker.openPopup();
    mapRef.current = map;

    return () => {
      detachResize();
      dMarker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [pickupLat, pickupLng, deliveryLat, deliveryLng, providerName, ngoName]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-subtle">
      <div ref={containerRef} className={heightClass} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald" /> Provider (P)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-forest" /> NGO (N)
          </span>
        </div>
        <span>Est. {distanceKm} km • Static demo coordinates</span>
      </div>
    </div>
  );
};
