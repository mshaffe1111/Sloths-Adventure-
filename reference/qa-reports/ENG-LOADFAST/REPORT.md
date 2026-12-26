# ENG-LOADFAST: 1-1 Easy's load inside the line, with the same answers (t-eng-loadfast)

Base t-eng-airfast2 tip faeddbb30 (code d9cf32de4). Compare base for every number: **6de38171b**, the parent of ENG-SPIRE3's first air-test
commit 1726d31af (`git log -1 1726d31af^`), the "head before the air test" AIRFAST2's REPORT names. Start 2:12 PM ET 12-21. Code head
**701819995** (later commits: logs and this report). CHECKED = by me, on the log named (logs/ in this folder). Every time pasted from
`TZ=America/New_York date`, every hash from git.

## OWED (the lead ruled 4:43 PM ET: 1.17 on 40 pooled reps accepted as inside the line for 4-9's level work; these two run in 4-9's release, and if (1) reads over 1.25x the release stops there)
1. **One clean phone-load read, rotated order, 20 reps or more, 1-1 Easy and 1-1 Normal, on a quiet box** (nothing else running).
   Three light worktrees as tools/mkwt.sh makes them (base 6de38171b at `t-base`, d9cf32de4 at `t-head`, this branch's code head at
   `t-new`, each with ENG-AIRFAST2's tools/loadone.ts copied in), then, with S set to the folder holding them in tools/barc2.sh:
   `STAGES="1-1" tools/barc2.sh 20 > barc-1-1-rotated-20reps.txt; python3 tools/barcsum.py barc-1-1-rotated-20reps.txt`
   Pass: new/base median at or under 1.25 on both rows.
2. **The CI shard like for like, alone, 3x3 interleaved:** ENG-AIRFAST2's tools/bard.sh with its file list tools/shard-like.txt (deploy.yml
   shard 1/6, 160 files), its S set to the scratch folder and its worktrees set to 6de38171b (base) and this branch's code head (new), run
   3 times (base, new, base, new, base, new): `bash reference/qa-reports/ENG-AIRFAST2/tools/bard.sh` x3, alone; report each run's
   `# tests / # pass / # fail` and seconds.

