/**
 * OpenStreetMap Nominatim geocoding, OSRM road route preview, and browser Geolocation service.
 * Requires no API keys, respects public rate limits, and never collects location without user action.
 */
import { fetchWithTimeout } from '@/config/apiConfig';

export interface GeocodedLocation {
  displayName: string;
  lat: number;
  lng: number;
}

export interface RoutePreviewResult {
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
  source: 'osrm' | 'straight-line';
}

export type GeolocationErrorCode =
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'UNSUPPORTED';

export class GeolocationServiceError extends Error {
  code: GeolocationErrorCode;
  constructor(code: GeolocationErrorCode, message: string) {
    super(message);
    this.code = code;
  }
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

  async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}`;
    try {
      const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 8000);
      if (!res.ok) return null;
      const data = (await res.json()) as { display_name?: string };
      return data.display_name || null;
    } catch {
      return null;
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

  async getRoutePreview(
    fromLat: number,
    fromLng: number,
    toLat: number,
    toLng: number
  ): Promise<RoutePreviewResult> {
    const fallbackDistance = this.calculateDistanceKm(fromLat, fromLng, toLat, toLng);
    const fallback: RoutePreviewResult = {
      coordinates: [
        [fromLat, fromLng],
        [toLat, toLng],
      ],
      distanceKm: fallbackDistance,
      durationMin: Math.max(3, Math.round((fallbackDistance / 22) * 60)),
      source: 'straight-line',
    };

    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    try {
      const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 7000);
      if (!res.ok) return fallback;
      const json = (await res.json()) as {
        code?: string;
        routes?: Array<{
          distance: number;
          duration: number;
          geometry?: { coordinates?: Array<[number, number]> };
        }>;
      };
      const route = json.routes?.[0];
      const coords = route?.geometry?.coordinates;
      if (!route || !coords || coords.length < 2) return fallback;

      return {
        coordinates: coords.map(([lng, lat]) => [lat, lng]),
        distanceKm: Number((route.distance / 1000).toFixed(1)),
        durationMin: Math.max(1, Math.round(route.duration / 60)),
        source: 'osrm',
      };
    } catch {
      return fallback;
    }
  },

  getCurrentPosition(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        reject(
          new GeolocationServiceError(
            'UNSUPPORTED',
            'Geolocation is not supported by this browser.'
          )
        );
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
          if (err.code === err.PERMISSION_DENIED) {
            reject(
              new GeolocationServiceError(
                'PERMISSION_DENIED',
                'Location permission was denied. Enable location access in browser settings or search an address instead.'
              )
            );
            return;
          }
          if (err.code === err.TIMEOUT) {
            reject(
              new GeolocationServiceError(
                'TIMEOUT',
                'Location request timed out. Please tap Refresh GPS to try again.'
              )
            );
            return;
          }
          reject(
            new GeolocationServiceError(
              'POSITION_UNAVAILABLE',
              err.message || 'Unable to determine your current location.'
            )
          );
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    });
  },
};
