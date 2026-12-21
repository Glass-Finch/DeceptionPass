/**
 * The deck: a passphrase made by answering odd questions instead of staring at an empty box.
 * You pick DRAW cards, in an order, and answer each. The passphrase is the answers, in order.
 * Answers are folded to lowercase with spaces tidied, so Caps Lock and a stray space never lock anyone out.
 * Nothing here is secret. The cards and which ones you drew are only a reminder; the answers are the key.
 */
export const DRAW = 5;
export const MIN_ANSWER = 5;
export const MIN_TOTAL = 40;
/** At least this many of the drawn cards must be ones whose answer is made up on the spot. */
export const MIN_INVENTED = 3;

export const CARDS: readonly string[] = [
  'Your first kiss. Not who. What it tasted like.',
  'The lie you told as a kid that you would still defend in court.',
  'A smell that could walk you into a kitchen that no longer exists.',
  'What you would shout to scare off a bear who knows your business.',
  'The stuffed animal or toy that knew too much. Its full legal name.',
  'A food you were wrong about for years, and the year you admitted it.',
  'The worst haircut of your life and who is to blame.',
  'Something you stole. Small counts. Especially small.',
  'The song you would be mortified to be caught crying to.',
  'What your teenage self had taped, pinned or scratched on a wall.',
  'The name you would have picked for yourself at seven.',
  'A sentence a grown-up said that you never got over.',
  'The thing you broke and let somebody else take the fall for.',
  'Your first crush on someone who was not real. Cartoons count.',
  'Where you hid when you did not want to be found.',
  'The dumbest injury you have ever given yourself.',
  'What the moon owes you, in exact terms.',
  'A word you said wrong for years, spelled the way you said it.',
  'The teacher who had it out for you, and the crime.',
  'What is buried in the yard. Any yard.',
  'The outfit you believed made you invincible.',
  'A rule from the house you grew up in that made no sense.',
  'The first thing you ever bought with your own money.',
  'What you would name a boat if nobody could stop you.',
  // From here on every card is answered by making something up. Nobody who has lived with you can know these.
  'The name of the horse you do not own, and its worst habit.',
  'What the crows are saying about you, word for word.',
  'The title of the country song about your left shoe.',
  'What you would whisper to a vending machine to make it love you.',
  'The law you would pass first as queen of a very small island.',
  'What the ghost in your microwave wants, exactly.',
  'Your wrestling name and your finishing move.',
  'The sandwich you would name after your worst enemy, and what is in it.',
  'What you told the ocean the last time it asked.',
  'The secret ingredient in a soup nobody should eat.',
  'What your shadow does when you are not looking.',
  'The first line of the apology the raccoons owe you.',
];
/** Cards whose answers come out of your head, not out of your life. */
export const INVENTED: ReadonlySet<number> = new Set([3, 16, 19, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
/** Why a draw will not do when making a vault, or null when it will. */
export function thinDraw(draw: readonly number[]): string | null {
  if (draw.length !== DRAW) return `Pick ${DRAW - draw.length} more`;
  const made = draw.filter((c) => INVENTED.has(c)).length;
  return made < MIN_INVENTED ? `Swap in ${MIN_INVENTED - made} more starred card${MIN_INVENTED - made > 1 ? 's' : ''}` : null;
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
