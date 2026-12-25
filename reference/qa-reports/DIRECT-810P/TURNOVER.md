# Turnover: the real 8-10 (DIRECT-62, Fri 12-25)

**It plays, and it is not switched on.** The three painted rounds are one level now. In the real game (dev build, by script on touch) it was won from the first page to the last, and then her talk came: Normal upright 128 s, Normal sideways 133 s, Easy upright 85 s, no heart lost in any.
On this branch the game still has the OLD 8-10: `src/game/direct/world8.ts` keeps its two empty places for it, so whoever builds from here gets the game as it was at b46f9e5874.

## Switch it on (two lines, `world8.ts`)
- in the place of `// (8-10's import, DIRECT-65)`: `import { LEVEL_810 } from './level810.ts';`
- in the place of `// (8-10: LEVEL_810, here)`: `LEVEL_810,`

## What is new
| file | what |
|---|---|
| `direct/level810.ts` | the three woods side by side, 740 px apart; their rows came out of `monarchHarness.ts`, word for word; the toy pages (8-70, 8-71, 8-72) read them from here |
| `pieces/monarchNights.ts` | from round to round: a round won puts him in the next wood; his hearts go with him; the third won wins the level; a lost life puts him back at the start of the round he is in; cut off by the phone, he goes on in that round |
| `level810.test.ts` | five tests: nothing inside a round has moved; the hearts; the lost life; how far the view goes; the phone |
| small | `dream.ts` `within` (the flowers sleep while he is in another wood), `room.roams` (the view stops at the trunks and keeps its usual nearness), `monarch` on a stage is a list |

Pictures: `one-level-upright.jpg`, `one-level-sideways.jpg` (the second and third round and both ways over, in the game), `one-level-where-the-view-stops.jpg` (every end of every wood, both ways up: 0 px past the trunk).

## Open, worst first
1. **Her page windows are not in the game.** On the toy page small windows at the top show the pages he has, and glow for "she would read two now". The game's own top bar has nothing like it, so how many pages are left, and that daring pays, is not shown. `MonarchNights.far()` and `.glows()` are there to read. Needs building and a look by the lead.
2. **The old fight is all still there**, and with the level switched on some tests that count guardians will fail until it is out. The pattern to follow is commit 98407cbd86 (7-10).
3. **The way over from round one to two and from two to three is a short dark cut.** One to two is good. Two to three jumps from him hanging alone to him on the floor: look at it moving.

## To take out, in the same commit as the switch (lead, 12-25, 4:41 PM)
Not yet proved by the search over the whole built game that the lead asked for; these are only the files that name them today:
- `bossDefs.ts` entry 8 and its tip (about lines 1546 and 2270); `monarchSprite.ts`, `monarchAtlasData.ts`, `enemies/monarch-atlas.webp`; `lairMonarch.ts`, `lairMonarchObjects.ts` and their cases in `lairArt.ts`; `bossArt.ts` PAINTED 8; BossCards lines for 8.
  **`monarchSmall.ts`, `tools/art/w8/monarch.py` and `tools/art/storyart/cards.py` name the atlas or its reader too: read them before anything is deleted.**
- `w6to10/bosses/monarch-anim.webp` and `monarch.json`; `lairs/lair-monarch-calm.webp`, `lair-monarch-rage.webp`, `lairplates-monarch.webp`; their lines in `manifest.json`, `lairs.json`, `lairplates.json`; the name in `artCutin.test.ts` (a list of files that exist, no check loosened); then the catalog's rows and `python3 tools/art/catalog_master.py --emit`.

## Words, the lead's, ready to go in with it
- Tip (`storyBosses.ts`): "Three nights, three pages. She only wants to stay awake."
- Her card (`creatureLore.ts` guardian_8): "The Night-Wing Monarch stays up every night to write down what everybody dreams. Nobody ever asked what she dreams. She has not slept in years, so she could not say."
- Her first line (`storyBosses.ts`, SCOUT-W6's): "Good evening, little climber. They say you have met seven of us. You took the long way, through the dreams. I hoped you would."
- Pokey's journal line for 8-10 stays as it is.
- Still the old fight's words: 8-10's row in `stagePlan.ts` / `worldsData.ts` ("Face ... hit back"), and `bossDefs.ts`'s tip.

## Rules agreed with the lead
One set of hearts for the three. The third star untouched, like all of World 8. "On Easy a heart as each round begins": NOT built, because on Easy nothing in this level costs a heart, so there is none to give back; the lead to say if that is wrong.

## Checked, and not
- Type check clean, generality PASS, and the new five, the Monarch's, the dream's and the font tests: see the last commit's message.
- **The full suite has never finished.** On 9fe527700 it was stopped by its time limit after 3318 passed and 1 failed (a bare font name in 8-2's flowers, mended since in 25e565017). On this tree it was not run.
- Not run on the one level: Easy sideways, a lost life by touch (only by the test), drawcheck, clipcheck, chunkcheck, first loads (`recordfiles.mjs --only 8-10`), paintcheck, a phone, sounds.
