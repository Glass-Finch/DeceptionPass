# Deception Pass

A Glass Finch build. A sealed, local-first vault for evidence and for the things you'd need if everything else were gone. No account, no server. *The record is the resurrection.*

## What V1 does (all of it exercised in a real browser, see "Checked")

- **Passphrase of real words.** Argon2id hardens it (64 MiB × 3 where the device can take it, measured first, weaker rungs only if it can't). The phrase is never stored.
- **Ledger.** Receipts sealed and named by the BLAKE3 hash of their exact contents, on forkable timelines, with a lamport clock and gematria tags. One button re-verifies every hash.
- **Vault.** Logins, medical ID, emergency contacts, documents, an "if I'm gone" letter. Secrets hidden until asked for.
- **Radar.** Six plays with next moves and counters. Optionally a model reads a pasted message: local Ollama (Llama, DeepSeek-R1…), any OpenAI-compatible endpoint (DeepSeek, OpenRouter, LM Studio), or Gemini. The screen says plainly when text will leave the device. The model proposes; nothing is logged until you press the button.
- **Shards.** The data key cut k-of-n (Shamir, GF(256)). k shards rebuild the vault without the passphrase and set a new one.
- **Anchor & Export.** Order-independent anchor root; a `.ward` zip (print-ready record + raw entries anyone can re-hash), plain or sealed under its own passphrase; a backup of the sealed database file.
- **Storage.** One fixed 4 MiB container in IndexedDB. The disk only ever holds ids and sealed envelopes. One tab at a time.

## Run it

```
npm install
npm test          # 18 tests
npm run build && npm run preview    # http://localhost:4173
```

## Layout

```
src/core/     bytes, keyring (Argon2id + BLAKE3 splitter), envelope (AES-GCM), shamir, ledger
src/store/    kv.ts: the whole container as one IndexedDB value
src/export/   ward.ts (.ward bundle, plain and sealed)
src/ai/       provider.ts (ollama | openai-compatible | gemini)
src/ui/       main.ts, plays.ts, style.css
docs/         HOLES.md, INFLUENCES.md
THREAT-MODEL.md
```

## Credit

Storage bridge and exporter started from Gemini's drafts; the fixes applied are listed at the top of each file. Shamir, keyring, ledger, vault and UI are Frank's. The device-phasing, decoy rooms, mirrors and watchtower this grows toward are Maki's, from `Glass-Finch/fl-domain-site`.

## Checked

Chromium run against the production build: create vault (2.7 s at 64 MiB × 3), seal receipts and a login, cut 5 shards, verify chain, download plain and sealed bundles, download the database backup and confirm neither the receipt text nor the secret appears in its bytes, second tab refused, reload, wrong phrase refused, right phrase opens with the same root, 2 shards refused, 3 shards recover everything under a new phrase, old phrase then refused. Zero console errors.

**Not checked:** Safari and Firefox; phones; the three model endpoints against live keys (request shapes are written to their documented APIs and the parser is tested, but no real call has been made).

What changed and when: [CHANGELOG.md](CHANGELOG.md). What is still weak: [docs/HOLES.md](docs/HOLES.md).
