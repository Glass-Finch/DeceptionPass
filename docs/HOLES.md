# Holes in the design, ranked by what they cost her

1. **No duress vault.** If someone can make her unlock, V1 gives them everything. Highest-value next build: second phrase → decoy vault, both inside one constant-size blob.
2. **No cover.** The tab says what it is. Needs a boring front (her `FuckTheSeahawks` trick): a notes app or a recipe page that becomes the lock screen on a gesture.
3. **Web delivery.** See THREAT-MODEL #1. Needs a local/Tauri build or a pinned offline install.
4. **Text only.** No photos, screenshots, audio or PDFs yet. Real evidence is mostly files. Needs sealed blobs with their own CIDs.
5. **No outside time anchor.** The dossier says "self-reported" honestly, which is right and also weak in front of a judge. Needs OpenTimestamps with the batched, IP-safe flush.
6. **One device.** No sync. Lose the device and the sealed rows are gone unless she exported. Shards rebuild the *key*, not the *data*.
7. **Shard hand-off is copy-paste.** Needs QR and a printed card; later the Audio QUEENDOM dead-drop.
8. **The Radar's taxonomy is six plays, hand-written.** Good enough to name a pattern; not the belief-tracking simulator Gemini specced.
9. **No signatures.** Entries aren't signed by a device key yet, so two devices couldn't prove who wrote what. Blocks the Mint and the mesh.
10. **Mint rule unsettled.** "First-seen wins" can't converge; needs the deterministic void-both or lowest-CID rule written into each currency's genesis.
11. **Passphrase quality is a length floor.** A 12-character single word passes.
12. **No recovery drill.** Nobody finds out their shards don't work until the day they need them.

## Red-team suite (tests/redteam), what it proves and what it does not

Runs on every `npm test`. It builds the real app and attacks it.

- **DOM hygiene.** Every text field carries autocomplete/autocorrect/autocapitalize/spellcheck off plus the 1Password, LastPass and Bitwarden ignore flags. No secret in any `data-*` attribute, no API key in markup, no console output, browser storage touched by the cover only.
- **Residue before the knock.** What the browser loads before anyone types the knock (the page and its static imports) must not contain deception, duress, shamir, ledger, ward, sqlite, opfs or the knock. Title is "Scratchpad". Every shipped file is a bare 8-character hash. No source maps. Lock, database, pool and backup names are neutral.
- **Knock.** Stored as a keyed hash, not a string.

Known limits, stated plainly:
- The knock is a short phrase, so its hash can be confirmed by anyone who guesses it. It stops grep, not effort.
- `deception-pass:*` key-derivation contexts remain in the vault chunk. Renaming them changes every key and hash, so it waits for the V2 migration. The suite pins the exact list so no new one can slip in.
- After the knock the vault code loads and is visible in the Network tab. That is expected.
- Chrome and iOS can still offer to save a password-type field whatever the attributes say. The attributes are requests, not guarantees.
- Exported files keep their real names (`evidence-PLAIN.ward`). A stranger browsing Downloads sees those.
- Renaming the storage names orphaned any vault made by the earlier build in the same browser profile. Restore from a backup or shards.
- Not yet covered: unlock timing parity, container size and entropy, decoy isolation. They need `duress.ts` merged first.
- The dead-man lock reloads back to the cover. Its timers are not browser-tested.

## V2 container (src/core/container.ts), what changed and what is still open

The vault is now one fixed 4,194,304-byte block in a single IndexedDB value. SQLite, the worker and the wasm are gone. The block holds up to two vaults behind two passphrases. `tests/redteam/container.test.ts` attacks it on every `npm test`.

Proven by test:
- One vault, two vaults and random noise are the same size. Adding 200 receipts moves nothing.
- Every 4 KiB block passes the same chi-squared uniformity test as noise. Used and unused halves are alike.
- No magic number, no readable string, no stored strength field. Strength is read from `salt[0] % 3`, so every possible salt is valid.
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
- **A 4 MiB opaque value under a notepad is itself odd** to anyone who inspects storage. It cannot be read, but it can be noticed.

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
- **Short answers are weak.** Five answers must total 28 characters with at least 3 each and no repeats. That floor
  stops "yes / no / cat", not a patient guesser who knows you. Argon2id at 64 MiB makes each guess slow; it does not
  make a guessable answer unguessable.
- **The draw is stored in the clear.** Five card numbers sit beside the vault so the unlock screen can ask the right
  questions. Anyone who gets behind the knock sees which five questions you chose. They are the same five whether one
  vault exists or two, so they say nothing about a second vault. They are not in a backup file.
- **Choosing 5 of 24 in order adds about 22 bits only on a device that has forgotten the draw**, and none on one that
  remembers it. Do not count on it.
- **Lowercasing gives up a little.** Capitals no longer add anything. That was traded for not locking people out.
- **Old vaults cost a second try.** A phrase with capitals is tried folded, then as typed. A wrong guess with capitals
  therefore takes two key-hardening runs instead of one.
- **No pictures made by an outside AI from your answers.** The answers are the key; sending them anywhere would hand
  the key to a stranger. Any card art has to be drawn on the device.
- **No custom questions yet.** A question you write yourself would be stored in the clear and tends to contain the answer.
