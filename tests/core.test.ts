import { describe, it, expect } from 'vitest';
import { unzipSync, strFromU8 } from 'fflate';
import { canon, rand, b64 } from '../src/core/bytes';
import { split, combine, encodeShare, decodeShare } from '../src/core/shamir';
import { makeNode, cidOf, verify, anchorRoot, ordered } from '../src/core/ledger';
import { ringFromDk, KDF_LADDER, fingerprints, zeroRing } from '../src/core/keyring';
import { seal, open } from '../src/core/envelope';
import { buildWard, sealWard, openSealedWard } from '../src/export/ward';
import { parseReading, isLocal, AI_PRESETS } from '../src/ai/provider';

const FAST = { m: 1024, t: 1, p: 1 };
const combos = <T,>(a: T[], k: number): T[][] => k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map((r) => [x, ...r]));

describe('canonical json', () => {
  it('ignores key order and drops undefined', () => {
    expect(canon({ b: 1, a: [2, { d: 1, c: 2 }], z: undefined })).toBe(canon({ a: [2, { c: 2, d: 1 }], b: 1 }));
  });
});
describe('shamir', () => {
  const secret = rand(32), shares = split(secret, 5, 3);
  it('every 3 of 5 rebuilds', () => { for (const c of combos(shares, 3)) expect(b64(combine(c))).toBe(b64(secret)); });
  it('no 2 of 5 rebuilds', () => { for (const c of combos(shares, 2)) expect(() => combine(c)).toThrow(/need 3 shares/); });
  it('round-trips through text with no name on it, catches a miscopied character, still reads old lines', () => {
    const back = shares.map((s) => decodeShare(encodeShare(s))!);
    expect(b64(combine(back.slice(1, 4)))).toBe(b64(secret));
    const line = encodeShare(shares[0]);
    expect(line).toMatch(/^3\.1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{3}$/);
    expect(line).not.toMatch(/SHARD|WARD|DP/i);
    const i = 10, typo = line.slice(0, i) + (line[i] === 'A' ? 'B' : 'A') + line.slice(i + 1);
    expect(decodeShare(typo)).toBeNull();
    expect(decodeShare(line.replace(/^3\.1\./, '3.2.'))).toBeNull();
    const y = line.split('.')[2];
    expect(decodeShare(`DPSHARD/v1/k=3/x=1/${y}`)!.x).toBe(1);
    expect(decodeShare(`WARDSHARD/v1/k=3/x=1/${y}`)!.x).toBe(1);
    expect(decodeShare('nonsense')).toBeNull();
  });
});
describe('ledger', () => {
  const a = makeNode('note', 'first', 'agency, deadline', 'main', null);
  const b = makeNode('note', 'second', '', 'main', a);
  it('chains and counts', () => { expect(b.node.parents).toEqual([a.cid]); expect(b.node.lamport).toBe(2); });
  it('same text never gives the same id', () => { expect(makeNode('note', 'first', '', 'main', null).cid).not.toBe(a.cid); });
  it('verifies clean, catches an edit, catches a lost parent', () => {
    expect(verify([a, b]).broken).toEqual([]);
    const forged = { cid: b.cid, node: { ...b.node, text: 'second, edited' } };
    expect(verify([a, forged]).broken.length).toBe(1);
    expect(verify([b]).broken[0]).toContain('lost parent');
  });
  it('root does not depend on order', () => {
    expect(anchorRoot([a.cid, b.cid])).toBe(anchorRoot([b.cid, a.cid, a.cid]));
    expect(anchorRoot([])).toBeNull();
  });
  it('orders ties by cid', () => {
    const fork = makeNode('note', 'fork', '', 'alt', a);
    const o = ordered([fork, b, a]).map((s) => s.cid);
    expect(o[0]).toBe(a.cid); expect(o.slice(1)).toEqual([b.cid, fork.cid].sort());
  });
  it('cid is recomputable from the node alone', () => { expect(cidOf(JSON.parse(canon(a.node)))).toBe(a.cid); });
});
describe('keyring', () => {
  // Passphrase unlock, wrong-phrase refusal, shard recovery and re-wrapping are tested against
  // the container in tests/redteam/container.test.ts.
  it('fingerprints never show key bytes, and a wiped ring is all zeros', async () => {
    const dk = rand(32); const hexdk = Array.from(dk, (x) => x.toString(16).padStart(2, '0')).join('');
    const ring = await ringFromDk(dk);
    const raw = [ring.blindIndexKey, ring.deviceSeed, ring.shatterSeed].map((k) => Array.from(k, (x) => x.toString(16).padStart(2, '0')).join(''));
    for (const f of fingerprints(ring)) { expect(hexdk).not.toContain(f.fp); for (const r of raw) expect(r).not.toContain(f.fp); }
    zeroRing(ring);
    for (const k of [ring.dk, ring.blindIndexKey, ring.deviceSeed, ring.shatterSeed]) expect(k.every((x) => x === 0)).toBe(true);
  });
  it('ladder is strongest first', () => { expect(KDF_LADDER[0].m).toBeGreaterThan(KDF_LADDER[2].m); });
});
describe('envelope', () => {
  it('opens under its own id and nowhere else', async () => {
    const ring = await ringFromDk(rand(32));
    const env = await seal(ring.sealKey, 'nodes:abc', { text: 'x' });
    expect(await open(ring.sealKey, 'nodes:abc', env)).toEqual({ text: 'x' });
    await expect(open(ring.sealKey, 'nodes:abd', env)).rejects.toThrow();
    env[20] ^= 1; await expect(open(ring.sealKey, 'nodes:abc', env)).rejects.toThrow();
  });
});
describe('.ward', () => {
  const a = makeNode('incident', 'He said <b>"no"</b> & left', 'x', 'main', null), b = makeNode('note', 'two', '', 'main', a);
  it('holds a recomputable dag and an escaped dossier', () => {
    const z = unzipSync(buildWard('main', [b, a]));
    const m = JSON.parse(strFromU8(z['manifest.json']));
    const lines = strFromU8(z['dag/nodes.canonical.jsonl']).split('\n').map((l) => JSON.parse(l));
    expect(lines.map((l) => l.cid)).toEqual([a.cid, b.cid]);
    for (const l of lines) expect(cidOf(l.node)).toBe(l.cid);
    expect(m.anchor_root).toBe(anchorRoot([a.cid, b.cid]));
    const html = strFromU8(z['dossier/printable-evidence-record.html']);
    expect(html).toContain('&lt;b&gt;'); expect(html).not.toContain('<b>"no"'); expect(html).toContain('self-reported');
  });
  it('same entries in any order give the same root', () => {
    const r = (x: Uint8Array) => JSON.parse(strFromU8(unzipSync(x)['manifest.json'])).anchor_root;
    expect(r(buildWard('main', [a, b], 't'))).toBe(r(buildWard('main', [b, a], 't')));
  });
  it('sealed mode round-trips and refuses the wrong phrase', async () => {
    const zip = buildWard('main', [a, b]); const sealed = await sealWard(zip, 'export phrase');
    expect(b64(await openSealedWard(sealed, 'export phrase'))).toBe(b64(zip));
    await expect(openSealedWard(sealed, 'nope')).rejects.toThrow();
  }, 30000);
});
describe('ai adapter', () => {
  const plays = [{ k: 'DARVO' }, { k: 'Triangulation' }];
  it('parses a reading, clamps, and rejects labels outside the list', () => {
    expect(parseReading('sure: {"play":"darvo","confidence":7,"quotes":["a"],"why":"w"}', plays)).toEqual({ play: 'DARVO', confidence: 1, quotes: ['a'], why: 'w' });
    expect(parseReading('{"play":"gaslighting"}', plays).play).toBe('none');
    expect(() => parseReading('no json here', plays)).toThrow();
  });
  it('knows local from remote', () => {
    expect(isLocal(AI_PRESETS['Ollama (local)'])).toBe(true); expect(isLocal(AI_PRESETS['DeepSeek Flash'])).toBe(false);
    expect(isLocal({ kind: 'openai', baseUrl: 'https://localhost.evil.com', model: '', apiKey: '' })).toBe(false);
  });
});
