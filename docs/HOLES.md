# Holes in the design, ranked by what they cost the person using it

Built since this list was first written, and no longer holes: the second vault, the recovery drill, a real floor on passphrase quality.

1. **The answers are only as secret as her life is.** See "The deck" at the bottom.
2. **Web delivery.** Whoever serves the page can change it. Needs a signed offline install.
3. **Text only.** No photos, screenshots, audio or PDFs. Real evidence is mostly files.
4. **No outside time anchor.** Receipt times are self-reported until timestamp anchoring ships.
5. **One device, no sync.** Shards rebuild the key, not the data. Keep a backup file.
6. **Shard hand-off is copy and paste.** Needs QR and a printed card.
7. **Opens by name, with no disguise.** As of 2.6.0 the notes-page cover and its knock are gone. The first screen says what this is. That was a choice, made after the cover had sat off-by-default for three releases: for a rights tool a survivor needs to open in five seconds in a crisis, a fake grocery list adds friction and false security while leaving a 4 MiB blob in storage anyway. The deniability now lives entirely in the second vault. Hiding that the tool exists at all is left to the browser tab and the backup file, which the triage screen covers.
8. **No offline install yet.** No service worker or manifest.
9. **The Radar is six hand-written plays.**
10. **No signatures on entries**, so two devices could not prove who wrote what.

## Red-team suite (tests/redteam), what it proves and what it does not

Runs on every `npm test`. It builds the real app and attacks it.

- **DOM hygiene.** Every text field carries autocomplete/autocorrect/autocapitalize/spellcheck off plus the 1Password, LastPass and Bitwarden ignore flags. No secret in any `data-*` attribute, no API key in markup, no console output. The app is IndexedDB-only: no localStorage, and no leftover disguise keys.
- **Residue.** The built app opens by name (title is "Deception Pass") and the knock (`::open`) appears in no shipped file. No artwork or typeface is fetched on first paint and no image carries EXIF/XMP/ICC metadata. Every shipped file is a bare 8-character hash. No source maps. The files a survivor keeps or stores (the backup `.bin`, the IndexedDB and web-lock names) stay neutral so Downloads and storage do not announce the tool.

Known limits, stated plainly:
- The knock is a short phrase, so its hash can be confirmed by anyone who guesses it. It stops grep, not effort.
- After the knock the vault code loads and is visible in the Network tab. That is expected.
- Chrome and iOS can still offer to save a password-type field whatever the attributes say. The attributes are requests, not guarantees.
- Exported files keep their real names (`evidence-PLAIN.ward`). A stranger browsing Downloads sees those.
- Renaming the storage names orphaned any vault made by the earlier build in the same browser profile. Restore from a backup or shards.
- The idle lock is unit-tested on a fake clock and browser-tested for the hidden-tab case, not for the full idle wait.

## V2 container (src/core/container.ts), what changed and what is still open

The vault is now one fixed 4,194,304-byte block in a single IndexedDB value. SQLite, the worker and the wasm are gone. The block holds up to two vaults behind two passphrases. `tests/redteam/container.test.ts` attacks it on every `npm test`.

Proven by test:
- One vault, two vaults and random noise are the same size. Adding 200 receipts moves nothing.
- Every 4 KiB block passes the same chi-squared uniformity test as noise. Used and unused halves are alike.
- No magic number, no readable string, no stored strength field. Strength is read from the sum of the 16 salt bytes, mod 3, so every possible salt is valid.
- Slot placement is a coin flip. Neither vault is marked real or decoy.
- Unlock makes the same three decrypt calls of the same sizes on all six paths (either phrase, wrong phrase, one-vault file, noise). Measured medians after the KDF were 1.2 to 1.9 ms.
- Saving in one vault leaves the other byte-identical. Shards from one cannot open the other. Changing one passphrase leaves the other vault working.
- Locking never reloads the page. The browser run locked while offline and came back to the cover with zero navigations.

Still open, stated plainly:
- **Two snapshots defeat it.** Someone who copies the file twice and sees the half they cannot open has changed knows it is in use. True of every hidden-volume design.
- **The second vault can only be set up at creation.** Adding one later from inside a vault would overwrite whatever is in the other half, and by design a vault cannot know whether that half is in use.
- **An empty second vault convinces nobody.** It has to be used like a real one. Nothing writes to it automatically, and this tool will not fabricate activity for it.
- **The stopwatch test measures everything after Argon2.** Argon2 itself is identical on every path. Real-device timing on phones was not measured.
- **After the first knock the vault code stays loaded** in that tab until it is closed, and shows in the Network tab. Locking wipes keys and data, not the code.
- **Keys are wiped where JavaScript allows.** Strings (a typed passphrase, decrypted text) cannot be zeroed and wait for garbage collection.
- **Capacity is about 2 MiB of compressed text per vault.** Photos and files need the blob store, which is not built.
- **No migration from V1.** A V1 vault does not open here. Nobody but the test runs had one.
- **Shard lines are now unbranded** (`k.x.data.check`), with a checksum that catches a miscopied character. Old `DPSHARD` lines still read. The three-part shape is still recognisable to someone who knows this tool.
- **A 4 MiB opaque value in IndexedDB is itself odd** to anyone who inspects storage. It cannot be read, but it can be noticed.

## Triage screen and practice drill

- The "Before you trust this" tab is a list of where to look. It cannot inspect any phone, car or account setting, and says so. The menu paths were written from knowledge of current iOS and Android and were not checked on devices; settings move between versions.
- Ticks are saved inside the vault, so each vault has its own.
- The practice drill and the real-shard check are wired into the Shards tab and browser-tested in Chromium.
- text-stego.ts still has no screen.
- Nothing has been run on a phone. Open questions for a real iPhone: whether Argon2id at 64 MiB survives Safari's memory limits (the ladder steps down if it throws, but a tab kill is not a throw), whether IndexedDB keeps a 4 MiB value across days when the site is not added to the Home Screen (Safari can evict after seven days of no use), and whether the idle lock fires in a backgrounded tab.

