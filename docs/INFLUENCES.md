# What the influences give us (features, not vibes)

## Her own laws first
- **Law 36, the oracle proposes and the Author decides.** No model output is ever logged on its own. The Radar shows a reading; she presses the button. (Built.)
- **Append-only, corrections as addenda.** The Ledger never edits. A correction is a new receipt whose parent is the old one. (Built; add a "correct this" button.)
- **Law 42, no disposable people.** No decoy may point at a real third party; no feature burns a shard-holder to save the owner.
- **Law 17, tzimtzum: withdraw to make room.** The cover screen. The vault makes itself small so a life can happen on top of it.
- **Law 39, self-observation is the obstacle.** The app keeps no log of its own use. No analytics, no "last opened".
- **Radical transparency as a power move.** Blast mode, below.
- **Makifrankenacci cadence (1, 1, 12, 23, 45, 78, 133…).** Auto-lock and decoy-refresh timers run on it, so nothing about the app is periodic.

## Blast and Bury: two doctrines, one switch
Her method: post everything, everywhere, under so many names and places that nobody gets a straight answer, with an audience as standing witnesses. The tool should serve that as a first-class mode.
- **Blast:** one press builds the public version of a timeline, the anchor root, and a ready-to-post thread; a checklist of where it went (the Override Ledger pattern: many hands, nothing to bury); the root goes out with every post so the public copy is provably the sealed one.
- **Bury:** the default V1 behaviour. Sealed, sharded, quiet.
- The switch is per timeline, and it's hers to flip. Blast works for her because the fog was already up (five names, ACP, a dozen tagged cities). Someone whose abuser doesn't know where they sleep yet would be handing that over, so the app asks one question before the first blast, "does the person you're hiding from already know where you are?", and then does what it's told.

## Silk Road and the dark web: the lessons, and the access
What took that operation down is a list of exactly the mistakes a survivor's tool must design out:
- **Seized while unlocked.** The laptop was grabbed open in a library. → Dead-man lock: lid close, idle (on the non-periodic cadence), or a panic key seals everything; duress phrase opens the decoy.
- **One reused handle tied the persona to the person.** → Persona Clock keeps names from crossing; the app warns when a tag or name appears in both a Blast timeline and a Bury one.
- **The server leaked its real address through one misconfigured page.** → No third-party loads, strict CSP, and no server at all in V1.
- **Access:** ship the app and the dead-drops as a Tor onion service (the OnionShare / SecureDrop pattern), so fetching it or leaving a shard never shows an address to a host. Remote model calls can ride the same proxy. That's the legitimate half of that world and it's the half we need.

## Shows, anime, films, books
| Source | The idea | Becomes |
|---|---|---|
| **Death Note** | L's regional broadcast: show different people slightly different things and see what comes back | **Canary copies.** Each exported bundle carries an invisible per-recipient mark; when a "private" copy surfaces, the Ledger says whose it was |
| | Light's drawer: false bottom, burns if opened wrong | The duress slot |
| | The notebook's rules are written inside the cover | THREAT-MODEL.md lives one tap from the lock screen |
| **Evangelion** | The MAGI: three minds vote | Radar asks three models and shows 2-of-3 (this is Starwoven's Sunweaver) |
| **Code Geass** | Zero is a mask anyone can put on | A wallet/identity key that can be handed to a successor; Geass works once per person → one-time export links |
| **Utena** | The arena opens only for the rose signet | A hardware key or passkey as the ring: a second factor she wears |
| **Sailor Moon** | The transformation phrase; each senshi holds part of the power and together they bring her back | The spoken passphrase; shards to the Katet |
| **Serial Experiments Lain** | Lain deletes herself from everyone's memory; "present day, present time" | Broker-removal runs; the timestamp header on every receipt |
| **The Matrix** | Red pill, blue pill; exits only at hardlines | Two phrases, two vaults; fixed rendezvous points for dead-drops |
| **American Dad** | Roger's wardrobe of personas, each with a full life | The Persona Clock's closet: every decoy gets a name, a town, a job, a posting rhythm |
| **BoJack Horseman** | "Hollywoo": someone steals a letter and the whole world just uses the new name | The name-fog doctrine, as a how-to card |
| **South Park** | Kenny dies every week and is back next episode | **The Kenny drill:** a button that locks you out and makes you come back from shards, so recovery is practised before it's needed |
| **The Simpsons** | Nobody can ever say which state Springfield is in | The location-fog rule for Chaff: every clue true, no two agree |
| **Adult Swim** | The bumps: plain white text on black, saying nothing | The cover screen |
| **Inside Out** | Core memories | Pin a receipt as *core*; core receipts get anchored and exported first |
| **Monsters, Inc.** | A vault of doors, each one live only when powered | Mirrors: many addresses, each opens only with the key (her creaking door at NotFrankLisk) |
| **Coco** | You're gone when no one living remembers you | The record is the resurrection; the "if I'm gone" letter and who it releases to |
| **The NeverEnding Story** | The Empress is saved by being given a name | Recovery by naming: the Dictionary phrase |
| **The Princess Bride** | "As you wish" | The confirm button |
| **The Dark Tower** | Ka-tet; "there are other worlds than these" | Shard-holders; forked timelines |
| **Slaughterhouse-Five** | Unstuck in time | A timeline view that lets her read receipts out of order, by tag and number instead of date |
