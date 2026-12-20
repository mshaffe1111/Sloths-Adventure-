# ENG-AIRFAST: the air test, same answers, cheaper (t-eng-airfast)

Base t-eng-spire3 590cd46b7 (code 1234a6a7a). Start 3:49 PM ET 12-20 (first `date`). Every time is pasted from
`TZ=America/New_York date`; every hash from git. CHECKED = by me, on the log named (logs/ in this folder).

## FIRST: where it stands, and the exact next step (6:17 PM ET, at the hard stop)
Code head **92710970b** (commits ba4a7dd68 .. 92710970b on t-eng-airfast; later commits are logs/report). Every bar run is on 92710970b.
- (a) SAME ANSWERS: **PASS** (CHECKED). (b) COST: **PASS, narrowly** (1.229x, line 1.25x; CHECKED). (c) PHONE LOAD: **9 of 10 within
  +25%; 1-1 Easy 1.26x** (CHECKED; why below). (d) CI SHARD: **NOT A FAIR COMPARISON as run** (see (d)). (e) tsc, generality, lock:
  **PASS**; the 134 levelCheck test files: **35 run, 35 green, 99 NOT RUN** (paused for the timed runs, then out of time).
- Outside the brief's file list: src/game/physics.ts (fillFar) and src/game/reachFill.test.ts, as its own commit cdfc18bdc. The lead
  answered YES with conditions at 4:18 PM and set conditions on the reach cache at 4:07 PM. I did not read either until 6:19 PM (I never
  read my queue at a checkpoint; my miss). None of those conditions is met yet: see OWED.
**OWED (the lead, 6:21 PM: none started; for the follow-up lane), each with its counts line:**
1. levelCheck.ts AIR_REACH (the reach memo kept across checks) is NOT bounded: module-level, never cleared, two Float64Array(65536)
   (1 MB) per distinct key. Bound it (clear when a stage load ends, or cap it) and report its peak entries and size on 4-9 and 4-5 (lead 4:07).
2. physics.ts fillFar: reachFill.test checks past the table every 258 px to -24000 and 950 px to +12000 for all 11 kinds x 2 ticks
   (dense every 2 px on one table over -12400..-12000), NOT "height for height from 8192 px past the deepest height lcdump asks";
   the deepest asked height is not measured. Owed: that test, with the depth named (lead 4:18 (1)).
3. The far table's memory (t.far, a Map per reach table, never cleared) is NOT measured: peak size on 3-1 and 4-9 (lead 4:18 (2)).
4. castBots 3-1 1-40 vs base: NOT RUN (the bots read reach too; lead 4:18 (3)). The lock vs 1234a6a7a is unchanged (102/102, above).
5. Every reachAt caller listed, each confirmed to get the same answer: NOT DONE (lead 4:18 (4)). Known: flightReach, reachMin, reachMinGlide,
   maxDropReach (physics.ts), and through them reachJump/reachJumpHeld/reachGlide/reachBounce/reachBounceGlide and their callers.
