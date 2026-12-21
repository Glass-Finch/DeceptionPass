# User stories

Who this is for, what each of them is trying to do, and whether the build does it yet.
Status: **done** (built and tested), **partly**, **not yet**.

## The big picture

Deception Pass started as a locked box for one kind of person. Maki's direction on 21 December 2026 is wider: "the ultimate citizens app." The whole thing is five jobs.

| Job | For whom | What it means | Where it stands |
|---|---|---|---|
| **Keep** | Anyone who may need to prove something later | A sealed place for receipts, records and documents; a second vault to hand over | Built. Text only. |
| **Know your rights** | Anyone stopped, questioned, at a door, at a protest | What to say, one line at a time, with no signal and no unlocking | Built in 2.5.0 as Say This. Not lawyer-reviewed. |
| **Know where you stand** | Trans people, immigrants, anyone moving or travelling | Law by state, a family plan, the documents to carry | TransTrackr is live on its own. Papers is not built. |
| **Follow the money** | Any citizen | Who represents you, how they voted, who pays them, where the money goes, with the official record one tap away | Specified by Gemini as The Receipts. Not built. |
| **Find help, and help back** | Anyone in a bad week; anyone at a protest | People who simply help; recording and sharing what you see | A plan only. |

Each person below is one face of those jobs.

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

## Lupe, stopped on her way home

- As Lupe, I want to be told what to say one line at a time, so that I do not have to think. **Done**: Say This asks where I am and who it is, then shows one line per screen.
- As Lupe, I want it in Spanish. **Done**: every card and step. A native speaker has not reviewed the Spanish.
- As Lupe, I want it to work with no signal and without unlocking anything. **Done.**
- As Lupe, I want to record what is happening and have it kept safe. **Not yet**: needs sealed attachments.
- As Lupe, I want one tap to tell my sister I have been stopped. **Not yet.**

## Jo, at a protest

- As Jo, I want to know my rights before I go and while I am there. **Done**: the protest card and walkthrough.
- As Jo, I want to film and have the video survive my phone being taken. **Not yet.**
- As Jo, I want to know where police are. **Not built, and not decided.** It needs a server, moderation and a plan for false reports.

## Ana, whose husband has no papers

- As Ana, I want a plan for the kids if he is taken. **Not yet**: Papers.
- As Ana, I want to find where he is being held. **Not yet**: a link out to the public locator, with a warning about what the link reveals.

## Sky, driving across four states

- As Sky, I want to know what the law is in each state I pass through, and how old that information is. **Partly**: TransTrackr shows each state with a check date. No route view. Data read by machine, not person-checked.

## Dev, who is angry about his rent

- As Dev, I want to see how my representatives voted and who funds them, with the proof. **Not yet**: The Receipts.
- As Dev, I want the phone number and what to say. **Not yet.**

## Added 21 December 2026, 2.5.1: rights at every step

Maki's rule for this batch: these are quick, tense moments, so the app fills in what it can and asks for as little as it can.

### Lupe again, before she leaves the house
- As Lupe, I want a list of what to do before anything goes wrong: numbers on my arm, who to call, what I am carrying, cash counted. **Done**: Before you go out.
- As Lupe, I want to know that police may lie to me and that silence beats a lie of my own. **Done.**

### Marcus, in the back of the car
- As Marcus, I want to tell my people I have been arrested, where I am, the charge and what I need, in under a minute. **Done**: Tell my people, handed to the phone's own Messages, Mail or share sheet. Time, police-or-immigration and "Call my lawyer" are filled in; location is one tap.
- As Marcus, I want the message to go by itself if I never get my phone back. **Not yet**: needs a server and a check-in timer. See PLAN.
- As Marcus, I want my lawyer and my people already saved so I do not pick them under pressure. **Not yet**: they would have to live outside the vault. Open question for Gemini.
- As Marcus, I want to record names, badge numbers, supervisor and injuries. **Partly**: lines in the message. A sealed record inside the vault with photos is not built.
- As Marcus, I want to know what to do when the arrest is wrong. **Done**: on the Arrested card.

