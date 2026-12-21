/**
 * The Kenny drill (Gemini's module, merged). Practise dying and coming back before the day
 * it matters. Nothing here can touch a real vault: the practice key lives only in memory
 * and its shards are marked practice. The real-shard check rebuilds the key in memory,
 * tries it against the container, and writes nothing.
 */
import { rand } from './bytes';
import { split, combine, encodeShare, decodeShare, type Share } from './shamir';
import { ringFromDk, dkCheck } from './keyring';
import { seal, open } from './envelope';
import { openWithDk } from './container';

export interface KennySession { check: string; sealedProof: Uint8Array; k: number; shards: string[] }
export type DrillResult = { ok: true; msg: string } | { ok: false; reason: string };

export async function startKennyDrill(n = 5, k = 3): Promise<KennySession> {
  const dk = rand(32);
  const ring = await ringFromDk(dk);
  const sealedProof = await seal(ring.sealKey, 'kenny:v1', { msg: 'You killed Kenny and brought him back. Your hands know how.' });
  const shards = split(dk, n, k).map((s) => 'practice:' + encodeShare(s));
  const check = dkCheck(dk);
  dk.fill(0);
  return { check, sealedProof, k, shards };
}
export async function attemptKennyResurrection(session: KennySession, pasted: string): Promise<DrillResult> {
  const lines = pasted.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return { ok: false, reason: 'Paste some practice shards.' };
  const parsed: Share[] = [];
  for (const l of lines) {
    if (!l.startsWith('practice:')) return { ok: false, reason: 'Use the practice lines here, never your real ones.' };
    const s = decodeShare(l.slice('practice:'.length));
    if (!s) return { ok: false, reason: 'One of those lines is damaged.' };
    parsed.push(s);
  }
  if (parsed.length < session.k) return { ok: false, reason: `Correctly refused: ${parsed.length} of ${session.k}. Now paste ${session.k}.` };
  try {
    const dk = combine(parsed.slice(0, session.k));
    if (dkCheck(dk) !== session.check) return { ok: false, reason: "Those rebuilt a key, but not this drill's key." };
    const got = await open<{ msg: string }>((await ringFromDk(dk)).sealKey, 'kenny:v1', session.sealedProof);
    return { ok: true, msg: got.msg };
  } catch (e) { return { ok: false, reason: e instanceof Error ? e.message : 'Could not rebuild.' }; }
}
/** Proves real, already-handed-out shards still open this container. Read-only. */
export async function dryRunRealShards(blob: Uint8Array, pasted: string): Promise<{ ok: boolean; reason: string }> {
  const parsed = pasted.split('\n').map((s) => s.trim()).filter(Boolean).map(decodeShare);
  if (!parsed.length || parsed.some((p) => !p)) return { ok: false, reason: "One of those lines isn't a shard." };
  try {
    const sh = parsed as Share[]; const dk = combine(sh.slice(0, sh[0].k));
    try { await openWithDk(blob, dk); return { ok: true, reason: `These ${sh[0].k} shards open a vault in this file. Nothing was written.` }; }
    catch { return { ok: false, reason: 'These shards do NOT open a vault in this file. Cut fresh ones before you rely on them.' }; }
    finally { dk.fill(0); }
  } catch (e) { return { ok: false, reason: e instanceof Error ? e.message : 'Could not rebuild.' }; }
}
