# ENG-AIRFAST2: finish the air test's speed-up (t-eng-airfast2)

Base t-eng-airfast d67b2f5e0 (code 92710970b). Start 6:22 PM ET 12-20 (first `date`). Every time is pasted from
`TZ=America/New_York date`; every hash from git. CHECKED = by me, on the log named (logs/ in this folder).

## FIRST: where it stands, and the exact next step
Code head **d9cf32de4** (later commits are logs and this report). Every bar run is on d9cf32de4.
- **OPEN: PHONE LOAD, 1-1 Easy is 1.28x base (164 -> 210 ms median, 5 reps alone; the line is 1.25x = 205 ms).** The other 9 rows are
  within +25% (1-1 Normal 1.21, 9-3 1.17/1.11, 3-1 0.99/1.08, 4-9 and 4-5 ~7 ms on every version). 4-9's release waits on this (the lead).
- DONE, CHECKED: item 1 (fillFar: height for height to 8,192 px past the deepest height lcdump asks, -27,363; far memory; castBots 3-1
  0 rows differ; every reachAt caller listed); item 2 (the reach memo bounded: 4 move sets, row-capped floods; peaks on 4-9 and 4-5);
  the cut (floods kept across checks, exact: lcdump 3264 builds, 0 lines differ vs 1234a6a7a and vs 92710970b); tsc; generality; the lock
  (102/102 vs 1234a6a7a; 101/102 with 9-3 intended vs 6de38171b).
- Tests: 188 files importing levelCheck.ts or physics.ts, one process each: 186 green, 1 red inherited (levels.test.ts, 4-9's flags,
  the same on base), **1 NOT RUN to the end: gen2/darkBots.test.ts** (over 30 min alone; result unknown). stageSheets red: inherited.
