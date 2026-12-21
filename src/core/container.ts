/**
 * The container: one fixed 4 MiB block that holds up to two separate vaults.
 *
 *   salt(16) | header A(60) | header B(60) | slot A | slot B          = 4,194,304 bytes, always
 *
 * Every byte is either random or AES-GCM output. There is no magic number, no version
 * field, no length, no count. A container holding one vault, one holding two, and a file of
 * random noise are the same size and look the same.
 *
 * - One passphrase opens one vault. A second passphrase, chosen at creation, opens the
 *   other. Neither vault is marked "real" or "decoy" and neither knows the other exists.
 *   Which slot each lands in is a coin flip.
 * - The Argon2 strength is not written anywhere. It is read from the salt mod 3, and the salt
 *   is drawn until that comes out right. Any 16 random bytes name some valid strength, so
 *   the field cannot be told from noise. (Masking a stored byte with a hash of the salt
 *   would not do this: anyone can undo the mask and check the byte is in range.)
 * - Unlock does the same work whatever happens: both headers are always tried, then exactly
 *   one slot-sized decryption runs, a real one on a match and a throwaway on a miss.
 * - A vault only ever rewrites its own slot. It cannot touch the other, and so it cannot
 *   destroy it or learn anything from it.
 *
 * What this does not survive: someone who copies the container twice and compares. If the
 * half they cannot open changed between copies, they know it is in use. That is true of
 * every hidden-volume design. It holds against a look, not against repeated imaging.
 */
import { deflateSync, inflateSync } from 'fflate';
import { te, td, rand, canon, concat } from './bytes';
import { KDF_LADDER, argon, aes, derive, ringFromDk, type KdfFn, type KdfParams, type Keyring } from './keyring';

export const SIZE = 4 * 1024 * 1024;
const SALT = 16, HDR = 60;                       // header = iv(12) + wrapped DK(32) + tag(16)
export const SLOT = (SIZE - SALT - 2 * HDR) / 2; // 2,097,084
const PLAIN = SLOT - 28;                         // slot = iv(12) + ciphertext + tag(16)
/** Each header and slot is bound to its own position and to this container's salt, so a piece cannot be lifted into another file or the other slot. */
const aadH = (blob: Uint8Array, i: number) => concat(te.encode('sp:v2:h' + i), blob.subarray(0, SALT));
const aadP = (blob: Uint8Array, i: number) => concat(te.encode('sp:v2:p' + i), blob.subarray(0, SALT));
/** Sum of all sixteen salt bytes. 256 leaves remainder 1 when divided by 3, so this is the whole 128-bit salt mod 3: uniform to within 2^-128. */
const rungOf = (salt: Uint8Array) => salt.subarray(0, SALT).reduce((a, b) => a + b, 0) % KDF_LADDER.length;
const hdrAt = (i: number) => SALT + i * HDR;
const slotAt = (i: number) => SALT + 2 * HDR + i * SLOT;

export interface Opened<T> { slot: 0 | 1; ring: Keyring; state: T }
export interface Opts { onProgress?: (f: number) => void; kdf?: KdfFn }
export const isContainer = (b: Uint8Array | null | undefined): b is Uint8Array => !!b && b.length === SIZE;
export const kdfOf = (blob: Uint8Array): KdfParams => KDF_LADDER[rungOf(blob)];

function saltFor(rung: number): Uint8Array { for (;;) { const s = rand(SALT); if (rungOf(s) === rung) return s; } }
async function kekOf(pass: string, salt: Uint8Array, k: KdfParams, o: Opts) {
  return aes(derive(await (o.kdf ?? argon)(pass, salt, k, o.onProgress), 'sp:v2:kek'));
}
async function gcm(dir: 'encrypt' | 'decrypt', key: CryptoKey, iv: Uint8Array, aad: Uint8Array, data: Uint8Array) {
  return new Uint8Array(await crypto.subtle[dir]({ name: 'AES-GCM', iv, additionalData: aad }, key, data));
}
async function wrap(kek: CryptoKey, dk: Uint8Array, aad: Uint8Array): Promise<Uint8Array> {
  const iv = rand(12); const out = new Uint8Array(HDR); out.set(iv); out.set(await gcm('encrypt', kek, iv, aad, dk), 12); return out;
}
async function packSlot(ring: Keyring, state: unknown, aad: Uint8Array): Promise<Uint8Array> {
  const z = deflateSync(te.encode(canon(state)), { level: 6 });
  if (z.length + 4 > PLAIN) throw new Error('This vault is full. Export and prune before adding more.');
  const plain = new Uint8Array(PLAIN); new DataView(plain.buffer).setUint32(0, z.length, false); plain.set(z, 4);
  const iv = rand(12); const out = new Uint8Array(SLOT); out.set(iv); out.set(await gcm('encrypt', ring.sealKey, iv, aad, plain), 12);
  plain.fill(0);
  return out;
}
async function unpackSlot<T>(ring: Keyring, slot: Uint8Array, aad: Uint8Array): Promise<T> {
  const plain = await gcm('decrypt', ring.sealKey, slot.subarray(0, 12), aad, slot.subarray(12));
  const n = new DataView(plain.buffer, plain.byteOffset, 4).getUint32(0, false);
  if (n + 4 > plain.length) throw new Error('corrupt slot');
  const out = JSON.parse(td.decode(inflateSync(plain.subarray(4, 4 + n)))) as T; plain.fill(0);
  return out;
}

