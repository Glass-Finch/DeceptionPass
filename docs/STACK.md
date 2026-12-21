# The stack

What this is built from, what each piece is for, and what was left out on purpose.

## One page

```
            the phone's browser
 ┌────────────────────────────────────────────────────────────┐
 │ entry chunk (18 KB)            lazy app chunk (≈90 KB)       │
 │  boot.ts  ─ notepad? ─ yes ─►  cover.ts (the notes page)    │
 │              │ no                   │ knock                 │
 │              ▼                      ▼                       │
 │           main.ts ── splash.ts (front page, the cat)        │
 │              │   └── saythis.ts (rights cards, no unlock)   │
 │              ▼                                              │
 │   deck.ts (question cards) ──► keyring.ts (Argon2id, BLAKE3)│
 │                                   │                         │
 │                                   ▼                         │
 │   container.ts: one 4 MiB block, two vaults, AES-256-GCM    │
 │      │                                                      │
 │      ▼                                                      │
 │   kv.ts ──► IndexedDB (one store: the block, the draw)      │
 │                                                             │
 │   inside an open vault: ledger.ts · shamir.ts · kenny.ts ·  │
 │   triage.ts · plays.ts · ward.ts · provider.ts (optional)   │
 └────────────────────────────────────────────────────────────┘
        no server · no account · no analytics · no third-party requests
```

## Layers

| Layer | What | Why this and not something else |
|---|---|---|
| Language and build | TypeScript 5.6, Vite 5.4, no UI framework | 110 KB of app in total. A framework would triple it and add a supply chain. |
| Crypto | `@noble/hashes` (Argon2id, BLAKE3), the browser's own AES-256-GCM | Audited, small, no native code. Argon2 in WebAssembly is a later option if phones prove slow. |
| Storage | One fixed 4 MiB value in IndexedDB | Fixed size hides how much is inside. One value writes all-or-nothing. SQLite was removed. |
| Recovery | Shamir secret sharing over GF(256), own code, tested | Any k of n people rebuild the key. No server to ask. |
| Compression and export | `fflate` | Zip for evidence bundles; deflate inside the container. |
| Look | Hand-written CSS in OKLCH-derived colours, inline SVG drawn in code, three self-hosted typefaces (Outfit, Caveat, Special Elite), Maki's artwork | Nothing fetched from anyone else. All of it loads after the notes page, never before. |
| Models (optional) | Ollama on the device; DeepSeek, Gemini or any OpenAI-compatible endpoint with her own key | Off unless she sets it up. Nothing from the vault leaves without her pressing the button. |
| Tests | Vitest: unit tests plus a red-team suite that builds the real app and attacks it; Playwright phone-size runs before every release | 87 tests. Every release is run in a browser at 393 px before it ships. |
| Hosting | Vercel, static files only | Could be any static host. Whoever hosts it can change it, which is the biggest open risk. |
| Build integrity | Art fetched from a pinned commit, fonts from pinned npm versions, every file checked against a pinned hash before and after processing; deploys verify every source file's hash before building | A swapped file stops the build. |

## Sister projects

| Project | Stack | State |
|---|---|---|
| TransTrackr | React 19, Leaflet, Vite; data rebuilt by `scripts/refresh-data.mjs` | Live. 50 states and DC. Data read by machine from MAP, December 2026. |
| Starwoven | Next.js, Supabase, Redis, five models and a weaver | Maki's, separate. Gemini advises keeping it separate. |
| The Receipts (planned) | A build-time script that writes one static file per state; no keys in the browser | Specified. See PLAN.md for what has to change in the spec first. |

## Left out on purpose

- **A server.** Nothing to subpoena, breach or shut down. The cost: no sync, no sharing between people, no live data.
- **Accounts.** Nothing to reset, so nothing to socially engineer.
- **Analytics.** Nobody knows who uses this, including us.
- **A UI framework, a CSS framework, a component library.**
- **Third-party fonts, scripts, images or maps** inside Deception Pass.

## What the new rooms would add

| Room | New moving part | The decision it forces |
|---|---|---|
| Sealed photos, audio, video | A second, larger encrypted pool in IndexedDB or OPFS; camera and microphone permission | How big; what happens when the phone is full |
| The Receipts | A scheduled job with API keys, writing static files | Where the job runs; who checks what a model wrote about a named politician |
| Sharing recordings or locations between people | A server, or peer-to-peer | This is the first thing that would break "no server". It needs its own threat model. |
| Papers | Sealed attachments first | Nothing sensitive goes in before a real iPhone proves storage lasts |

## Added in 2.5.1

- Say This uses three phone features and no server: `sms:` and `mailto:` links, the Web Share sheet where the browser has one, and the Geolocation prompt on one tap. Each hands data to the phone, never to us.
- One outbound link carries words off the device: the Google Translate link, on a tap, public guidance only.
- A third site now exists: the Maki Lisk hub, one static HTML file.
