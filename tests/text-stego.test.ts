import { describe, it, expect } from 'vitest';
import {
  encodeStegoText, decodeStegoText, decodeFromText, selectBucket,
  type LocalLogitOracle, type TokenCandidate,
} from '../src/core/text-stego';

// Deterministic mock of a pinned local model. Same prefix -> same distribution, both
// directions, so the codec round-trips exactly (this is the "pinned quantization" the
// real cross-device path requires). Every token ends with a space and has no internal
// space, so tokenize() can rebuild the exact sequence from the published text.
const POOL = ['the ','a ','cat ','dog ','ran ','fast ','slow ','blue ','red ','sky ',
  'sea ','now ','then ','soon ','here ','gone ','cold ','warm ','dark ','lit '];
function h(s: string) { let x = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x; }
const mock: LocalLogitOracle = {
  async nextProbs(prefix: string): Promise<TokenCandidate[]> {
    const r = h(prefix); const idxs: number[] = []; let rr = r >>> 0;
    while (idxs.length < 5) { const k = rr % POOL.length; if (!idxs.includes(k)) idxs.push(k); rr = (Math.imul(rr, 1103515245) + 12345) >>> 0; }
    const t = idxs.map((k) => POOL[k]); const mode = r % 10;
    if (mode < 2) return [{ token: t[0], prob: 0.9 }, { token: t[1], prob: 0.05 }, { token: t[2], prob: 0.05 }];
    if (mode < 7) return [{ token: t[0], prob: 0.30 }, { token: t[1], prob: 0.28 }, { token: t[2], prob: 0.22 }, { token: t[3], prob: 0.18 }, { token: t[4], prob: 0.02 }];
    return [{ token: t[0], prob: 0.55 }, { token: t[1], prob: 0.40 }, { token: t[2], prob: 0.03 }, { token: t[3], prob: 0.02 }];
  },
  async tokenize(text: string): Promise<string[]> { return text.match(/\S+ /g) ?? []; },
};
const secret = new Uint8Array(32).fill(7);
const common = { oracle: mock, sharedSecret: secret, postTitle: 'Why the home team is cursed', coverPrompt: 'blog: ', maxTokens: 6000 };

describe('text-stego', () => {
  it('round-trips a shard through the token array', async () => {
    const msg = '3.2.aGVsbG8gd29ybGQgdGhpcyBpcyBhIHRlc3Qgc2hhcmQ.x7Q';
    const enc = await encodeStegoText({ ...common, plaintext: msg });
    const back = await decodeStegoText({ ...common, publishedTokens: enc.tokens });
    expect(back).toBe(msg);
  });

  it('round-trips from the published text a survivor actually holds', async () => {
    const msg = 'meet at the north library Tuesday 4pm, bring the gray bag';
    const enc = await encodeStegoText({ ...common, plaintext: msg });
    const back = await decodeFromText({ ...common, postText: enc.postText });
    expect(back).toBe(msg);
  });

  it('hides length: a 2-char and a 200-char message embed the same number of bits', async () => {
    const a = await encodeStegoText({ ...common, plaintext: 'hi' });
    const b = await encodeStegoText({ ...common, plaintext: 'x'.repeat(200) });
    expect(a.bitsEmbedded).toBe(b.bitsEmbedded);
  });

  it('a wrong key or title cannot open the post', async () => {
    const enc = await encodeStegoText({ ...common, plaintext: 'top secret' });
    await expect(decodeStegoText({ ...common, postTitle: 'a different title', publishedTokens: enc.tokens })).rejects.toThrow();
    await expect(decodeStegoText({ ...common, sharedSecret: new Uint8Array(32).fill(9), publishedTokens: enc.tokens })).rejects.toThrow();
  });

  it('an ordinary post with no cargo fails to decrypt, never returns garbage', async () => {
    // generate plain prose by walking top tokens, no embedding
    let text = '', prefix = common.coverPrompt;
    for (let i = 0; i < 2500; i++) { const c = await mock.nextProbs(prefix); const top = [...c].sort((x, y) => y.prob - x.prob)[0].token; text += top; prefix += top; }
    await expect(decodeFromText({ ...common, postText: text })).rejects.toThrow();
  });

  it('a reformatted copy is rejected rather than silently wrong', async () => {
    const enc = await encodeStegoText({ ...common, plaintext: 'hello' });
    await expect(decodeFromText({ ...common, postText: enc.postText.replace(/ /g, '  ') })).rejects.toThrow(/re-tokenize/);
  });

  it('bucket indices survive a near-tie swap (lexicographic ordering)', () => {
    const base = selectBucket([{ token: 'zebra', prob: 0.31 }, { token: 'apple', prob: 0.30 }, { token: 'mango', prob: 0.02 }]);
    const swap = selectBucket([{ token: 'zebra', prob: 0.30 }, { token: 'apple', prob: 0.31 }, { token: 'mango', prob: 0.02 }]);
    expect(base).toEqual(swap);
    expect(base?.tokens).toEqual(['apple', 'zebra']);
  });
});
