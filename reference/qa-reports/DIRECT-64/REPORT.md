# DIRECT-64: 6-4 "Low Tide". State, 12-23, 2:33 PM

**State.** Pushed head 1c47764d5, on World 6's fourth push (70fc7b877). The lead played it whole at d69fef9e1, both shapes, and accepted it as a level, and accepted every sheet since. It is not final: the ship's hull (ENG-W6TIDE) and the planks' brown rope (ENG-STEPFOOT) are built and not in the base yet, and the full bar has not run on one head.
**Exact next step:** ENG-W6A sends the hash with the hull and the rope. Merge that hash, put `hull: true` on the 12 pieces of the ship and `ropes: true` on the planks, look at the ship, the hoist and the three old drawing faults in both shapes, run the quick gates and the forty seeds, then give the lead the word to play it whole.

## What changed since 1:15 PM
1. Boards stand as decks on posts of wreck; the ship stands on its timbers (`decks-on-posts.jpg`, `ship-on-its-timbers.jpg`).
2. Five puddles, not seven. Two of the old leaps are dry: a deck and a lump of hull (`dry-leaps-and-last-flag.jpg`).
3. One more flag past the keel (x 1790), before the last dive home. A swimmer takes every flag home at any depth.
4. The chair's line and the spoon's place at the table are OUT until ART-W6 paints the chair and the table. **OWED: a note in the level's row says how to put both back.**
5. The planks hang from a hoist (`planks-on-a-hoist.jpg`), laid with the next base.
6. 6-4 is in the seed table, so the shared tests judge it as a hand-laid level.

## How hard (the shared hand 1.2; about)
| Place | Child misses in 100 | Ordinary |
|---|---|---|
| First puddle | 33 | 6 |
| First long puddle | 32 | 7 |
| Second long puddle | 29 | 8 |
| First piranha puddle | 28 | 6 |
| Second piranha puddle | 33 | 6 |
| The planks, one climb | 21 | 0 |
| The leap to the keel | 5 | 0 to 1 |
| The two dry leaps | 0 | 0 |

**Tries lost in the whole level, my own sum: child about 2.9, ordinary about 0.5.** The aim is 3.5 and 0.8 to 1. ENG-BOTS2 has 1c47764d5 to read; nothing changes for difficulty before that reading.
**Not measured:** the hand does not see the piranha, so what the fish costs is not in the table. No hand of ours swims, so how often a person loses the crux is not known. A bot that wastes nothing takes 19.7 s there, with the gray within 158 px.

## Checks on 1c47764d5 (or the trial copy with the same rows)
| Check | Result |
|---|---|
| directLevel64.test.ts | 9 of 9 |
| tsc | clean |
| the shared level check, Normal and Easy | empty |
| castBots, a real thumb, seeds 1 to 20, both settings | 80 of 80 home, nobody lifted, median 2:38 to 2:41. Run on earlier layouts with the same floors |
| castBots, seeds 1 to 40, touch and plain, on this head | RUNNING |
| the 113 test files that read 6-4 | RUNNING |
| all 8 flags home, taken by a deep swimmer | yes |
| piranhas, 12 s each | sea out 8 bites, sea in none |
| petals above up 240 | every one of 84 can be reached |
| generality, known lists, picture sizes | pass, on d69fef9e1; owed on the final head |
| registry | pass, on an earlier head; owed on the final head |
| roadmap check | CANNOT RUN here: this copy has only recent commits |
| drawcheck, frame times against 4-3, lock, build and chunks, whole suite | NOT RUN on this layout; owed on the final head |

**The old whole suite** (head e932fb7fc) was stopped at 558 of 1,121 files, so it is not a result. Its reds: w6.test, w6Game, gen2/game, gen2Pits, gen2/seeds, fallEnds and flowerReach (cures by ENG-W6MUD are in the base; to be proved by the run on the final head), artUse (World 5's pictures: the base's, confirmed by ENG-W6A; green on live main), gen2/darkBots (ran out of time; running alone).

## Rough, named
1. The ship is drawn as plain blocks until the hull is laid; the planks have no rope yet.
2. The three drawing faults (`three-drawing-faults.jpg`) and the straight cuts in the sand: ENG-W6TIDE's cures, to be looked at again on the next base.
3. No chair, no table. ART-W6.
4. In one play of three the crab's line was skipped: the bot ran on under Dot's opening card.

## Whose work
The mud, footprints, the sea, the gray and the hull are the World 6 piece builders' (ENG-W6MUD, ENG-W6TIDE, ENG-W6CLAW), the rope is ENG-STEPFOOT's. Mine is the level: where everything stands, its words, its tests.

## Learned
1. **A bot's road is not a child's.** Bots went through the cabins, and swam home deep. Ask of every hard place: can it be gone round?
2. **Trace the lines in a true run.** In stills every line showed; in a run the crux's own line was never seen. `tools/inspect/linesSaid.ts` found it in two minutes.
3. A climb of planks: 100 to 115 px a step, and never two steps under 218 px together, or a double jump skips one.
4. A row's `band` is read 48 px under the feet.
5. A place walked twice needs its lines, flags and petals judged twice: dry with Pokey on foot, then wet with Pokey swimming at any depth.
