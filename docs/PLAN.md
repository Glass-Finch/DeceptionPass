# Plan

## What the first real version has to do (MVP)

One person, one phone, no help desk. She can:

1. Understand what this is in ten seconds.
2. Make a vault she can still open in six weeks.
3. Save a receipt in under a minute.
4. Hand over something survivable if made to.
5. Get everything back after losing the phone.
6. Give an advocate one file that holds up.

## Where each of those stands

| # | Need | State | What is missing |
|---|---|---|---|
| 1 | Understand it in ten seconds | Shaky | Maki's read of the front page: too boring, not funny, not clear. Needs a rewrite and five strangers trying it. |
| 2 | Still open it in six weeks | Unproven | The cards are built. Whether answers survive six weeks is untested. See "The memory question". |
| 3 | Save a receipt fast | Works | Text only. No photos, screenshots or audio. |
| 4 | Something survivable to hand over | Works | Help filling the second vault so it reads as real. |
| 5 | Get it back | Works | Backup is a file she carries. No printed or QR shards. |
| 6 | A file that holds up | Partly | No outside timestamp. |

## Order of work

**Now (before anyone real uses it)**
- The memory question: settle how people get back in. Owner: Maki rules, Gemini reviews, Frank builds.
- Front page and voice: say what it is, be funny, be short.
- A real iPhone run of everything. Nothing has been on one.
- Offline install (service worker, manifest), so it works with no signal and does not depend on the host.

**Next**
- Photos, screenshots and voice memos as sealed attachments.
- Outside timestamps on the anchor root.
- Printed and QR shards.
- A knock the person chooses herself.

**Later**
- The text-hiding library gets a screen.
- A version for a teenager.
- A signed build that does not come from a website.

## The memory question

The lock is only as good as what a frightened person can reproduce exactly, weeks later.

What the research says, plainly:
- Google's own study of security questions found people forget made-up answers and that honest answers to common questions are easy for others to guess. Both failures at once.
- People keep what they felt and sensed (taste, smell, colour, what was in their hands) far longer than facts and names.
- A cue you wrote yourself brings a memory back better than a cue someone else wrote.
- Recognising is easier than recalling. Picking your picture out of a set is easier than typing a word.
- Getting something back from memory, repeatedly and with gaps between, is what makes it stick.

What 2.4.0 does with that: every card asks for a real memory and for its sensory detail. The made-up cards are gone.

What is still open, for Gemini and Maki:
- **Exact wording.** The memory survives; the phrasing drifts ("cherry chapstick" or "chapstick, cherry"). A key cannot be "close enough". Options: ask for answers in a fixed shape (one colour, one object), strip little words and punctuation, or accept fewer, longer answers.
- **Her own questions.** She writes the cue. Best for memory. The cue would sit readable beside the vault.
- **Pictures.** Reaction GIFs, memes, her own photos: she picks hers out of a grid, in order. Easier than typing. Needs many pictures to be strong, cannot ship other people's copyrighted images, and her own photos would sit on the device.
- **Practice.** Ask her to unlock again the next day, then in three days, then in a week, so the answers set.
- **Someone who knows her.** Real memories are the ones a partner may know. Asking for the sensory detail, and for memories from before him, narrows that. It does not close it.

## New rooms Maki has asked for (21 Dec 2026), not built

Each is written as: what the person gets, what it would be built from, and what could go wrong. The outside sources
below come from Frank's own knowledge unless a link was checked today; every one needs checking before it is built on.

### 1. Say This (rights in the moment)
- **Gets:** one big-print card to read aloud when stopped, questioned or at the door. "I am using my right to stay silent. I do not agree to a search. I want a lawyer. Am I free to go?" Versions for a traffic stop, a knock at the door, an arrest, an immigration agent, a school or hospital. English and Spanish first. Works with no signal.
- **Also:** one tap to start an audio recording that is sealed as a receipt; one tap to text a chosen person "I have been stopped" with the time.
- **Built from:** rights wording published by the ACLU, the National Lawyers Guild and the Immigrant Legal Resource Center (their red cards). Use their wording, credit them, do not improvise law.
- **Lawyers in the moment:** there is no service that hands a stranger a lawyer on the spot. What exists: National Lawyers Guild legal-support hotlines in some cities, public defender offices, state legal-aid directories (LawHelp.org), immigration legal directories (ImmigrationLawHelp.org), local bail funds. The room would hold her own numbers, entered ahead of time, and a directory by state.
- **Risk:** rights differ by state and by who is asking. A wrong card is worse than none. Needs a lawyer's read before release.

### 2. Papers (immigrants and mixed-status families)
- **Gets:** a family plan (who picks up the kids, who has power of attorney, where the documents are), sealed copies of documents, an emergency sheet for a caregiver, a know-your-rights card for the door, the numbers to call if someone is taken.
- **Built from:** ILRC family preparedness plan and red cards; NILC and United We Dream rights material; ICE's public detainee locator and the immigration court's public case-status line (both are look-ups by number, to link out to, not to scrape); Freedom for Immigrants' detention hotline; ImmigrationLawHelp.org.
- **Risk:** a list of a family's documents and statuses is the most dangerous thing this tool could hold. It must live in the vault, never in the clear, and never in the second vault.
- **Line:** this is plans, rights and documents. It is not a tool for tracking named officers or their homes.

