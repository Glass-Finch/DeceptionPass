# Changelog

Newest first. Each entry says what changed for the person using it, then what was checked.

## 2.5.2 (2026-12-21) Gemini's third review

Gemini read every card as a hostile lawyer, checked the Spanish, and found three bugs. Frank checked each claim against the code before changing anything. All three bugs were real.

- **First question, cut down.** Five big choices (street, car, door, being arrested, protest), then "Tell my people," then two drawers: "Already inside, or a special situation" and "Get ready, and reference." It was nine buttons and five links.
- **Tell my people in thirty seconds.** The message and the send button are now at the top. The phone's share sheet leads where the phone has one, because `sms:` links misbehave on some Android apps. Where, charge and four ticks sit under it; officers, injuries and the rest are in a drawer.
- **Show this to the officer.** On every walk step: one line, whole screen, black on yellow, screen kept awake. Tap to close. For a car window, a door, or when your voice will not come.
- **Fixed:** the door and protest choices no longer ask "Who is it?" when the answer changes nothing. Switching language on the message screen no longer wipes what you typed (kept in memory only, cleared when you leave). The walk screens now have a language switch.
- **Translate, made private.** The link no longer puts the screen's words into a web address. There is a "Copy this screen" button and a plain link to the translator.
- **Law, tightened:** name only "if you are being detained"; never hand over a foreign passport or consular ID; the phone call may wait until booking; what a judge's arrest warrant and search warrant each allow at the door; holds are "often 24 to 72 hours, and up to five days in some states"; refusals in jail except court orders and routine intake screenings; what the rules say about who searches you; some 988 centres still send police, and a line that does not.
- **Spanish, corrected:** "¿Puedo irme?", "No me estoy resistiendo", "Tengo lesiones", "¿Me están deteniendo?", and the English term in brackets where a nurse or officer will only recognise the English.
- **Getting ready:** the iPhone five-press that shuts off face and fingerprint unlock, and saving your lawyer and people in the phone's own Contacts and lock-screen emergency card. Gemini's ruling: that beats a second container behind a short PIN.
- Not done from Gemini's list: the two new cards (airports and borders, eviction day), the real iPhone run and the offline service worker. Those are 2.6.0.
- 92 tests. Still unread by a lawyer or a native Spanish speaker. Gemini is a model, the same as Frank.

## 2.5.1 (2026-12-21)

