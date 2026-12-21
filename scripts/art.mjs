// Fetches Maki's own artwork from her public site repo at a pinned commit, checks each file against a
// pinned SHA-256, then shrinks it and strips all metadata. Does nothing when src/art is already there. sharp is not a project dependency.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const BASE = 'https://raw.githubusercontent.com/Glass-Finch/fl-domain-site/da0135f40f5ec1ac9c4e04fa2557dde3caabbefd/assets/images/';
const ART = [
  ['blog/mushroom_art.png', '420a3d32bedb0ca2e7e4575627e8072bef21ad9e6570383fb066e9995b2d0160', 'ink.webp', 1400, 55, true],
  ['notfrank/door-closed.png', '77806fb917f7abd469ebe73f65204da15be7a892a816e04e771b6802f93bf2d7', 'door.webp', 300, 78, false],
  ['summer_save_file_banner.png', '1f55a61df554d8afec19166539a8aea2e4d3936f02fee15e94fd8357f1322425', 'save.webp', 1000, 72, false],
];
mkdirSync('src/art', { recursive: true });
let sharp; // only loaded on a host that has to rebuild the art: `npm i --no-save sharp` first
// What the shrunk files must hash to. sharp is pinned, so the same input gives the same bytes; anything else stops the build.
const MADE = { 'ink.webp': '5b88a8aa23cd1e6aa57eb660e6e6690e01482d03672f186d9c7ba55a662eb9a3', 'door.webp': '5c214ac2d594ceda72331531c49b8557d5a240d815b1b15f6a0a695a0ca87364', 'save.webp': '2249e2a1807f6706cfe51994a91dc528d4f7ac28abfafafee485df8ac280290d' };
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
/** A file that is already there is checked too: a swapped or damaged copy stops the build. */
const present = (out, want) => { if (!existsSync('src/art/' + out)) return false; if (sha256(readFileSync('src/art/' + out)) !== want) throw new Error(`${out} is on disk but is not the pinned file`); return true; };
for (const [path, sha, out, width, quality, grey] of ART) {
  if (present(out, MADE[out])) continue;
  sharp ??= (await import('sharp')).default;
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`art: ${path} answered ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = createHash('sha256').update(buf).digest('hex');
  if (got !== sha) throw new Error(`art: ${path} does not match its pinned hash`);
  let img = sharp(buf).resize({ width });
  if (grey) img = img.greyscale();
  const made = await img.webp({ quality }).toBuffer();
  if (createHash('sha256').update(made).digest('hex') !== MADE[out]) throw new Error(`art: ${out} came out different from the pinned result`);
  writeFileSync('src/art/' + out, made);
  console.log('art:', out);
}

// Typefaces come from npm (pinned exact versions in package.json), are checked against pinned hashes, and are
// copied next to the art so the browser only ever asks this origin for them.
const FONTS = [
  ['@fontsource-variable/fraunces/files/fraunces-latin-soft-normal.woff2', 'd0bc6f52b5c65cd8c84ad662d1723ab28485731353b120f08aa58f9cf88123cb', 'fraunces.woff2'],
  ['@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', '4ba7d3d096695818fe0686be4f1e82c6b05134e18a22260336130335027462dd', 'figtree.woff2'],
  ['@fontsource/special-elite/files/special-elite-latin-400-normal.woff2', '770493d84cbb753cd0573d0f014550583138f40469d137e310d239593a1949d8', 'elite.woff2'],
];
for (const [path, sha, out] of FONTS) {
  if (present(out, sha)) continue;
  const buf = readFileSync('node_modules/' + path);
  if (createHash('sha256').update(buf).digest('hex') !== sha) throw new Error(`font: ${out} does not match its pinned hash`);
  writeFileSync('src/art/' + out, buf);
  console.log('font:', out);
}
