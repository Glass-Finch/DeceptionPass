import { describe, it, expect } from 'vitest';
import { CARDS, DRAW, fold, phraseFrom, weakness, thin, thinDraw, packDraw, unpackDraw } from '../src/core/deck';
import { createContainer, unlock } from '../src/core/container';

const A = ['Cherry chapstick', 'the DOG ate it', 'bleach and oranges', 'I KNOW ABOUT THE HONEY', 'Sir Reginald Beans III'];

describe('the deck', () => {
  it('has enough cards that the draw itself is worth something, and no two alike', () => {
    expect(CARDS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(CARDS).size).toBe(CARDS.length);
  });
  it('folds case and stray spaces away, so Caps Lock never locks anyone out', () => {
    expect(fold('  The   DOG ate\tit ')).toBe('the dog ate it');
    expect(phraseFrom(A)).toBe(phraseFrom(A.map((x) => `  ${x.toUpperCase()} `)));
  });
  it('folds compatibility forms the same way a second keyboard would type them', () => {
    expect(fold('ｆｕｌｌ ｗｉｄｔｈ')).toBe('full width');
  });
  it('order is part of the key', () => {
    expect(phraseFrom(A)).not.toBe(phraseFrom([A[1], A[0], ...A.slice(2)]));
  });
  it('an answer cannot smuggle itself across a card boundary unnoticed', () => {
    expect(phraseFrom(['ab', 'c', 'x', 'y', 'z'])).not.toBe(phraseFrom(['a', 'bc', 'x', 'y', 'z']));
  });
  it('refuses thin answers and says why', () => {
    expect(weakness(A)).toBeNull();
    expect(weakness(A.slice(0, 4))).toMatch(/all 5/);
    expect(weakness(['okay', ...A.slice(1)])).toMatch(/too short/);
    expect(weakness(['salt / pepper', ...A.slice(1)])).toMatch(/slashes/);
    expect(weakness([A[0], A[0].toUpperCase(), ...A.slice(2)])).toMatch(/same answer/);
    expect(weakness(['reddish', 'bluey', 'a cat', 'a dog', 'yes ok'])).toMatch(/little more/);
  });
  it('with slashes refused, two different sets of answers can never make the same passphrase', () => {
    expect(weakness(['a / b', 'ccccc', 'ddddd', 'eeeee', 'fffff'])).not.toBeNull();
  });
  it('a draw is five cards, no more rules than that', () => {
    expect(thinDraw([0, 1, 2, 4, 5])).toBeNull();
    expect(thinDraw([3, 16])).toMatch(/Pick 3 more/);
  });
  it('no card asks anyone to make something up', () => {
    expect(CARDS.length).toBe(24);
    expect(CARDS.some((q) => /you do not own|would whisper|microwave|raccoons/.test(q))).toBe(false);
  });
  it('a freehand passphrase has a floor too', () => {
    expect(thin('aaaaaaaaaaaa')).not.toBeNull();
    expect(thin('aaaa aaaa aaaa aaaa')).toMatch(/repeats/);
    expect(thin('correcthorsebattery')).toMatch(/three words/);
    expect(thin('the lemon fell in the cornfield')).toBeNull();
  });
  it('the remembered draw is five distinct card numbers and nothing else', () => {
    const d = [3, 17, 0, 9, 22];
    expect(packDraw(d).length).toBe(DRAW);
    expect(unpackDraw(packDraw(d))).toEqual(d);
    expect(unpackDraw(Uint8Array.from([1, 1, 2, 3, 4]))).toBeNull();
    expect(unpackDraw(Uint8Array.from([1, 2, 3, 4, 250]))).toBeNull();
    expect(unpackDraw('3,17,0,9,22')).toBeNull();
    expect(unpackDraw(undefined)).toBeNull();
  });
  it('answers typed in any case open the same vault; cover answers open the other one', async () => {
    const kdf = { m: 19 * 1024, t: 2, p: 1 };
    const cover = ['mint gum', 'nobody did it', 'cut grass', 'please leave bear', 'mr bear'];
    const made = await createContainer([{ pass: phraseFrom(A), state: { v: 'real' } }, { pass: phraseFrom(cover), state: { v: 'cover' } }], kdf as never);
    expect((await unlock<{ v: string }>(made.blob, phraseFrom(A.map((x) => x.toUpperCase())))).state.v).toBe('real');
    expect((await unlock<{ v: string }>(made.blob, phraseFrom(cover.map((x) => ` ${x} `)))).state.v).toBe('cover');
    await expect(unlock(made.blob, phraseFrom([...A.slice(1), A[0]]))).rejects.toThrow();
  }, 120_000);
});