- Bar (b), alone: base 143/137 s, head 163/163 s: **1.16x** (2 runs each, not 3: the third did not fit the hard stop).
  **Bar (d) (CI shard like for like): NOT RUN** (out of time; the lead's order put it last). Its file list is ready (below).
**Exact next step (the next job's first number):** the air test is no longer where 1-1 Easy's load goes: its 8 checks are the cost
(base 61 ms of them too). With kept floods the rechecks make 0 new floods (logs/head-1-1-checks-floods.txt); what is left is each check's
own graph and walk. Measure, on base and head alone, the ms of checks 2 and 4-6 (rechecks of the same platforms), then cost one of: bake
1-1's proven seeds' repaired layout at build (drops checks 1-2 on the phone), or keep a check's link graph across checks where only
pickups moved (checks 3-6), or ship the checked result of lock-proven layouts (no check on the phone, as 4-9 and 4-5 load today).
**Also owed on d9cf32de4:** gen2/darkBots.test.ts run to the end (alone, no cap; or its deploy.yml shard), and bar (d): `bash
tools/bard.sh` (paths inside it point at my scratch worktrees: set wt-base to 6de38171b and wt-h3 to d9cf32de4).

## What changed (file:line, code head d9cf32de4)
- src/game/levelCheck.ts:581-632 `AIR_REACH`: was module-level, never cleared, keyed by every stage's arcs: the prior head's lcdump held
  **17 keys = 17.8 MB** at the end (logs/inst-full.txt). Now: the key is the move set only (double, hold, glide, the jump's numbers);
  the arcs are put on at the lookup (`airReach`, :616: the same max, then the same +8); at most `AIR_REACH_KEEP` = 4 move sets, least
  recently used dropped (`airReachFor`, :606). Each set also owns its kept floods (below), dropped with it. `airReachFn` (:632) is made
  outside validateStageOn, so a kept flood's reach holds nothing of the check that made it.
- src/game/airPath.ts:124 `airFrom`: a flood is kept across checks (`FloodCache`, :158) by everything it reads (`floodKey`, :185): the
  take-off, window, top, bottom, his body, each wall's and lid's place and size in order, every top in its strip (`gather`, :201, the
  old constructor's own filters, in the same order), and the reach (`reachId` = kind + the stage's arcs; the cache is owned by the move
  set). Why: a 1-1 Easy load floods 1,094 times; 685 of them are a flood an earlier check already made. A flood's answers do not depend
  on what was asked of it before (ENG-AIRFAST), so a kept one answers as a new one. Its walls and lids are copied (a later check may
  move a piece). Bounded by rows, `AIR_FLOOD_ROWS` = 16,384 a move set (levelCheck.ts:599): 512 kept floods held +36 MB on 3-1.
- Tried and dropped: ENG-AIRFAST's "start row proves same-height landings" (commit 532e7b2e5): exact, but on 1-1 Easy it saved 6 of
  1,088 floods (the take-offs it answered were all asked other landings later); reverted in 5beae805f.
- src/game/reachFill.test.ts (+87): past the table, height for height. src/game/levelCheckAirReach.test.ts (new): the bounds, and a
  kept flood handed only the same air.

## Item 1: physics.ts fillFar (the lead's 4:18 PM conditions)
How measured: the prior head 92710970b with tools/instrument.patch (counters only) run as `npx tsx tools/inst.ts --layouts 16` (lcdump's
own build: all 3264 builds; and alone per stage with `--stages 3-1`, `4-9`, `4-5`). Logs: logs/inst-*.txt.
- **(a) the deepest height lcdump asks reachAt: -27,363 px** (the highest +11,275). `INST reachAt dy min=-27363 max=11275; past-table
  asks=12398752` over `COUNTS builds=3264 stages=102 buildsWithErrors=112 seconds=1031` (logs/inst-full.txt). It asks **28 tables = 14
  flight kinds x 2 ticks** (24 of them past the table). The old test covered 11 kinds; the 3 it lacked (held jump without double, leaf
  jump without double, leaf bounce with double) are added. New test (reachFill.test.ts, `ENG-AIRFAST2: every 2 px height past the
  table...`): every 2 px height from -8,194 to -35,555 (8,192 past the deepest asked) and from +8,194 to +19,467, all 28 tables, equals
  the old one-height flight: the old flight's own per-height loop replayed over its frames (frames never depend on the height), the
  replay held to oldSimulateReach itself every 514 px; and it asserts no flight of any table leaves that range, so past it both answer
  -1. `# \# 540904 heights past the table (-8194 to -35555, 8194 to 19467, every 2 px, 28 tables): 72722 land, all equal`, file
  `# pass 8 # fail 0` EXIT 0 (logs/reachfill-head.txt). Plant (fillFar's first-landing rule dropped for drops): `jump at 1/30 s, dy -8202:
  2569.6111111111168, the old flight 2560.6888888888943` `# fail 1` EXIT 1 (logs/reachfill-plant.txt).
- **(b) the far table's memory**: a table's far part is filled once, whole, the first time a height past the table is asked, and never
  grows after (physics.ts fillFar), so it is bounded by the number of tables (28 in the whole lcdump) times one flight set's span.
  **3-1** (lcdump 3-1, 32 builds, fresh process): `INST far tables {"tables":18,"farEntries":44030,"farBytesEst":1761200}`, fill map
  peak 5,152 entries (logs/inst-3-1.txt). **4-9** and **4-5**: `past-table asks=0`, `farEntries 0` (logs/inst-4-9.txt, inst-4-5.txt).
  Whole lcdump: 28 tables, 62,185 entries (~2.5 MB at ~40 bytes a Map entry, an estimate).
- **(c) castBots 3-1 seeds 1-40, both settings** (`npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds 1-40 --setting both --rows`),
  1234a6a7a vs head d9cf32de4, not timed: `rows: 1234a6a7a 360, head 360; rows differing: 0`, `summary output (less its uptime line)
  differing: 0 lines`, both EXIT 0 (logs/castbots-3-1-diff.txt, castbots-3-1-{1234a6a7a,head}.txt). (Every bot is PASS 0/40 on 3-1 on
  both: the same rescues, the same seeds; see Found, not mine.)
- **(d) every reachAt caller** (physics.ts): reachAt is called only by `flightReach` (:350, any table), `maxDropReach` (:473, jump and
  bounce, single and double, both ticks), `reachMin` (:492; through it reachJump :511, reachBounce :512, reachJumpHeld :519, and the tree
  hop and leap levelCheck asks) and `reachMinGlide` (:499; through it reachGlide :505, reachBounceGlide :506). Every other reach in the
  game (levelCheck.ts, stageGenerator.ts, gen2/pipeline.ts, gen2/tower.ts, gen2/verdicts.ts, gen2/worlds/w1.ts, protoStage.ts,
  flowerReach.ts, realReach.ts, dipWayOut.ts, stageForks.ts, w2Stages.ts, w3Sections.ts, w4LongDrop.ts, w4Stage49.ts, w5Stages.ts,
  direct/lay.ts, direct/leafHarness.ts, direct/level42.ts, direct/level43.ts, mixer/w1mix.ts; tools: inspect/firsttimer.ts (the bots),
  inspect/lookalike.ts, inspect/route.ts, validate/core.ts, validate/mechanics.ts) calls one of those, so it reads only reachAt's number.
  Why none gets a different answer: inside +-8,192 px reachAt reads fillReach's table, unchanged since base; past it, fillFar, whose
  number equals the old flight's for every table lcdump asks at every height any flight can reach (the test above), and -1 past that, as
  the old flight. A caller with its own launch numbers (flightReach with other opts, reachJumpHeld with another share) gets fillFar by
  the same code: the test's 14 kinds cover single and double, glide and not, and five launch speeds.

## Item 2: the reach cache, bounded (the lead's 4:07 PM condition)
- Before (prior head 92710970b, instrumented): the whole lcdump ended holding **17 keys = 17,825,792 bytes**, one more 1 MB for each
  stage's arcs (`INST AIR_REACH peakKeys=17`, logs/inst-full.txt). 4-9 and 4-5 alone: 1 key, 1,048,576 bytes; 3-1: 4 keys.
- Now: keyed by the move set only, at most 4 kept (LRU), each with at most 16,384 rows of kept floods. Test levelCheckAirReach.test.ts:
  8 move sets asked, `peak 4 kept, 4194304 bytes`; 20 stages' arcs add no key; a dropped set asked again answers the same. Plant (no cap):
  `kept 8 move sets (at most 4)` `# fail 1`.
- Peak on the head (logs/mem-*.txt: lcdump's 32 builds of the stage in a fresh process, `node --expose-gc`, heap after two GCs at the
  end; tools/memstat.ts). Move sets are the "entries"; kept floods are counted by rows (their measure). The reach arrays are typed arrays,
  outside heapUsed.
  | stage | move sets (peak) | reach arrays | kept floods (peak rows) | heapUsed after GC: base 6de38171b / prior 92710970b / head |
  |---|---|---|---|---|
  | **4-9** | 1 | 1,048,576 B | 146 floods, 8,211 rows | 61 / 63 / 63 MB |
  | **4-5** | 1 | 1,048,576 B | 17 floods, 1,325 rows | 61 / 61 / 61 MB |
  | 3-1 | 2 | 2,097,152 B | 94 floods, 32,622 rows (the cap: 2 x 16,384) | 79 / 79 / 84 MB |
  | 1-1 | 2 | 2,097,152 B | 593 floods, 32,757 rows (the cap) | 78 / 79 / 86 MB |
  The bound: at most 4 move sets x (1 MB of reach + 16,384 rows of floods, ~200 bytes a row by the 1-1 and 3-1 rows above: ~3.3 MB)
  = about 17 MB, whatever is built after. The prior head ended lcdump at 17.8 MB of reach arrays alone and still growing. A phone stage
  load uses 1 or 2 move sets. A first cap by count (256 floods a set) held +36 MB on 3-1 (tall floods): replaced by the row cap.

## Item 3: phone load
**Bar (c), timed alone** (logs/barc-phone-load-alone-5reps.txt; tools/barc.sh, tools/loadone.ts): engine.ts:1340-1343's own lines
(`applySetting`, then `withGoals(generateStage(config,'normal'))`, Easy `easyStage(withGoals(generateStage(config,'easy')))`), timed with
performance.now around them, ONE load in a FRESH node process each (a phone's first load: every cache cold), 5 reps, base 6de38171b /
1234a6a7a / head d9cf32de4 interleaved, `uptime` before each rep; the test runs were paused (SIGSTOP) for it, no other process ran.
| stage | base median (5 reps) | 1234a6a7a | head median (5 reps) | head / base |
|---|---|---|---|---|
| 4-9 N | 8 [8,8,14,7,7] | 8 | 7 [8,7,7,7,8] | 0.88 |
| 4-9 E | 7 [8,7,12,7,7] | 7 | 7 [8,7,8,7,7] | 1.00 |
| 4-5 N | 6 [11,7,6,6,6] | 7 | 7 [7,6,7,7,6] | 1.17 (1 ms) |
| 4-5 E | 6 [7,6,6,6,7] | 7 | 7 [7,6,7,7,10] | 1.17 (1 ms) |
| 1-1 N | 151 [160,149,151,147,155] | 282 | 183 [199,183,181,178,194] | 1.21 |
| **1-1 E** | **164** [176,158,177,159,164] | 338 | **210** [213,217,201,210,204] | **1.28: OVER the 1.25 line (205 ms)** |
| 3-1 N | 828 | 2928 | 816 | 0.99 |
| 3-1 E | 994 | 4049 | 1073 | 1.08 |
| 9-3 N | 124 | 173 | 145 | 1.17 |
| 9-3 E | 142 | 203 | 157 | 1.11 |
**9 of 10 within +25%; 1-1 Easy is 1.28x, over.** (ENG-AIRFAST's head measured 1.26 there on its box; this box, with applySetting in
the timed lines, reads its code about 213 / 162 = 1.31 in a quick quiet check.) 4-9 and 4-5 load in ~7 ms on every version: their
load made no air reach memo at all on the instrumented prior head (its validateStageOn never ran on that path; not traced further).
Where 1-1 Easy's +46 ms goes (an in-process timer on the head's code, quiet box): 8 checks take 106 ms vs base 61; inside, the air test
~37 ms: gathering a flood's walls, lids and tops 6-8 ms (1,094 floods asked), its key 3.5 ms, new floods 5-7 ms (409 made, 685 kept
ones handed back), landings 9-12 ms (3,816 asked), wallIn 3.5 ms (4,688), roomOn 3 ms (1,224). The rest is the check's own bookkeeping.
I found no further EXACT cut in the time: the flood key needs the gather, and a gather is the old setup's own cost.

**Where a 1-1 load's time goes on BASE too (the lead, 7:18 PM): ideas only, none built.** A 1-1 Easy load runs **8 level checks of the
same 154-piece stage** (logs/base-1-1-checks.txt, base 6de38171b, stack per call; Normal runs 5):
1-2. gen2 pipeline checkAndRepair -> checkStage (pipeline.ts:4862 -> :4763): the first finds 1 error, the repair runs, the second checks
   again. 3. stageGenerator.ts:3113 finishReach (rooms off). 4-6. petalPass.ts:43 judgeReach x3 (petalPass :86, :103 twice).
7-8. easyMode.ts:141 and :142 easyHoldSoften: the full jump, then the 70% hold.
- 1-1 is built from its proven seed list: the same seed gives the same layout, the same first error and the same repair on every load.
  The repaired layout (or the repair's choice) could be baked at build time per proven seed, so checks 1-2 are not re-found on the phone.
- Checks 3-6 walk the same stage with the same moves; 4-6 differ only in what petalPass moved between them. One check's graph could be
  kept and asked again where nothing it read has changed (the same idea as the kept floods, one level up), or petalPass could read the
  reach finishReach already found when it moved nothing.
- The furthest step: a level the lock proves layout-for-layout could ship its checked result (reach, errors) with its proven seeds, and
  the phone load would check nothing, as 4-9 and 4-5 already load in 7 ms. That moves cost to the build, where CI already pays it.

**The count the lead asked for (7:33 PM; COUNT only, nothing built)**: floods saved by reusing a check's results where the stage did not
change (logs/head-1-1-checks-floods.txt: head + counters, one 1-1 Easy load; per check the platforms' and the whole stage's fingerprint):
| check | floods asked | made new | kept (handed back) | platforms / whole stage vs the check before |
|---|---|---|---|---|
| 1 checkAndRepair | 137 | 137 | 0 | - |
| 2 checkAndRepair's recheck | 137 | 0 | 137 | platforms same; stage changed (the repair) |
| 3 finishReach | 137 | 0 | 137 | platforms changed |
| 4-6 petalPass x3 | 137 each | 0 | 137 each | platforms same; stage changed each time (the petals moved) |
| 7 easyHoldSoften (full jump, no arcs) | 136 | 136 | 0 | platforms same, the whole stage the same as 8 |
| 8 easyHoldSoften (70% hold) | 136 | 136 | 0 | same stage as 7; another move set |
**The kept floods already save every flood the lead's list names (4 rechecks x 137 = 548 of the 685 kept); none is left to save there.**
What is left in those checks is the check itself (its graph, links and walk; ms in the log, not timed alone). Checks 7 and 8 make 272
new floods: 7 differs from 3-6 only by the stage's arcs (1-1's flown arcs are not passed on the Easy recheck), 8 by the hold; neither
is the same air, so neither can be handed a kept flood exactly. No two of the 8 checks see the same whole stage AND the same options, so
no whole result can be reused exactly as things stand; reusing the walk graph where only pickups moved (3-6) is the next idea to cost.

## Item 4: the tests on the final head
- Every test file that imports levelCheck.ts or physics.ts: **188 files** (135 levelCheck, 101 physics; ENG-AIRFAST counted 134
  levelCheck), one `npx tsx --test <file>` process each on d9cf32de4 (logs/tests-importers-head.txt; tools/runone.sh):
  **186 green, 1 red (inherited, below), 1 NOT RUN to the end: src/game/gen2/darkBots.test.ts** (stopped by my 900 s cap while paused for
  bar (c), then by a 1800 s cap alone: `rc=124 ... seconds=1800`; its result is unknown). gen2/game.test.ts, stopped the same way first,
  re-ran green: `rc=0 pass=12 fail=0 seconds=936`. Counts over the 186 finished first time: `tests pass=1823 fail=1`.
- stageSheets.test.ts (#794): alone, base 6de38171b `# pass 8 # fail 1` EXIT 1 (`W4_FALL_STAGES: the stages with falls`), head the same:
  **INHERITED** (logs/stagesheets-{base,head}.txt).
- levels.test.ts `every level has a flag every ~1500px ...`: red on the head (`4-9: met-order flag gap 1920->6620 4700; ...`) and the
  same on base 6de38171b, EXIT 1 both: **INHERITED**, 4-9's flags (logs/levels-flag-{base,head}.txt).

## Also: tsc, the lock, generality
| check | result | log |
|---|---|---|
| tsc | `EXIT 0` | logs/tsc-head.txt |
| generalitycheck | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` | logs/generality-head.txt |
| lock vs 1234a6a7a (layouts 4, record made on 1234a6a7a) | `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-check-vs-1234a6a7a.txt |
| lock vs 6de38171b `--intended 9-3` | `lock: 101/102 stages unchanged`, `9-3 (intended): collectibles, dress` EXIT 0 | logs/lock-check-vs-6de38171b-intended-9-3.txt |
| lcdump --layouts 16, head vs 1234a6a7a and vs 92710970b | `COUNTS builds=3264 stages=102 buildsWithErrors=112 seconds=993` EXIT 0; raw diff of every build line: `0 lines differ` both | logs/lcdump-diff-head.txt, lcdump-head-d9cf32de4.txt |

## Item 3 bar (b) and item 5 bar (d)
- **(b) lcdump --layouts 4, timed ALONE** (nothing else running; `uptime` before each), base 6de38171b and head d9cf32de4 interleaved,
  **2 runs each** (3 did not fit the hard stop; 1234a6a7a not re-run, its ratio is ENG-AIRFAST's 1.75x): base `seconds=143`, `137`;
  head `seconds=163`, `163`, every run `COUNTS builds=816 stages=102 buildsWithErrors=28`. Head / base by median: 163 / 140 = **1.16x**
  (line 1.25x). (logs/barb-lcdump-layouts4-2x2-alone.txt; base has no lcdump.ts, so the head's file was copied into its worktree, as
  ENG-AIRFAST did; my first start ran base without it and was stopped.)
- **(d) CI shard like for like: NOT RUN.** Ready to run: the 160 files of the head's deploy.yml shard 1/6 (the one holding
  levelCheckRoof.test.ts; all 160 exist on base too), sorted file list in tools/shard-like.txt, run by tools/bard.sh on base and head
  alone (`npx tsx --test $(cat shard-like.txt)`, timed). Expect ~10-17 min each.

## Found, not mine
- levels.test.ts `every level has a flag every ~1500px`: 4-9's flag gaps (4700, 7590, 6030 px ...), red on base 6de38171b and the head.
- stageSheets.test.ts: `W4_FALL_STAGES` lacks 4-9, red on base and head (as ENG-AIRFAST found).
- castBots 3-1, seeds 1-40: every bot is PASS 0/40 on both settings on 1234a6a7a (and the head, identically): rescues at x 477-695. Not
  this job's; worth a look by whoever owns 3-1.
- A 1-1 load checks the same stage 8 times (Easy) / 5 times (Normal), and its first check finds the same 1 error every load (the repair
  is re-found on the phone each time). See item 3.

## Learned
- Count before you cut: ENG-AIRFAST's suggested cut was exact and cheap but saved 6 of 1,088 floods; a two-line counter (how many
  floods are the same flood) found the 8x repetition in a minute.
- A cache keyed by content is exact only if the key holds everything the kept object reads LATER, not just at build: a flood reads its
  walls, lids and reach lazily, so they are copied and the reach is made outside the check (a closure inside validateStageOn would keep
  the whole check alive). And bound it by what costs memory (rows), not by count: 256 tall floods held 36 MB.

## Hours and cost
6:22 PM to 8:16 PM ET, about 1 h 55 (budget 1 h 30, hard stop 2 h). Cost: get_session gives no cost figure for this session (model and effort only: Opus 5.5, high).