## The deck (question cards), added in 2.2.0

- **Someone who has lived with you knows your answers.** That is the threat this tool exists for, and memory
  questions are exactly what a partner can answer. The screen says to pick cards they could not answer and to lie
  consistently. It cannot check that you did.
- **Short answers are weak.** Five answers must total 40 characters with at least 5 each, no repeats and no slashes.
  That floor stops "yes / no / cat", not a patient guesser who knows you. Argon2id at 64 MiB makes each guess slow; it does not
  make a guessable answer unguessable.
- **The draw is stored in the clear.** Five card numbers sit beside the vault so the unlock screen can ask the right
  questions. Anyone who gets behind the knock sees which five questions you chose. They are the same five whether one
  vault exists or two, so they say nothing about a second vault. They are not in a backup file.
- **Lowercasing gives up a little.** Capitals no longer add anything. That was traded for not locking people out.
- **Old vaults cost a second try.** A phrase with capitals is tried folded, then as typed. A wrong guess with capitals
  therefore takes two key-hardening runs instead of one.
- **No pictures made by an outside AI from your answers.** The answers are the key; sending them anywhere would hand
  the key to a stranger. Any card art has to be drawn on the device.
- **No custom questions yet.** A question you write yourself would be stored in the clear and tends to contain the answer.
- **The stored draw shrinks the search.** On a device that remembers the draw, a guesser knows exactly which five
  questions to work on.
- **Cover answers sit on the same five cards.** A cover vault answered in the same voice, with the same names, reads as
  a cover.
- **A wrong guess containing capitals takes two key runs, any other wrong guess one.** That tells a stopwatch whether
  the guess had capitals, which the guesser already knows. It goes away when exact-case vaults are retired.
- **Opening and failing do different work after the key run** (unpacking against a dummy decrypt). Someone timing the
  page can tell a hit from a miss, which the screen shows anyway.
- **Shrunk images are now checked.** `scripts/art.mjs` pins the hash of each image after shrinking as well as before.
  The image tool is still installed at build time without a lockfile entry.
- **Browser caches keep the app's files after a lock.** Clearing the resource log does not clear the cache.

## 2.4.0: real memories, and what that costs

- **Every card now asks for a real memory.** The made-up cards and the rule that required them are gone, at Maki's
  ruling: nobody remembers invented answers. That reverses a fix made one release earlier on Gemini's advice.
- **Real memories are the ones a partner may know.** The cards ask for the sensory detail and the screen asks for
  memories from before him. Nothing checks either.
- **Wording drifts.** The memory lasts; the exact words may not. A different word is a different key.
- **Questions changed under old draws.** A card vault made in 2.2.0 to 2.3.1 will show different questions for the same
  card numbers. It still opens with the same answers, or by typing the whole passphrase.
- **None of this has been tested on people, or over time.**

## 2.4.1: after Gemini's second review

- **Fixed:** the idle lock no longer runs on the front page or in the middle of making or rebuilding a vault. The
  one-tab lock is taken only when a vault is being opened, made or rebuilt, and always dropped on lock. A page loaded
  earlier re-reads the vault at that moment, so a stale tab cannot overwrite a newer one.
- **Fixed:** existing art and font files are hash-checked on every build, not only when missing.
- **Renamed:** the notepad switch is stored as `scratchpad_layout = compact`. It is still a setting a plain notepad
  would not need; it just no longer says "mode".
- **Kept exact:** an export passphrase is not lowercased. Whoever opens a sealed bundle has no screen here to fold it
  for them, so the field now says capitals count.
- **Still open:** the five card numbers sit beside the vault under the name `order`. That goes when the deck is
  rebuilt so the draw can be picked from memory. The knock is still the same for everyone and printed on the front page;
  a knock she chooses is planned.

## 2.5.0: Say This

- **Not reviewed by a lawyer.** The cards are standard rights guidance in our own words. Rights differ by state and by who is asking. A wrong card is worse than none.
- **Spanish not reviewed by a native speaker.**
- **It sits in front of the lock on purpose**, so anyone who opens the page can read it. It holds nothing private.
- **It cannot record, call or text yet.**
- **Model presets were pointing at retired names.** `deepseek-chat` stopped working in July 2026. Fixed in 2.5.0; nobody had tested a live model call.

## 2.6.0: the disguise is gone

- **The Scratchpad cover and its knock are removed.** `src/ui/cover.ts`, its stylesheet and its red-team test are deleted. The app opens straight to the splash and by name. `boot.ts` no longer reads any switch; it imports the app and starts it.
- **Kept on the same change:** the two-vault 4 MiB container (cover answers still open a second, separate vault), and the instant dark `#veil` over the screen on blur and tab-hide, so an unlocked Ledger stays out of the app-switcher snapshot.
- **The disguise keys are gone cleanly.** `scratchpad_layout` and `scratchpad_mode` are no longer written or read, and the app now touches no `localStorage` at all; it is IndexedDB-only. `src/ui/cover.css` became `src/ui/base.css`, the first-paint stylesheet (dark base reset plus the veil).
- **Why.** For a rights tool a survivor opens in a crisis, a fake grocery list added friction and false security while leaving a 4 MiB blob in storage regardless. Deniability stays where it is real: the second vault. The red-team suite now asserts the app opens by name and that `::open` is in no shipped file.
- **Still open:** the backup downloads as `notes-<date>.bin` and the IndexedDB and web-lock names stay neutral, but a 4 MiB opaque value in storage is still noticeable to anyone who inspects it.
