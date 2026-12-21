/**
 * Keyring. A random 32-byte data key (DK) is the root of one vault. Everything in that
 * vault is sealed under subkeys of the DK, and the DK is what Shamir splits, so a vault
 * opens by passphrase OR by k shards. How the DK is wrapped under a passphrase lives in
 * container.ts.
 */
import { argon2idAsync } from '@noble/hashes/argon2';
import { blake3 } from '@noble/hashes/blake3';
import { te, hex } from './bytes';

export interface KdfParams { m: number; t: number; p: number }
export interface Keyring {
  dk: Uint8Array;                 // kept in memory while unlocked (needed to cut shards)
  sealKey: CryptoKey;             // AES-256-GCM, non-extractable
  blindIndexKey: Uint8Array;
  deviceSeed: Uint8Array;         // reserved: Ed25519 signing
  shatterSeed: Uint8Array;        // reserved: text carrier and other derived secrets
}

/** Strongest first. The last rung is the floor. */
export const KDF_LADDER: KdfParams[] = [
  { m: 65536, t: 3, p: 1 },
  { m: 32768, t: 4, p: 1 },
  { m: 19456, t: 2, p: 1 },
];
export const derive = (key: Uint8Array, context: string) => blake3(key, { context });
export type KdfFn = (pass: string, salt: Uint8Array, k: KdfParams, onProgress?: (f: number) => void) => Promise<Uint8Array>;
export const argon: KdfFn = (pass, salt, k, onProgress) =>
  argon2idAsync(te.encode(pass.normalize('NFKC')), salt, { ...k, dkLen: 32, onProgress });

/**
 * A running Argon2 pass cannot be aborted, so measure first: time a small pass,
 * extrapolate (cost scales with m*t), and take the strongest rung that fits the budget.
 */
export async function calibrate(budgetMs = 4000): Promise<KdfParams> {
  const probe = { m: 4096, t: 1, p: 1 };
  const t0 = performance.now();
  await argon('calibrate', new Uint8Array(16), probe);
  const perUnit = (performance.now() - t0) / (probe.m * probe.t);
  for (const k of KDF_LADDER) if (perUnit * k.m * k.t <= budgetMs) return k;
  return KDF_LADDER[KDF_LADDER.length - 1];
}
export const aes = (raw: Uint8Array) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function ringFromDk(dk: Uint8Array): Promise<Keyring> {
  return {
    dk,
    sealKey: await aes(derive(dk, 'sp:v2:seal')),
    blindIndexKey: derive(dk, 'sp:v2:blind-index'),
    deviceSeed: derive(dk, 'sp:v2:device'),
    shatterSeed: derive(dk, 'sp:v2:shatter'),
  };
}
/** Wipe what can be wiped. The CryptoKey is non-extractable and goes when its reference does. */
export function zeroRing(r: Keyring | null) { if (r) for (const k of [r.dk, r.blindIndexKey, r.deviceSeed, r.shatterSeed]) k.fill(0); }
/** A short tag of a DK, for the practice drill. Never stored in a vault. */
export const dkCheck = (dk: Uint8Array) => hex(derive(dk, 'sp:v2:check')).slice(0, 32);
/** Fingerprints are hashes OF the subkeys, never slices of them: safe to show or read aloud. */
export function fingerprints(r: Keyring) {
  const fp = (k: Uint8Array) => hex(derive(k, 'sp:v2:fingerprint')).slice(0, 16);
  return [
    { name: 'seal', fp: fp(derive(r.dk, 'sp:v2:seal')) },
    { name: 'blind-index', fp: fp(r.blindIndexKey) },
    { name: 'device', fp: fp(r.deviceSeed) },
    { name: 'shatter', fp: fp(r.shatterSeed) },
  ];
}
