/**
 * Interactive OpenStreetMap component powered by Leaflet.
 * Used on the landing page, NGO map view, and listing detail pages to show food provider pins
 * and verified NGO shelter pins with clickable reservation popups.
 */
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { FoodListing, Organisation } from '@/types';
import { attachMapResizeObserver, ensureLeafletDefaults } from '@/lib/leafletSetup';
import { getRemainingQuantity, getTimeRemainingLabel } from '@/utils/formatters';

interface FoodMapProps {
  listings?: FoodListing[];
  organisations?: Organisation[];
  heightClass?: string;
  onSelectListing?: (listingId: string) => void;
}

export const FoodMap: React.FC<FoodMapProps> = ({
  listings = [],
  organisations = [],
  heightClass = 'h-[440px]',
  onSelectListing,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    ensureLeafletDefaults();

    const map = L.map(containerRef.current, {
      center: [12.96, 77.62],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const detachResize = attachMapResizeObserver(containerRef.current, map);
    mapRef.current = map;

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

    const createIcon = (color: string, label: string) =>
      L.divIcon({
        className: 'custom-foodbridge-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${color};color:#fff;font-weight:700;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.22);">${label}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

    listings.forEach((listing) => {
      const remaining = getRemainingQuantity(listing.totalQuantityKg, listing.reservedQuantityKg);
      const marker = L.marker([listing.lat, listing.lng], {
        icon: createIcon('#BC6C29', 'F'),
      }).addTo(layerGroup);

      const popupEl = document.createElement('div');
      popupEl.className = 'p-3 bg-white text-slate-900';
      popupEl.innerHTML = `
        <div style="font-size:11px;font-weight:600;color:#BC6C29;text-transform:uppercase;">${listing.category}</div>
        <div style="font-size:14px;font-weight:700;margin-top:2px;color:#29505B;">${listing.title}</div>
        <div style="font-size:12px;color:#4B6168;margin-top:4px;">${listing.providerName}</div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px;padding-top:8px;border-top:1px solid #D8E1E3;">
          <span><strong>${remaining} kg</strong> left</span>
          <span style="color:#BC6C29;font-weight:600;">${getTimeRemainingLabel(listing.pickupDeadline)}</span>
        </div>
      `;

      if (onSelectListing) {
        const btn = document.createElement('button');
        btn.textContent = 'Reserve Food →';
        btn.style.cssText =
          'margin-top:10px;width:100%;padding:7px 10px;border-radius:8px;background:#29505B;color:#D8E1E3;font-size:12px;font-weight:600;cursor:pointer;border:none;';
        btn.onclick = () => onSelectListing(listing.id);
        popupEl.appendChild(btn);
      }

      marker.bindPopup(popupEl);
    });

    organisations
      .filter((o) => o.role === 'ngo')
      .forEach((ngo) => {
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

    return () => {
      layerGroup.remove();
    };
  }, [listings, organisations, onSelectListing]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div ref={containerRef} className={heightClass} />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald" /> Food Surplus Listing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-forest" /> Verified NGO / Shelter
          </span>
        </div>
        <span>Interactive OpenStreetMap (Demo coordinates in Bengaluru)</span>
      </div>
    </div>
  );
};
