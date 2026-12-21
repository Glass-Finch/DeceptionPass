/**
 * Linguistic steganography for Deception Pass (Gemini's module, merged and hardened).
 *
 * The job: put an encrypted payload — a recovery shard, an anchor root, a short
 * note — inside ordinary-looking published text, for the times when a plain file
 * sitting on a device would be the thing that gets someone hurt. The text reads
 * as what it looks like (a sports rant, a recipe, a movie review); the cargo is
 * AES-256-GCM, indistinguishable from noise, and a post with no cargo fails to
 * decrypt cleanly so no one can prove which posts carry anything.
 *
 * Two layers:
 *  - Layer 1 (semantic codebook): a local model writes prose hitting private
 *    themes; a holder of the same sealed guide reads the meanings back. Rides on
 *    MEANING, so it survives screenshots and reformatting — but an LLM is a loose
 *    reader, so Layer 1 is for a handful of pre-agreed COARSE signals only, never
 *    a key, a shard, or an address.
 *  - Layer 2 (token-distribution): bit-exact. The ciphertext bitstream drives the
 *    model's word choices instead of a random sample. Recovers exactly or not at all.
 *
 * Three things I fixed from the draft, because a lost shard is worse than no tool:
 *  1. Fixed-size padding. The draft embedded a variable-length body, so the amount
 *     of text carrying bits leaked how long your secret was. Payloads are now padded
 *     to a constant block before encryption — every post looks like it carries the
 *     same-sized cargo, including the decoy posts that carry nothing.
 *  2. Decode from TEXT, not tokens. The draft's decoder needed the exact token array
 *     the encoder emitted — which the person recovering the drop never has; they have
 *     the published post. decodeFromText re-tokenizes the post with the same pinned
 *     model and refuses if the re-tokenization doesn't reproduce the text.
 *  3. An encode-time self-decode gate. Token-distribution stego desyncs if the two
 *     devices' model math isn't bit-identical (different GPU, different quantization).
 *     encodeStegoText now decodes its own output before returning and THROWS if it
 *     doesn't round-trip. You can never publish a post that won't open later — the
 *     whole class of drift bugs becomes a caught error at your desk instead of a
 *     silent loss on a clean laptop in a shelter.
 *
 * Cross-device rule stays, loudly: both sides run the SAME pinned local model at the
 * SAME quantization (a deterministic CPU/WASM build of a small model is plenty — this
 * is writing blog posts, not curing cancer). The self-decode gate protects the author's
 * own machine; it cannot promise another machine with different math will agree, which
 * is exactly why the pinned model is not optional for a two-party drop.
 */
import { blake3 } from '@noble/hashes/blake3';
import { te, td, rand, concat } from './bytes';
import type { Keyring } from './keyring';

/* ---------- Layer 1: local semantic codebook (coarse signals only) ---------- */
export interface CodebookEntry {
  theme: string;   // e.g. "complaining about Seattle's red-zone playcalling"
  meaning: string; // e.g. "check backup mirror 3 for an updated shard"
}
export interface SemanticGuide {
  v: 1;
  voice: string;   // e.g. "a snarky blog post about a football team"
  entries: CodebookEntry[];
}

export function buildGuideEncodePrompt(guide: SemanticGuide, activeMeanings: string[], topic: string): string {
  const chosen = guide.entries.filter((e) => activeMeanings.includes(e.meaning));
  return `Write a natural 300-word blog post in this style: ${guide.voice}.
Topic: ${topic}.
Work these thematic points in smoothly, without sounding forced:
${chosen.map((e) => `- ${e.theme}`).join('\n')}
Output only the finished post.`;
}

export function buildGuideDecodePrompt(guide: SemanticGuide, postText: string): string {
  return `Compare this post against the private codebook and list only entries whose theme clearly appears.
Codebook:
${guide.entries.map((e, i) => `${i}: "${e.theme}" => ${e.meaning}`).join('\n')}
Reply with JSON only: {"matchedIndices": [<numbers>], "evidence": ["<short exact quotes>"]}

Post:
"""
${postText}
"""`;
}

/* ---------- Layer 2: token-distribution steganography ---------- */
export interface TokenCandidate {
  token: string;
  prob: number; // linear probability in (0, 1]
}
export interface LocalLogitOracle {
  /** Top-K next-token probabilities from a pinned local model, given the text so far. */
  nextProbs(prefix: string): Promise<TokenCandidate[]>;
  /** The SAME model's tokenizer. Lets us decode from published text, not from a token array. */
  tokenize(text: string): Promise<string[]>;
}