### 3. Where Is Safe (trans people), from TransTrackr
- **Gets:** Maki's TransTrackr map inside the app, offline: state by state, healthcare, ID documents, discrimination law, schools, family law, shield laws. "I have to drive through these four states" as a route check. A document checklist for a name and marker change, by state.
- **Built from:** TransTrackr's own `states-data.json` (per state, per topic, each with a date). Its data is dated June 2025 and is now 18 months old; it has to be refreshed before anyone relies on it. Sources to refresh from: Movement Advancement Project equality maps (checked today: they publish state-by-state trans policy maps), the Trans Legislation Tracker, Erin in the Morning's risk map, LegiScan or OpenStates for bill text. Refuge Restrooms has an open API for safe bathrooms.
- **Risk:** stale law data sends someone into the wrong state. Every entry needs its date on screen.

### 4. Plain Words (what companies do with your data, and how to make them stop)
- **Gets:** for each big company, five lines a child could read: what they collect, who they sell it to, how long they keep it, how to see it, how to delete it. A button that writes the deletion request for her to send.
- **Built from:** Terms of Service; Didn't Read (grades and plain summaries, has an API); JustDeleteMe (open list of how to delete each account and how hard it is); Yael Grauer's data-broker opt-out list; Privacy Rights Clearinghouse's data broker database; open-source request-letter generators such as datarequests.org; California's Delete Act one-stop deletion platform for brokers.
- **Risk:** a summary written by a model can be wrong about a legal document. Summaries should come from the sources above or be checked by a person, and carry a date.

### 5. Starwoven (a room for talking to God, or to yourself)
- **Gets:** Maki's Starwoven inside the vault: ask one question, several voices answer, one weaves them. For someone alone in the worst week of her life.
- **Built from:** Maki's `starwoven-site` (five models and a weaver), and the model plumbing this app already has.
- **Risk:** every remote model sees the question. Default has to be a model on the device, or a plain warning and a choice each time. What is asked and answered stays in the vault.

### 6. People Who Help (the underground railroad, and lasagna)
- **Gets:** a short, offline list of people who simply help, by need: a hot meal (Lasagna Love), anything local (211), free stuff nearby (Buy Nothing groups, Little Free Pantry), a way out of a hostile state or country for LGBTQ people (Rainbow Railroad, A Place for Marsha), travel for care (Elevated Access volunteer pilots, practical-support funds), small cash for trans people (Trans Lifeline microgrants), a bed tonight (the domestic violence hotline routes to shelters), mutual aid groups by city.
- **Pairing:** Maki wants people matched with someone who will drive them, house them or hide them. Frank's view: point to groups that already vet their hosts and drivers, and do not build our own matching yet. A stranger-matching service is exactly where an abuser or a predator signs up as a helper, and vetting is the whole job. If Deception Pass ever does pairing, it starts with her own people: the shard holders she already trusts get a second role.
- **Built from:** each organisation's own public page. No account, no referral tracking, links only.
- **Risk:** a dead link on the worst day. Every entry needs a checked-on date.

### 7. Picture keys (memes, reaction GIFs, her own photos)
See "The memory question" above.

## What to do first, Frank's proposal

Say This first: it is small, offline, needs no outside service, and helps on the worst day. Then Where Is Safe, because
Maki already built the data shape. Papers and Plain Words need a lawyer and fresh sources. Starwoven needs the
on-device model question answered.


## Added 21 December 2026, 2 AM

### Built: Say This (2.5.0)
One question at a time: where are you, who is it. Then one line at a time. Six situations (street, car, door, arrest, immigration agent, protest), English and Spanish, reachable from the front page and the unlock screen without unlocking. Words are ours, from ACLU, NLG and ILRC guidance; not their text, not lawyer-reviewed, Spanish not reviewed by a native speaker.

### Maki's new asks, and what each needs
- **Record, upload, share video.** Recording needs the sealed attachment pool, or it writes an unprotected file to the camera roll. Sharing needs somewhere to share to. First step: record to a sealed receipt on the device.
- **Share where police are.** Needs a server, accounts or anti-abuse, moderation and a plan for false reports and for reports used to hurt people. Not started. Existing community tools and hotlines should be linked first.
- **Help protesters.** Started: the protest card. Next: a checklist before you go (passcode on, face unlock off, number on your arm, who knows where you are), and the one-tap "I have been stopped" text.
- **Use the phone's own data, with permission.** Location to pick the state's rules without typing; camera and microphone to record. Each is asked for at the moment it is needed, never at start-up, and nothing is sent anywhere.
- **A home page for Maki Lisk** linking all of this and all her work. Its own small site.

