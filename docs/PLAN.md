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
