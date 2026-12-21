# Deception Pass

A Glass Finch build by Maki. A locked place on your own phone for the things you may need to prove later. No account, no server, nothing sent anywhere. MIT licence.

## What it does (2.5.2)

- **Opens on a splash page** that says what this is and walks a new or returning person in. A plain notes-page disguise ("Scratchpad") is a switch on that page, off by default.
- **Say This.** Rights cards for a stop, a car stop, a knock at the door, an arrest, ICE, a protest, jail, immigration detention, a mental-health hold and an access need. One question at a time, then one line at a time, in English and Spanish, with no unlock needed. A big yellow screen shows a line to an officer. It also has a getting-ready list for before anything happens, a list of things you can ask for, and a message to your people that fills in the time and place and opens in your own texts or email. Nothing is sent unless you send it.
- **The deck.** You draw 5 of 24 question cards in an order. Each asks for a real memory and its sensory detail; your answers, lowercased, are the passphrase. A freehand passphrase is still allowed.
- **Two vaults in one file.** One fixed 4 MiB container in IndexedDB. The same five cards with different answers open a second, separate vault. Nothing in the file shows whether it exists.
- **Key hardening.** Argon2id (64 MiB x 3 where the device can take it, lower rungs if not), BLAKE3 key splitter, AES-256-GCM.
- **Ledger.** Receipts named by the BLAKE3 hash of their contents, chained, on forkable timelines. One button re-checks every hash.
- **Vault.** Logins, medical ID, emergency contacts, documents, a letter. Secrets hidden until asked for.
- **Check.** Twenty-four things on a phone and its accounts that could be giving a location away.
- **Radar.** Six manipulation plays with counters. Optionally a model reads a pasted message (local Ollama, or a remote endpoint you choose).
- **Shards.** The data key cut k-of-n (Shamir). k shards rebuild the vault and set a new passphrase. A practice drill uses a throwaway key.
- **Export.** An anchor root, a `.ward` evidence bundle (plain or sealed), and a backup of the whole container.
- **Locks itself** after a minute or two idle, and the moment the tab is hidden.

## Run it

```
npm install
npm test                             # 87 tests, including a red-team suite that builds and attacks the real app
npm run build && npm run preview     # http://localhost:4173
```

## Layout

```
src/core/     bytes, keyring, container (two-vault file), deck (question cards), shamir, ledger, envelope, kenny (drill), text-stego (library only)
src/store/    kv.ts: the container and the remembered draw, two values in one IndexedDB store
src/export/   ward.ts
src/ai/       provider.ts
src/ui/       boot, splash, saythis, main, cover (the notes page), lock, scene, triage, plays, app.css, cover.css
src/art/      Maki's artwork and three typefaces, loaded only inside the app
scripts/      art.mjs: fetches art and fonts at pinned versions and refuses anything whose hash is off
tests/        unit tests and tests/redteam
docs/         PLAN.md, USER-STORIES.md, STACK.md, HOLES.md (what is weak), INFLUENCES.md
```

## Credit

Design, art and direction: Maki. Artwork comes from her repository `Glass-Finch/fl-domain-site`. Code: Frank (Claude). Review and several first drafts: Gemini; where a file started from a Gemini draft it says so at the top.

## Checked, and not

Checked in Chromium at phone size against the production build: see CHANGELOG.md for each release.
**Not checked:** a real iPhone, Safari, Firefox, Android; the model endpoints against live keys.

What changed and when: [CHANGELOG.md](CHANGELOG.md). What is still weak: [docs/HOLES.md](docs/HOLES.md). Who it does and does not stop: [THREAT-MODEL.md](THREAT-MODEL.md).

## Source

This repository, [Glass-Finch/DeceptionPass](https://github.com/Glass-Finch/DeceptionPass), is the home of the code. Every push to `main` builds and deploys the site.
