/**
 * OpenStreetMap Nominatim geocoding and browser Geolocation service.
 * Respects public rate limits and requires explicit user action for location access.
 */
import { fetchWithTimeout } from '@/config/apiConfig';

export interface GeocodedLocation {
  displayName: string;
  lat: number;
  lng: number;
}

export const mapService = {
  async searchAddress(query: string): Promise<GeocodedLocation[]> {
    const trimmed = query.trim();
    if (trimmed.length < 3) return [];

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
      trimmed
    )}`;

    try {
      const res = await fetchWithTimeout(
        url,
        { headers: { Accept: 'application/json' } },
        8000
      );
      if (!res.ok) return [];
      const rows = (await res.json()) as Array<{
        display_name: string;
        lat: string;
        lon: string;
      }>;
      return rows.map((r) => ({
        displayName: r.display_name,
        lat: Number(r.lat),
        lng: Number(r.lon),
      }));
    } catch {
      return [];
    }
  },

  calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
  },

  getCurrentPosition(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          });
        },
        (err) => {
          reject(new Error(err.message || 'Location permission denied.'));
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    });
  },
};