### The Receipts: Gemini's spec, checked before building
Gemini specified this room in full (schema and an ingest script). Checked against the sources and the code as written:

- **Dead address.** The lobbying API at `lda.senate.gov` shows a notice that it is gone after 30 June 2026; it moved to `LDA.gov`. The script points at the dead one.
- **Model names.** `deepseek-flash` and `deepseek-v4-pro` are on DeepSeek's own page. `gemini-4-carbon`, `gemini-4-neon` and `gemini-nano-banana-3` are not on Google's models page (copy dated 2 November 2026), which lists `gemini-4-argon`. The app now offers the confirmed names.
- **Wrong label on donors.** The script asks the FEC for individual donations grouped by employer and labels each row a PAC. An employer's staff giving money is not a PAC.
- **Wrong person risk.** Lobbyist contributions are matched to a politician by last name only. Two members called Johnson would get each other's money.
- **"Lobbied by" overstates.** A filing that mentions a bill is shown as lobbying on that vote, with the filing's whole income as the amount.
- **Placeholder shown as real.** It pulls "vote number 1" of the session as the featured vote. That is usually a quorum call.
- **House votes need a key the script may not have.** The House Clerk publishes every roll call as a public file with no key.
- **A model writes about named people.** The script asks a model for "brutal" impact lines and a call script per vote and publishes them unreviewed.

How Frank would build it instead: records only, same treatment for every politician of every party, official summaries where they exist, every number linked to its official page, a neutral call script the person fills in ("I am a constituent. I am calling about ___. I would like the member to ___."), no model-written characterisations of a named person without a human reading them first, and money and votes shown side by side without an arrow claiming one caused the other.

## Added 21 December 2026, after 2.5.1

Built tonight: Before you go out, Tell my people, In jail, In immigration detention, Disabled, a translate link, a maker link.

Asked for and not built, with the reason:

| Ask | What it needs | Frank's proposal |
|---|---|---|
| Message goes out by itself if you never check in | A server that holds a sealed message and a timer | Smallest honest version: you arm it before a protest, it holds one encrypted message and recipient list, sends if you do not disarm. This is the first thing in the whole project that needs a backend. |
| Saved lawyer and contacts ready before unlock | Storage outside the vault | Option A: keep them in the phone's own Contacts under a group name and say so. Option B: a small second container sealed with a short PIN. Gemini to weigh. |
| Sealed incident record: officers, badges, injuries, photos | Attachments in the vault | Follows sealed photo and audio attachments already on the list. |
| Voice entry | Nothing: the keyboard microphone works in every field | The screen says so. A built-in recogniser would send audio to Apple or Google. |
| Rate jails and police departments, with pictures | Server, accounts or proof-of-presence, moderation, a legal home | Institutions only to start. Link out to existing oversight bodies and complaint forms per state. |
| Rate individual officers with pictures | The same, plus a real risk of wrong-person harm | Frank will not build a public photo board of named individuals. The private sealed record and the official complaint route cover the need. Maki rules on anything further. |
| Report an officer and see who else has | A complaint writer (no server) and a reader for public misconduct records (per city or state, where published) | Build both. The writer fills internal affairs, oversight board, state AG and DOJ forms from one sealed record. The reader shows only what an official body or court has already published, with the link. That gives the pattern across people without the app deciding anyone's guilt. Frank's earlier "no" was to an unmoderated photo board, not to this. |
| Share live police locations | Server, moderation | Still parked. |
| More languages | Translators who know the law | Start with the five most asked for at ILRC red-card orders. |
| Show-to-officer mode | None | Full-screen single line, high contrast, no buttons. Cheap. Next. |

## Gemini's rulings, 21 December 2026, and the order of work from here

Gemini agreed with Frank on silence over lying, on the fighting-back text, and on a complaint writer plus a reader of official misconduct records in place of a photo board. It agreed with every correction Frank made to its Receipts script.

Rulings taken: contacts live in the phone's own Contacts and lock-screen emergency card, not in a second container. No server in this project, ever; a check-in relay, if Maki wants one, is a separate Glass Finch project that holds only a sealed message and a timer. No words in a translator address. Show-to-officer mode: built.

Cut: live police-location sharing (link to local rapid-response hotlines instead), photo rating boards, built-in voice entry. Parked for state lawyers: sobriety-test rules, minors at school, protection orders (link to WomensLaw.org and state ACLU chapters).

| Version | What |
|---|---|
| 2.5.2 | Done: the list above. |
| 2.6.0 | A real iPhone run. An offline service worker and manifest so Say This opens with no signal. Two cards: airports and borders, eviction day. |
| 2.7.0 | Sealed photo and audio receipts. |
| 2.8.0 | Hybrid Deck v2 and the complaint writer. |
| 2.9.0 | The Receipts, records only. |

One ruling is Maki's alone. Gemini points out that the front page links to her site, which carries her name, work history and handles, and that the link ties her personally to a tool about abuse, immigration and police. She asked for the link. It stays until she says otherwise; the other choice is the Glass Finch GitHub page.
