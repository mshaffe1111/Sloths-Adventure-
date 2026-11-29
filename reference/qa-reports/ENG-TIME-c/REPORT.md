# ENG-TIME-c: darkBots.test's wall plant by PROPERTY (stood); R-165.615 (the honest clock) waits to land 4th

## EXACT NEXT STEP (stopped for the night on the lead's order, Matt: the week's usage at 80%)
THE LEAD'S RULING (accepted pushback): the STOOD variant by property (lip15's pattern): on the first toy roll whose first frame has the
tight shape, stand the expert by the right wall at 0.5 s; planted (noOpenEnd) must strand short of the shrine, unplanted must step off
the open end and reach it; and the GREEN PAIR moves onto that same stood case. Roll 15's natural test (:284, ok 38) no longer exercises
the skill under the clock (planted, it reaches the shrine too, 138.2 s): RETIRE it, named in the commit (a test that cannot fail is
not a test). No geometry prefilter (pushback below: it cannot cut the cost).
STATE: t-eng-time-land2 = 3db4b1181 (pushed): e2755f66d + t-eng-w3 c020ffa31 by hash (7f91f49cc, clean) + 15fbaf01e (natural search,
superseded) + 3db4b1181 (the stood plant). 3db4b1181 STILL CARRIES the old green test on roll 15 (the retire is NOT done).
1. On t-eng-time-land2: retire :284 (roll 15's natural green test); make the green half its own test on the stood case (the same found
   roll as the plant: wallRoll's `read`, end 'shrine', no stall at the wall run). Share one wallRoll() result between the two tests so
   the search runs once. Commit naming the retired test and why.
2. Red/green on BOTH trees (worktree 68bd86b20 + the test file; and the head): the stood pair. Proven so far on 3db4b1181's version:
   68bd86b2 2/2 (plant 14.1 s, finds roll 1), merge 2/2 (plant 26.8 s, finds roll 3); stood-pair-*.txt.
3. The MUTATION (firsttimer.ts:1984 `const wayOn = this.downPt(p)`, noOpenEnd ignored): the plant must find no roll of 1-40 and go red,
   on both trees. NOT RUN to the end (killed at the stop): no count.
4. Gates on the new head (tracked background tasks, timeouts of 90+ min, two at a time on 4 CPUs): darkBots whole TIMED (the lead's
   target: within about 1 minute of the engine tip's 216 s), dark.test whole, glowStops.test, darkHarness.test, the D168 set (the list:
   d168-files.txt here, 146 files, run as two halves with darkBots and dark.test apart), the CI tool line (gates.yml:157). Lock DONE.
5. FREEZE to '@parent' with every totals line; LANDING is 4th in the lead's queue (after the thorn beds, R-165.609, the flag fallback):
   HOLD until the lead sends 'your turn' with the tip; then merge that tip BY HASH, re-check the files changed on BOTH sides (pipeline.ts:
   glowStops + dark + darkBots + the pipeline tests that read the clock), fast-forward, ls-remote equal, hash + totals to '@parent'.
   t-eng-w3 was 7004f61b at the stop (moved from c020ffa31: a lander landed). NEVER push t-eng-w3 before 'your turn'.

## What was done (counts, each from its file here)
- Branch: e2755f66d + t-eng-w3 c020ffa31 (ENG-DYPX's dyPx: pipeline.ts, types.ts, dyPx.test.ts) merged BY HASH: 7f91f49cc, clean.
- tsc 0 and generalitycheck PASS (68 engine files, 26 literals, 26 known) on 7f91f49cc, 15fbaf01e and 3db4b1181.
- LOCK, lockall --layouts 16 --out on c020ffa31 and on 15fbaf01e (test files only differ from 3db4b1181): 3264 builds of 102 stages
  each, 0 builds moved, 0 stages moved; byte-identical (sha256 72222d9be405e98a both) (lock-merge-vs-c020ffa31.txt).
- THE PROBE (probe/wallprobe.mts; the expert Normal, noOpenEnd, cap 200; the reader checked on the known roll first, D15): on 68bd86b2
  of rolls 1-40 ONLY roll 15 strands by the right wall over the shrine (826-1280 y 11320, shrine (1225, 11667) 347 under, stranded
  147.2 s: the old comment exactly) (probe-68bd86b2.txt). On the merge: NONE of 1-40; rolls 74 (55-1251 y 11311, 178 under, 163.1 s)
  and 106 (41-1253 y 10380) of 1-120 (probe-merge*.txt).
- The natural search (15fbaf01e, rolls 1-120): plant pair 2/2 on 68bd86b2 (107 s) and 2/2 on the merge (620 s): the cost the lead
  rejected (plant-*.txt).
- THE PREFILTER PUSHBACK (probe/geo2.mts, merge rolls 70-80): the tight shape (wood at one y reaching the right wall within LAND_HALF,
  the shrine straight under it, no solid wood between) is on 11 of 11 rolls, and reading a roll's first frame costs 6-11 s (the build,
  most of a run's cost), so a first-frame prefilter saves nothing. Accepted by the lead.
- THE STOOD PROBE (probe/stood.mts; stood 30 px in from the wall at 0.5 s, cap 40): 68bd86b2 rolls 1 and 4 of 1-6 bite (planted
  stranded at the wall, read reaches the shrine); the merge rolls 3, 6 and 9 of 1-9 (stood-*.txt). Rolls with no shape on the first
  frame (68bd86b2 3, merge 5) are skipped by the search.
- THE STOOD PAIR on 3db4b1181's test: 68bd86b2 + the file: 2/2, 24 s wall (green :284 9.3 s, plant 14.1 s); the merge: 2/2, 39 s wall
  (green 11.4 s, plant 26.8 s) (stood-pair-*.txt; under load from other gates).
- 3-1 STOPS PROBE (probe/n13probe.mts = ENG-TIME's probe.mts, GEN2_DRAFT=3-1, seeds 1-4): t-eng-w3's own 3-1 row has 9 nodes, no n13
  (n13-merge-own-row.txt). Scratch merge of 7f91f49cc + t-kit-w3a 5ee99aa5c (never pushed): n13 laid Normal 7/5/6/6, Easy 7/5/6/6;
  grew 6/4/5/5; every other node 1 (n13-merge-kit5ee99aa5.txt).
- NOT RUN (killed at the stop, no counts): the mutation, darkBots whole, dark.test whole, the D168 halves, the CI tool line.

## Lessons applied
D15 (the shape reader proven on the known roll first), D151 (the plant finds its roll by property), D168 (the set: pipeline.ts
importers + every harness user incl. w6/w7/w8 + the readFileSync set + hurtFloor + firsttimer/draft users), law 22 (the plant's intent
kept and tightened: WHERE he strands and that the open end is what saves him), D138 (a stop ends new work; only the late counts pushed).
