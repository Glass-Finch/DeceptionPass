/**
 * The deck: a passphrase made by answering questions about your own life instead of staring at an empty box.
 * You pick DRAW cards, in an order, and answer each. The passphrase is the answers, in order.
 * Answers are folded to lowercase with spaces tidied, so Caps Lock and a stray space never lock anyone out.
 * Nothing here is secret. The cards and which ones you drew are only a reminder; the answers are the key.
 */
export const DRAW = 5;
export const MIN_ANSWER = 5;
export const MIN_TOTAL = 40;

/**
 * Every card asks for a real memory, and for the part of it that only the person who was there carries:
 * a taste, a smell, a colour, what was in your hands. People keep feelings and senses for decades and lose
 * made-up answers within weeks, so nothing here asks anyone to invent.
 */
export const CARDS: readonly string[] = [
  'Your first kiss. Not who. What it tasted like.',
  'The smell of a kitchen you can never stand in again.',
  'The first song you ever cried to, and where you were sitting.',
  'What you were wearing the first time you felt like yourself.',
  'The toy that knew too much. Its full legal name.',
  'The lie you told as a kid that you would still defend in court.',
  'The first thing you stole. Small counts. Especially small.',
  'Where you hid when you did not want to be found.',
  'The sentence a grown-up said that you never got over.',
  'The worst haircut of your life, and who is to blame.',
  'The first place you ever felt safe, and what the floor was like.',
  'What you ate the day everything changed.',
  'Your first crush who was not real. Cartoons count.',
  'The dumbest injury you ever gave yourself, and the object involved.',
  'A word you said wrong for years, spelled how you said it.',
  'The first thing you bought with your own money.',
  'What was on your wall at fourteen.',
  'The teacher who had it out for you, and the crime.',
  'The dream you still remember from when you were small.',
  'The kindest thing a stranger ever did for you, in three words.',
  'What you were holding when you got the worst news.',
  'The name you would have picked for yourself at seven.',
  'The pet, real or only wished for, you still think about.',
  'The moment you knew you would be fine. What colour was the room?',
];
/** Why a draw will not do, or null when it will. */
export function thinDraw(draw: readonly number[]): string | null {
  return draw.length === DRAW ? null : `Pick ${DRAW - draw.length} more`;
}

/** Lowercase, compatibility-folded, outer space trimmed, inner runs of space made one. */
export const fold = (s: string): string => s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');

/** The passphrase a set of answers makes. Order matters. */
export const phraseFrom = (answers: readonly string[]): string => answers.map(fold).join(' / ');

/** Why a set of answers will not do, or null when it will. */
export function weakness(answers: readonly string[]): string | null {
  const a = answers.map(fold);
  if (a.length !== DRAW) return `Answer all ${DRAW} cards.`;
  if (a.some((x) => x.includes('/'))) return 'Leave slashes out of your answers.';
  if (a.some((x) => x.length < MIN_ANSWER)) return 'One of those answers is too short to count. Give it a few more letters.';
  if (new Set(a).size !== a.length) return 'Two cards have the same answer. Make them different.';
  if (a.join('').length < MIN_TOTAL) return 'Say a little more. Whole thoughts beat single words.';
  return null;
}

/** The drawn cards are kept as plain card numbers, nothing else. */
export const packDraw = (draw: readonly number[]): Uint8Array => Uint8Array.from(draw);
export function unpackDraw(v: unknown): number[] | null {
  if (!(v instanceof Uint8Array) || v.length !== DRAW) return null;
  const d = [...v];
  return d.every((i) => i < CARDS.length) && new Set(d).size === DRAW ? d : null;
}

/** Why a freehand passphrase will not do, or null when it will. Takes the folded phrase. */
export function thin(phrase: string): string | null {
  if (phrase.length < 16) return 'Make it longer: a whole phrase, not a word.';
  if (phrase.split(' ').length < 3) return 'Use at least three words.';
  if (new Set(phrase.replace(/ /g, '')).size < 8) return 'That repeats itself too much. Use more different letters.';
  return null;
}