const MARGIN = 0.015;      // separation a chosen set needs from the next token, to resist float drift
const PAD_BLOCK = 256;     // payload is padded to this many bytes before encryption, so length never leaks
const MAX_PLAINTEXT = PAD_BLOCK - 2;

/**
 * Drift-resistant candidate set of 2 (1 bit) or 4 (2 bits), sorted lexicographically so a
 * near-tie inside the set never flips a bit. The absolute cutoffs (0.85, 0.12, 0.08) can
 * still be crossed by cross-device math — that risk is caught by the self-decode gate on
 * encode and by AES-GCM auth on decode, never by trusting the number alone.
 */
export function selectBucket(candidates: TokenCandidate[]): { bits: 1 | 2; tokens: string[] } | null {
  const sorted = [...candidates].sort((a, b) => b.prob - a.prob || (a.token < b.token ? -1 : a.token > b.token ? 1 : 0));
  if (sorted.length < 2 || sorted[0].prob > 0.85) return null; // forced grammar step: 0 bits
  if (sorted.length >= 4 && sorted[3].prob >= 0.08 && (sorted.length === 4 || sorted[3].prob - sorted[4].prob > MARGIN))
    return { bits: 2, tokens: sorted.slice(0, 4).map((c) => c.token).sort() };
  if (sorted[1].prob >= 0.12 && (sorted.length === 2 || sorted[1].prob - sorted[2].prob > MARGIN))
    return { bits: 1, tokens: sorted.slice(0, 2).map((c) => c.token).sort() };
  return null;
}

/** Symmetric BLAKE3 counter-mode mask so the encrypted block is uniformly distributed bits. */
function applyMask(data: Uint8Array, maskKey: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length), ctr = new Uint8Array(4), dv = new DataView(ctr.buffer);
  for (let off = 0, block = 0; off < data.length; off += 32, block++) {
    dv.setUint32(0, block, true);
    const pad = blake3(ctr, { key: maskKey });
    for (let i = 0; i < 32 && off + i < data.length; i++) out[off + i] = data[off + i] ^ pad[i];
  }
  return out;
}

async function deriveCarrierKeys(sharedSecret: Uint8Array, postTitle: string) {
  const t = postTitle.trim().normalize('NFKC');
  const maskKey = blake3(te.encode('dp:textstego:mask:v1:' + t), { key: sharedSecret });
  const rawAes = blake3(te.encode('dp:textstego:aes:v1:' + t), { key: sharedSecret });
  const aesKey = await crypto.subtle.importKey('raw', rawAes, 'AES-GCM', false, ['encrypt', 'decrypt']);
  rawAes.fill(0);
  return { maskKey, aesKey, aad: te.encode('dp:textstego:v1:' + t) };
}

const bytesToBits = (u: Uint8Array) => { const b: number[] = []; for (const x of u) for (let s = 7; s >= 0; s--) b.push((x >> s) & 1); return b; };
const bitsToBytes = (bits: number[]) => { const o = new Uint8Array(bits.length >> 3); for (let i = 0; i < o.length; i++) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i * 8 + j]; o[i] = v; } return o; };

/** real length in a 2-byte prefix, then the message, then zero pad to a constant block. */
function padPlaintext(pt: Uint8Array): Uint8Array {
  if (pt.length > MAX_PLAINTEXT) throw new Error(`Message too long for one post (max ${MAX_PLAINTEXT} bytes)`);
  const out = new Uint8Array(PAD_BLOCK);
  new DataView(out.buffer).setUint16(0, pt.length, false);
  out.set(pt, 2);
  return out;
}
function unpadPlaintext(padded: Uint8Array): Uint8Array {
  const n = new DataView(padded.buffer, padded.byteOffset, 2).getUint16(0, false);
  if (n > MAX_PLAINTEXT || 2 + n > padded.length) throw new Error('corrupt padding');
  return padded.subarray(2, 2 + n);
}

/** Pulls the bits a token sequence carries, replaying probabilities through the oracle. */
async function extractBits(oracle: LocalLogitOracle, coverPrompt: string, tokens: string[]): Promise<number[]> {
  const bits: number[] = [];
  let prefix = coverPrompt;
  for (const tok of tokens) {
    const bucket = selectBucket(await oracle.nextProbs(prefix));
    if (bucket) {
      const idx = bucket.tokens.indexOf(tok);
      if (idx === -1) throw new Error('token not in its own bucket — model/quantization mismatch');
      for (let j = bucket.bits - 1; j >= 0; j--) bits.push((idx >> j) & 1);
    }
    prefix += tok;
  }
  return bits;
}

