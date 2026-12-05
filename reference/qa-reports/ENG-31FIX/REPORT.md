# ENG-31FIX: 3-1's lay fixed in the engine, the release line's reds (branch t-eng-31fix, base origin/t-eng-reds eeab43867)

## EXACT NEXT STEP
**Branch tip d9edd9857 (pushed). I am stopped. Three things are open, in this order:**
1. **REL-31: merge the tip, never 73facf419 or 4da270b5f alone, and read GitHub's candidate run.** NOT RUN by me on the tip (the
   lead's ruling, GitHub runs them): every list's `--check` but 1-1's, the nine 3-1 test files, the release suite.
2. **ENG-33B: two listed layouts fail the draw check** (handed over by the lead 2:19 PM). Reproduce on the tip:
   `PERF_LAYOUT=4 DRAWCHECK_VERBOSE=1 DRAWCHECK_SCENARIOS=3-1 node tools/perf/drawcheck.mjs` (sideways, shrunkOver2_5x 39.00 > 32) and
   `PERF_LAYOUT=6 DRAWCHECK_VERBOSE=1 DRAWCHECK_SCENARIOS=3-1-sky node tools/perf/drawcheck.mjs` (sideways, gradients 8.75 > 2 and
   drawImageScreens 8.09 > 7.5). Then run PERF_LAYOUT 11-99: I ran 0-10 only. CI's gate plays the gate layout, which passes.
3. **Engine job 5 below: the lay still closes the way down on 11 of 172 raw seeds** (two shapes, one-line fixes named). The list
   refuses every one by name, so nothing ships; it is yield and E's own claim. Each fix needs a red-first fixture, the lock and a
   list re-prove, and a re-prove must be followed by EVERY list's `--check` and the tools/ tests, not the lock alone.

Everything in this file is CHECKED by me (ENG-31FIX) unless it says REPORTED; logs are in `logs/`, probes in `probes/`.
Longer than the one page the brief asked for: the next step above is the page; the rest is the evidence the lead asked to have named.

## What changed in the engine (file:line on the head)
| job | change | where |
|---|---|---|
| C | HEAD ROOM: no catch lies closer than his body under a tall piece's underside (the engine walls him on a block 50 px+, physics.ts blockBeside) | `src/game/gen2/tower.ts` `under`, read by `cramped` |
| C | A SEAM IS NO JUMP to wood that passes over it: a gap of 21 px or less (SLOT.walk), wood above its lip | `tower.ts` `overGap` |
| E | A section's DROP COLUMN is kept clear: under his step off a drop's lip, from the lip's level down to a landing in view, as a hurt bed's column is | `tower.ts` `dropColumns`, added to `towerCatches`' keepOut |
| D | THE PICK, A RULE THE WORLD'S KIT DECLARES (`WorldManifest.ratedDraws: 'leaveOne'`, World 3 declares it): a rated node's bag draws one fewer than its live candidates (3 at most, 1 at least), so the bag, not the nearest-first sort, decides between two or three. Every other kit draws three, as before | `src/game/gen2/pipeline.ts` `choose` (`draws`), `types.ts` WorldManifest, `worlds/w3.ts` w3Manifest |
| D | w3-root-down and w3-cap-down are out of 3-1's POOL ONLY (the kit keeps them; no other stage's pool moves) | `src/game/gen2/worlds/w3.ts` `kitLib31` |
| F | the trunk top's hollow glow is baked once (two pictures, added at 1-k and k): no gradient in a frame | `src/game/w3CapsArt.ts` `holeGlowPics`, `drawTrunkTop` |
| tools | `tools/engine/starved.ts` (new): each listed stage's bricks and how many of its list's rolls lay each; the bot's plant switch `noGlowJump`; `setTowerMendForTest` | counts and tests only |

