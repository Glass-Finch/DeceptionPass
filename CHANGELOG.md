# Changelog

Newest first. Each entry says what changed for the person using it, then what was checked.

## 2.2.0 (2026-12-21) The deck

**Getting in**
- Making a vault is now five question cards instead of an empty box. You pick 5 of 24 odd questions in the
  order you want to be asked; your answers, in that order, are the passphrase.
- Answers are folded to lowercase with spaces tidied before they are used, so capitals never matter.
  The same fold now applies to a passphrase typed freehand. A vault made before this still opens exactly as it was typed.
- The second vault is the same five cards answered differently ("cover answers").
- You answer twice, the second time from memory with the fields cleared. There is still no reset.
- This device remembers which five cards you drew (five small numbers beside the vault, nothing else).
  A restored backup or a new device does not know them: you pick your cards again, then answer.
- "Write my own passphrase instead" and "Type the whole passphrase instead" are still there. A card
  passphrase can also be typed as one line: `answer / answer / answer / answer / answer`.
- Rebuilding from shards clears the remembered draw, because the new passphrase is freehand.

**Look**
- Three typefaces, served from this origin only and only after the knock: Fraunces (names and headings),
  Special Elite (anything typed or sealed; it is the typewriter face from Maki's own sites), Figtree (reading).
- Fields light up along their edge in the eight lantern colours when you are typing in them.
- Stars twinkle, lanterns breathe, the tide drifts. All of it stops under "reduce motion".

**Checked**
- 76 unit and red-team tests pass (8 new for the deck, 1 new for art and fonts before the knock).
- Phone-size browser run: 0 font or art requests before the knock, 0 requests to any other origin after it;
  created with cards with the second pass typed in capitals; cover answers open the other vault; right answers in
  the wrong order are refused; a restored backup on a clean device opens after re-picking the cards.
- Not checked: a real iPhone, Safari, Firefox, Android.

## 2.1.0 (2026-12-21) Its own palette

- New palette built in OKLCH: one indigo ground on a lightness ladder; eight lantern colours at the same
  lightness and chroma, 45 degrees of hue apart; sun, dawn, ember and rose are steps on the same wheel.
- The pass is now drawn between the middle of the night and sunrise, with eight lanterns on the bridge.
- Maki's own artwork behind the knock: her ink drawing, the door, the save-file pixel art. Shrunk, stripped of
  metadata, fetched at build time from a pinned commit and checked against pinned SHA-256 hashes.
- Checked: 68 tests; nothing image-shaped is requested before the knock.

## 2.0.0 (2026-12-20) Two vaults

- One fixed-size container holding two independent vaults, the cover page and the knock, the wall-clock lock,
  shards, the practice drill, the 24-item check list, sealed exports. MIT licence.
