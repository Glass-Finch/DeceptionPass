/**
 * Red-team 2: what does a stranger see in DevTools before the knock?
 * Builds the real app, then checks (a) everything the browser loads before the cover is
 * opened, (b) every emitted file name, (c) storage / lock / database names, (d) source maps.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const OUT = join(process.cwd(), 'dist-redteam');
const FORBIDDEN = /deception|duress|shamir|ledger|\bward\b|DPSHARD|sqlite|opfs|blueprint|stego|::open/i;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
const rel = (p: string) => p.slice(OUT.length + 1);
let all: string[] = [];
const text = (p: string) => readFileSync(p, 'utf8');
const isText = (p: string) => /\.(js|css|html|json|map|mjs)$/.test(p);

/** Files the browser fetches before anyone types the knock: index.html and its static imports. */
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
  it('the page that loads first is a notepad: nothing it fetches names this tool', () => {
    const bad: string[] = [];
    for (const f of entryClosure()) { const m = text(f).match(FORBIDDEN); if (m) bad.push(`${rel(f)} → "${m[0]}"`); }
    expect(bad).toEqual([]);
  });

  it('no artwork or typeface is fetched before the knock, and what ships carries no metadata', () => {
    const early = entryClosure().filter((f) => /\.(webp|woff2)/.test(text(f))).map(rel);
    expect(early).toEqual([]);
    // walk the RIFF chunks properly: a string scan over binary can miss or invent a tag
    const chunks = (p: string) => { const b = readFileSync(p), ids: string[] = []; for (let o = 12; o + 8 <= b.length; ) { ids.push(b.toString('latin1', o, o + 4)); o += 8 + b.readUInt32LE(o + 4) + (b.readUInt32LE(o + 4) & 1); } return ids; };
    const tagged = all.filter((p) => p.endsWith('.webp')).filter((p) => chunks(p).some((id) => ['EXIF', 'XMP ', 'ICCP'].includes(id))).map(rel);
    expect(all.filter((p) => p.endsWith('.webp')).every((p) => chunks(p).length > 0)).toBe(true);
    expect(tagged).toEqual([]);
  });

  it('the title is boring', () => {
    expect(text(join(OUT, 'index.html'))).toMatch(/<title>Scratchpad<\/title>/);
  });

  it('every emitted file has an anonymous hashed name', () => {
    const bad = all.map(rel).filter((n) => n !== 'index.html' && !/^assets\/[A-Za-z0-9_-]{8}\.(js|css|wasm|webp|woff2)$/.test(n));
    expect(bad).toEqual([]);
  });

  it('no source maps ship, and nothing points at one', () => {
    const maps = all.filter((p) => p.endsWith('.map')).map(rel);
    const refs = all.filter((p) => isText(p) && /sourceMappingURL/.test(text(p))).map(rel);
    expect([...maps, ...refs]).toEqual([]);
  });

  it('lock, database, pool, backup and file names are not in any shipped file', () => {
    const names = ['deception-pass-vault', 'deception-pass-pool', 'deception-pass.sqlite3', 'deception-pass-backup', '"deception-pass"', "'deception-pass'", 'evidence.ward"; download', 'DPDUAL'];
    const bad: string[] = [];
    for (const p of all.filter(isText)) for (const n of names) if (text(p).includes(n)) bad.push(`${rel(p)} contains ${n}`);
    expect(bad).toEqual([]);
  });

  it('nothing the notes page loads holds the knock as a readable string', () => {
    // The knock is now told to the person on the splash page, which sits in the lazy chunk. A reader of that
    // chunk can find it. What must stay true: the notes page and everything it loads never spell it out.
    const bad = entryClosure().filter((p) => text(p).includes('::open')).map(rel);
    expect(bad).toEqual([]);
  });

  it('no key-derivation string names this tool: the V1 exception list is gone', () => {
    const found = new Set<string>();
    for (const p of all.filter((x) => x.endsWith('.js'))) for (const m of text(p).matchAll(/deception-pass[\w:.\/-]*/g)) found.add(m[0]);
    expect([...found]).toEqual([]);
  });
  it('ships no wasm and no worker', () => {
    expect(all.map(rel).filter((n) => /\.wasm$/.test(n))).toEqual([]);
    expect(all.filter((p) => p.endsWith('.js') && /new Worker\(/.test(text(p))).map(rel)).toEqual([]);
  });
});
