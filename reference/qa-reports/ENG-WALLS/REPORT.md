# The level check walked through walls (ENG-W6HERD, Thu 12-24)

**The hole.** To `levelCheck.ts` a floor was one piece from end to end, whatever stood on it. Pokey "landed" on its edge on this side of a wall and went on from its other end. Found in 7-7.
**The cure, for every level** (`CheckOptions.parts`): a wall that stands and that he can't get over (higher than every jump he has plus the lip's hoist; a pile of blocks counts as one wall) parts the floor under it. A lower one, one he fits under, a broken or a pushed one parts nothing.
**Nothing live can move by it:** it is on only where a finished level is judged whole (tests, gates). The generator, Easy, petals and whoever builds with the check have it as it was.
**Who opens a wall has to be named** (`wallOpeners.ts`), and he has to get to them while it still stands: then the check takes it down and walks again. Known: 3-3's giant; 3-9's bat, pangolin mum, salamanders, cub; World 7's stone faces, great door, plate for two, dug hall, the giant after the fight; the old ambush ring. **A new kind of gate goes red until it is named there. That is meant.**

**WHAT IT ANSWERS, and what not (corrected 12-24, 1:43 PM, the lead):** "none" below means: no wall stood across THE ROAD that the check had been walking through. It never asked about a fall off the road. I had written "no trap in any live level", and that was too wide: 6-7 had one, and 5-9 has one. That question is asked now: `../ENG-WAYBACK/REPORT.md`.

## What it says of the levels (w7base-3rc10, World 6 as in fa286f3ca)
| Worlds | judged | new reds |
|---|---|---|
| 6 | 9 levels, both settings | **none** |
| 1 to 5 | all levels, both settings, layouts 1 to 4 | **none now.** At first 3-3 and 3-9: neither has a shut road or a way through a wall, the check did not know who opens the wall |
| 7, the new levels | 7-1, 7-2, 7-3, 7-4, 7-7, 7-9 as toys, 7-8 in its place, 7-10's ring | **nothing new now** (7-9 is BAD as before: its halls want their own view). At first 7-1 and 7-10's ring, the same reason |
| 7-6 | as a toy | it was BAD before (15 lines) and has 26 more: its dug halls want a view of their own, as 7-7 had |
| 8 to 10 | all, layouts 1 to 4 | none |

NOT judged: 7-5 (not in that base), 4-D and other boss rooms without a way out of the usual kind.

## How well it sees now
A wall from the ground to the sky put into each level at three places, 225 in all: **the old check saw 72, this one 184.** The 41 it still misses are crossed by something that is no floor: a bouncing pad, a drifting log, a swinging liana, a flight the level lays by name. Whether any REAL wall is crossed that way, counted over Worlds 1 to 5 and 7 to 10: 4-9's five doors, which are laid as doors; 4-8, a hill he gets over by its bud anyway; the old 7-4, which goes. World 6 not counted so.

## Checked
- `wallsPart.test.ts` 4 tests, seven planted faults red. The live levels: 816 builds before and after, not one differs.
- **Every test file in `src/game` that uses the check, 164 files, 1,948 tests, on the base:** 17 red. 12 are the new 7-8 against its old tests (step F, not from this: the ones I ran again on the untouched base are red there too). 5 were from this, both looked into and mended: the rolled 3-9 (its ambush ring's wall, a kind nobody had named) and the wind toy (its upper floors were 900 px of earth, so its lower road ran through rock; they are ledges now, no rule touched). Those files green since.
- NOT RUN: the whole suite, draw check (nothing drawn changed).
