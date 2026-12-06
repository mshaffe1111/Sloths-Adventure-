# ENG-31FIX: 3-1's lay fixed in the engine, the release line's reds (branch t-eng-31fix, base origin/t-eng-reds eeab43867)

## EXACT NEXT STEP
PENDING-NEXT-STEP

Everything in this file is CHECKED by me (ENG-31FIX) unless it says REPORTED; logs are in `logs/`, probes in `probes/`.

## What changed in the engine (file:line on the head)
| job | change | where |
|---|---|---|
| C | HEAD ROOM: no catch lies closer than his body under a tall piece's underside (the engine walls him on a block 50 px+, physics.ts blockBeside) | `src/game/gen2/tower.ts` `under`, read by `cramped` |
| C | A SEAM IS NO JUMP to wood that passes over it: a gap of 21 px or less (SLOT.walk), wood above its lip | `tower.ts` `overGap` |
| E | A section's DROP COLUMN is kept clear: under his step off a drop's lip, from the lip's level down to a landing in view, as a hurt bed's column is | `tower.ts` `dropColumns`, added to `towerCatches`' keepOut |
| D | THE PICK: a rated node's bag draws one fewer than its live candidates (3 at most, 1 at least), so the bag, not the nearest-first sort, decides between two or three | `src/game/gen2/pipeline.ts` `choose` (`draws`) |
| D | w3-root-down and w3-cap-down are out of 3-1's POOL ONLY (the kit keeps them; no other stage's pool moves) | `src/game/gen2/worlds/w3.ts` `kitLib31` |
| F | the trunk top's hollow glow is baked once (two pictures, added at 1-k and k): no gradient in a frame | `src/game/w3CapsArt.ts` `holeGlowPics`, `drawTrunkTop` |
| tools | `tools/engine/starved.ts` (new): each listed stage's bricks and how many of its list's rolls lay each; the bot's plant switch `noGlowJump`; `setTowerMendForTest` | counts and tests only |

