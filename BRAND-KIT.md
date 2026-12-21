# Brand Kit: Deception Pass

Part of the Glass Finch family. The house brand lives in the [King Maki Lisk hub](https://github.com/makijurowski/KingMakiLisk/blob/main/BRAND-KIT.md). This file is the skin for Deception Pass, and it is deliberately quieter than the rest of the family. This is a tool for people in danger. It should feel calm, serious and trustworthy, never clever.

## Mood

Deep night water. Named for Deception Pass, the strait in Washington, and it should feel like standing at the railing there after dark: still, cold, and solid under your feet. Calm over flashy. A frightened person needs to feel that the thing under their thumb is steady.

## Colour

From `src/ui/app.css`. These are the real tokens.

| Token | Hex | Role |
| --- | --- | --- |
| `--night` | `#0c091f` | the ground, the veil, the dark the whole app sits in |
| `--deep` | `#161332` | panels and cards |
| `--water` | `#241f49` | raised surfaces |
| `--dusk` | `#39346a` | borders, dividers |
| `--fog` | `#b3b4d7` | muted text |
| `--star` | `#ededfc` | primary text |
| `--paper` | `#f7f1e5` | the question cards and anything that should read like it was handwritten |
| `--ink` | `#191731` | text on the paper surfaces |
| `--sun` | gold | the one warm accent, used for primary actions only |
| `--alarm` | warm red | danger and destructive actions only |

One warm thing (`--sun`) in a cold room. Alarm red appears only where something is about to be deleted or is genuinely dangerous. Do not decorate with it.

## Type

Three typefaces ship inside the app, in `src/art/`, loaded locally. **No web fonts, ever.** A strict Content-Security-Policy blocks every third-party request on purpose, so a font fetched from Google would both fail and leak that the page loaded. If you add type, add the file to the repo and load it locally, or use a system stack. This is not a style preference. It is part of the threat model.

## Imagery

Maki's own artwork, from `Glass-Finch/fl-domain-site`, re-encoded with metadata stripped. The door, the ink, the save glyph. Abstract and calm. No photographs of people, no faces, nothing that could identify a user or a place.

## Voice

Plain, kind, grave. See [STYLE-GUIDE.md](STYLE-GUIDE.md). The one rule that matters: a person reading this with a flashlight in their face has five seconds and a pounding heart. Write for that person. Short words, present tense, no jokes at their expense.

## Don't

- Don't add a web font, an analytics tag, or any third-party request. The CSP will stop you, and it is right to.
- Don't make the UI cute. Calm is the aesthetic.
- Don't use alarm red as a colour. It is a warning, not a decoration.
