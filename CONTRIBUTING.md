# Contributing to Deception Pass

This is a tool for the worst week of somebody's life, and it is not finished. Help is wanted. The rules here are stricter than anywhere else in the family, for the obvious reason.

## Before you write a line

Read these three, in order:

1. [THREAT-MODEL.md](THREAT-MODEL.md) — who this stops, who it does not, and the properties that must hold.
2. [docs/HOLES.md](docs/HOLES.md) — every known weakness, in plain words.
3. [CODE-STYLE.md](CODE-STYLE.md) — the invariants a change may not break, and the red-team tests that enforce them.

If a change would weaken any invariant in CODE-STYLE for the sake of a feature or convenience, the answer is no. A leak added here can get a real person found.

## Where a few hours changes what a stranger survives

- **Lawyers.** The rights cards have not had a legal review. State-by-state text will not ship without sources. This is the single highest-value contribution.
- **Native speakers.** The Spanish is unreviewed, and other languages are not written yet. Machine translation of rights language can be wrong in ways that hurt people. Reviewed translation, with your name on the review, is gold.
- **Anyone with a real phone.** It has only been checked in Chromium at phone size. Real iPhone and Android numbers, especially whether Argon2id survives Safari's memory limits, are needed.
- **Cryptographers and security people.** Run the red-team suite and try to break it. A hole found here is a hole not found by an abuser. Report it the responsible way: open a private channel first if it is serious, do not drop an exploit in a public issue.
- **Advocates and survivors.** Tell us where it is wrong about real life. That feedback outranks any code.

## How to actually contribute

1. Fork, branch off `main`, keep the change small and focused.
2. Match [CODE-STYLE.md](CODE-STYLE.md) and, for any words, [STYLE-GUIDE.md](STYLE-GUIDE.md). Remember: this repo stays plain and grave. No jokes in anything a frightened person reads.
3. Run the full suite: `npm test` (all 87, red-team included), `npm run build`.
4. If you changed a security property, update THREAT-MODEL.md and docs/HOLES.md in the same commit.
5. Open a pull request that says what changed, why, and what you checked. Wait for a human. Nothing merges to `main` on its own.

## Be a person about it

This work is heavy. The people who use this are having a terrible time, and the people reviewing your code care a great deal about not letting them down. Assume good faith, take the note, fix the thing. Cruelty has no place in a project about keeping people safe.

## Licence

**MIT.** Take it, fork it, put your own name on it, ship it to the people you serve. The art and the writing are Maki's and are not part of the grant. By opening a pull request you confirm the code is yours to give.
