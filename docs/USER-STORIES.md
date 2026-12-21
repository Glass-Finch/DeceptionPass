# User stories

Who this is for, what each of them is trying to do, and whether the build does it yet.
Status: **done** (built and tested), **partly**, **not yet**.

## Dee, who is still living with him

- As Dee, I want to open this without it looking like anything, so that a glance at my phone costs me nothing. **Partly**: the notes page exists, but it is a switch she has to find, and the tool opens by name until she flips it.
- As Dee, I want to save what he said tonight in under a minute, so that I do it while I still remember the words. **Done**: Ledger, one field, one button.
- As Dee, I want it to lock the second I put the phone down, so that I never have to remember to. **Done**: locks when the tab is hidden and after a minute or two idle.
- As Dee, I want something to hand over if he makes me open it, so that opening it is survivable. **Done**: the second vault. **Not yet**: help making the second vault look lived in.
- As Dee, I want to get back in six weeks from now on a bad day, so that I do not lose everything to one forgotten word. **Partly**: question cards and shards exist. Nobody has tested whether people still know their answers after six weeks.

## Rosa, who has left

- As Rosa, I want to know what on my phone is still telling him where I am, so that I can turn it off. **Done**: the 24-item check, kept across locks.
- As Rosa, I want to give my advocate one file she can trust, so that I am not scrolling through screenshots in her office. **Done**: the evidence bundle with a printable record. **Not yet**: photos, screenshots, voice memos.
- As Rosa, I want three people to hold pieces of my key, so that losing my phone is not losing my proof. **Done**: shards, with a practice drill.
- As Rosa, I want to move to a new phone, so that the cracked one can go in a drawer. **Partly**: backup and restore work. It is a file she has to carry herself.

## Sam, the advocate

- As Sam, I want to check that a record was not edited after the fact, so that I can stand behind it. **Done**: every receipt is named by a hash of its contents and chained; the bundle carries the raw entries.
- As Sam, I want dates I can defend, so that the other side cannot wave them away. **Not yet**: times are the phone's own clock until outside timestamping ships.
- As Sam, I want to explain this to a client in two minutes. **Partly**: the front page walks through it. Nobody outside the build has tried it.

## Kai, fifteen, whose mum uses it

- As Kai, I want my own place for my own things. **Not yet**: nothing is designed for a child or a teenager.

## Maki, who is building it

- As Maki, I want to be proud to show this, so that it carries the name. **Partly**: her verdict on 2.3.0 was boring, not funny enough, not clear enough.
- As Maki, I want every release written down and tested. **Done**: CHANGELOG.md, 80 tests, a browser run per release.