async function decodeBits(sharedSecret: Uint8Array, postTitle: string, bits: number[]): Promise<string> {
  const { maskKey, aesKey, aad } = await deriveCarrierKeys(sharedSecret, postTitle);
  const need = (12 + PAD_BLOCK + 16) * 8;               // iv + padded-block ciphertext + GCM tag
  if (bits.length < need) throw new Error('not enough carried bits for a payload');
  const body = applyMask(bitsToBytes(bits.slice(0, need)), maskKey);
  const padded = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: body.subarray(0, 12), additionalData: aad }, aesKey, body.subarray(12)));
  return td.decode(unpadPlaintext(padded));
}

export interface StegoResult { tokens: string[]; postText: string; bitsEmbedded: number }

/**
 * Encrypts a short message and weaves it into prose a pinned local model generates.
 * Before returning, it decodes its own output and throws if it doesn't round-trip, so a
 * post that comes back is a post that opens.
 */
export async function encodeStegoText(params: {
  oracle: LocalLogitOracle;
  sharedSecret: Uint8Array;
  postTitle: string;
  coverPrompt: string;
  plaintext: string;
  maxTokens?: number;
}): Promise<StegoResult> {
  const { maskKey, aesKey, aad } = await deriveCarrierKeys(params.sharedSecret, params.postTitle);
  const iv = rand(12);
  const padded = padPlaintext(te.encode(params.plaintext));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, aesKey, padded));
  const bits = bytesToBits(applyMask(concat(iv, ct), maskKey));   // constant length: iv + block + tag

  const emitted: string[] = [];
  let text = '', bitPos = 0;
  const cap = params.maxTokens ?? 4000;
  for (let step = 0; step < cap; step++) {
    const cands = await params.oracle.nextProbs(params.coverPrompt + text);
    if (!cands.length) break;
    const bucket = selectBucket(cands);
    let chosen: string;
    if (!bucket || bitPos >= bits.length) {
      chosen = [...cands].sort((a, b) => b.prob - a.prob)[0].token;
      if (bitPos >= bits.length && /[.!?]\s*$/.test(chosen)) { emitted.push(chosen); text += chosen; break; }
    } else {
      let idx = 0;
      for (let j = 0; j < bucket.bits; j++) idx = (idx << 1) | (bitPos < bits.length ? bits[bitPos++] : rand(1)[0] & 1);
      chosen = bucket.tokens[idx];
    }
    emitted.push(chosen);
    text += chosen;
  }
  if (bitPos < bits.length) throw new Error(`Ran out of room before the payload fit (${bitPos}/${bits.length} bits) — try a longer post or a shorter message`);

  // The gate: this post must open, right here, or it never leaves.
  const check = await decodeBits(params.sharedSecret, params.postTitle, await extractBits(params.oracle, params.coverPrompt, emitted));
  if (check !== params.plaintext) throw new Error('self-decode failed — refusing to hand back a post that will not open');
  return { tokens: emitted, postText: text, bitsEmbedded: bits.length };
}

/** Decode from the exact tokens the encoder emitted (when you genuinely have them). */
export async function decodeStegoText(params: {
  oracle: LocalLogitOracle; sharedSecret: Uint8Array; postTitle: string; coverPrompt: string; publishedTokens: string[];
}): Promise<string> {
  return decodeBits(params.sharedSecret, params.postTitle, await extractBits(params.oracle, params.coverPrompt, params.publishedTokens));
}

/**
 * Decode from the published POST — what the person recovering a drop actually holds.
 * Re-tokenizes with the same model and refuses if the tokens don't rebuild the text,
 * so a reformatted or mangled copy fails honestly instead of returning garbage.
 */
export async function decodeFromText(params: {
  oracle: LocalLogitOracle; sharedSecret: Uint8Array; postTitle: string; coverPrompt: string; postText: string;
}): Promise<string> {
  const tokens = await params.oracle.tokenize(params.postText);
  if (tokens.join('') !== params.postText) throw new Error('this copy does not re-tokenize cleanly — it was edited, reformatted, or made by a different model');
  return decodeBits(params.sharedSecret, params.postTitle, await extractBits(params.oracle, params.coverPrompt, tokens));
}

/** A personal carrier secret from the Keyring, for backing up to your own public posts. */
export const selfCarrierSecret = (ring: Keyring) => blake3(ring.shatterSeed, { context: 'sp:v2:text-carrier' });
