import { describe, it, expect } from 'vitest';
import { blake3 } from '@noble/hashes/blake3';
import { te } from '../src/core/bytes';
import { startKennyDrill, attemptKennyResurrection, dryRunRealShards } from '../src/core/kenny';
import { createContainer, unlock } from '../src/core/container';
import { KDF_LADDER, type KdfFn } from '../src/core/keyring';
import { split, encodeShare } from '../src/core/shamir';
import { TRIAGE, TRIAGE_IDS } from '../src/ui/triage';

const fast: KdfFn = async (pass, salt) => blake3(te.encode(pass), { key: blake3(salt) });

describe('practice drill', () => {
  it('refuses too few, refuses real-looking lines, succeeds with enough', async () => {
    const d = await startKennyDrill(5, 3);
    expect(d.shards.every((s) => s.startsWith('practice:'))).toBe(true);
    expect((await attemptKennyResurrection(d, d.shards.slice(0, 2).join('\n'))).ok).toBe(false);
    expect((await attemptKennyResurrection(d, d.shards[0].slice('practice:'.length))).ok).toBe(false);
    expect((await attemptKennyResurrection(d, [d.shards[4], d.shards[0], d.shards[2]].join('\n'))).ok).toBe(true);
    const other = await startKennyDrill(5, 3);
    expect((await attemptKennyResurrection(d, other.shards.slice(0, 3).join('\n'))).ok).toBe(false);
  });
  it('checks real shards against the container and changes nothing', async () => {
    const { blob, opened } = await createContainer([{ pass: 'the lemon fell in the cornfield', state: { a: 1 } }], KDF_LADDER[2], { kdf: fast });
    const before = Buffer.from(blob);
    const lines = split(opened[0].ring.dk, 5, 3).map(encodeShare);
    expect((await dryRunRealShards(blob, lines.slice(1, 4).join('\n'))).ok).toBe(true);
    const stranger = split(crypto.getRandomValues(new Uint8Array(32)), 5, 3).map(encodeShare);
    expect((await dryRunRealShards(blob, stranger.slice(0, 3).join('\n'))).ok).toBe(false);
    expect((await dryRunRealShards(blob, 'not a shard')).ok).toBe(false);
    expect(Buffer.from(blob).equals(before)).toBe(true);
    expect((await unlock<{ a: number }>(blob, 'the lemon fell in the cornfield', { kdf: fast })).state.a).toBe(1);
  });
});
describe('triage list', () => {
  it('covers the leaks that matter and every item says where to look', () => {
    expect(new Set(TRIAGE_IDS).size).toBe(TRIAGE_IDS.length);
    for (const need of ['findmy', 'car', 'plan', 'photos', 'keyboard', 'downloads', 'second', 'shards', 'stalkerware']) expect(TRIAGE_IDS).toContain(need);
    for (const g of TRIAGE) for (const i of g.items) { expect(i.t.length).toBeGreaterThan(10); expect(i.why.length).toBeGreaterThan(20); expect(i.where.length).toBeGreaterThan(10); }
  });
});