## The lock (twice; the second is the head's)
Base `lock: wrote 816 builds of 102 stages` on eeab43867. Candidate, two runs each time, byte-identical (cmp):
- d2f285f59 (C, E, F): `lockdiff: 816 builds of 102 stages: identical 808, threw-on-base-builds-now 0, threw-on-both 0, built-on-base-throws-now 0, CHANGED 8, missing 0`.
- c0707eea3 (+ D's pick and pool): the same line. **Every changed build both times: 3-1 normal 1, 2, 3, 4 and 3-1 easy 1, 2, 3, 4.**
  Nothing else moved: the pick change moves no other stage's builds. (logs/lockdiff-eeab43867-vs-*.txt)

## Each job
**A. The rulings.** (1) zones.test: where a listed or direct stage's own data declares its world's kind, 1+ zone of it is laid:
`# tests 20 # pass 20 # fail 0`, `ZONES counts: 1 ... 3-1 spore 3`; planted (3-1's spore zones taken out): fails by name. (2) w3Teach32
lays every layout of DIRECT_LEVELS['3-2'] with layDirect: `TEACH32 counts: 1 layout(s) x 2 settings = 2 builds ... 0 misses`, 2/2.
(3) stageQuality :85: a builder holding 1-2 stages of a world is a fragment, the world read WHOLE; the 6 s line and every old planted
assertion unchanged; both reads printed (`GROWTH World 3 -> 4 ... whole 173.0 -> 174.3 JUDGED; old 180.5 (8) -> 174.3 (9)`). A KNOWN
HOLE, there before and left alone (the lead): steps 2->3, 5->6 and 8->9 judge nothing (each side holds fewer than 3 of the other
builder's stages). (4) :180, the lead's ruling: **THE GLOBAL STRICT MAJORITY IS GONE** (it measured a set the old builder's stages
leave one level at a time; gen2 and direct stages carry no `lanes` at all). In its place: both ways 8+ over the odd stages, a CEILING
(reversed at most 60% of every old-generator fork), lone forks reversed on at most half; the population printed:
`FORKS counts: ... odd stages ordinary 21 reversed 21; every old-generator stage ordinary 35 reversed 36 ... the reversed share 36 of 71
= 51%`. Planted three ways (logs/stageQuality-forks-PLANTED.txt): never reversing, 'only 0 reversed forks'; always, 'only 0 ordinary
forks'; three in four, '47 of 71 forks are reversed: over 60%'. NOT asserted: "a stage's forks alternate". A known fault of the old
generator, left: stageGenerator.ts layFork calls `planFork(gen, index + tries, nForks)`, so a retry flips the parity (16 of 81 builds
with 2+ forks). Whole file: PENDING-STAGEQUALITY. (My filtered 9:00 run showed 'not ok 5 - the speed test': the filter ran it without
the tests it reads its timings from; the whole-file run is the one that counts.)

**B. NOT one cause, and not all thorn.**
- lureBots x6: DIRECT-32, not thorn. 3-2 is a direct level, so the toy's runs played the hand-made 3-2. OLD-FACT: 3-2 is taken out of
  the registry for the file (as w3Lure/w3Noise do) and every run asserts it played the roll. `# tests 7 # pass 7 # fail 0`.
- w1Chain :171: thorn 411f3f598 keys the walled hollow on WorldManifest.pitPainter; the toy named World 1's thorn row and no painter.
  OLD-FACT: the toy copies w1World()'s painter. `# tests 7 # pass 7 # fail 0`, assertions unchanged.
- darkBots: three known + one my lay moved (the hop rim on roll 4), all re-found BY SHAPE; :611 was a finder gap (roll 36's run reaches
  the tower's side: no open end), and the kid still walks that run. THE HOP TOY (hand-built, the lead's order): `as he is: stop 94 px
  out ... dark 0`; planted, both jump holds off, `press 100 px out, over 1, dark 1`, RED. NAMED: glowJump removed ALONE is green
  (the planned-flight hold, jumpOver, catches the same press); on 45 + 33 real rims no plant bites at all. Whole file: PENDING-DARKBOTS.

**C. Red 11.** towerWallOn `# tests 10 # pass 10 # fail 0`: BOTH fixtures (the kit's Easy 2 and list entry 79), the two direct
head-room tests kept and run on both. The cost, measured on 3-1's 200 listed builds (probes/build31.mts): the base lay answers 3-7
ends PER BUILD with wood 11-58 px under a 90 px bank's underside (probes/illegal.mts); with the bare rule 15 builds refuse. The seam
rule recovers 6, the lead's Easy 3 among them (towerCrack.test `# tests 4 # pass 4 # fail 0`, RED 2/4 without it). Two mend remedies
I tried (a run-on inside the mend, a joined run re-heighted) recovered nothing more and are NOT on the line.

**D. The lead's ruling (c).** Evidence: `STARVED counts: 18 listed stages, 307 bricks, 26 laid on 2% of their stage's rolls or fewer`
(16 kits none; 1-1 22, none a candidate on its raw rolls; 3-1 4). The nearest-first sort starved ONE brick in 18 kits, w3-root-down
(candidate 26, drawn 20, picked 2, lost to a nearer difficulty 18). The pick now leaves one out, so a tied or near brick is dealt:
w3Tower PENDING-W3TOWER. **TWO BROKEN 3-1 SHAPES ARE PULLED FROM 3-1's POOL UNTIL FIXED, NOT HIDDEN** (the kit keeps both; the
shipped list laid them on 1 and 0 of 100 rolls): see the two engine jobs below. starved.ts after: PENDING-STARVED.

**E. The drop column.** The dead ends are ONE shape: the lay's wood under his step off a brick's drop lip (level with it and joined:
seed 225 Easy; 6 px under it, 15 px off: seeds 12 and 6 Normal; 113 px under: seed 9 Normal). towerDrop.test `# tests 7 # pass 7 #
fail 0` on two real lays + a plant; RED 4/7 on the old lay, by name (logs/towerDrop-RED-6a1ad84fa.txt). As the list judges raw seeds
(probes/rollSeeds.mts): 1-12 with C alone kept 7, 3 'no way to the exit'; with the column `ROLLSEEDS counts: 14 seeds, 9 kept` (1-12,
225, 200), **0 'no way'**, 225 KEPT. My first form (the lip only, 90a079d19) made a new dead end on seed 9 and is replaced.

**F. The gradient.** Listed layout 9, `PERF_LAYOUT=9 DRAWCHECK_SCENARIOS=3-1,3-1-sky`: BEFORE `✗ 3-1-sky port gradients 3.00 > limit 2,
FAIL: 1 breach(es)`; AFTER `gradients 0.00` x4, `PASS (209 s)` EXIT 0. Pictures: stills/trunktop-{BEFORE,AFTER}-{up,side}-{weak,strong}.png
and the 4x sheet trunktop-hollow-before-after-4x.png (opened). On base + only this change the upright screen differs ONLY inside the
hollow's 64 px box, by 3 of 255 at most; sideways the whole frame carries a run-to-run tint (9 of 255 in the crop), not the glow.

## The list re-prove
PENDING-REPROVE

## Engine jobs for later (named, not done here)
1. **w3-root-down's 3-1 shape** (pulled from 3-1's pool): one that passes the list's 'introduce' rule and keeps the trunk top in view
   from his landing. As built, 8 of 8 rolls that laid it were refused; with w3TwoRoots31's stone-bank foot it was still refused ('the
   trunk's top is off the upright view (440 px) from where he lands').
2. **w3-cap-down's lip and cap on Normal** (pulled from 3-1's pool): the blind running walk-off off its lip, the piece at x 671-827 on
   list entry 0's replay, 462-465 px: the run back off the lip comes down on its own cap and is thrown off the brick. Flown, both settings.
3. **The blind walk-off at Easy y~2550 after head-room**: 5 listed Easy builds (11 44 73 76 99) are one spot, the thorn storey's bridge
   whose running walk-off overshoots the last bank down the turn vine's column; the only height for wood there is squeezed between
   the 300 px view and the bank's underside (2-8 px short on 3 of them). Refused by name today.
4. **The other refusals of the lay**: Normal 61, 94 (running walk-offs), Easy 50, 91 (a 332-335 px drop), Normal 28, 69, 96 ('a catch
   passes its storey', with the drop column). `BUILD31 counts: 200 builds, built 188, threw 12` on the old list.
5. **The 'introduce' rule's yield**: it refuses about a third of raw seeds on its own ('its top is off the upright view', 'its storey
   has a hurt place').

## Tests I edited (old | new | why not weaker)
| test | old | new | why not weaker |
|---|---|---|---|
| zones.test :76 | zones >= the recipe's count, every zone of a declared kind | the same, AND where the data declares the world's kind, 1+ zone of it | added |
| w3Teach32 test 2 | generateStage (layout 1), both settings | every layout of DIRECT_LEVELS['3-2'] by layDirect, and the loader's stage is layout 1 | all layouts, same bar |
| stageQuality growthBreaks | two worlds of different kinds: each builder's stages where both hold 3+ | a builder with 1-2 stages is a fragment: that world is its other builder's, read whole | the 6 s line and all old planted assertions unchanged; planted cases added. PLAINLY: World 1->2 and 4->5 are now judged whole |
| stageQuality :180 | `reversed >= 8`; `ordinary > reversed` over the odd stages | `reversed >= 8`; `ordinary >= 8`; reversed at most 60% of every old-generator fork; lone forks reversed on at most half | PLAINLY WEAKER in one way, by the lead's ruling: the strict majority is gone. Added: the floor the other way, the ceiling, the lone-fork half |
| towerWallOn | one fixture, 3 tests | two fixtures x (3 + 2 direct head-room tests) | added |
| towerWallNormal | fixture: the kit's 3-1 Normal 15 (the old walled storey, 248 px banks) | fixture: list entry 3's Normal build, the same 3 tests; the OLD fixture: refused by name on both settings | the old input is now rightly refused and is kept as a test of that |
| towerMend 'clean' | the first lay pinned | the test lays FIRST itself (reLay and the mend off) and asserts out == FIRST, and the pin (one piece moved by the seam rule) | the claim is asserted, not only pinned |
| towerBeds (2) | every solid above the bed whose edge lines up is a lip; exactly 2 | the nearest such solid on each side; both must exist | the three rule assertions unchanged |
| w1Chain :171 | toy: World 1's thorn row | + World 1's pit painter | assertions unchanged |
| lureBots | plays LURE_TOY through the loader | 3-2 out of the direct registry for the file; each run asserts it played the roll | added |
| darkBots hop rim | Normal roll 4's rim at (808, 5980), 'planted: glowJump removed' | a real rim found by shape (old bar + he did go over a rim) AND the hand-built hop toy: as he is, either hold alone, and the plant (both holds off) RED | the plant is run by the file now |
| darkBots :611 finder | a run with exactly one end walled | the same, and its other end is not at the tower's side; the kid walks the left-out run too | printed |
| darkBots :680 | roll 22's end at (699, 5658) | the first end that is two rims with two lights, the met one asleep; same scenario, same assertion | by shape |
| darkBots :706 | roll 19's dip at y 8689 | the first child Normal dip the shape finder finds; the same two assertions | by shape |

## Found, not mine
- drawImageScreens on 3-1-sky upright sits near its limit (7.10-7.43 of 7.5 on the layouts I ran). The sky's own cost is ENG-SKY's lane.
- glowJump (the bot's distance hold on a jump) is covered twice: jumpOver catches every press it does on the hop toy.
- timecheck: not run (it refuses a shallow clone).

## Slips (mine)
- The lead's rulings of 8:39, 9:15, 9:31, 10:34, 10:42 and 11:06 sat unread in this session's queue until 12:18 PM: I waited for them
  as turns and never read the queue. Three checkpoints listed D and :180 as open that were ruled. I read the queue between steps now.
- One message stamped '12:24 PM' was typed, not read from `date` (it was 12:20).
- A lock run started on the wrong commit under the right name after a blocked checkout; stopped by PID in under a minute, logs removed.

## Learned
- Measure a lay rule on the 200 listed builds AND on raw seeds as the list judges them before believing it: my first drop rule fixed
  its fixture and made a new dead end two seeds away.
- A found-by-shape place must be one where the plant bites; where none exists on real rows, build the toy by hand.
- Read the session's queue (ReadNotifications) between steps: a parent's message does not always arrive as a turn.

## Clock and cost
Started 8:34 AM ET Sat 12-05. Checkpoints to the lead: 8:38, 9:12, 10:32, 10:42 (the first lock), 12:08, 12:20, 12:33 (the second lock).
PENDING-CLOCK. Cost: get_session gives no dollar figure.