6. 1-1 Easy phone load at 1.26x (line 1.25x): bring it under, or the lead rules on it.
7. The 99 of the 134 levelCheck-importing test files not run (step (1) below).
8. (d) like for like (step (2) below).
The fallback shortcut (the lead's 4:07 condition 2) was never built.
**Exact next step:** (1) run the remaining 99 of the 134 files one process each on 92710970b: `grep -rlE "levelCheck\.ts'" src tools
--include=*.test.ts | sort | tail -n +36`, one `npx tsx --test <file>` each (the first 35 are logs/lc-importers-head-92710970b.txt);
also every test importing physics.ts, since fillFar is in it (the simplest: deploy.yml's 6 shards on the head). (2) (d) again, like for
like: the SAME file list on base and head (head's shard 5 list less levelCheckPocket.test.ts, run on both; or levelCheckRoof + the
pocket test alone), alone, timed. stageSheets.test.ts's red (#794, W4_FALL_STAGES lacks 4-9) is INHERITED: alone, base 6de38171b `# pass 8 # fail 1`
EXIT 1 with the same `W4_FALL_STAGES: the stages with falls`, head the same (logs/stagesheets-alone-{base,head}.txt): 4-9's data list. (3) If the lead wants margin on (b)/(c): the flood's setup is now most of the air test (88 rows, 11
walls, 18 lids a flood, ~24 us); the next exact cut is fewer floods (a take-off's start row proves same-height landings without a flood,
18% of asks), not a faster flood.

## Where the 75 s went (the profile, before any change)
lcdump --layouts 1 (204 builds), alone (logs/profile-layouts1.txt): base 6de38171b `seconds=42`, 1234a6a7a `seconds=74` (instrumented).
1234a6a7a: 2724 validateStage calls (the generator's and the dump's), 2488 walks; 1.16M airLedge + 129k airClimb asks; wallNear true
697k times -> 131,256 floods (one a take-off a walk). Inside airFrom 21.0 s: each row's free spans 12.5 s (8.67M rows x every nearby
wall), setup 4.1 s (every wall, lid and piece of the stage filtered on every flood), the flood 4.4 s. Outside it: reachOf 3.1 s (493,611
memo misses: the memo lived one check), roomOn 2.9 s, wallNear 1.5 s. GC 15.8 s vs base 3.5 s (a pair array a row).
Found after the first round: on a tall stage the floods deepen (bottom triples each re-flood) to 8-18k px under the take-off, and
physics.ts reachAt answered every height past its 8192 px table by flying a whole simulation per 2 px height: 26,936 such flights, 3.8 s
of a layouts-1 run; 3-1 alone 2.7 s of its 4.7 s. Cold per process, so a phone pays it on the first load of a tall stage.

## What changed (all exact: the same arithmetic on the same pieces, in the same order where order could matter)
- src/game/airPath.ts: `Near` (pieces by x, 256 px cells): a flood, roomOn and wallIn look only at what lies in their strip, each then
  tested exactly as before, in the items' order. `Flood` (one object a take-off): each wall keeps the one run of rows it stands beside
  (found by halving on blockBeside's own test); rows merged from the sorted tops; spans kept flat; a row's spans made the first time the
  flood comes to it; the flood goes on only until the asked landing is proved. Exact because the reached set only grows, to the same end
  whatever the order: yes only from what the whole flood also reaches, no only after it has been everywhere.
- src/game/levelCheck.ts: the air reach memo kept across checks (keyed by every input the reach reads: double, hold, glide, arcs, the
  jump's numbers), a plain number lookup; airWorld per walk; wallIn.
- src/game/physics.ts (outside the brief's file list; told the lead 4:18 PM): `fillFar` fills every height past the reach table in one
  pass per flight, as fillReach fills the table (R-165.207); simulateReach (now unused) removed.
- src/game/reachFill.test.ts: past-the-table heights equal the frozen one-height flight (every table, both ticks); the cost test RED on
  6de38171b `asking 3,900 heights past the table flew 58054091 air frames (ceiling 21600)` EXIT 1 (logs/reachfill-red-base.txt), GREEN on
  the head (logs/reachfill-head.txt).

## The bar
| Bar | Result | Log |
|---|---|---|
| (a) head vs 1234a6a7a's dump (SPIRE3's job1-lcdump-head-1234a6a7a.txt), layouts 16 | `compared 3264 builds` `reached ids changed: 0 builds {}` `errors changed: 0 builds {}` `stats only (same errors, same reached ids): 0 builds {}`; raw line diff of every field: `0 lines`. Head dump `COUNTS builds=3264 stages=102 buildsWithErrors=112 seconds=1012` EXIT 0 (not alone) | logs/lcdump-diff-1234a6a7a-vs-head.txt, logs/lcdump-raw-diff-1234a6a7a-vs-head.txt, logs/lcdump-head-92710970b.txt |
| (a) head vs base 6de38171b, diffed against SPIRE3's base vs 1234a6a7a | `reached ids changed: 125 builds` (the same 14 stages, the same counts); diff of the two diffs: exit 0, `0` lines | logs/lcdump-diff-base-vs-head.txt, logs/lcdump-diff-of-diffs.txt |
| (a) levelCheckPocket.test.ts | `# pass 3 # fail 0` (after every commit; and in the 134-file run, logs/lc-importers-head-92710970b.txt) | - |
| (b) lcdump --layouts 4 alone, 3 runs each, interleaved, `uptime` before each | base 6de38171b `seconds=181/166/155` (median 166); 1234a6a7a `291/290/273` (median 290, 1.75x); head 92710970b `209/202/204` (median **204 = 1.229x**, line 207.5). This box ran slower than SPIRE3's (base 137 there); the ratio is the measure | logs/barb-lcdump-layouts4-3x3-alone.txt |
| (c) phone load: engine.ts:1343's own expression (`withGoals(generateStage(config,'normal'))`, Easy `easyStage(withGoals(generateStage(config,'easy')))`), timed with performance.now around it, ONE call in a FRESH node process each (a phone's first load: every cache cold), 5 reps, base / 1234a6a7a / head interleaved, alone | medians ms, base / 1234a6a7a / head: 4-9 N 8/8/7, E 8/8/8; 4-5 N 9/7/7, E 8/7/9; 1-1 N 192/318/217 (1.13x), **E 197/396/248 (1.26x)**; 3-1 N 890/3378/894 (1.00x), E 1280/4921/1126 (0.88x); 9-3 N 134/205/163 (1.22x), E 163/214/195 (1.20x) | logs/barc-phone-load-cold-5reps.txt |
| (d) deploy.yml shard 5/6 (sorted files mod 6: base's holds levelCheckRoof.test.ts, head's levelCheckPocket.test.ts) | base `seconds=666 rc=1 # tests 991 # pass 989 # fail 2` (inherited: #46 "every packed piece and art file is drawn...", #683 "piece hook: render() draws every layer once..."); head `seconds=1041 rc=1 # tests 933 # pass 931 # fail 2` (#46 as base; #794 stageSheets.test.ts `W4_FALL_STAGES: the stages with falls` expected ['4-8'], got ['4-8', '4-9']: a 4-9 data list, not the air test; run alone on base and head, see FIRST). NOT LIKE FOR LIKE: the head's one new test file moves every later file to the next shard, so the two shards hold different files | logs/bard-shard5.txt |
| (e) tsc | `EXIT 0` | logs/tsc-head.txt |
| (e) generalitycheck | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` | logs/generality-head.txt |
| (e) lock, layouts 4 | head vs a 1234a6a7a record: `lock: 102/102 stages unchanged` EXIT 0; head vs a 6de38171b record `--intended 9-3`: `lock: 101/102 stages unchanged`, `9-3 (intended): collectibles, dress` EXIT 0 (as SPIRE3's) | logs/lock-*.txt |
| (e) the files importing levelCheck.ts, one process each | 134 today (`grep -rlE "levelCheck\.ts'"` over *.test.ts; SPIRE3 counted 105): **35 run, 35 green, 0 red; 99 not run** | logs/lc-importers-head-92710970b.txt |
| reachFill.test.ts (physics.ts fillFar) | RED on 6de38171b `flew 58054091 air frames (ceiling 21600)` EXIT 1; GREEN head `# pass 7 # fail 0` | logs/reachfill-red-base.txt, logs/reachfill-head.txt |

Why 1-1 Easy is over: a cold first load builds 1-1 through the gen2 pipeline's repeated checks (checkAndRepair, the proven-seed build),
each with its own floods, and a fresh process has no reach memo yet; the head's floods cost +51 ms there (median 248 vs 197 ms; reps
223-318 vs 176-223, the noisiest pair). 1234a6a7a was +201 ms. 3-1 gets faster than base because fillFar also serves base's own
past-the-table asks. 4-9 and 4-5 load in ~8 ms on all three versions on this path (not traced why; the same on base).

## Found, not mine
- Shard 5/6's two reds on base 6de38171b: #46 (packed piece / art file drawn or allow-listed) and #683 (piece hook render layer order).
- stageSheets.test.ts on 6de38171b and the head alike: `W4_FALL_STAGES` is ['4-8'], the built stages with falls are ['4-8', '4-9'].
- SPIRE3's flood answers depend on the order landings are asked (a take-off's flood keeps the bottom of its first ask and triples it
  for a deeper one; a deeper flood can reach more). Kept exactly as it is here (the job was same answers), but it is order-dependent.

## Learned
- Time the bar's own measure early: layouts 4 weighed the per-flood setup far more than layouts 1 did (layouts 1 said 1.2x when
  layouts 4 said 1.31x). And a new test file reshuffles deploy.yml's shards: compare shards by file list, never by number.
- A replay bench (real floods captured from real stages, replayed against candidate airPath files) answers in 3 s what lcdump answers
  in 60 s with +-15% noise.

## Hours and cost
3:49 PM to 6:17 PM ET, about 2.5 h (budget 2 h, hard stop 2 h 45). Cost: get_session gives no cost figure for this session (model and effort only: Opus 5.5, high).
