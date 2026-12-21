/**
 * Red-team 2: what does a stranger see in DevTools?
 * As of 2.6.0 the app opens by name: there is no cover screen and no knock. What this test still
 * holds to: the knock is gone for good, nothing ships that leaks more than the name already does
 * (source maps, module structure, image metadata), and the files a survivor keeps or stores are
 * named neutrally so Downloads and IndexedDB do not announce the tool.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, statSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const OUT = join(process.cwd(), 'dist-redteam');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
const rel = (p: string) => p.slice(OUT.length + 1);
let all: string[] = [];
const text = (p: string) => readFileSync(p, 'utf8');
const isText = (p: string) => /\.(js|css|html|json|map|mjs)$/.test(p);

/** Files the browser fetches on first paint: index.html and its static imports, before the lazy app chunk. */
function entryClosure(): string[] {
  const seen = new Set<string>(); const queue: string[] = [join(OUT, 'index.html')];
  while (queue.length) {
    const f = queue.pop()!; if (seen.has(f) || !existsSync(f)) continue; seen.add(f);
    const s = text(f); const base = dirname(f);
    const refs: string[] = [];
    if (f.endsWith('.html')) for (const m of s.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) refs.push(m[1]);
    if (f.endsWith('.js')) for (const m of s.matchAll(/(?:from|import)\s*["'](\.[^"']+\.js)["']/g)) refs.push(m[1]);
    for (const r of refs) queue.push(normalize(join(base, r)));
  }
  return [...seen];
}

beforeAll(() => {
  rmSync(OUT, { recursive: true, force: true });
  execSync('npx vite build --outDir dist-redteam --emptyOutDir', { cwd: process.cwd(), stdio: 'pipe' });
  all = walk(OUT);
}, 180_000);
afterAll(() => rmSync(OUT, { recursive: true, force: true }));

describe('red-team: residue a stranger can read in DevTools', () => {
  it('the app opens by name: the title is Deception Pass', () => {
    expect(text(join(OUT, 'index.html'))).toMatch(/<title>Deception Pass<\/title>/);
  });

  it('the knock is gone: ::open appears in no shipped file', () => {
    const bad = all.filter(isText).filter((p) => text(p).includes('::open')).map(rel);
    expect(bad).toEqual([]);
  });

  it('no artwork or typeface is fetched on first paint, and what ships carries no metadata', () => {
    const early = entryClosure().filter((f) => /\.(webp|woff2)/.test(text(f))).map(rel);
    expect(early).toEqual([]);
    // walk the RIFF chunks properly: a string scan over binary can miss or invent a tag
    const chunks = (p: string) => { const b = readFileSync(p), ids: string[] = []; for (let o = 12; o + 8 <= b.length; ) { ids.push(b.toString('latin1', o, o + 4)); o += 8 + b.readUInt32LE(o + 4) + (b.readUInt32LE(o + 4) & 1); } return ids; };
    const tagged = all.filter((p) => p.endsWith('.webp')).filter((p) => chunks(p).some((id) => ['EXIF', 'XMP ', 'ICCP'].includes(id))).map(rel);
    expect(all.filter((p) => p.endsWith('.webp')).every((p) => chunks(p).length > 0)).toBe(true);
    expect(tagged).toEqual([]);
  });

  it('every emitted file has an anonymous hashed name, bar the crawler files that need fixed paths', () => {
    // robots.txt and sitemap.xml must sit at known root paths for crawlers; everything else is a bare hash.
    const rootFiles = new Set(['index.html', 'robots.txt', 'sitemap.xml']);
    const bad = all.map(rel).filter((n) => !rootFiles.has(n) && !/^assets\/[A-Za-z0-9_-]{8}\.(js|css|wasm|webp|woff2)$/.test(n));
    expect(bad).toEqual([]);
  });

  it('no source maps ship, and nothing points at one', () => {
    const maps = all.filter((p) => p.endsWith('.map')).map(rel);
    const refs = all.filter((p) => isText(p) && /sourceMappingURL/.test(text(p))).map(rel);
    expect([...maps, ...refs]).toEqual([]);
  });

  it('the files a survivor keeps or stores are named neutrally: Downloads and IndexedDB do not announce the tool', () => {
    const names = ['deception-pass-vault', 'deception-pass-pool', 'deception-pass.sqlite3', 'deception-pass-backup', 'deception-pass-cache', 'deception-pass-lock', 'DPDUAL'];
    const bad: string[] = [];
    for (const p of all.filter(isText)) for (const n of names) if (text(p).includes(n)) bad.push(`${rel(p)} contains ${n}`);
    expect(bad).toEqual([]);
  });

  it('ships no wasm and no worker', () => {
    expect(all.map(rel).filter((n) => /\.wasm$/.test(n))).toEqual([]);
    expect(all.filter((p) => p.endsWith('.js') && /new Worker\(/.test(text(p))).map(rel)).toEqual([]);
  });
});