## FIRST: where it stands
**1-1 Easy: inside 1.25x on the pooled reps, by 0.08: new/base 1.17 (median 229.5 / 195.5 ms, 40 interleaved fresh-process reps of
each version; the base's own head d9cf32de4 1.27 on the same reps). Not inside on every 5-rep run: this box's 5-rep medians swung
0.93-1.36 for the same code** (rotated-order 7 reps 0.93; 11 reps 1.15; 7 reps 1.20; 5 reps 1.19 and 1.36). Every other row pooled is
at or under 1.20 (bar (c) below, logs/barc-pooled.txt). **Bar (b): 1.13x** (lcdump --layouts 4, alone, 3x3: 188 / 166 s).
**Bar (d): castBots 1-1 and 3-1, seeds 1-40, both settings: 0 rows differ** (360/360 each). **Same answers:** lcdump 3264 builds,
0 lines differ vs 1234a6a7a and vs d9cf32de4; every one of the 43,903 level checks inside those builds the same as head; lock 102/102.
How (exact reuse only): a world print per walk so a kept flood is found by a short key; and a flood handed from one reach to another only
where the two give the same number at every height it reads (check 7 shares 3-6's floods, 8 shares 7's). 1-1 Easy: new floods 409 -> 273.
- NOT RUN: the CI shard like for like (3x3 alone needs ~1-1.5 h of quiet box; it did not fit before the hard stop); the lead's read-only
  count of check 7 with arcs (no 15 minutes left inside the budget).
- darkBots.test.ts run to its end: `# tests 42 # pass 42 # fail 0`, 3,136 s, in its own process (others ran beside it, not alone on the box).
**Exact next step:** the lead decides whether 1.17 on 40 pooled reps (rotated 0.93, 5-rep runs 1.19 and 1.36) clears the line for 4-9;
if a single 5-rep read must clear it, run `STAGES="1-1" tools/barc2.sh 5` (rotated order) on a quieter box. The CI shard: `tools/bard.sh`
of ENG-AIRFAST2 with its paths set to this branch's head and 6de38171b, alone, 3x3. What is left over base on 1-1 Easy is check 1's 137
new floods (+12 ms; no earlier check to share with) and ~1-3 ms a recheck of the air test's own asks.

## Job 1: 1-1 Easy's 8 checks, timed one by one (sent to the lead 2:18 PM, before building)
How: a timer round each top-level validateStage (tools/instcheck2.py, not committed), one phone load (engine.ts's own lines) per fresh
process, versions interleaved, box otherwise idle. Medians, ms. logs/cmp4-checks.txt (7 reps; the stack-capturing first version,
logs/checks-1-1-easy-7reps.txt, read the same shape with ~15 ms of its own cost).
| # | check (caller) | base 6de38171b | head d9cf32de4 | new | head floods asked / made / kept | new: made / handed back |
|---|---|---|---|---|---|---|
| 1 | checkAndRepair (pipeline.ts:4862) | 22.8 | 33.1 | 34.7 | 137 / 137 / 0 | 137 / 0 |
| 2 | its recheck | 6.0 | 11.6 | 9.4 | 137 / 0 / 137 | 0 / 137 by quick key |
| 3 | finishReach (stageGenerator.ts:3113) | 8.8 | 12.6 | 12.1 | 137 / 0 / 137 | 0 / 137 by quick key |
| 4-6 | petalPass judgeReach x3 (petalPass.ts:43) | 5.9 / 5.5 / 4.5 | 9.0 / 8.1 / 7.7 | 8.0 / 6.8 / 6.7 | 137 / 0 / 137 each | 0 / 137 by quick key each |
| 7 | easyHoldSoften, full jump, no arcs (easyMode.ts:141) | 5.1 | 12.4 | 6.1 | 136 / 136 / 0 | 0 / 136: 3-6's floods (airAgrees) |
| 8 | easyHoldSoften, 70% hold (easyMode.ts:142) | 6.5 | 13.9 | 9.5 | 136 / 136 / 0 | 0 / 136: 7's (airAgrees) |
| | sum of the 8 / load | 67.7 / 172.8 | 106.5 / 213.5 | 98.1 / 203.1 | 1,094 / 409 / 685 | 273 made, 821 by quick key |
The world print's own cost (lead's condition 2; logs: tools/loadprint.ts on the new code): **0.10-0.27 ms a check** (2 prints a check: the
walk's world and the empty one the check starts with), ~1.4 ms a load; the saving above is net of it.
Where the head's +39 ms went (head, air parts, logs/head-1-1-easy-air-parts.txt): on each recheck the kept flood was found only after a
fresh gather of walls, lids and tops and a long string key (~2 ms a check), plus 136 new floods each on checks 7 and 8 (~4-7 ms each).
What is left over base (new): check 1's 137 floods (+12 ms: no earlier check to share with) and ~1-3 ms a check of the air test's
own asks (wallIn, roomOn, lands on a kept flood, the quick key, the walk's Near indexes).

**Check 7's arcs (the lead asked: intended or an oversight?).** easyMode.ts:141-142 call validateStage with no arcs; every other 1-1 check
passes the flown arcs (petalPass.ts:18-24, stageGenerator.ts:3111 finishReach, the pipeline; R-165.61), and validateAsJudged
(levelCheck.ts, its comment) says the bare check misreads 1-1's 253-256 px doubles. Nothing in easyMode.ts mentions arcs: I read it as an
oversight. The lead ruled 2:18 PM: not in this job; nothing here changes what Easy softens. The read-only count the lead asked for
(how many stages' easyHoldSoften differs with linkArcs passed): **NOT RUN** (no 15 minutes left inside the budget).

## What changed (file:line, code 701819995)
- src/game/airPath.ts:117-150 `airWorld` stamps each world with an id from its **print** (`airPrint` :126: his body, the strip, every
  wall's, lid's and piece's x, y, width, height, in order; `worldId` :140, the last `AIR_PRINT_KEEP` = 16 prints, an id never reused).
- airPath.ts:170-182 (`airFrom` :162): a take-off asked again in a world with the same print is handed its kept flood by a short key (world id,
  reach id, take-off, top, bottom) with no gather and no long key; a miss falls through to the old path unchanged, and the long key it
  makes is recorded for the short one (:195). Only when the world's pieces are the ones asked (`near.pieces.items === pieces`).
- airPath.ts:206-260 `FloodCache`: the short keys (`AIR_ALIAS_KEEP` = 4,096 a move set, oldest dropped), each recorded only for a kept
  flood and dropped with it when the rows bound drops the flood (:251), so a short key never holds a long key alone.
- src/game/levelCheck.ts:566-596 (`AirReachMemo` :571) the reach memo made in 1,024-height blocks on first ask (was 2 x 512 KB filled with NaN per move set on
  every phone load); same bound.
- levelCheck.ts:652-732: `airReachRaw` (the old memo body), `airAgrees` (:680): is reach o the same NUMBER as reach b at every whole height
  lo..hi (arcs included, `airReachEff`)? Compared once per height, outward from 0, stopped for good at the first that differs; at most
  `AIR_AGREE_KEEP` = 8 records a set. `AIR_RECENT` (:721, `airKeptBy` :727): the last 2 reaches floods were kept by.
- levelCheck.ts:1069-1083 `landsFrom` (`own` :1069, the choice :1077-1078): before making a flood, a reach a recent check kept floods by is used instead where the two agree on
  this flood's heights (`lo = from.y0 - max(bottom, from.y1)` to `rise`); the flood is then looked up in that reach's own cache, by its keys.
- levelCheck.ts:631-637: a move set dropped from the memo is dropped from the recent list and every other set's agreements (nothing holds it).
- Tests: src/game/levelCheckAirReach.test.ts (+91, 3 new tests; probes `airAgreeProbe`, `airReachProbe` @internal).

## The lead's review question: does a flood read anything of the move set besides the reach?
None. airPath.ts imports only `blockBeside` (airPath.ts:17-18; physics.ts:1135-1137: `feetY > block.y + 6 && feetY - height <
block.y + block.height`, no dial). A flood's inputs, all of airFrom (airPath.ts:160-200) and Flood (the class: constructor, spans,
step, comeDown, lands):
| input | read at | how it is covered |
|---|---|---|
| the take-off x0, x1, y0, y1 | airFrom, Flood ctor, spans :406 | in the short key and the long key |
| rise (top = y0 - rise), bottom | airFrom :164-170 | in both keys; airAgrees' span is exactly bottom..rise |
| the world: walls, lids, pieces (x, y, width, height), half, height, land, lo, hi | gather, Flood ctor, spans, step, lands | the print (short key); the long key holds the strip's walls, lids, tops, body, window |
| X0, X1 (the window) | airFrom :165-167 | from the reach at 0 and at y0 - bottom, the world's lo, hi: inside the agreement span, and in the long key |
| the reach `reach(dy)` | airFrom :165 (dy 0 and y0 - bottom), Flood.spans :406 (dy = y0 - each row, rows in top..bottom) | airAgrees: every whole height round(y0 - bottom)..round(rise) (airReach rounds, levelCheck.ts:644-645) |
| allowDouble, allowGlide, hold, the jump's numbers, the arcs | only inside the reach function (levelCheck.ts airReachRaw :652, airReach :644, airReachEff :667) | the reach's numbers: airAgrees compares them after the arcs (airReachEff) |
| ROW, blockBeside | constants / pure | the same for every set |
So no plant beyond the reach is possible; the reach plant (airAgrees says yes without comparing) fails the test (`# fail 1`, logs/plants.txt).

## The bar
### (a) the same answers
- lcdump --layouts 16 on 8f85d887c (the logic; 701819995 adds only the quick keys' bookkeeping, counters and test probes): `COUNTS
  builds=3264 stages=102 buildsWithErrors=112 seconds=949` EXIT 0; raw diff of every build line: **0 lines differ vs 1234a6a7a, 0 vs
  d9cf32de4** (logs/lcdump-diff-8f85d887c.txt). On the code head (branch 66fe067b4 = code 701819995): `COUNTS builds=3264 stages=102 buildsWithErrors=112
  seconds=1285` EXIT 0, **0 lines differ vs 1234a6a7a, 0 vs d9cf32de4** (logs/lcdump-diff-final.txt).
- Stronger, every check: every validateStage call at every depth inside all 3264 builds (tools/lcdumpall.ts + install.py; errors and
  reached ids, hashed per build), head d9cf32de4 vs new: `checks: head checks=43903, new checks=43903`, **build lines differing: 0**.
- Lock vs my base's code d9cf32de4 (record on d9cf32de4 --layouts 4, check on 701819995): **`lock: 102/102 stages unchanged`** EXIT 0
  (logs/lock-rec-d9cf32de4.txt, lock-check-new-vs-d9cf32de4.txt).
### (b) lcdump --layouts 4, timed alone, interleaved 3x3 (logs/barb-lcdump-layouts4-3x3-alone.txt)
base 6de38171b (the head's lcdump.ts copied in) `seconds=175`, `161`, `166`; new 701819995 `seconds=202`, `188`, `183`; every run
`COUNTS builds=816 stages=102 buildsWithErrors=28`. Medians 188 / 166 = **1.13x** (AIRFAST2's head: 1.16x; the line 1.25x).
### (c) phone load (tools/barc.sh, barc2.sh; tools/loadone.ts = engine.ts's own lines; one load per fresh process)
This box's 5-rep medians swing more than the line they judge, so every run is shown. Two 5-rep runs in the brief's form (base, head,
new back to back each rep: new always last), logs/barc-full-5reps.txt (A) and barc-full-5reps-b.txt (B); then the same 7 stages with
the order ROTATED each rep (base/head/new, head/new/base, new/base/head), 7 reps, logs/barc-rotated-7reps.txt:
| stage | base median [reps] | head median [reps] | new median [reps] | head/base | new/base |
| 1-1 easy | 237 [262, 237, 237, 190, 192, 241, 172] | 261 [332, 243, 237, 281, 238, 282, 261] | 221 [313, 219, 211, 223, 221, 214, 228] | 1.10 | 0.93 |
| 1-1 normal | 171 [204, 197, 162, 159, 171, 196, 166] | 204 [242, 193, 246, 194, 204, 210, 182] | 204 [261, 207, 204, 177, 202, 205, 181] | 1.19 | 1.19 |
| 1-6 easy | 1470 [1509, 1519, 1470, 1282, 1350, 1438, 1589] | 1691 [1723, 2302, 1461, 1395, 1581, 1766, 1691] | 1613 [1613, 1581, 1342, 1711, 1356, 2310, 1684] | 1.15 | 1.10 |
| 1-6 normal | 2591 [2268, 2656, 2591, 2292, 2492, 2802, 2914] | 2428 [2258, 2223, 2580, 2428, 2821, 2549, 2144] | 2577 [2483, 2728, 2221, 2246, 2792, 2577, 2645] | 0.94 | 0.99 |
| 2-1 easy | 2353 [2698, 2209, 2353, 2375, 2370, 1835, 1657] | 1902 [1821, 1853, 1902, 2038, 2273, 1843, 2728] | 1905 [2029, 1870, 1992, 1807, 2131, 1729, 1905] | 0.81 | 0.81 |
| 2-1 normal | 1305 [1264, 1410, 1305, 1438, 1464, 1258, 1156] | 1395 [1308, 1301, 1472, 1289, 1841, 1395, 1427] | 1328 [1417, 1191, 1328, 1411, 1891, 1206, 1294] | 1.07 | 1.02 |
| 3-1 easy | 1136 [1424, 1097, 1002, 1169, 1215, 1099, 1136] | 1307 [1307, 1309, 1229, 1300, 1218, 1516, 1546] | 1378 [1683, 1473, 1295, 1190, 1778, 1378, 1164] | 1.15 | 1.21 |
| 3-1 normal | 1088 [1519, 1075, 1088, 873, 1137, 956, 1319] | 1058 [1058, 1090, 1132, 953, 915, 1083, 1029] | 1086 [1211, 1086, 1130, 1132, 950, 909, 1043] | 0.97 | 1.00 |
| 4-5 easy | 8 [12, 11, 8, 7, 8, 8, 9] | 9 [12, 7, 10, 12, 8, 9, 8] | 10 [10, 10, 12, 13, 7, 7, 10] | 1.12 | 1.25 |
| 4-5 normal | 8 [7, 8, 8, 8, 10, 10, 7] | 9 [7, 10, 11, 9, 10, 9, 9] | 8 [8, 8, 7, 13, 12, 8, 7] | 1.12 | 1.00 |
| 4-9 easy | 8 [8, 9, 11, 8, 10, 8, 8] | 9 [12, 9, 8, 9, 9, 13, 7] | 10 [15, 13, 11, 8, 10, 8, 8] | 1.12 | 1.25 |
| 4-9 normal | 8 [8, 8, 12, 8, 7, 10, 8] | 8 [7, 10, 7, 10, 8, 7, 8] | 12 [12, 9, 14, 13, 11, 7, 12] | 1.00 | 1.50 |
| 9-3 easy | 196 [191, 169, 208, 203, 183, 196, 205] | 208 [229, 181, 228, 208, 200, 201, 208] | 186 [189, 186, 173, 224, 194, 182, 185] | 1.06 | 0.95 |
| 9-3 normal | 153 [175, 137, 126, 153, 130, 178, 159] | 185 [211, 163, 170, 187, 184, 228, 185] | 177 [154, 194, 138, 216, 157, 179, 177] | 1.21 | 1.16 |
Run A read 1-1 Easy new 1.36 (head 1.23) and 9-3 Normal 1.26; run B read 1-1 Easy 1.19 (head 1.30), 1-1 Normal 1.26, 9-3 Normal 1.40,
4-5 Normal 1.29 (7 -> 9 ms). Per check, 9-3 is not slower on new (Normal: base 154 / head 172 / new 169, logs/checks-9-3-normal.txt;
Easy 173 / 196 / 189, checks-9-3-easy.txt), and 4-9 runs no level check on its load at all (0 checks, both settings): its 7-12 ms swings
are noise on a path this job did not touch. Every interleaved rep pooled (logs/barc-pooled.txt; 1-1: 40 reps each):
| stage | reps each | base median | head median | new median | head/base | new/base |
| 1-1 easy | 40 | 195.5 | 247.5 | 229.5 | 1.27 | 1.17 |
| 1-1 normal | 40 | 172.5 | 215.5 | 206.5 | 1.25 | 1.20 |
| 3-1 easy | 17 | 1153 | 1292 | 1366 | 1.12 | 1.18 |
| 3-1 normal | 17 | 1075 | 1029 | 982 | 0.96 | 0.91 |
| 9-3 easy | 28 | 180.0 | 200.5 | 194.5 | 1.11 | 1.08 |
| 9-3 normal | 28 | 150.0 | 170.0 | 178.0 | 1.13 | 1.19 |
| 4-5 easy | 17 | 9 | 8 | 8 | 0.89 | 0.89 |
| 4-5 normal | 17 | 7 | 7 | 8 | 1.00 | 1.14 |
| 4-9 easy | 17 | 8 | 9 | 8 | 1.12 | 1.00 |
| 4-9 normal | 17 | 8 | 8 | 9 | 1.00 | 1.12 |
| 1-6 easy | 17 | 1450 | 1461 | 1518 | 1.01 | 1.05 |
| 1-6 normal | 17 | 2429 | 2261 | 2558 | 0.93 | 1.05 |
| 2-1 easy | 17 | 2004 | 1902 | 1891 | 0.95 | 0.94 |
| 2-1 normal | 17 | 1296 | 1331 | 1328 | 1.03 | 1.02 |
### (d) castBots, seeds 1-40, both settings, base code d9cf32de4 vs new 701819995, not timed
- 1-1: rows 360 / 360, **rows differing 0** (sorted JSON rows), summary output differing: 0 lines (logs/castbots-1-1-*.txt, .jsonl).
- 3-1: rows 360 / 360, **rows differing 0**, summary output differing: 0 lines (logs/castbots-3-1-*.txt, .jsonl). (The two 3-1 runs
  ran side by side, not timed.)
### (e) memory
| what (new) | bound | MB at the bound | peak in 12 stage loads, one process (logs/memrun-12stages.txt) |
|---|---|---|---|
| world prints | AIR_PRINT_KEEP = 16 | ~0.1-0.2 MB (16 x one stage's print, 3-10 K chars each) | 16 prints, 84,774 chars |
| quick keys | AIR_ALIAS_KEEP = 4,096 a move set, and only for a kept flood | ~2.5 MB (4 sets x 4,096 x ~150 B) | 958 |
| agreements | AIR_AGREE_KEEP = 8 a move set | < 0.01 MB | 20 |
| recent reaches | 2 | refs only (a dropped set is let go) | 2 |
| reach memo | made in 4 KB blocks; at most the old 2 x 512 KB a set | 4 MB (as before) | 0.67 MB (was 4 MB) |
Heap after GC across the 12 loads: 64.6 -> 85 MB by the 9th load, then flat (84.2-86.6). Tests that each cannot grow past its bound
(levelCheckAirReach.test.ts): prints (3 x 16 worlds made: at most 16 kept), quick keys (count cap; none left for a dropped flood).
### (f) tests, tsc, generality
- Every test file that imports a file I changed (levelCheck.ts or airPath.ts): **127 files**, one `npx tsx --test` process each
  (tools/runone.sh, cap 1800 s), full worktree at 701819995 (logs/tests-importers-new.txt, tests-importers-new-b.txt: two runners, 6 files
  run by both, the same results): **126 green, 1 red**; `tests pass=1269 fail=1` (the first run of each file).
- The red: src/game/levels.test.ts `every level has a flag every ~1500px` (4-9: met-order flag gap 1920->6620 4700; ...): run on my base
  faeddbb30 and on new, each its own process: both `# pass 13 # fail 1` EXIT 1, the same lines (logs/levels-base-faeddbb30.txt,
  levels-new-701819995.txt): **INHERITED** (4-9's flags; as AIRFAST2 found).
- src/game/levelCheckAirReach.test.ts (the bound and print tests): in the 127, green; alone `# pass 6 # fail 0`. Plants: logs/plants.txt.
- gen2/darkBots.test.ts (not an importer; AIRFAST2's owed run): to its end, `# tests 42 # pass 42 # fail 0`, rc=0, 3,136 s
  (logs/darkbots-new.txt). stageSheets.test.ts (#794, known inherited) imports neither file: not run.
- The CI shard like for like: **NOT RUN** (above).
- tsc `EXIT 0` (logs/tsc-new.txt). generalitycheck `generality check: 103 engine files (310 exempt under the engine folders), 26
  literals, 26 known` `PASS` (logs/generality-new.txt).

## Found, not mine
- The level check's reach memo is keyed by 4 of PHYS's numbers (jumpV, maxRun, treeHopV, treeLeapV; levelCheck.ts airReachFor); the reach
  functions under it may read others (gravity, the double's speed). If a setting ever changed one of those alone, a kept set would answer
  for the other setting. Unchanged by me (ENG-AIRFAST2's key); worth one check by whoever next touches settingDials.
- The 5-rep phone-load medians on this box swing far more than the line they judge (base 1-6 Normal 2,140-2,660 ms in one run; 9-3 Normal
  new/base 1.13 on 11 reps, 1.40 on 5). See bar (c).
- Check 7's arcs (above): an oversight by my read; the lead's call.
- 3-1: every bot PASS 0/40 on both settings, as AIRFAST2 found (castBots), unchanged here.

## Learned
- Measure the harness before trusting it: the first timer captured a stack per check and made node parse source maps (~15 ms a load);
  and a script that always runs "new" last in each rep read a 9-3 regression that per-check timing and a rotated order both showed is not there.
- Two caches can share an entry only if everything the entry reads agrees: list the reads (here, the reach's numbers at the flood's own
  heights), compare exactly those, and nothing else needs to match.

## Hours and cost
2:12 PM to 4:43 PM ET (session made 2:10 PM ET), about 2 h 31 min (budget 2 h, hard stop 3 h: over the budget, inside the hard stop; the
parallel test, castBots and darkBots runs took the last hour). Cost: get_session gives no cost figure (model and effort only: Opus 5.5, high).
