// Fetches Maki's own artwork from her public site repo at a pinned commit, checks each file against a
// pinned SHA-256, then shrinks it and strips all metadata. Does nothing when src/art is already there. sharp is not a project dependency.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
const BASE = 'https://raw.githubusercontent.com/Glass-Finch/fl-domain-site/da0135f40f5ec1ac9c4e04fa2557dde3caabbefd/assets/images/';
const ART = [
  ['blog/mushroom_art.png', '420a3d32bedb0ca2e7e4575627e8072bef21ad9e6570383fb066e9995b2d0160', 'ink.webp', 1400, 55, true],
  ['notfrank/door-closed.png', '77806fb917f7abd469ebe73f65204da15be7a892a816e04e771b6802f93bf2d7', 'door.webp', 300, 78, false],
  ['summer_save_file_banner.png', '1f55a61df554d8afec19166539a8aea2e4d3936f02fee15e94fd8357f1322425', 'save.webp', 1000, 72, false],
];
mkdirSync('src/art', { recursive: true });
let sharp; // only loaded on a host that has to rebuild the art: `npm i --no-save sharp` first
for (const [path, sha, out, width, quality, grey] of ART) {
  if (existsSync('src/art/' + out)) continue;
  sharp ??= (await import('sharp')).default;
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`art: ${path} answered ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = createHash('sha256').update(buf).digest('hex');
  if (got !== sha) throw new Error(`art: ${path} does not match its pinned hash`);
  let img = sharp(buf).resize({ width });
  if (grey) img = img.greyscale();
  await img.webp({ quality }).toFile('src/art/' + out);
  console.log('art:', out);
}
