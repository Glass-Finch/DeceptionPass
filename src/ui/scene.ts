/**
 * The pass at dusk, drawn in code so no image file ships. The bridge is the real one's
 * shape in outline: two steel arch spans meeting on Pass Island between two headlands.
 * Palette is Maki's own from her portfolio hero: forest sky falling to terracotta, a sand sun.
 */
const q = (p0: number[], p1: number[], p2: number[], t: number) =>
  [0, 1].map((i) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i]);
function span(a: number[], c: number[], b: number[], deck: number, n: number): string {
  let s = `<path d="M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}" fill="none" stroke-width="2.4"/>`;
  for (let i = 1; i < n; i++) { const [x, y] = q(a, c, b, i / n); s += `<path d="M${x.toFixed(1)} ${deck} V${y.toFixed(1)}" stroke-width="1"/>`; }
  return s;
}
const firs = (xs: number[], base: (x: number) => number) =>
  xs.map((x, i) => { const y = base(x), h = 13 + ((i * 7) % 9); return `<path d="M${x - 4.5} ${y} L${x} ${y - h} L${x + 4.5} ${y}Z"/>`; }).join('');

export function scene(kind: 'hero' | 'band' = 'hero'): string {
  const dark = '#0a1c10';
  return `<svg class="scene ${kind}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2918"/><stop offset=".42" stop-color="#1B5E3B"/><stop offset=".74" stop-color="#A5542E"/><stop offset=".9" stop-color="#c19c41"/></linearGradient></defs>
  <rect width="400" height="240" fill="url(#sky)"/>
  <circle class="sun" cx="258" cy="170" r="44" fill="#e8dfc0"/>
  <path d="M0 178 C40 160 86 160 122 172 C156 160 196 152 236 168 C282 152 344 158 400 170 V196 H0Z" fill="#23613d" opacity=".85"/>
  <rect y="188" width="400" height="52" fill="#0f2918"/>
  <g stroke="#e8dfc0" stroke-linecap="round" opacity=".5"><path d="M222 196 H296" stroke-width="1.6"/><path d="M236 204 H284" stroke-width="1.3"/><path d="M246 212 H274" stroke-width="1"/><path d="M40 208 H92 M318 222 H372 M120 226 H170" stroke-width=".8" opacity=".6"/></g>
  <g fill="${dark}">
    <path d="M0 122 C28 114 60 120 86 142 L98 190 H0Z"/><path d="M400 112 C362 106 332 118 312 142 L300 190 H400Z"/>
    <path d="M172 190 L182 154 C194 144 214 144 226 154 L236 190Z"/>
    ${firs([8, 20, 33, 47, 60, 72], (x) => 122 + Math.max(0, x - 30) * 0.32)}${firs([392, 380, 367, 353, 340, 327], (x) => 112 + Math.max(0, 372 - x) * 0.5)}${firs([192, 204, 216], () => 148)}
  </g>
  <g stroke="${dark}" fill="none" stroke-linecap="round">
    <path d="M84 139 H314" stroke-width="3.2"/><path d="M84 134.5 H314" stroke-width=".9"/>
    ${span([96, 176], [140, 128], [184, 156], 139, 9)}${span([224, 156], [266, 128], [304, 176], 139, 9)}
    <path d="M184 139 V156 M224 139 V156 M204 139 V148" stroke-width="1.6"/>
  </g></svg>`;
}