## The lock (twice; the second is the head's)
Base `lock: wrote 816 builds of 102 stages` on eeab43867. Candidate, two runs each time, byte-identical (cmp):
- d2f285f59 (C, E, F): `lockdiff: 816 builds of 102 stages: identical 808, threw-on-base-builds-now 0, threw-on-both 0, built-on-base-throws-now 0, CHANGED 8, missing 0`.
- c0707eea3 (+ D's pick and pool): the same line. **Every changed build both times: 3-1 normal 1, 2, 3, 4 and 3-1 easy 1, 2, 3, 4.**
  (logs/lockdiff-eeab43867-vs-*.txt) WRONG AS I FIRST WROTE IT: "the pick change moves no other stage's builds". The lock replays
  lists; 1-1's raw rolls moved (the section below).

## D's pick moved other kits' rolls: three reds GitHub found on the candidate, three commits (MY MISS)
c0707eea3 made the leave-one-out draw the pipeline's rule for every kit. A list's contract is that each listed seed's RAW search
equals its listed plan (seedList.ts:276 seedListBreaches builds each seed with no replay). My lock did not see any of it: lockall
REPLAYS a listed stage's first four plans, never the raw search, and a draft row is not in it. I wrote "the pick change moves no
other stage's builds" on that alone, ran no other list's `--check`, and my importer set held no tools/ test.
1. **1-1's list** (GitHub run 47558867538 seedlists (1), REPORTED by the lead; the same throw here, CHECKED): `seedlist 1-1 --check`
   on c0707eea3 and bcc1e31dc: `Error: gen2 1-1: no section fits node n8 (ketsu): the pool is spent (1 that fit are laid already,
   slot 9)`, EXIT 1; on cad903c61, the commit before: `PASS (161 seeds, each clean on both settings)`.
   FIX 73facf419 (the lead's ruling 2:32 PM): the draw is a rule a kit declares, `WorldManifest.ratedDraws: 'leaveOne'`; with none
   a rated node draws three as before D.
2. **3-2's draft** (GitHub test (5), REPORTED): w3Level.test.ts:152 'seed 1 normal: ocelots on the bricks' sockets, 1 !== 2'. I had
   declared the rule on World 3's manifest, which 3-2's kit builds from too.
   FIX 4da270b5f (the lead's ruling 2:48 PM): declared on kitLib31's manifest ALONE (w3.ts:976).
   On 4da270b5f, clean worktrees: tsc EXIT 0; the w3Level batch (w3Level, w3.test, w3Row32, w3Teach32, w3Fern32, w3Lure, w3Noise,
   w3LevelBricks) `# tests 53 # pass 53 # fail 0`; the ten brick and row files `# tests 30 # pass 30 # fail 0`; lockall --layouts 4
   byte-identical (cmp) to bcc1e31dc's lock; `seedlist 1-1: the verdicts refuse 0 of 161 listed seeds` / `PASS (161 seeds ...)`
   EXIT 0. On 73facf419's tree: generalitycheck PASS; w3Tower tests 4 and 5 by name 2/2; variety, worldVerdicts, seedList, w3.test
   30/30; standIn31 2/2. NOT RUN on the fixes, by the lead's ruling (GitHub runs them on the candidate): the nine 3-1 files
   (w3Sig31/31t/31v/31w, w3Puff31, w3Sky31, w3Teach31, w3ThornGaps31, w3Tower whole) and every other list's `--check` (here only
   1-2 PASS and 1-3 PASS on bcc1e31dc before I stopped the loop).
3. **finishProbe.test.ts, three tests pinned to 3-1 seed 7** (GitHub 'gates / rolled' 61-63, REPORTED): seed 7's roll has no way to
   the exit since my lay and the pool change (engine job 5 (i)). FIX d9edd9857 (the lead's ruling 2:53 PM; the test file only): the tests take 'the green roll', found by the property they name
   (the first of seeds 1-40 that finishes with the climb down on both settings, that the taught moves alone do not finish, and
   that the verdict refuses on neither); every assert kept, one added. `# FINISHPROBE counts: the green roll is seed 3 ...`,
   `# tests 7 # pass 7 # fail 0` EXIT 0. PLANTED (FINISH_PIN=7 by hand): `# tests 7 # pass 4 # fail 3`, tests 4, 5, 6 red.
   The other tools/ tests CI runs, on the tip d9edd9857 (library, seedlist, yield, travelBots, paintFall): `# tests 61 # pass 61 #
   fail 0` EXIT 0.
   finishProbe.ts:370 (`first.trunk!`): only the test reached it with no step; its one caller, finishVerdict (:341-347), always
   hands it a climb-down step. No engine change.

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
with 2+ forks). Whole file on c0707eea3: `# tests 25 # pass 25 # fail 0` EXIT 0. (My filtered 9:00 run showed 'not ok 5 - the speed test': the filter ran it without
the tests it reads its timings from; the whole-file run is the one that counts.)

**B. NOT one cause, and not all thorn.**
- lureBots x6: DIRECT-32, not thorn. 3-2 is a direct level, so the toy's runs played the hand-made 3-2. OLD-FACT: 3-2 is taken out of
  the registry for the file (as w3Lure/w3Noise do) and every run asserts it played the roll. `# tests 7 # pass 7 # fail 0`.
- w1Chain :171: thorn 411f3f598 keys the walled hollow on WorldManifest.pitPainter; the toy named World 1's thorn row and no painter.
  OLD-FACT: the toy copies w1World()'s painter. `# tests 7 # pass 7 # fail 0`, assertions unchanged.
- darkBots: three known + one my lay moved (the hop rim on roll 4), all re-found BY SHAPE; :611 was a finder gap (roll 36's run reaches
  the tower's side: no open end), and the kid still walks that run. THE HOP TOY (hand-built, the lead's order): `as he is: stop 94 px
  out ... dark 0`; planted, both jump holds off, `press 100 px out, over 1, dark 1`, RED. NAMED: glowJump removed ALONE is green
  (the planned-flight hold, jumpOver, catches the same press); on 45 + 33 real rims no plant bites at all. Whole file on c0707eea3: `# tests 42 # pass 42 # fail 0` EXIT 0.

**C. Red 11.** towerWallOn `# tests 10 # pass 10 # fail 0`: BOTH fixtures (the kit's Easy 2 and list entry 79), the two direct
head-room tests kept and run on both. The cost, measured on 3-1's 200 listed builds (probes/build31.mts): the base lay answers 3-7
ends PER BUILD with wood 11-58 px under a 90 px bank's underside (probes/illegal.mts); with the bare rule 15 builds refuse. The seam
rule recovers 6, the lead's Easy 3 among them (towerCrack.test `# tests 4 # pass 4 # fail 0`, RED 2/4 without it). Two mend remedies
I tried (a run-on inside the mend, a joined run re-heighted) recovered nothing more and are NOT on the line.

**D. The lead's ruling (c).** Evidence: `STARVED counts: 18 listed stages, 307 bricks, 26 laid on 2% of their stage's rolls or fewer`
(16 kits none; 1-1 22, none a candidate on its raw rolls; 3-1 4). The nearest-first sort starved ONE brick in 18 kits, w3-root-down
(candidate 26, drawn 20, picked 2, lost to a nearer difficulty 18). The pick now leaves one out, so a tied or near brick is dealt:
w3Tower on c0707eea3 `13 ok, 0 not ok` EXIT 0: tests 4 and 5 GREEN by the pick alone. **TWO BROKEN 3-1 SHAPES ARE PULLED FROM 3-1's POOL UNTIL FIXED, NOT HIDDEN** (the kit keeps both; the
shipped list laid them on 1 and 0 of 100 rolls): see the two engine jobs below. starved.ts after: `3-1: 100 rolls, 21 bricks in the pool, 2 laid on 2% of rolls or fewer: w3-drops 0, w3-walk 0` (both were 0 before; neither is the pick's: see Found).

**E. The drop column.** The dead ends are ONE shape: the lay's wood under his step off a brick's drop lip (level with it and joined:
seed 225 Easy; 6 px under it, 15 px off: seeds 12 and 6 Normal; 113 px under: seed 9 Normal). towerDrop.test `# tests 7 # pass 7 #
fail 0` on two real lays + a plant; RED 4/7 on the old lay, by name (logs/towerDrop-RED-6a1ad84fa.txt). As the list judges raw seeds
(probes/rollSeeds.mts): 1-12 with C alone kept 7, 3 'no way to the exit'; with the column `ROLLSEEDS counts: 14 seeds, 9 kept` (1-12,
225, 200), 0 'no way', 225 KEPT. My first form (the lip only, 90a079d19) made a new dead end on seed 9 and is replaced.
**WITHDRAWN: "0 'no way to the exit'".** It held before D's pool change, not after. On the head the same 14 seeds: `ROLLSEEDS counts:
14 seeds, 10 kept by the list's rule`; seeds 2 and 7 are 'no way to the exit', two more shapes of the lay closing the way down (engine
job 5); seeds 1 and 5 still refuse on the introduce rule (a turn trunk at the wall, x 1236, not root-down). Of the re-prove's 172 seeds tried, 135 kept and 37
refused, every one by the finish probe (rolled again on the head, logs/rollSeeds-reprove-refused-37-bcc1e31dc.txt): **11 'no way to
the exit'** (2 7 22 35 39 45 65 98 111 181 242) and 26 'the first climb-down is not an introduce' (23 of them the trunk at x 1236).

**F. The gradient.** Listed layout 9, `PERF_LAYOUT=9 DRAWCHECK_SCENARIOS=3-1,3-1-sky`: BEFORE `✗ 3-1-sky port gradients 3.00 > limit 2,
FAIL: 1 breach(es)`; AFTER `gradients 0.00` x4, `PASS (209 s)` EXIT 0. Pictures: stills/trunktop-{BEFORE,AFTER}-{up,side}-{weak,strong}.png
and the 4x sheet trunktop-hollow-before-after-4x.png (opened). On base + only this change the upright screen differs ONLY inside the
hollow's 64 px box, by 3 of 255 at most; sideways the whole frame carries a run-to-run tint (9 of 255 in the crop), not the glow.

## The list re-prove
Run on c0707eea3 on the lead's word (only 3-1 moved on the second lock): 4 parts, every seed judged by the list's own keep rule
(listKeep: no errors on Normal then Easy, every verdict, room for help, the quiet line, the finish probe).
- `REPROVE counts: old list 100 seeds tried, 80 kept, 20 refused (7, 45, 65, 66, 78, 98, 108, 112, 113, 176, 181, 183, 242, 2, 5, 15,
  17, 22, 51, 71); fresh seeds: 72 laid, 55 kept; 20 used to reach 100, the 31 lowest fresh seeds tried for them (11 refused); so 131
  seeds tried for 100 kept`. BEFORE, REPORTED by REL-W3 (its fill on bc43db166): 156 tried for 100 (100 old, 69 kept; 56 fresh, 31
  kept). The list's rule keeps MORE per seed tried (76% against 64%).
- `seedlist 3-1: combined 100 of 100 ordered seeds (16262 bytes)`: the 80 kept old seeds in the old list's order, then 20 fresh
  ascending (6 8 12 20 23 24 27 31 32 37 40 47 49 55 58 60 68 69 70 77). logs/list31-order100.json.
- The stand-in, re-picked by the list's rule (KIT-W3a's pickStandIn.mts: the first listed seed whose plan is its own first roll):
  `3-1 stand-in: list index 1, seed 9`. standIn31.test `# tests 2 # pass 2 # fail 0`.
- **A refused seed never reaches a player** (the lead's condition; read in the code on the head): `generateStage` serves a listed
  stage only by `buildPlayStage(config, kit, playSeedFor(id, layoutVariant ?? 1), difficulty)` (src/game/stageGenerator.ts:2963, the
  one caller, either setting). `playSeedFor` (src/game/gen2/seedList.ts:228-231) gives the list's seed `n mod length` (:217-221: it
  wraps, there is no "after the list") or, the list not in memory, the stand-in's seed (3-1's row has one: worlds/stageTable.ts:103).
  `buildPlayStage` (:244-252) replays that seed's proven plan. ONE road off the list is in the code and I name it: a replay that
  comes back with errors falls to the guard `provenGen2Stage` (:251; pipeline.ts:5255, a search roll with no finish probe). It is
  reached only if a listed replay fails; `--check` below proves none of the 100 does on either setting, and CI runs the same check
  on every list (.github/workflows/gates.yml:127).
