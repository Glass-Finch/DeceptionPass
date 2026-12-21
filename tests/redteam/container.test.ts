/**
 * Red-team 3: the two-vault container. Each test is an attack that has to fail.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { blake3 } from '@noble/hashes/blake3';
import { te } from '../../src/core/bytes';
import { SIZE, SLOT, createContainer, unlock, saveSlot, openWithDk, rewrapSlot, kdfOf } from '../../src/core/container';
import { KDF_LADDER, type KdfFn } from '../../src/core/keyring';
import { split, combine } from '../../src/core/shamir';

// Argon2 is the same on every path and takes seconds, so the tests swap it for a hash and
// measure everything that comes after it, which is where a difference could hide.
const fast: KdfFn = async (pass, salt) => blake3(te.encode(pass), { key: blake3(salt) });
const o = { kdf: fast };
const K = KDF_LADDER[2];
const A = 'the lemon fell in the cornfield', B = 'grandma kept bees behind the gas station';
type S = { notes: string[] };
const big: S = { notes: Array.from({ length: 200 }, (_, i) => `receipt ${i}: caseworker missed the records deadline, ref ${i * 7919}`) };
const small: S = { notes: ['buy stamps', 'call the dentist', 'oil change', 'return library books', 'water the fern'] };

let single: Uint8Array, dual: Uint8Array, noise: Uint8Array;
beforeAll(async () => {
  single = (await createContainer([{ pass: A, state: { notes: ['one receipt'] } }], K, o)).blob;
  dual = (await createContainer([{ pass: A, state: big }, { pass: B, state: small }], K, o)).blob;
  noise = new Uint8Array(SIZE); for (let i = 0; i < SIZE; i += 65536) crypto.getRandomValues(noise.subarray(i, i + 65536));
});

const chi2 = (u: Uint8Array) => { const c = new Uint32Array(256); for (const b of u) c[b]++; const e = u.length / 256; let x = 0; for (const n of c) x += (n - e) ** 2 / e; return x; };

describe('red-team: container forensics', () => {
  it('one vault, two vaults and pure noise are the same size to the byte', () => {
    expect(single.length).toBe(SIZE); expect(dual.length).toBe(SIZE); expect(noise.length).toBe(SIZE);
  });
  it('adding 200 receipts does not move the size by one byte', async () => {
    const u = await unlock<S>(single, A, o);
    expect((await saveSlot(single, u.slot, u.ring, big)).length).toBe(SIZE);
  });
  it('every 4 KiB block of every container passes the same uniformity test as noise', () => {
    // chi-squared, 255 degrees of freedom: mean 255, sd about 22.6. 420 is over seven sd out.
    for (const [name, blob] of [['single', single], ['dual', dual], ['noise', noise]] as const) {
      let worst = 0; for (let i = 0; i < SIZE; i += 4096) worst = Math.max(worst, chi2(blob.subarray(i, i + 4096)));
      expect(worst, name).toBeLessThan(420);
    }
  });
  it('a used half and an unused half are statistically alike', () => {
    const half = (b: Uint8Array, i: number) => b.subarray(136 + i * SLOT, 136 + (i + 1) * SLOT);
    for (const h of [half(single, 0), half(single, 1), half(dual, 0), half(dual, 1), half(noise, 0)]) expect(chi2(h)).toBeLessThan(360);
  });
  it('there is no magic number: no two containers share a prefix, and no readable text', () => {
    expect(Buffer.from(single.subarray(0, 8)).equals(Buffer.from(dual.subarray(0, 8)))).toBe(false);
    // (Random bytes spell short words by chance, so this looks for our own strings, not for any letters.)
    for (const blob of [single, dual]) expect(/sp:v2|DPDUAL|receipt|stamps|caseworker|notes/.test(Buffer.from(blob).toString('latin1'))).toBe(false);
  });
  it('the strength field cannot be told from noise: every possible first byte is valid', () => {
    const seen = [0, 0, 0];
    for (let i = 0; i < 3000; i++) { const x = crypto.getRandomValues(new Uint8Array(16)); const k = kdfOf(x); expect(KDF_LADDER).toContain(k); seen[KDF_LADDER.indexOf(k)]++; }
    for (const n of seen) expect(n).toBeGreaterThan(850);   // each third, give or take: nothing to tell a real salt from noise
    expect(kdfOf(single)).toEqual(K);
  });
  it('which slot a vault lands in is a coin flip', async () => {
    const seen = new Set<number>();
    for (let i = 0; i < 24 && seen.size < 2; i++) seen.add((await createContainer([{ pass: A, state: small }], K, o)).opened[0].slot);
    expect(seen.size).toBe(2);
  });
});

describe('red-team: unlock does the same work on every path', () => {
  const cases = (): [string, Uint8Array, string][] => [
    ['two vaults, first phrase', dual, A], ['two vaults, second phrase', dual, B], ['two vaults, wrong phrase', dual, 'not a phrase anyone set'],
    ['one vault, right phrase', single, A], ['one vault, wrong phrase', single, 'not a phrase anyone set'], ['pure noise', noise, A],
  ];
  it('same decrypt calls, same sizes, same order', async () => {
    const shapes: string[] = [];
    for (const [, blob, pass] of cases()) {
      const spy = vi.spyOn(crypto.subtle, 'decrypt'); 
      await unlock(blob, pass, o).catch(() => null);
      shapes.push(spy.mock.calls.map((c) => (c[2] as Uint8Array).byteLength).join(','));
      spy.mockRestore();
    }
    expect(new Set(shapes).size).toBe(1);
    expect(shapes[0]).toBe(`48,48,${SLOT - 12}`);
  });
  it('stopwatch: the timing of each path overlaps the others', async () => {
    const med = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
    const times: Record<string, number> = {};
    for (const [name, blob, pass] of cases()) await unlock(blob, pass, o).catch(() => null);   // warm up
    for (const [name, blob, pass] of cases()) {
      const t: number[] = [];
      for (let i = 0; i < 25; i++) { const t0 = performance.now(); await unlock(blob, pass, o).catch(() => null); t.push(performance.now() - t0); }
      times[name] = med(t);
    }
    // Whether a second vault exists must not show: compare like with like.
    const pairs: [string, string][] = [['two vaults, first phrase', 'one vault, right phrase'], ['two vaults, second phrase', 'one vault, right phrase'],
      ['two vaults, wrong phrase', 'one vault, wrong phrase'], ['two vaults, wrong phrase', 'pure noise']];
    for (const [x, y] of pairs) expect(Math.abs(times[x] - times[y]), `${x} vs ${y}: ${JSON.stringify(times)}`).toBeLessThan(Math.max(4, 0.5 * Math.max(times[x], times[y])));
    console.info('unlock medians after the KDF, ms:', Object.fromEntries(Object.entries(times).map(([k, v]) => [k, +v.toFixed(2)])));
  });
});

describe('red-team: the two vaults cannot see or hurt each other', () => {
  it('opening one gives nothing from the other', async () => {
    const b = await unlock<S>(dual, B, o);
    const everything = JSON.stringify(b.state) + Buffer.from(b.ring.dk).toString('hex');
    expect(everything).not.toMatch(/receipt|caseworker/);
    const a = await unlock<S>(dual, A, o);
    expect(a.slot).not.toBe(b.slot);
    expect(Buffer.from(a.ring.dk).equals(Buffer.from(b.ring.dk))).toBe(false);
    expect(JSON.stringify(a.state)).not.toMatch(/stamps|dentist/);
  });
  it('ten saves in one vault leave the other byte-for-byte untouched and still openable', async () => {
    const a0 = await unlock<S>(dual, A, o); const b = await unlock<S>(dual, B, o);
    const other = (blob: Uint8Array) => Buffer.from(blob.subarray(136 + a0.slot * SLOT, 136 + (a0.slot + 1) * SLOT));
    const hdrs = (blob: Uint8Array) => Buffer.from(blob.subarray(0, 136));
    let blob = dual; const before = other(dual);
    for (let i = 0; i < 10; i++) blob = await saveSlot(blob, b.slot, b.ring, { notes: [...small.notes, `tick ${i}`] });
    expect(other(blob).equals(before)).toBe(true);
    expect(hdrs(blob).equals(hdrs(dual))).toBe(true);
    expect(blob.length).toBe(SIZE);
    expect((await unlock<S>(blob, A, o)).state.notes.length).toBe(200);
    expect((await unlock<S>(blob, B, o)).state.notes.at(-1)).toBe('tick 9');
  });
  it('one vault cannot be opened with the other one\'s shards mixed in', async () => {
    const a = await unlock<S>(dual, A, o); const b = await unlock<S>(dual, B, o);
    const sa = split(a.ring.dk, 5, 3), sb = split(b.ring.dk, 5, 3);
    await expect(openWithDk(dual, combine([sa[0], sa[1], sb[2]]))).rejects.toThrow();
    expect((await openWithDk<S>(dual, combine(sb.slice(1, 4)))).state.notes[0]).toBe('buy stamps');
  });
});

describe('container: ordinary use', () => {
  it('refuses the same passphrase twice', async () => {
    await expect(createContainer([{ pass: A, state: small }, { pass: A, state: small }], K, o)).rejects.toThrow(/different/);
  });
  it('shards rebuild a vault and a new passphrase replaces the old one, without touching the other vault', async () => {
    const a = await unlock<S>(dual, A, o);
    const back = await openWithDk<S>(dual, combine(split(a.ring.dk, 5, 3).slice(2)));
    expect(back.slot).toBe(a.slot); expect(back.state.notes.length).toBe(200);
    const re = await rewrapSlot(dual, back.slot, back.ring.dk, 'a brand new phrase entirely', o);
    expect((await unlock<S>(re, 'a brand new phrase entirely', o)).state.notes.length).toBe(200);
    await expect(unlock(re, A, o)).rejects.toThrow();
    expect((await unlock<S>(re, B, o)).state.notes.length).toBe(5);
  });
  it('a header or slot lifted from another container, or moved to the other position, does not open', async () => {
    const other = (await createContainer([{ pass: A, state: small }], K, o)).blob;
    const a = await unlock<S>(single, A, o);
    const spliced = other.slice(); spliced.set(single.subarray(16, 136), 16); spliced.set(single.subarray(136), 136);   // single's headers and slots under other's salt
    await expect(unlock(spliced, A, o)).rejects.toThrow();
    const swapped = single.slice(); swapped.set(single.subarray(16, 76), 76); swapped.set(single.subarray(76, 136), 16);
    swapped.set(single.subarray(136, 136 + SLOT), 136 + SLOT); swapped.set(single.subarray(136 + SLOT), 136);
    await expect(unlock(swapped, A, o)).rejects.toThrow();
    expect(a.state.notes[0]).toBe('one receipt');
  });
  it('says so when a vault is full instead of corrupting it', async () => {
    const u = await unlock<S>(single, A, o);
    const huge = { notes: [Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString('base64').repeat(40)] };
    for (let i = 0; i < 40; i++) huge.notes.push(Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString('base64'));
    await expect(saveSlot(single, u.slot, u.ring, huge)).rejects.toThrow(/full/);
  });
  it('refuses a key strength that is not on the ladder instead of spinning forever', async () => {
    await expect(createContainer([{ pass: A, state: small }], { m: 1234, t: 1, p: 1 }, o)).rejects.toThrow(/unknown key strength/);
  });
  it('works with real Argon2 end to end', async () => {
    const { blob } = await createContainer([{ pass: A, state: small }], { m: 19456, t: 2, p: 1 });
    expect((await unlock<S>(blob, A)).state.notes.length).toBe(5);
    await expect(unlock(blob, B)).rejects.toThrow();
  }, 60000);
});