/** One passphrase makes one vault; two make two. The unused space is random either way. */
export async function createContainer<T>(vaults: { pass: string; state: T }[], kdf: KdfParams, o: Opts = {}): Promise<{ blob: Uint8Array; opened: Opened<T>[] }> {
  if (vaults.length < 1 || vaults.length > 2) throw new Error('one or two vaults');
  if (vaults.length === 2 && vaults[0].pass.normalize('NFKC') === vaults[1].pass.normalize('NFKC')) throw new Error('The two passphrases must be different.');
  const tries = [kdf, ...KDF_LADDER.filter((k) => k.m * k.t < kdf.m * kdf.t)];
  let last: unknown;
  for (const k of tries) {
    try {
      const rung = KDF_LADDER.findIndex((x) => x.m === k.m && x.t === k.t && x.p === k.p);
      if (rung < 0) throw new Error('unknown key strength');
      const blob = rand32(SIZE); blob.set(saltFor(rung), 0);
      const first = (rand(1)[0] & 1) as 0 | 1; const opened: Opened<T>[] = [];
      for (let v = 0; v < vaults.length; v++) {
        const slot = (v === 0 ? first : 1 - first) as 0 | 1;
        const ring = await ringFromDk(rand(32));
        blob.set(await wrap(await kekOf(vaults[v].pass, blob.subarray(0, SALT), k, o), ring.dk, aadH(blob, slot)), hdrAt(slot));
        blob.set(await packSlot(ring, vaults[v].state, aadP(blob, slot)), slotAt(slot));
        opened.push({ slot, ring, state: vaults[v].state });
      }
      return { blob, opened };
    } catch (e) { last = e; if (e instanceof Error && /different|full|unknown key strength/.test(e.message)) throw e; }
  }
  throw last;
}
/** getRandomValues takes 64 KiB at a time. */
function rand32(n: number): Uint8Array { const out = new Uint8Array(n); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(out.subarray(i, Math.min(n, i + 65536))); return out; }

/** Same work on every path: two header tries, then one slot-sized decryption. */
export async function unlock<T>(blob: Uint8Array, pass: string, o: Opts = {}): Promise<Opened<T>> {
  if (!isContainer(blob)) throw new Error('not a container');
  const kek = await kekOf(pass, blob.subarray(0, SALT), kdfOf(blob), o);
  const dks: (Uint8Array | null)[] = [];
  for (const i of [0, 1]) {
    const h = blob.subarray(hdrAt(i), hdrAt(i) + HDR);
    try { dks.push(await gcm('decrypt', kek, h.subarray(0, 12), aadH(blob, i), h.subarray(12))); } catch { dks.push(null); }
  }
  const hit = dks[0] ? 0 : dks[1] ? 1 : -1;
  if (hit < 0) {
    const s = blob.subarray(slotAt(0), slotAt(0) + SLOT);
    try { await gcm('decrypt', await aes(rand(32)), s.subarray(0, 12), aadP(blob, 0), s.subarray(12)); } catch { /* the point is the work */ }
    throw new Error('no vault opens with that');
  }
  dks[1 - hit]?.fill(0);   // only possible if one phrase was set on both; never leave the spare key lying around
  const ring = await ringFromDk(dks[hit]!);
  return { slot: hit as 0 | 1, ring, state: await unpackSlot<T>(ring, blob.subarray(slotAt(hit), slotAt(hit) + SLOT), aadP(blob, hit)) };
}
/** Shard recovery: a rebuilt DK finds its own slot by trying both. */
export async function openWithDk<T>(blob: Uint8Array, dk: Uint8Array): Promise<Opened<T>> {
  const ring = await ringFromDk(dk);
  for (const i of [0, 1] as const) { try { return { slot: i, ring, state: await unpackSlot<T>(ring, blob.subarray(slotAt(i), slotAt(i) + SLOT), aadP(blob, i)) }; } catch { /* other slot */ } }
  throw new Error("those shards don't rebuild a vault in this file");
}
/** Returns a new container with only this vault's slot rewritten. */
export async function saveSlot(blob: Uint8Array, slot: 0 | 1, ring: Keyring, state: unknown): Promise<Uint8Array> {
  const out = blob.slice(); out.set(await packSlot(ring, state, aadP(blob, slot)), slotAt(slot)); return out;
}
/** New passphrase for one vault. The salt is shared with the other slot, so it stays. */
export async function rewrapSlot(blob: Uint8Array, slot: 0 | 1, dk: Uint8Array, pass: string, o: Opts = {}): Promise<Uint8Array> {
  const out = blob.slice(); out.set(await wrap(await kekOf(pass, blob.subarray(0, SALT), kdfOf(blob), o), dk, aadH(blob, slot)), hdrAt(slot)); return out;
}