- `seedlist 3-1 --check` on the list's head f4b9b3b9b (3-1 builds the same on the tip: the lock): `seedlist 3-1: the finish probe (the real engine, from the start, the climb down allowed; R-165.662): 0 of 100 listed seeds
  refused ('no way to the exit'), 914 s` and `REPORTED, 'a closed floor whose only way down is a climb down': 100 of 100 (normal),
  100 of 100 (easy)`, then `seedlist 3-1: PASS (100 seeds, each clean on both settings)`, EXIT 0 (2 h 15 min on the shared machine).
- The list tests and the importer set (48 files) on f4b9b3b9b: STOPPED BY PID at 338 ok, 1 not ok for the lead's urgent job (REL-31
  repeats the set). The one red was worldVerdicts' darkGaps plant (the row below), fixed in bcc1e31dc. The set held NO tools/ test:
  that is how finishProbe.test's reds got past me.
- w3Sig31 on f4b9b3b9b: `# tests 4 # pass 4 # fail 0` EXIT 0. w3Sig31t: `# tests 5 # pass 5 # fail 0` EXIT 0. w3Tower: NOT RERUN on
  the list's head (stopped by PID after 19 min on the lead's word, REL-31 repeats it); last full run c0707eea3, `13 ok, 0 not ok`.