- Say This gains "Before you go out": a getting-ready list reached from the first question, in English and Spanish. Numbers on your arm, a list of who to call, an inventory of what you carry (photographed and sent to someone you trust), cash with a known amount, what to leave at home, admit nothing, police may lie to you, give nothing you do not have to, one crime at a time, and what to ask for when property is taken. The list is Maki's, from her own losses at booking.
- **Rights at every step.** Four new cards and walkthroughs: In jail, In immigration detention, Welfare check or held for mental health (you do not have to open the door; what law, how long, when is the hearing; the patients' rights advocate; refusing medication), and Disabled or I need something to be safe (interpreter, mobility aid, medicine, "I cannot do that with my body. I am not refusing."). Ten situations now, each in English and Spanish, each with a line-by-line walk.
- The Arrested card now tells you to ask every officer for a name, badge number and supervisor, what to do if you think the arrest is wrong (do not fight it on the street; fight it in court; write everything down), what to do if you are hurt, and the true answer on fighting back: going still protects your body, records protect your case, and hitting back is a charge in most states even when the arrest is illegal. The message to your people has lines for officers and injuries.
- In jail: you can usually refuse treatment, tests or medicine you do not want, and ask for your lawyer before any evaluation of your mind.
- The front page credits the maker and links to her site.
- **Things you can ask for.** One list, with the words: body camera on and kept, name and badge, supervisor, how to check an officer is real through 911 dispatch, the reason, the warrant, an officer of the gender you ask for to do a search, a crisis team in place of police, disability help, interpreter, doctor, lawyer, phone call, property list. Then how to get the footage afterwards.
- **Tell my people.** From the first Say This question: where you are held, the charge they gave, and ticks for what you need (lawyer, children, animals, medicine, bail, work, court date, inventory). It writes one short message and hands it to the phone's own Messages, Mail or share sheet, so the phone picks who gets it. It fills in what it can: the time, whether it was police or immigration (from the card you came from), "Call my lawyer" already ticked, and your location on one tap if the phone allows. We send nothing and store nothing. It cannot send by itself after you are already in a cell: that needs a server and is in the plan.
- Every Say This list screen has an "Another language" link. Tapping it opens Google Translate with that screen's words and the phone's language. It only goes on a tap and carries public guidance, never vault contents. Machine translation of rights language can be wrong; hand-checked languages are the real fix.
- Nothing on that screen is stored: it sits outside the vault, so there are no tick boxes to leave behind.
- Typography: Outfit for reading and buttons, Caveat for the cat and the hand-written lines, Special Elite only for sealed and typed text. Fraunces and Figtree removed.
- 90 tests. Not yet checked: a lawyer's review, a native Spanish reader, a real phone.

## 2.5.0 (2026-12-21) Say This

- **New room: Say This.** What to say when stopped, questioned, at the door, at a protest or in custody. It asks one
  thing at a time (where are you, who is it) and then shows one line per screen, in type big enough to read at arm's
  length. English and Spanish. Works with no signal and without unlocking; on the front page and the unlock screen.
- Six situations: street, car, door, arrest, immigration agent, protest. Each also has a full card: say, do, do not.
- The picture at the top shrinks on these screens so the words come first.
- **New typography**, after Maki called the last set ugly: Outfit for everything read or pressed and Caveat for anything said by hand
  (both from her own sites), with the typewriter face kept only for text that has been typed and sealed.
- Model presets updated to names confirmed on the providers' own pages. The old DeepSeek preset pointed at a name
  retired in July 2026.
- New docs: docs/STACK.md; the big picture added to docs/USER-STORIES.md; Gemini's Receipts spec checked in docs/PLAN.md.
- Checked: 87 tests (8 new). Phone-size run: both questions, car plus immigration routes to the right card, custody
  walked line by line to the end, Spanish, protest, back to the front page, 0 outside requests, no sideways scroll.
- Not checked: a lawyer's read, a native Spanish speaker's read, a real phone.

## 2.4.1 (2026-12-21) Gemini's second review, and a cat that talks back

**Front door** (words and cat lines by Gemini)
- New first screen: "Keep the receipts. Keep a fake drawer for whoever asks to look." One button, three short brags.
  Returning: "Back on the bridge."
- Tap the cat. It has six things to say, and the lanterns flicker.
- The disguise switch is now "Disguise this as a boring notepad" and leads with press-and-hold on the word count.

**Bugs Gemini found, each confirmed in the code first**
- The idle lock ran on the front page and during vault creation and shard recovery: switching apps for 13 seconds to
  copy a shard threw the form away. It now starts only when a vault opens.
- The one-tab lock was held by a page nobody had unlocked. It is now taken when opening, making or rebuilding, and
  always dropped on lock. The page re-reads the vault when it takes the lock.
- The model API key field was a password field (phones offer to save those). The recovery screen had no "show what
  I typed". A dead code branch in the card picker.
- The build skipped hash checks for art and fonts already on disk.
- Docs still described rules removed in 2.4.0, and one wrong line about how key strength is stored.

**Not done as asked, with reasons**
- Export passphrases stay exact-case; the field now says so.
- The remembered draw keeps its storage name until the deck is rebuilt.

**Checked**
- 80 tests. Phone-size run: front page, cat speaks, create with cards, 15 seconds in another tab mid-form does not
  reset it, a second tab can read the front page and is refused only when it tries to unlock, both modes end to end.

## 2.4.0 (2026-12-21) Real memories

- The deck is rewritten: 24 cards, every one a real memory and its sensory detail (a taste, a smell, a colour,
  what was in your hands). The 12 made-up cards and the three-starred-cards rule from 2.3.0 are removed.
- The draw screen now says: memories from before them, or ones you never told; the detail, not the fact.
- New: docs/USER-STORIES.md and docs/PLAN.md (what the first real version must do, where each part stands, the open
  question of how people get back in).
- If you made a card vault in 2.2.0 to 2.3.1: your answers still open it, but the questions shown may have changed.
  "Type the whole passphrase instead" always works.
- Checked: 80 tests; phone-size run of the card flow in both modes.
- Not checked: whether anyone remembers their answers after a week. Nobody has.

## 2.3.1 (2026-12-21) Shorter, darker, and a cat

- The front page says less: one line of what it is, one line of promises, a walkthrough of titles only.
- No pale cards on the front page; the steps are dark with lantern-coloured numbers.
- An 8-bit cat, drawn in code, sits on the rainbow line. It blinks and swishes its tail (still under "reduce motion").
- Checked: 80 tests; phone-size run of the card flow and the notes-page switch.

## 2.3.0 (2026-12-21) The front door

**Getting in**
- Opens on a splash page: what this is, three plain promises, and a walkthrough for someone new or someone
  coming back. The notes-page front is now a switch on that page ("If someone checks your phone"), off by default.
- With the switch off, Lock returns to the splash page and the tab says Deception Pass. With it on, everything
  behaves as before: the tab says Scratchpad, nothing of the app loads until the knock, Lock returns to the notes page.

**After Gemini's review of 2.2.0** (each claim checked against the code before changing anything)
- The deck grew from 24 to 36 cards. The 12 new ones, and 4 of the old, are answered by making something up; they
  carry a star. A new draw must include at least 3 starred cards. Old card numbers did not move.
- Floors raised: each answer at least 5 characters, 40 in total. Slashes are refused inside an answer, so two
  different sets of answers can no longer produce the same passphrase.
- Freehand passphrases have a real floor: 16 characters, three words, eight different letters. Before, twelve of
  the same letter passed.
- Shard recovery now wipes the rebuilt key if re-sealing fails.
- The build checks the hash of each image after shrinking, not only before.
- The metadata test walks the image file's chunks instead of scanning it as text.
- README, THREAT-MODEL and HOLES rewritten; they were still describing the first version.
- Not changed, with reasons in docs/HOLES.md: the two-try unlock for old exact-case vaults, the name on the screen
  after opening, hit-versus-miss work after the key run.

**Fixed on the way**
- Locking from the splash-first flow said "already open in another tab", because the tab lock was dropped and
  re-taken in the same breath. The browser test caught it before release.

**Checked**
- 80 tests pass. Phone-size browser run of both modes: splash first, card rule refuses five memory cards, create,
  cover answers, wrong order refused, backup restored on a clean device, Lock returns to the splash; then switch the
  notes page on, reload, 0 font or art requests, knock goes straight to the cards. The whole older run passes in
  notes-page mode.
- The previous release's live build produced the same content-hashed file names as the local build, so what is live
  matched what was tested.
- Not checked: a real iPhone, Safari, Firefox, Android.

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
