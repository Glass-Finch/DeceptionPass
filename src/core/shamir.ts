import { blake3 } from '@noble/hashes/blake3';
/** Shamir secret sharing over GF(256). Any k of n shares rebuild; k-1 reveal nothing. */
import { b64u, ub64u, rand } from './bytes';
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x ^= x << 1; if (x & 0x100) x ^= 0x11b; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
const div = (a: number, b: number) => (a === 0 ? 0 : EXP[(LOG[a] - LOG[b] + 255) % 255]);
export interface Share { k: number; x: number; y: Uint8Array }

export function split(secret: Uint8Array, n: number, k: number): Share[] {
  if (k < 2 || n < k || n > 255) throw new Error('need 2 <= k <= n <= 255');
  const shares: Share[] = Array.from({ length: n }, (_, i) => ({ k, x: i + 1, y: new Uint8Array(secret.length) }));
  for (let b = 0; b < secret.length; b++) {
    const coeff = new Uint8Array(k); coeff[0] = secret[b]; coeff.set(rand(k - 1), 1);
    for (let x = 1; x <= n; x++) { let y = 0; for (let i = k - 1; i >= 0; i--) y = mul(y, x) ^ coeff[i]; shares[x - 1].y[b] = y; }
  }
  return shares;
}
export function combine(shares: Share[]): Uint8Array {
  if (!shares.length) throw new Error('no shares');
  const len = shares[0].y.length, k = shares[0].k;
  if (len === 0) throw new Error('empty share');
  if (new Set(shares.map((s) => s.x)).size !== shares.length) throw new Error('duplicate share');
  for (const s of shares) {
    if (!Number.isInteger(s.x) || s.x < 1 || s.x > 255) throw new Error('share index out of range');
    if (s.y.length !== len) throw new Error('shares are different lengths');
    if (s.k !== k) throw new Error('shares come from different splits');
  }
  if (shares.length < k) throw new Error(`need ${k} shares`);
  const out = new Uint8Array(shares[0].y.length);
  for (let b = 0; b < out.length; b++) {
    let s = 0;
    for (let i = 0; i < shares.length; i++) {
      let num = 1, den = 1;
      for (let j = 0; j < shares.length; j++) if (i !== j) { num = mul(num, shares[j].x); den = mul(den, shares[i].x ^ shares[j].x); }
      s ^= mul(shares[i].y[b], div(num, den));
    }
    out[b] = s;
  }
  return out;
}
/**
 * A shard on paper is `k.x.data.check`, for example `3.1.Qk9…xY.a7Q`. No name, no brand:
 * a scrap on a nightstand does not say what it opens. The last part is a short checksum so a
 * miscopied character is caught on entry, not discovered on the day it matters.
 * Lines in the two older named formats still read.
 */
const tag = (k: number, x: number, y: Uint8Array) => b64u(blake3(y, { context: `sp:shard:${k}:${x}` }).subarray(0, 2));
export const encodeShare = (s: Share) => `${s.k}.${s.x}.${b64u(s.y)}.${tag(s.k, s.x, s.y)}`;
export function decodeShare(line: string): Share | null {
  const t = line.trim();
  const old = t.match(/^(?:DP|WARD)SHARD\/v1\/k=(\d+)\/x=(\d+)\/([A-Za-z0-9\-_]+)$/);
  if (old) return { k: +old[1], x: +old[2], y: ub64u(old[3]) };
  const m = t.match(/^(\d{1,3})\.(\d{1,3})\.([A-Za-z0-9\-_]+)\.([A-Za-z0-9\-_]{3})$/);
  if (!m) return null;
  try { const y = ub64u(m[3]); return tag(+m[1], +m[2], y) === m[4] ? { k: +m[1], x: +m[2], y } : null; } catch { return null; }
}