- On bcc1e31dc in a clean worktree: tsc EXIT 0; generalitycheck `75 engine files ... 26 literals, 26 known` PASS; ciTests 4/4;
  worldVerdicts `# tests 3 # pass 3 # fail 0` EXIT 0 (`DARKGAPS counts: normal ... 66 unlit gaps`, `easy ... 60`).
- **THE LISTED LAYOUTS' DRAW CHECK: 2 OF 11 FAIL (RED, handed to ENG-33B by the lead 2:19 PM; not diagnosed by me).** Head
  bcc1e31dc, `DRAWCHECK_VERBOSE=1 DRAWCHECK_SCENARIOS=3-1,3-1-sky`, upright and sideways, the gate layout and PERF_LAYOUT 0-10
  (logs/drawcheck-layouts-bcc1e31dc/). Layouts 11-99: NOT RUN.
  - PASS, EXIT 0: the gate layout and layouts 0 1 2 3 5 7 8 9 10. Over them: gradients 0.00 (one 0.25), drawImageScreens 5.44-7.40
    of 7.5 (3-1-sky upright 6.90-7.40), shrunkOver2_5x 2-21 of 32.
  - **PERF_LAYOUT=4 (list seed 18), 3-1 SIDEWAYS: `✗ shrunkOver2_5x 39.00 at spot 2 (x 50) > limit 32`** (zoneArt.ts:205 drawCloud
    7.36/frame, protoArt.ts:979 drawBranchArt 5.70, envPlants.ts:70 glowDot 2.18). Run twice: 39.00 both times.
  - **PERF_LAYOUT=6 (list seed 28), 3-1-sky SIDEWAYS: `✗ gradients 8.75 at spot 1 (x 490) > limit 2`** (groundPaint.ts:230 depthBand
    1.06/frame, protoArt.ts:1316 drawBankArt 1.03, pitShade) **and `✗ drawImageScreens 8.09 at spot 1 (x 490) > limit 7.5`**
    (scenery.ts:2085 drawFitted 2.17/frame). Run twice: 8.75 and 8.09 both times.
  - The same two seeds on the BASE eeab43867 (its list's layouts 5 and 7): PASS both (seed 18 sideways shrunk 7.00; seed 28 sky
    sideways gradients 1.00, drawImageScreens 6.59). So it is not load and not the old line as the check sampled it.
  - What I looked at before the hand-off (viewCount.txt; a count, not a cause): the head's builds hold more pieces (seed 18: 214
    against 181; seed 28: 208 against 186, and its listed plan is a different roll now), and the check's spots are spread over the
    stage's pieces, so they stand in other places than on the base. At seed 18's failing camera the head and the base hold the same
    10 boughs, 2 spore zones and 1 dark: that view may be as heavy on the base and was never sampled there. NOT CHECKED.
  - CI's gate plays the gate layout only, which passes: the release suite does not show this.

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
5. **THE LAY STILL CLOSES THE WAY DOWN, two shapes, each the lay reading a floor differently than he walks it** (the lead's ruling
   1:43 PM: not today). 11 of the re-prove's 172 raw seeds, every one refused by the list's finish probe by name, none on the list.
   All 11 opened (logs/deadend-*-bcc1e31dc.txt):
   (i) 7 seeds: A CATCH JUST ABOVE A DROP LIP, 10-18 px over it and 2-21 px past it: its body walls his step off. Normal 7 (the catch
   x 476-656, y 8808; the lip x 468, y 8823), 35 (y 8007 / 8017), 181 (y 8644 / 8657), 39 (y 8804 / 8817, w3-31-sig-lip-fall);
   Easy 45 (y 8580 / 8590), 111 (y 9835 / 9852), 242 (y 9346 / 9364). Six are the second step of w3-31-sig-fungus-steps. The drop
   column starts SLOT.step over the lip and `byGate` tests a catch's top only. Fix, one line: the column from a head (HEAD) over
   the lip, or the keep-out test by the catch's body as mendBedEnds already has it (`b.y0 < c.y + 24`).
   (ii) 4 seeds, Normal 2, 22, 65, 98: A TURN TRUNK'S FOOT FLOOR IS CLOSED WALL TO WALL across a slot his body cannot fall through
   (8-39 px wide) to a run 6-11 px higher, so the entry under it is never reached. Seed 2: the foot x 974-1154, y 10480; the run
   x 784-958, y 10474; a 16 px seam; the entry x 763-1106, y 10654. `passes` joins only wood level within 1 px. Fix: `passes` joins
   a run across any slot narrower than his body (BODY_W) at a height he walks or hops.
   Each needs a red-first fixture, the lock and a list re-prove.
