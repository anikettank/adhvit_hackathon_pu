import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let configured = false;

export function ensureLeafletDefaults(): void {
  if (configured) return;
  configured = true;

  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  });
}

export function attachMapResizeObserver(container: HTMLElement, map: L.Map): () => void {
  const timer = window.setTimeout(() => {
    map.invalidateSize();
  }, 180);

  if (typeof ResizeObserver === 'undefined') {
    return () => window.clearTimeout(timer);
  }

  const observer = new ResizeObserver(() => {
    map.invalidateSize();
  });
  observer.observe(container);

  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
  };
}