### Marcus, two days later, in jail
- As Marcus, I want my rights inside: lawyer, silence, medical care, when I see a judge, what I can refuse. **Done**: In jail card and walk.

### Ana's husband, in an immigration facility
- As Ana's husband, I want to know what to say and what never to sign. **Done**: In immigration detention card and walk.
- As Ana, I want to find where he is held. **Partly**: the card says to keep the A-number for the ICE locator. No link or lookup is built.

### Ren, with police at the door for a welfare check
- As Ren, I want to know I do not have to open the door, and what to ask if they take me anyway. **Done**: Welfare check, or held for mental health.
- As Ren, I want to know what I can refuse inside. **Done**: medication without an emergency or court order; papers I do not understand.

### Tia, who is Deaf and uses a wheelchair
- As Tia, I want words for "I cannot do that with my body, I am not refusing" and to ask for an interpreter before questions. **Done**: Disabled, or I need something to be safe.
- As Tia, I want the phone to show those lines full-screen to an officer. **Done** by the one-line walk; a dedicated "show this to the officer" mode with flashing contrast is not built.

### Anyone who reads neither English nor Spanish
- As a Vietnamese speaker, I want this in my language. **Partly**: a link opens Google Translate with the screen's words. Machine translation of rights language can be wrong. Hand-checked languages are the real answer.

### The big picture, updated
| Job | Rooms | State |
|---|---|---|
| Keep | Vault, receipts, shards, cover drawer | Built |
| Know your rights | Say This: ten situations, getting ready, tell my people | Built, unreviewed by a lawyer |
| Know where you stand | TransTrackr | Live, machine-read data |
| Follow the money | The Receipts | Not built |
| Find help | People Who Help | Not built |
| Hold them to account | Sealed incident record, rating jails and departments | Not built |

### More situations, added at 2 AM because the scope keeps exploding, which is the point
- As anyone stopped, I want the words to ask for the body camera to be on and kept, a supervisor, a name and badge. **Done**: Things you can ask for.
- As a woman alone on a dark road, I want to check the car behind me is really police. **Done**: 911 dispatch check, on the same list.
- As a trans man about to be searched, I want to ask for an officer of the gender I name. **Done**: the words are there. Policies differ by department; a per-state note is not built.
- As a mother whose son is in crisis, I want a crisis team, not officers. **Done**: the words and 988. A directory of local mobile crisis teams is not built.
- As someone released the next morning, I want to request the footage before it is deleted. **Partly**: the list says what to ask for. A letter generator per state is not built.
- As someone hurt in an arrest, I want my injuries on record. **Partly**: words on the Arrested card and a line in the message. Sealed photos in the vault are not built.
- As someone who thinks the arrest was wrong, I want to know where to fight it. **Done**: Arrested card.
- As a parent picked up at work, I want my children collected. **Partly**: a tick in the message. No saved plan.
- As a teenager stopped at school, I want rights written for a minor. **Not yet.**
- As someone at an airport or border crossing, I want the rules there, which are different. **Not yet.**
- As a tenant with a landlord and a deputy at the door, I want eviction-day rights. **Not yet.**
- As someone served a protection order or trying to get one, I want the steps. **Not yet.**
- As a driver, I want the rules on breath and field sobriety tests in my state. **Not yet**: differs by state, needs a lawyer.
- As a witness filming, I want what to do with the video afterwards. **Partly**: protest card. Sealed upload is not built.
- As a person leaving jail with nothing, I want a ride, my property back and my next court date. **Not yet**: belongs in People Who Help.
- As Maki, who was harmed by specific officers, I want to report them and find out whether I am the only one. **Partly**: where to file is on the Things you can ask for list. Next: a complaint writer that fills the form from the sealed incident record, and a look-up of complaints and discipline already on the public record for a badge number. Maki: "There needs to be accountability."
