# DIRECT-64: 6-4 "Low Tide". State, 12-23, 1:15 PM

**State.** The lead played it whole at d69fef9e1, both shapes, and accepted it as a level. It stands on World 6's third push with the piranha (231f10572). Not final: three drawing faults are with ENG-W6TIDE, three shared tests with ENG-W6MUD, and
the full bar is not run.
**Exact next step:** take the base with those cures, look at the three places again (`three-faults-shoot.mjs.txt`), then the full bar once on that head. If the chair is still not painted, take its line out of the level's row first (the lead's ruling).

## What changed since noon
1. **The crux is shut.** The wreck's keel stands solid to the bed (x 2920 to 3160, up 880). Out, Pokey climbs over it by five planks that give; home, Pokey climbs out on a step by the stern and leaps. Nothing leads round it, and a test holds that.
2. The mast (the first log) stands up and carries its barrel, the nest to the door. Footprints. The spoon's place at the table. 99 petals.
3. A piranha in each of the last two puddles, rings first (`piranha-both-puddles.jpg`).
4. Nobody speaks when Pokey is hurt. Four lines mended: the chair's came too late and hid "It's awake. Swim!"; "She's waiting" came too late to read.
5. Easy: a heart by every flag, home too; a solid first step at the planks.

## How hard (the shared hand 1.2; about)
| Place | x | Child misses in 100 | Ordinary |
|---|---|---|---|
| The planks, one climb | 2670 to 2980 | 20 | 0 |
| The leap to the keel | 3345 to 3100 | 5 | 1 |
| First piranha puddle | 14,150 | 28 | 6 |
| Second piranha puddle | 14,790 | 33 | 6 |
**The whole level without the crux and without the fish, by ENG-BOTS2's reading at a1d8c5367: tries lost, child 4.6, ordinary 0.5.** The hand does not see the fish, so what it costs is NOT measured; one who never looks was bitten 27 to 38 times in 100 (the
old fish, my own script).
**The crux:** 18.8 s for a bot that wastes nothing, the gray 105 to 180 px behind at the keel (two readings, theirs and mine): 1 to 1.5 s to spare. How often a person loses it is NOT measured: no hand of ours swims.

## Bots, on d69fef9e1
40 of 40 home, nobody lifted: castBots seeds 1 to 10, kid and adult, both settings, a real thumb. Median 2:41 to 2:42, none under 2:00. They swim home by the deep road, not over the top: it is the shorter.
**The petals** (they mark the road along the top, so no bot proves them): all 84 that hang above up 240 were taken, 71 from the water or a floor, 13 by one hop from the rock under them (`petals-*.ts.txt`).

## Checks so far
| Check | Result |
|---|---|
| directLevel64.test.ts | 9 of 9; with the keel cut open the new one goes red |
| tsc | clean |
| generality, known lists, picture sizes | pass |
| roadmap check | CANNOT RUN here: this copy has only recent commits |
| the whole suite, on e932fb7fc | running; reds so far below |
| registry, lock, seeds 11 to 40, frame times | not yet: on the final head |

**Reds so far:** w6.test, w6Game, gen2/game, gen2Pits (the old rolled 6-4) and fallEnds: ENG-W6MUD's, by the lead's ruling. flowerReach: it reads the level dry and undug; with the lead as open. artUse: World 5's pictures, the base's
(ENG-W6A confirmed it), green on live main.

## Rough, named
1. Stripes under the wreck's deck; the sea seen inside the ground as the last wall opens; a straight wall at both ends of the sea (`three-drawing-faults.jpg`). ENG-W6TIDE.
2. Two straight cuts in the sand at the bow. Cured by ENG-W6TIDE, not in the base yet.
3. No chair, no table; the stern is plain earth. ART-W6.

## Learned
1. **A bot's road is not a child's.** Bots went through the cabins, and swam home deep. Ask of every hard place: can it be gone round?
2. **Trace the lines in a true run.** In stills every line showed; in a run the crux's own line was never seen. `tools/inspect/linesSaid.ts` found it in two minutes.
3. A climb of planks: 100 to 115 px a step, and never two steps under 218 px together, or a double jump skips one.
4. A row's `band` is read 48 px under the feet.
