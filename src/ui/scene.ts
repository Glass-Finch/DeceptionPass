/**
 * The pass at dusk, drawn in code so no image file ships. The bridge is the real one's
 * shape in outline: two steel arch spans meeting on Pass Island between two headlands.
 * Palette is Deception Pass's own: one indigo night climbing through rose and ember to a dawn sun,
 * and eight lanterns on the deck, one hue every 45 degrees at the same lightness and chroma (OKLCH).
 */
export const LIGHTS = ["#ffa098", "#f3ae58", "#bbc75f", "#68d7a1", "#2ad5e5", "#8ac3fd", "#c3b0fd", "#f59cd8"];
const stars = () => { let o = '', x = 7; for (let i = 0; i < 46; i++) { x = (x * 73 + 41) % 997; const y = (x * 31 + i * 17) % 118; o += `<circle cx="${(x * 0.401).toFixed(1)}" cy="${y}" r="${i % 7 ? 0.55 : 1}" opacity="${(0.35 + (i % 5) * 0.13).toFixed(2)}"/>`; } return o; };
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
  const dark = '#07051a';
  return `<svg class="scene ${kind}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c091f"/><stop offset=".38" stop-color="#241f49"/><stop offset=".6" stop-color="#39346a"/><stop offset=".74" stop-color="#db5fa1"/><stop offset=".84" stop-color="#f66e5c"/><stop offset=".92" stop-color="#fcc687"/></linearGradient></defs>
  <rect width="400" height="240" fill="url(#sky)"/>
  <g class="stars" fill="#ededfc">${stars()}</g>
  <circle class="sun" cx="258" cy="170" r="44" fill="#ffd16b"/>
  <path d="M0 178 C40 160 86 160 122 172 C156 160 196 152 236 168 C282 152 344 158 400 170 V196 H0Z" fill="#39346a" opacity=".9"/>
  <rect y="188" width="400" height="52" fill="#161332"/>
  <g class="tide" stroke="#ffd16b" stroke-linecap="round" opacity=".55"><path d="M222 196 H296" stroke-width="1.6"/><path d="M236 204 H284" stroke-width="1.3"/><path d="M246 212 H274" stroke-width="1"/><path d="M40 208 H92 M318 222 H372 M120 226 H170" stroke-width=".8" opacity=".6"/></g>
  <g fill="${dark}">
    <path d="M0 122 C28 114 60 120 86 142 L98 190 H0Z"/><path d="M400 112 C362 106 332 118 312 142 L300 190 H400Z"/>
    <path d="M172 190 L182 154 C194 144 214 144 226 154 L236 190Z"/>
    ${firs([8, 20, 33, 47, 60, 72], (x) => 122 + Math.max(0, x - 30) * 0.32)}${firs([392, 380, 367, 353, 340, 327], (x) => 112 + Math.max(0, 372 - x) * 0.5)}${firs([192, 204, 216], () => 148)}
  </g>
  <g stroke="${dark}" fill="none" stroke-linecap="round">
    <path d="M84 139 H314" stroke-width="3.2"/><path d="M84 134.5 H314" stroke-width=".9"/>
    ${span([96, 176], [140, 128], [184, 156], 139, 9)}${span([224, 156], [266, 128], [304, 176], 139, 9)}
    <path d="M184 139 V156 M224 139 V156 M204 139 V148" stroke-width="1.6"/>
  </g>
  <g class="lights">${LIGHTS.map((c, i) => `<circle cx="${104 + i * 27.4}" cy="134.5" r="2.6" fill="${c}"/>`).join('')}</g></svg>`;
}