6. **The 'introduce' rule's yield**: it refuses about a third of raw seeds on its own ('its top is off the upright view', 'its storey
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
| worldVerdicts darkGaps plant | the lights lifted were those past an index count (`from = had[i]`) | every light of every dark the planted end lays or lays again is lifted, known by the zone itself; still the list's first entry; the count printed | STRONGER: the old read lifted only the last few lights of a re-laid union (3 of 162 rims unlit before; 0 on the re-proved first entry, so the test went red); now `66` (Normal) and `60` (Easy) unlit gaps, every assertion unchanged |

## Found, not mine
- w3-drops and w3-walk are in 3-1's pool and on 0 of its 100 rolls, before and after: on its raw rolls they are almost never a
  candidate (pickTrace-3-1.txt: w3-drops 1 pick in 404, w3-walk none), so it is the kit's jobs and windows, not the pick.
- drawImageScreens on 3-1-sky upright sits near its limit (7.10-7.43 of 7.5 on the layouts I ran). The sky's own cost is ENG-SKY's lane.
- glowJump (the bot's distance hold on a jump) is covered twice: jumpOver catches every press it does on the hop toy.
- timecheck: not run (it refuses a shallow clone).

## Slips (mine)
- The lead's rulings of 8:39, 9:15, 9:31, 10:34, 10:42 and 11:06 sat unread in this session's queue until 12:18 PM: I waited for them
  as turns and never read the queue. Three checkpoints listed D and :180 as open that were ruled. I read the queue between steps now.
- One message stamped '12:24 PM' was typed, not read from `date` (it was 12:20).
- D's pick change shipped to the candidate as a global rule and broke 1-1's list check on GitHub (the section above).
- One message stamped '2:37 PM' was typed a minute ahead of the `date` I had read (2:36).
- A lock run started on the wrong commit under the right name after a blocked checkout; stopped by PID in under a minute, logs removed.

## Learned
- Measure a lay rule on the 200 listed builds AND on raw seeds as the list judges them before believing it: my first drop rule fixed
  its fixture and made a new dead end two seeds away.
- A found-by-shape place must be one where the plant bites; where none exists on real rows, build the toy by hand.
- Read the session's queue (ReadNotifications) between steps: a parent's message does not always arrive as a turn.
- A lock that replays lists cannot clear an engine change that touches the pick: run every list's `--check` (the raw search against
  the plan) before saying no other stage moved. Owed as a gate: lockall also builds each listed seed raw, or a note in gates.md.
- A plant that is live 'by chance' (3 of 162) is a red waiting for the next lay change: print the plant's count so a thin one is seen.
- Lessons applied: the queue at every step (R-6.27, D57); times pasted from `date` in the same command (D30); a check runs in a clean
  worktree, never the tree being edited; a re-found place must be one where the plant bites.

## Clock and cost
Started 8:34 AM ET Sat 12-05. Checkpoints to the lead: 8:38, 9:12, 10:32, 10:42 (the first lock), 12:08, 12:20, 12:33 (the second lock).
1:16 (the list re-proved), 1:43 (the new dead ends), 2:17 (the draw breaches). To the lock: the first at 10:42 (2 h 8 min), the second
at 12:33 (3 h 59 min) of the 5 h budget. The list re-prove 12:33-1:16; its reruns to 2:25; then GitHub's three reds on the
candidate (2:25-3:03: 73facf419, 4da270b5f, d9edd9857), messages at 2:29, 2:36, 2:47, 2:57, 3:03; the report by the lead's stop, 4:15 PM. Cost: get_session gives no dollar figure.
