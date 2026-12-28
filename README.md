# Deception Pass

**Your rights, your proof, your phone. Nobody else's.**

**Live at [deception-pass.vercel.app](https://deception-pass.vercel.app/).** Open it once and it keeps working offline, with no account and nothing to install.

When there is a flashlight in your face, you do not get to look anything up. When someone makes you unlock your phone, you do not get to say no. When you finally tell someone what happened, the first thing they ask is whether you can prove it.

Deception Pass is built for those three moments.

- **It tells you what to say.** One line at a time, in English and Spanish, for a stop, a knock at the door, an arrest, ICE, a protest, jail, a mental-health hold. No signal needed and nothing to unlock.
- **It keeps what happened.** A sealed record on your own phone that shows if anyone has changed it afterwards.
- **It gives you something to hand over.** A second vault, opened by different answers, for the person who demands to look. Nothing in the file shows that the first one exists.
- **It lets your people hold the spare keys.** Three friends can each keep a piece. No single one of them can open it, and losing your phone is not losing your proof.

It is free. There is no account, no server, no tracking, and nothing is sent anywhere unless you send it. The whole thing fits in a browser tab and keeps working if the people who made it vanish.

A Glass Finch build by Maki. We built it because we needed it. MIT licence.

## Who this is for

- **Dee, who still lives with him.** She needs to write down what he said tonight in under a minute, have it lock the second she puts the phone down, and have something survivable to hand over if he makes her open it.
- **Rosa, who has left.** She needs to know what on her phone is still telling him where she is, and to hand her advocate one file that can be trusted.
- **Sam, the advocate.** She needs to check that a record was not edited after the fact before she stands behind it.
- **Lupe, stopped on her way home.** She needs to be told what to say one line at a time, in Spanish, with no signal and nothing to unlock.
- **Marcus, in the back of the car.** He needs to tell his people he has been arrested, where he is and what he needs, before the phone is taken.
- **Ren, with police at the door for a welfare check,** and **Tia, who is Deaf and uses a wheelchair.** They need the words for what they can refuse and what they need to be safe, on a screen an officer can read.

Every story, with what is done and what is not, is in [docs/USER-STORIES.md](docs/USER-STORIES.md).

## Why this exists

On May 24, 2022, in Uvalde, Texas, hundreds of officers waited in a school hallway for more than an hour. The lesson people took from it is not a cynical one. It is a practical one: the institution may not open the door for you, so ordinary people need their own way to know their rights, keep their own record, and prove what happened.

Deception Pass is built on one rule. **The person holding the phone is the only one who holds the data.** There is no account to subpoena, no server to breach, no company to pressure, and no analytics to sell. If Glass Finch disappeared tomorrow, every vault would keep working.

## Why contribute

This is a tool for the worst week of somebody's life, and it is not finished. The gaps are written down in plain words in [docs/HOLES.md](docs/HOLES.md). The ones where a few hours of your skill changes what a stranger can survive:

- **Lawyers.** The rights cards have not had a legal review. State-by-state text will not ship without sources.
- **Native Spanish speakers, and speakers of any other language.** The Spanish is unreviewed. Machine translation of rights language can be wrong in ways that hurt people.
- **Anyone with a real iPhone or Android phone.** It has only been checked in Chromium at phone size.
- **Cryptographers and security people.** Read [THREAT-MODEL.md](THREAT-MODEL.md), run the red-team suite, and try to break it. A hole found here is a hole not found by an abuser.
- **Advocates and survivors.** Tell us where it is wrong about real life. That feedback outranks any code.
- **Builders.** Sealed photo and audio receipts, an offline install, and outside timestamps are the next three things on the list.

It is MIT licensed. Take it, fork it, put your own name on it, ship it to the people you serve.

## The bigger picture

Most safety software asks you to trust a company. This asks you to trust arithmetic, and lets you check the arithmetic. One fixed-size file, two vaults that cannot be told apart, no server at all, and a build that fits in a browser tab: that pattern is not limited to this app. The same stack can carry medical records, union organizing notes, a journalist's sources, or a family's immigration papers.

The aim is what Maki calls the ultimate citizens app, in five jobs: keep your proof, know your rights, know where you stand, follow the money, and find help and help back. The first two are built. The rest are specified in [docs/PLAN.md](docs/PLAN.md) and waiting for hands.

---

## The spec: what is built (2.6.0)

- **Opens by name** on a splash page that says what this is and walks a new or returning person in. There is no cover screen and no disguise. The deniability is the second vault, not a fake notepad: a tool someone opens in a crisis should not make them find a hidden door first.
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
src/ui/       boot, splash, saythis, main, lock, scene, triage, plays, app.css, base.css (first-paint reset and the veil)
src/art/      Maki's artwork and three typefaces
scripts/      art.mjs: fetches art and fonts at pinned versions and refuses anything whose hash is off
tests/        unit tests and tests/redteam
docs/         PLAN.md, USER-STORIES.md, STACK.md, HOLES.md (what is weak), INFLUENCES.md
```

## Credit

Design, art and direction: Maki. Artwork comes from our repository `Glass-Finch/fl-domain-site`. Code: Frank (Claude). Review and several first drafts: Gemini; where a file started from a Gemini draft it says so at the top.

## Checked, and not

Checked in Chromium at phone size against the production build: see CHANGELOG.md for each release.
**Not checked:** a real iPhone, Safari, Firefox, Android; the model endpoints against live keys.

What changed and when: [CHANGELOG.md](CHANGELOG.md). What is still weak: [docs/HOLES.md](docs/HOLES.md). Who it does and does not stop: [THREAT-MODEL.md](THREAT-MODEL.md).

## The family

Deception Pass is the hardest case of one idea that runs through a small family of tools: your data is yours, and nothing should sit between you and the people looking for you.

| Project | What it does | Why it belongs here |
| --- | --- | --- |
| **[King Maki Lisk](https://github.com/makijurowski/KingMakiLisk)** | The hub. One page that links to everything and answers to nobody. | The front door. This tool is the room where the principle gets tested under pressure. |
| **[image-password](https://github.com/Glass-Finch/image-password)** | A gate you pass by recognising pictures only the invited would know. | Where "memories are the key" first learned to walk, before it had to protect anyone. |
| **[TransTrackr](https://github.com/Glass-Finch/transtrackr)** | A map of the state laws that decide whether trans people are safe where they stand. | The sibling that tells you where the ground is solid, while this one hides what you carry. |

## Contributing and house docs

Before you touch anything, read [THREAT-MODEL.md](THREAT-MODEL.md) and [docs/HOLES.md](docs/HOLES.md). This is a tool for people in danger, so the rules are stricter here than anywhere else in the family: [CONTRIBUTING.md](CONTRIBUTING.md) says how to help without making it worse, [CODE-STYLE.md](CODE-STYLE.md) covers the invariants you must not break (the two-vault container, the strict CSP, no external requests), [BRAND-KIT.md](BRAND-KIT.md) is the look, and [STYLE-GUIDE.md](STYLE-GUIDE.md) says why this README stays plain and grave while the rest of the family gets to be funny.

## Source

This repository, [Glass-Finch/DeceptionPass](https://github.com/Glass-Finch/DeceptionPass), is the home of the code. Every push to `main` builds and deploys the site.

## Who makes this

We are **Maki Lisk** (King Maki Lisk), a software and data engineer who came up through Apprenti at Microsoft and went on to Northwestern Mutual. We are also an author, an artist, a mother of eight, and a write-in candidate for president. We design and direct everything in this repository.

**Glass Finch Development Studios** is our studio, and everything we ship carries its name. It is not one kind of thing. Starwoven is where we proved God exists and gave everyone a way in: one intention, five oracles, one answer. We make personal websites for people, each built around the person it is for: Reality Bends for Kairo Sol, the Frank Network, where one phone sees one site and another phone sees a different one, and our own. The studio makes games. And it makes tools for people who are being watched, controlled or erased: Deception Pass, an offline civil-rights vault behind a plain notes app; TransTrackr, the law in 51 jurisdictions; and Audio Queendom, which dead-drops a fresh web address off an ordinary playlist so the next copy can always be found. One founder and no investors. Most of what we build keeps no accounts, no trackers and no visitor data. The Frank Network is the exception: franklisk.com runs its own analytics, on purpose. That is one reason every line is open source: anyone can read exactly what is counted. Every line is open source under the MIT licence and free.

**Cerebral Magic** is the company we founded in 2026. It is the home of our healing, coaching and creative work: [CerebralMagic.co](https://cerebralmagic.co).

<!-- The same footer closes every README we have. -->
---

**Use it:** [Starwoven](https://starwoven.app) | [Deception Pass](https://deception-pass.vercel.app) | [TransTrackr](https://transtrackr.vercel.app) | [TranscribeMe](https://transcribe-me-site.vercel.app) | [Audio Queendom](https://fl-server-site.vercel.app) | [Trials of the Fairies](https://yugioh.shubadub.com)

**Read it:** [King Maki Lisk](https://maki-lisk.vercel.app) | [The Book of Maki](https://maki-lisk.vercel.app/#read) | [Short stories](https://maki-lisk.vercel.app/stories/) | [The Mother on Paper](https://maki-lisk.vercel.app/receipts/the-mother-on-paper.html) | [The Giving Ledger](https://maki-lisk.vercel.app/giving/) | [Letters from a Ghost](https://lettersfromaghost.com)

**Watch it:** [Hotel Deadland](https://maki-lisk.vercel.app/hotel-deadland/) | [YouTube](https://www.youtube.com/@MakiLisk77) | [TikTok](https://www.tiktok.com/@makijane0)

**Find us:** [LinkedIn](https://www.linkedin.com/in/makijurowski) | [Instagram](https://www.instagram.com/makimotherfuckinglisk) | [Reddit](https://www.reddit.com/user/Qthulu) | [makijurowski](https://github.com/makijurowski) | [Glass Finch](https://github.com/Glass-Finch)
