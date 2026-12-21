# ENG-AIRFAST2: finish the air test's speed-up (t-eng-airfast2)

Base t-eng-airfast d67b2f5e0 (code 92710970b). Start 6:22 PM ET 12-20 (first `date`). Every time is pasted from
`TZ=America/New_York date`; every hash from git. CHECKED = by me, on the log named (logs/ in this folder).

## FIRST: where it stands, and the exact next step
(filled at the end)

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
- **(c) castBots 3-1 seeds 1-40, both settings**: see the proof table (head d9cf32de4 vs 1234a6a7a).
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
(filled at the end)

## Items 4, 5 and the rest
(filled at the end)

## Found, not mine
## Learned
## Hours and cost
