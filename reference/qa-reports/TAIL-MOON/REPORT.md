# TAIL-MOON: the moonlight stair's remaining gates on frozen head b3c361eee (R-165.503; Engine, gates and landing only)

Written 12:13 PM ET Mon 11-30 by `date`. The head is b3c361eee9 (t-eng-moon, ENG-MOON-c). The base is 0060fbd26 (t-eng-w3 tip; it was also the lock and inherited-red base).
No game code or data changed. Runners: two tracked queue scripts on 4 CPUs (suite shards; everything else), at most 2 long runs at once, with buildcheck alone after the suite.

## Totals (each from its own log; exit code + counts line)
| gate | result on b3c361eee |
|---|---|
| suite shard 1/3 (`--test-shard=1/3`, the CI glob; 217 files; proof: src/game/litSeen.test.ts) | exit 0: tests 1416, pass 1415, fail 0, cancelled 0, todo 1 |
| suite shard 2/3 (217 files; proof: src/game/moon.test.ts) | exit 0: tests 1408, pass 1407, fail 0, cancelled 0, todo 1 |
| suite shard 3/3 (216 files; proof: src/game/gen2/moonBots.test.ts, w4RealReach.test.ts's 4-3 todo) | exit 0: tests 1449, pass 1448, fail 0, cancelled 0, todo 1 |
| lock: `lockall --layouts 16 --out` on 0060fbd26, then `--check` on b3c361eee | base: "wrote 3264 builds of 102 stages"; head exit 0: "lock: 102/102 stages unchanged" (plus the known not-hashed note "gen2 gained verdicts and drops"). No shipped stage moved, so no castBots is owed (D170) |
| the 16 src/game/ciTests.known.json files, head AND base | head exit 1: tests 114, pass 100, fail 14; base exit 1: tests 114, pass 100, fail 14. The failing lists are IDENTICAL by test name and file:line, so all 14 are INHERITED: mixer/stumps.test.ts:40, mixer/support.test.ts:27, tools/validate/validate.test.ts:216 :537 :547 :555 :568, tools/validate/world1.test.ts:20 :27 :31 :37 :42 :49 :54 |
| registrycheck | exit 0: PASS (14 stages registered everywhere; 14 lists checked in CI; 72 s) |
| tipwalk --layouts 4 | exit 0: tipwalk: PASS |
| vite build (BASE_PATH=/Sloths-Adventure-/) + chunkcheck | build exit 0 (built in 5.07 s, precache 1153 entries); chunkcheck exit 0: PASS |
| tierBots | exit 0: tests 9, pass 9, fail 0 (277 s) |
| seedlist 1-1 --check | exit 0: PASS (161 seeds, each clean on both settings) |
| drawcheck | exit 0: PASS (940 s) |
| clipcheck | exit 0: PASS (83 known) (584 s; no "could not open") |
| kbdcheck | exit 0: PASS (143 s) |
| paintcheck --part 0/3 | exit 0: PASS (170 known ids seen) |
| paintcheck --part 1/3 | exit 0: PASS (107 known ids seen) |
| paintcheck --part 2/3 | exit 0: PASS (106 known ids seen) |
| buildcheck (alone, after the suite) | exit 0: PASS (1-1, p95 <= 150 ms at CPU x4): normal p50 62, p95 146, max 151 ms; easy p50 51, p95 73, max 74 ms (30 builds each). NOTE: Normal's p95 is 4 ms under budget (not compared to the base this box) |
Green before this box (ENG-MOON-c, same head): tsc 0; artcheck, knowncheck, generality (26/26), coveragecheck, roadmapcheck, timecheck PASS; CI tool line 355/354/0 (1 todo).

## Finding: the 'shard 1' count at 0e9052d06 was shard 3's file set
ENG-MOON-c's REPORT.md:45 (0e9052d06) gave "shard 1 of 3: tests 1449, pass 1448, todo 1 ('4-3 in the real engine ... the boulder fixer')".
That is identical to this box's shard 3 run, todo included. The 4-3 todo lives only in src/game/w4RealReach.test.ts:26, and node deals the
SORTED file list round-robin, which puts that file in shard 3. The true shard 1 run here (1416 tests, litSeen.test.ts in it) had no counts
on this head until this box. The lead had ruled 'skip shard 1' from the label, reversed it on the evidence, and the shard ran (green).
Countermeasure (proposed): every shard count names ONE file it holds, found in that shard's log, and the file's shard is checked against
the sorted list (`ls <glob> | sort -u`, index mod n). A count labelled by its index alone is not a result.

## Landing
FROZEN at b3c361eee: every gate above green except the 14 inherited known-file reds (identical on the base). The landing is held for the lead's 'your turn'.

## Polish check
Gates only; nothing drawn changed and no still was shot. ENG-MOON-c's named gap stands: on this head a closed moonflower draws nothing
and an open one draws as plain stone (terrain.ts:1349), so 3-4 is not ready for Matt's eyes until the draw lands.

## Learned
- Check a predecessor's count against its proof before reusing it: two equal counts with the same todo in 'different' shards meant the
  same shard twice.
- A queue that waits on a marker in a shared summary file must use a marker that cannot already be there: re-running shard 1 re-used
  'qA DONE'. The old marker was renamed so that buildcheck still ran alone.
- The lock (11 min per side on 4 CPUs) and the suite (20-35 min a shard) do not fit a 28-minute box. A tail box that runs the full set
  needs about 75 minutes of wall clock. Size it that way, or split it into two tails.

## Lessons applied
D59 (gates that start before the line finish; the queue ran whole on the lead's word), D153 (the lock spelled out with --out/--check and its
counts line), D168 (the whole suite plus the 16 known files on both trees), D170 (no shipped stage moved, so no castBots owed), CI #93
(every claim above carries its counts line), D146 (every shard's totals for THIS hash), D163 (a count is taken from its record, here proven
by file, not by its label).
