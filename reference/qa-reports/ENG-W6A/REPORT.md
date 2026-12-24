# ENG-W6A: World 6's base, its hours and its joins

Branch `t-eng-w6a`. The water itself (the swim, gray, rings, light on gray): `REPORT-WATER.md`. The V: `REPORT-V.md`. For a level builder: `LEVEL-BUILDER.md`, `LEVEL-BUILDER-V.md`.
All of it below is CHECKED by me unless it says REPORTED (a lane's own word).

## Worst first
- **A JUMP WAS THROWN AWAY, and it cost a heart (the lead's play of 6-2 upright found it; cured, ad9b386a5).** While the slow look along a stretch, or a wheel's or a tide's look, came home after a press (0.3 s), a jump was
  dropped with that press and the held direction walked him on. Tried on the real page, a step and then a jump 0.07 to 0.27 s later: 6-1 upright lost a heart 3 times of 3, 6-7's first wheel (x 3,870, upright, to the right,
  the water not yet turned) one heart; 6-2, 6-5, 6-4 and the other wheels no heart. Now he stands till the picture is home and takes off where he stood: 6-1, 6-2, 6-4 (x 3,040), 6-5 and all four wheels, the wheels both ways
  up. Its test in lookAlong.test.ts is red on the old code. NOT MEASURED: the look at 6-4's start (it did not begin in my tries), and the old code sideways at 6-7's first wheel.
  **OWED, 0.10.23 (the lead's yes): the look down after a story panel (engine.ts stepPanelLook) drops a jump the same way,** in worlds already out.
- **The run before this one** (51504999277, 6a5229191) had one red when it was replaced or ended, greencheck: 6-9's far forest was repainted (79a4602a66) and its counted green was not. All paint, `stills/w6roof-green.jpg`; counted
  again with the lead's yes. My miss: greencheck was not in my own quick list. It is now, after every picture that comes in.
  roadmapcheck and timecheck cannot run here (a shallow clone); both were green in that run.
- **Bare code drawings, looked for in all nine levels** (a still about every 800 px, sideways, Normal; not upright, not Easy, not the wet sea): 6-8's paper birds (ART-W6), 6-7's pipes (ART-W6), 6-8's ruled first water and
  the pod lanterns of 6-6 and 6-9 (mine) are cured, `stills/ripples-pods.jpg`. LEFT: 6-6's root bars at x 16,588, plain dark strips, small (0.10.23).
- **One story line of 6-8 is read whole in 6 plays of 8**, not 7: Flicker's "That bit of paper just flew off." The first lesson about a crumbling floor may come in over a story line, in every world; it is the queue's own rule.
  Not changed.
- **Not run here on this hash:** the draw check over all worlds (15 of its scenes passed on the tree before 6-8, then stopped for World 6's own), slotcheck, clipcheck, kbdcheck, the seed lists. GitHub runs all of them; all were
  green on the second push.
- **buildcheck may go red by chance**: 1-1's build stands at its line (150 ms) on live main as well, red one time in four or five on ENG-BOTS2's machine (20 runs each). World 6's checks cost it about 0.3 ms of 4.7, no more
  could be found. Run it once more before hunting; the cheap cure, later: skip those checks on a stage with no water, mud, tide or root.
- **THE TESTS NOBODY HAD RUN ON THE JOIN.** My own list held 157 of the 1,163 files GitHub runs, and GitHub's first run (51466663910) was stopped for release B's sake. The lead had every one run here before the second
  push: I 351 files, ENG-W5T 593, ENG-BOTS2 the tools' shards 6 to 10 (370 tests, 0 red). What they found, all of it cured:
  - flags too far apart in 6-1, 6-2 and 6-7 (5,600 px at the worst); no heart by four flags of 6-6 and by any of 6-7's on Easy; over two screens without a petal in 6-3 and 6-6; a petal in a step (6-4), one under a needed
    jump (6-7); walls thinner than Pokey, painted as bare earth (6-4, 6-7); stageQuality's five (SCOUT-W6).
  - 6-7's own test never ran on GitHub: it lay where no workflow looks (REL-52 saw it).
  - lists that named what is gone: 174 old paint breaches, ten World 5 beats, the count of goal lines; a report's hour later than its commit.
- **The coming gray lay over the earth of every hill in 6-4's sea**, a flat pane with ruled sides (READ-1 saw it at the door). Cured: it lies in the open water alone, over each floor's sand, thins out there, and
  goes behind the banks. `stills/coming-gray-6-4-door-before-after.webp`. Looked at: the door (both shapes), the keel, the stern, the root wall, the stairs under the ribs, 6-1's last pool; DIRECT-64 looked too. Not looked at: Easy, and a played run.
- **Frame time against 4-3, the line is 1.2** (upright / sideways, ENG-W6MUD's walk on a bot's own road, nobody put back; REPORTED, their da4deee8a and bde669307): 6-1 0.80 / 0.92, 6-4 with its sea in 0.98 / 1.04,
  6-6 1.01 / 1.03, 6-7 0.93 / 0.96, 6-8 1.18 / 0.96, 6-9 1.09 / 0.99 (SCOUT-W6 and ENG-LIGHT, their 07fb2146a; it was 1.30 / 1.16). 6-2 0.63 / 0.87 (DIRECT-62, REPORTED). Mine, with the older walk: 6-3 1.05 / 1.02, 6-5 1.10 / 0.93. 6-8 upright has little room left.
- **6-7: as the cellar fills, the new blue stands beside the old gray on an upright line** for a third of a second (DIRECT-56). The round root ends are cured.
- **6-9's goal card has a long title**: sideways, the "Normal" chip goes to a second line.
- **Worlds 1 to 5 lay some pictures across a view up to twice too wide** (`host.view.w` is in the world's px already, about 20 pieces divide it by the zoom again). Cured for World 6 alone; no live level may
  change now. Worth a job after release B: the same picture for less.
- **Frame time was read on a machine with no graphics chip.** It can say "no dearer than before", not how a phone feels.
- **In a level's own ground squares, two or three are still painted in play** (REL-51 has that for all worlds, after release B). The water itself now paints none.

## The pushes
| Push | Hash | Lock against the base before World 6 | Bots | Drawcheck |
|---|---|---|---|---|
| first join | c820d7ff4 | 3264 of 3264, 102 of 102 | 270 of 270 on 10 toys | |
| second | 5a02e1901 | 3264 of 3264, 102 of 102 | 232 of 234 on 13 toys; the two on 6-73, cured in the third | |
| third | 9c329d67d | 3264 of 3264, 102 of 102 (run on 769a23259; only drawing files since) | 392 of 396 on every toy; the four on 6-74 | PASS, 6-1 to 6-9, 6-64, 6-70, 6-81, both shapes; worst 5.98 of 7.5 screens, 217 of 400 pictures |
| fourth | 5b19a9b7d | 3264 of 3264, 102 of 102 | 414 of 414 on every toy, 6-74's wheels among them (run on 2f1d328cc) | PASS, 28 of 28: 6-1 to 6-9, 6-64, 6-70, 6-81, 6-83, 6-90, both shapes (run on 573d1adc6) |
| on top of it | 816ba906a | 3264 of 3264, 102 of 102 | 414 of 414 on every toy (run on 339733796) | PASS, 36 of 36: 6-1, 6-5, 6-9 and fifteen toys, both shapes |
| for DIRECT-64, 5:00 PM | 718442c62 | 3264 of 3264, 102 of 102 | ENG-BOTS2 on f2adf497c with the levels in: 144 of 144 home on eight levels (REPORTED) | PASS, 32 of 32: 6-1, 6-5 and fourteen toys, both shapes |
| **the one hash, 5:27 PM** | **112f92b07** | 3264 of 3264, 102 of 102 (run on 7b5a65a2e; only drawing and tests since) | 450 of 450 on every toy | PASS, 38 of 38, two seas played wet (7b5a65a2e; the trunks' new look: ENG-STEPFOOT, 12 of 12) |
| **the last push**, release B and 0.10.21 under it, the lost jump cured | this commit | 2976 of 3264, 93 of 102, only 6-1 to 6-9 (db30da2f7; only drawing since) | 6-8 and 6-2, 216 of 216 home on 082041f6f, five plays of 6-8 helped once (ENG-BOTS2, REPORTED); 6-8 has one ledge more since | PASS: 6-1, 6-4 (both seas) and 6-7 on d90dd59fb, all 22 of 22 on 1101ee5f4, before the water boxes and the sand |
| **the second push** | 228fb277e | 2960 of 3264, 92 of 102: only 6-1 to 6-9 and 5-8 (run on f010b5816; since then a rope in 6-7, a flag in 6-9, the time model) | 1,296 plays of all nine levels, everybody home (718559c09, 1625f809a, 77d851ac4) | PASS, 20 of 20, both seas (da4deee8a; the otter, 6-8's stair, 6-7's last cut and two hearts and petals after it) |
| **all nine levels, 6:45 PM** | 1625f809a | **2960 of 3264, 92 of 102: only 6-1 to 6-9 and 5-8 differ** (run on aaf1553f7) | see "The join of all nine" | PASS, 22 of 22: all nine, both seas in, both shapes (e66184f62) |

Tests on it: 128 files of 128. Logs: `logs/push6-*`. **After it, for the join of all nine**: the gray waits for Pokey's first step after a put-back; the sea that carries Pokey (DIRECT-64's patch); no dark box under a bank's lip.

**On top of the fourth**: after 816ba906a only tests, bots' tools, the test link's packing and this folder changed. Tests: 53 files of 53 on 339733796, 14 of 14 on 816ba906a. Stage build time, run
alone on 816ba906a: 349 ms, limit 500. Eight of the nine levels merged on it lay and pass the level check, both settings; 6-7 is not cut from it yet. Page for a level: `PUSH-5.md`. Logs: `logs/push5-*`.

**Between those hashes and 5b19a9b7d**: tall roots over gray, the line at the door, the boards' picture names, ENG-W6MUD's rolled lists and tide check (f07b9eb03), ENG-W6CLAW's thin posts (6fa22e17c).
The bots and the draw check did not run again on them.
Fourth push's tests: 39 files of 39 green on 2f1d328cc; on 5b19a9b7d 50 files (49 green; stageQuality red once on a busy machine, its speed line, green alone), and the whole list on GitHub: run 51416894678, no red of World 6. Logs: `logs/push4-*`.
Third push's tests: 29 files of 29 green on 9c329d67d. Logs: `logs/push3-*`.

## The join of all nine (6:45 PM)
One merge commit a level, each by its hash: 6-1 104a32206 and its lines 29a32c2b2, 6-2 cf2c8004c, 6-3 532f87f31 and its lines b9025cfc4, 6-4 16f63f163, 6-5 d9b8401f9, 6-6 c9b0d002c, 6-7 e80f4039a, 6-8 432b0960e then 530f62f4a,
6-9 e620cdc2d then 2a5829d9f. World 7's toys are not in it. **No line of any level was lost in a merge** (each level's own file compared with its builder's).
- **5-8 comes with it, and it is release B's own 5-8, not a newer one.** Laid on d9f4d8650 and here: the same floors to the px, 396 rows, Normal and Easy. The two commits (084647761, 0ae26b9c6) are in release B's history.
- **Tests:** 156 files of 157 run on aaf1553f7; stageQuality is GitHub's to run. Red there: helpVoice and wayside (both cured, green on 45f09b55f), handMadePace (below), artUse (World 5's eight pictures, above).
- **The bots' knot between 6-7 and 6-8 is out.** One helper file for the bots (`tideSkill.ts`), two builders' rules: 6-7 needed them, 6-8's quick player was stranded by one. ENG-BOTS2 mended three lines.
  CHECKED here: handMadePace on 6-7 and 6-8, both settings. REPORTED (ENG-BOTS2, twelve seeds, every bot, on 718559c09 and 1625f809a): **all nine levels, 972 of 972 home**; 13 plays were helped on the way (6-8 twelve, 6-9 Easy one).
- **6-7's own test had never run on GitHub**: it lay in `src/game/direct/`, where no workflow looks (REL-52 saw it). It is `src/game/directLevel67.test.ts` now, green, and ciTests with it.
- **Not run again after aaf1553f7:** the lock. Since then only drawing, words, tests, bots' tools and one number of 6-9's manatee changed.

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

| Caught from below: `claw-below`, for a level's thought | `clawRoot.ts`, `engine.ts` | test only |
| Over plain gray a root may stand up to 190 px high | `openWater.ts` ROOT_TALL | `tall-roots-6-3.webp`, laid in a scratch copy of 6-3 |
| The line at the door is over the door or beside it, never on it or on Pokey; World 6's is "Out of the gray." | `engine.ts` drawPopups | `line-at-the-door.webp` |

## What the full GitHub run on 6-5's branch said (51397074410, ten red jobs)
| Whose | What | Now |
|---|---|---|
| the base's | greencheck: four World 6 backdrops; helpAt.test: gray levels; zones.test; the test link's room | the first two cured; zones cured earlier; the room is open |
| ENG-W6CLAW's | draw check on 6-5: 46 shrunk pictures, 32 allowed | REPORTED cured by the new stilts, 4 at worst |
| 6-5's own | one line of 15 words; the last flag too far from the door | DIRECT-65 has both |
| World 5's | artUse; coveragecheck; paintcheck, three parts | artUse KNOWN; the lead says the rest is cured on release B's line |

## What the hours cost
`tools/inspect/hourTime.mjs`: toy 6-64 from end to end, 76 views, upright. The same view drawn a second time: middle 27.8 ms with no hour, 21.8 at night, 23.4 at noon. The machine's own
noise is larger than the difference (one earlier run said the opposite, 29.8 against 41.8). So: **no cost I can measure**, which is what baking should give. A lit gray takes 4.6 ms where it took
7.3, by plain smoothing on soft pictures.

## Stand-ins still in it, each at its size against Pokey (89 px)
Every picture in `openWaterArt.ts`, `waterLightArt.ts`, `ringsArt.ts` and `theVArt.ts` is code-drawn and named there: the water's surface, weed, fish 36 px, the crown 600 px wide, the spear
200 px, the round fish 112 px, the V 104 px. Cut from sheets the game ships: the otter, 104 px, and the piranha, 114 px. Nothing was spent.

## Learned
- **A merge carries no [skip ci] unless you write it.** Git's own "Merge commit ..." started five whole runs on GitHub between 7:13 and 7:59 PM while release B needed the machines. Merge with `-m "... [skip ci]"`, and look
  at the branch's run list after every push.
- **My test list was 157 files of 1,163, and I called the join tested.** Ask first what GitHub runs, and say of every other file "not run". A handful of level rules (flags, hearts, petals, thin walls) lived there.
- **A picture over the ground must know the ground's shape.** The gray was drawn over a box; the water's floors were known all along (`beds`). Any new thing drawn before Pokey asks them.
- **Shoot a merge with a fresh page server.** Edited while it runs, vite hands the page two copies of a module: three times I judged a picture whose hour was not on.
- **Look at the level, not the toy.** The banks, the smear, the pool's edge and the door were each found in a builder's level in minutes. My toys had none of them.
- **World 5 had already cured two of these for itself** (`pillarHold`, the pits). Before curing: ask which world has it.
- **A list where nothing ran is not a pass.** `swimBots.ts` said "0/0 PASS" for toys it does not know; it now says so and fails.

## The trial joins of all levels (4:07 to 5:06 PM)
Nine levels on one head, types clean. What the join found that no level could see alone: "She's waiting." in two levels (the lead: both stay); a bots' rule of 6-8's that stopped 6-4's bot by a canoe; two ways to lay a
find in plain sight (6-5, 6-6); the fern hint reworked twice (6-6, ENG-W5T); four World 6 levels with no line in the waysides' table. How each clash is settled: `PUSH-6.md` and, for the last four, the join's own commit.

## The channel in the air
`trough-6-7-sideways.webp`, `trough-6-7-upright.webp`: 6-7's two channels in plank walls, on posts. Before: `reference/qa-reports/DIRECT-56/w67/level-sideways.jpg` on t-direct-56, frames 12, 13 and 16.
