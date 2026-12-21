# Code Style: how the code is allowed to look

The Glass Finch house conventions have a canonical version in the [King Maki Lisk hub](https://github.com/makijurowski/KingMakiLisk/blob/main/CODE-STYLE.md). This repo keeps all of them and adds hard invariants that exist because lives depend on them.

## Invariants you must not break

These are not style preferences. Breaking one is a security bug, and the red-team suite in `tests/redteam/` is there to catch you.

1. **No third-party requests, ever.** A strict Content-Security-Policy blocks all of them. No web fonts, no analytics, no CDN scripts, no external images. Fonts and art load locally from `src/art/`. If a build wants to fetch something at build time or run time, that is the bug.
2. **The two vaults must stay indistinguishable.** One fixed 4 MiB container. One vault, two vaults, and random noise are the same size and pass the same uniformity test. Nothing in the file, and nothing in memory timing, may reveal whether a second vault exists. `tests/redteam/container.test.ts` proves this on every run. Do not add a field, a length, or a branch that leaks it.
3. **The key never persists.** It lives in page memory only while unlocked, and is zeroed on lock where JavaScript allows. Never write a key, a passphrase, or a decrypted secret to storage, a `data-*` attribute, or the console.
4. **No `console` output.** `tests/redteam/dom-hygiene.test.ts` fails the build on any `console.*`. A log line is a leak.
5. **Locking never reloads the page.** Offline, a reload lands on an error page instead of the locked screen. Lock by wiping state in place.
6. **The app is IndexedDB-only.** No `localStorage`. The dom-hygiene test enforces it.

## The crypto is not yours to improvise

Argon2id into AES-256-GCM, BLAKE3 key splitter, Shamir threshold. If you think you have a better idea, write it up in an issue and argue it in the open first. Do not quietly swap a primitive. Read [THREAT-MODEL.md](THREAT-MODEL.md) before touching `src/core/`.

## The house rules (still apply)

- **No tech debt.** Build the whole feature now. No `TODO` graveyards.
- **No dead code.** Unused means deleted.
- `camelCase` / `PascalCase` / `SCREAMING_SNAKE_CASE`. No `any`, use `unknown`. Early returns. Booleans read as questions.
- Comments explain _why_. The core files are heavily commented on purpose, because the next person has to trust them.
- One source of truth per concept.

## Tests

- `npm test` runs 87 tests, including the red-team suite that builds the real app and attacks it. All of it must pass before anything merges.
- Test real logic and real attacks, never that a constant exists.
- When you change what the app ships, update the red-team assertions in the same commit. A security property with no test is a wish.

## Git

- **Never commit without being asked.** Branch, PR, let the full suite run, a human merges. No direct pushes to `main`.
- When you change a security property, update [THREAT-MODEL.md](THREAT-MODEL.md) and [docs/HOLES.md](docs/HOLES.md) in the same commit.
