# ENG-W6A: World 6's base, its hours and its joins

Branch `t-eng-w6a`. The water itself (the swim, gray, rings, light on gray): `REPORT-WATER.md`. The V: `REPORT-V.md`. For a level builder: `LEVEL-BUILDER.md`, `LEVEL-BUILDER-V.md`.
All of it below is CHECKED by me unless it says REPORTED (a lane's own word).

## Worst first
- **The wheels toy (6-74) loses 4 of 18 bot runs on Easy**, each rescued once and then home. ENG-W6TIDE calls the wheels not ready. No level should lay them yet.
- **`artUse.test.ts` is red on every World 6 branch**: eight World 5 pictures nothing draws any more. It came with ENG-W5JOIN's a99f7d30b, in the World 5 base under us (the test is
  green on 2aefee463). A World 5 file: not mine to touch.
- **The whole test list has never run on the join.** Each push runs the 29 World 6 files, and each lane its own list.
- **Frame time was read on a machine with no graphics chip.** It can say "no dearer than before", not how a phone feels.
- **In a level's own ground squares, two or three are still painted in play** (REL-51 has that for all worlds, after release B). The water itself now paints none.
- **ENG-W6BASKET's 121b0fe62 changes the clocks that say how long a level is** (`stageTime.ts`, `eraRoll.ts`): in the fourth push, to be locked there.

## The pushes
| Push | Hash | Lock against the base before World 6 | Bots | Drawcheck |
|---|---|---|---|---|
| first join | c820d7ff4 | 3264 of 3264, 102 of 102 | 270 of 270 on 10 toys | |
| second | 5a02e1901 | 3264 of 3264, 102 of 102 | 232 of 234 on 13 toys; the two on 6-73, cured in the third | |
| third | 9c329d67d | 3264 of 3264, 102 of 102 (run on 769a23259; only drawing files since) | 392 of 396 on every toy; the four on 6-74 | PASS, 6-1 to 6-9, 6-64, 6-70, 6-81, both shapes; worst 5.98 of 7.5 screens, 217 of 400 pictures |

Third push's tests: 29 files of 29 green on 9c329d67d. Logs: `logs/push3-*`.

## What I built since the V
| What | Where | Looked at |
|---|---|---|
| Nine skies, and THE HOUR on everything in front of them: earth, wood, both waters, sand, leaves, splash, door, the light behind Pokey. All baked, nothing in a frame | `skyHours.ts`, one table | `skies-*`, `hours-upright.webp`, `hours-earth-sideways.webp` |
| A bank alone in water never gets thinner than half its own top (it ended in a string of earth) | `protoArt.ts` pillarHold | `banks-noon-and-dusk.webp` |
| No pit's shade across the open sky (6-4's brown smear) | `protoArt.ts` pitsOf | in 6-4 |
| The hole in the roof is a hole IN a dark crown, the hour's own light in it | `waterLightArt.ts` | `hole-in-the-crown.webp` |
| Fish are dim shapes; the splash stands behind Pokey, never over the face | `openWaterArt.ts`, `openWaterPiece.ts` | `splash-and-fish.webp` |
| Clear pools meet their banks with no line | `openWaterArt.ts` drawClearEnds | `pool-edge.webp` |
| The door stands in the ground: the slab in its painted picture is cut away | `stageArt.ts` GATE_FOOT | `door-noon-and-night.webp` |
| Every picture of the water is made under the title card. REL-51 found the first gray cost a slow phone a quarter of a second as Pokey came to it | `openWaterPiece.ts` settle | a test counts them: none in play |
| Rings along a herd's gap; the V prods a neighbour where she is | `ringsPiece.ts`, `theVPiece.ts` | ENG-W6HERD looked, REPORTED |
| The piranha | `ringsArt.ts`, `tools/art/w6/rings_piranha.py` | `piranha-in-6-4.webp` |
| A fruit that falls when Pokey flies into it (`bump`) | `theV.ts` | test only |
| The V's head: an otter's, flat and wide | `theVArt.ts` | `v-head.webp` |

## What the hours cost
`tools/inspect/hourTime.mjs`: toy 6-64 from end to end, 76 views, upright. The same view drawn a second time: middle 27.8 ms with no hour, 21.8 at night, 23.4 at noon. The machine's own
noise is larger than the difference (one earlier run said the opposite, 29.8 against 41.8). So: **no cost I can measure**, which is what baking should give. A lit gray takes 4.6 ms where it took
7.3, by plain smoothing on soft pictures.

## Stand-ins still in it, each at its size against Pokey (89 px)
Every picture in `openWaterArt.ts`, `waterLightArt.ts`, `ringsArt.ts` and `theVArt.ts` is code-drawn and named there: the water's surface, weed, fish 36 px, the crown 600 px wide, the spear
200 px, the round fish 112 px, the V 104 px. Cut from sheets the game ships: the otter, 104 px, and the piranha, 114 px. Nothing was spent.

## Learned
- **Shoot a merge with a fresh page server.** Edited while it runs, vite hands the page two copies of a module: three times I judged a picture whose hour was not on.
- **Look at the level, not the toy.** The banks, the smear, the pool's edge and the door were each found in a builder's level in minutes. My toys had none of them.
- **World 5 had already cured two of these for itself** (`pillarHold`, the pits). Before curing: ask which world has it.
- **A list where nothing ran is not a pass.** `swimBots.ts` said "0/0 PASS" for toys it does not know; it now says so and fails.
