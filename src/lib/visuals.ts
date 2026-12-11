export function createFallbackArtwork(label: string, accent = '#10B981'): string {
  const safeLabel = label.replace(/[<>&"']/g, '').slice(0, 28);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0A1410"/>
        <stop offset="55%" stop-color="#11261E"/>
        <stop offset="100%" stop-color="#1E1B12"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.7" cy="0.3" r="0.6">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <rect width="800" height="500" fill="url(#glow)"/>
    <circle cx="400" cy="220" r="78" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="400" cy="220" r="46" fill="${accent}" fill-opacity="0.16"/>
    <path d="M372 228 C372 206 390 192 400 192 C410 192 428 206 428 228 Z" fill="none" stroke="#F59E0B" stroke-width="3"/>
    <line x1="364" y1="238" x2="436" y2="238" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <text x="400" y="340" text-anchor="middle" fill="#E6F4EE" font-family="system-ui,sans-serif" font-size="22" font-weight="600">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
