# ENG-MIDPLAY-B: ruling B (the danger watch back to the base's read), proven; the stages nobody ran (REPORT)

**STATE (4:48 PM ET): FINAL. Item 1 ACCEPTED; item 2: my head equals the base on all 7 danger-watch stages, 8-2's heart-fall move kept, 1-5's move was the danger watch; item 3 CLOSED (the lead): 45 of 45 run between this lane and ENG-MIDCAST-B, 43 IDENTICAL, 8-3 and 8-5 moved by the heart-fall reader alone and ACCEPTED; item 4 RULED (option 3 as ENG-WATCH, option 1 ships); bars b, c, d green but 3 inherited test files. Every program I started is stopped.**

Base t-eng-midplay 91fe812a6 (code decb7bceb). Branch t-eng-midplay-b. Code head **16d9d4f9d** (every later commit: logs and this report only).
The lead (12-21): item 1 ACCEPTED (its reply to checkpoint 1, queued 2:26 PM); 5-9 and 6-5 ACCEPTED as REPORTED. Second lane ENG-MIDCAST-B runs item 3 from the back of the list on base 2b2428a60 vs 16d9d4f9d (its own REPORT).

**NEXT STEP:** the lead: lift 16d9d4f9d onto t-eng-midplay with decb7bceb's five code commits (42c6f04e6, 71d05dbba, 7dbeba09e, 1e71434f3, decb7bceb) and brief ENG-WATCH from item 4's list. No code or run is owed by this lane.

## What changed (file:line on 16d9d4f9d; `git diff decb7bceb 16d9d4f9d --stat -- src tools`: these 3 files, +54 -8)
| Where | Was (decb7bceb) | Now |
|---|---|---|
| `src/game/dotGuideWatch.ts:88-97` dangerFrom (new) | - | `export const dangerFrom = (v) => v.px + v.pw / 2;` with a comment: 22 px RIGHT of his middle on purpose, whichever way he faces (ruling B, 12-21); do not "fix" to viewMid until the reach is designed; names the toy and the gate |
| `src/game/dotGuideWatch.ts:104-105` inDanger | `const cx = viewMid(v);` | `const cx = dangerFrom(v);`: the base's `v.px + v.pw / 2` exactly. The one `cx` serves animals AND thrown things, as on base; DANGER is not moved |
| `src/game/midPlay.test.ts:94-108` | "from his MIDDLE: DANGER.foeDx either side of px" (2 asserts) | ruling B's toy (8 asserts): the same two points the other way (an animal 180 px left of his middle is NOT at hand, one 200 px right IS), 1 px inside / outside the reach both sides of px + 22, a thrown thing either side |
| `src/game/heroMidRead.test.ts:76-99` new test | the gate scanned engine.ts only, so it never saw this reader (it reads the page's GuideView px, pw) | scans every src/game page reader for `X.px + X.pw` (a point half his width right of his middle), comment lines skipped, heroPoint.ts (where viewRight is defined) skipped; known list of ONE: dangerFrom's line, by name, "ruling B, deliberate". Fails on a new such read AND when the listed one is gone (so the list says the truth both ways) |

Nothing else moved: engine.ts, dotBehind.ts and MIDPLAY's other readers are as decb7bceb has them.

## Proof (CHECKED by ENG-MIDPLAY-B; logs on this branch under `reference/qa-reports/ENG-MIDPLAY-B/logs/`)
| Bar | Counts line | Log |
|---|---|---|
| 1 toy + gate, RED on base 91fe812a6 (my two test files copied onto it) | `# pass 7 # fail 2` EXIT 1: not ok 4 (the gate: "a listed exception is gone from the code"), not ok 9 (the toy) | toy-red-base-91fe812a6.txt |
| 1 planted "fix" (dangerFrom => v.px, on my code) | `# pass 7 # fail 2` EXIT 1, the same two | toy-planted-fix-to-mid.txt |
| 1 toy + gate on the head | `# pass 9 # fail 0` EXIT 0 | toy-green-head-wip.txt |
| 2 three columns, 9 stages | see the table below | item2-all.txt, cast/, rows/, ref/ |
| (b) 1-1 calibration, `tierBots.ts --stage 1-1 --tiers child,middle,expert --seeds 1-40 --setting both --calibrate` on 16d9d4f9d vs the committed reference/qa-reports/R-165.59/calibration-main.jsonl | `cmp: byte-identical` (`cmp EXIT 0`); calcmp `runs moved: 0 of 200`. B does not change it; nothing to recommit | calibration-head-16d9d4f9d.jsonl, calcmp-committed-vs-head-16d9d4f9d.txt |
| (b) tierBots.test.ts whole on 16d9d4f9d | `# pass 9 # fail 0` EXIT 0 | tierBots-test-head-16d9d4f9d.txt |
| (c) lock: `lockall.ts --layouts 16` recorded on 2b2428a60, `--check` on 16d9d4f9d | `lock: 102/102 stages unchanged`, EXIT 0 (the "gen2 gained verdicts and drops (not hashed)" line is the known one, as in MIDPLAY's) | lockall-out-base-2b2428a60.txt, lockall-check-head-16d9d4f9d-vs-base-2b2428a60.txt |
| (c) generalitycheck on 16d9d4f9d | `26 literals, 26 known` PASS EXIT 0 | generality-head-16d9d4f9d.txt |
| (c) tsc on 16d9d4f9d | EXIT 0 | tsc-head-16d9d4f9d.txt |
| (d) every test file that reaches dotGuideWatch.ts, midPlay.test.ts or heroMidRead.test.ts by imports (98, `tools/closure.py`), plus chaseCamera; one process each, on a clean 16d9d4f9d tree; tierBots.test.ts run whole above. dotBehind.ts has no test of its own: midPlay.test.ts covers it | 98 files (99 less tierBots.test.ts, run whole under (b)): **95 green, 3 INHERITED red**, `pass 954 fail 10` in all. Part 1 (`touched-tests-head-16d9d4f9d.txt`): `files 23 pass 248 fail 0`; darkBots.test.ts there hit its 30 min limit (EXIT 124, castBots, lock and tests at once), re-run alone: `# pass 42 # fail 0` EXIT 0 (-darkBots.txt). Part 2 (-part2.txt): `files 75 pass 664 fail 10 nonzero exits 3`; the 3 are INHERITED: each fails the same tests alone on base 91fe812a6 as on 16d9d4f9d (inherited-check.txt): tools/validate/validate.test.ts `# pass 39 # fail 4`, tools/validate/world1.test.ts `# pass 2 # fail 5`, tools/inspect/padRide.test.ts `# pass 26 # fail 1`. The files the brief names: midPlay `# pass 5 # fail 0`, heroMidRead `# pass 4 # fail 0`, dotGuide (dotGuideWatch's own) `# pass 28 # fail 0`, chaseCamera `# pass 4 # fail 0`, tierBots `# pass 9 # fail 0` | touched-tests-head-16d9d4f9d.txt, -part2.txt, -darkBots.txt |

## Item 2: ruling B proven, three columns (castBots seeds 1-40, both settings)
Columns: base 2b2428a60 | MIDPLAY's head decb7bceb | mine 16d9d4f9d. Only the tiers whose counts differ in any column are listed; each
stage's other tiers have the same counts in all three. The decb7bceb column is a real run for 5-9, 6-5, 8-6, 8-9 and 1-5 (each
IDENTICAL, run-order free, to MIDPLAY's committed 71d05dbba log: so 71d05dbba's logs stand for decb7bceb, as MIDPLAY argued), MIDCAST's
decb7bceb logs for 10-1, 10-7, 10-9 (ref/), and MIDPLAY's 71d05dbba log for 8-2. Base: MIDPLAY's and MIDCAST's committed base logs.

| Stage | Tier | base 2b2428a60 | decb7bceb | mine 16d9d4f9d | mine vs base (whole log, run-order free) |
|---|---|---|---|---|---|
| 5-9 | kid N | PASS 20/40, med 148 s, hits 138, lives 1 | PASS 19/40, med 148 s, hits 141, lives 1 | PASS 20/40, med 148 s, hits 138, lives 1 | = base |
| 5-9 | adult E | PASS 36/40, med 118.7 s, hits 36, lives 0 | PASS 36/40, med 117.9 s, hits 36, lives 0 | PASS 36/40, med 118.7 s, hits 36, lives 0 | = base |
| 5-9 | child E | PASS 36/40, med 242.2 s, hits 129, lives 2 | PASS 35/40, med 235.7 s, hits 154, lives 3 | PASS 36/40, med 242.2 s, hits 129, lives 2 | = base |
| 5-9 | expert N | PASS 16/40, med 156.7 s, hits 60, lives 0 | PASS 16/40, med 156.7 s, hits 59, lives 0 | PASS 16/40, med 156.7 s, hits 60, lives 0 | = base |
| 5-9 | other 5 tiers | same counts in all three | | | |
| 6-5 | adult N | PASS 9/40, med 119.9 s, hits 203, lives 5 | PASS 9/40, med 119.9 s, hits 205, lives 6 | PASS 9/40, med 119.9 s, hits 203, lives 5 | = base |
| 6-5 | child N | PASS 4/40, med 397.9 s, hits 530, lives 113 | PASS 3/40, med 393.7 s, hits 520, lives 103 | PASS 4/40, med 397.9 s, hits 530, lives 113 | = base |
| 6-5 | middle E | PASS 17/40, med 148.5 s, hits 137, lives 27 | PASS 17/40, med 148.5 s, hits 134, lives 26 | PASS 17/40, med 148.5 s, hits 137, lives 27 | = base |
| 6-5 | other 6 tiers | same counts in all three | | | |
| 8-6 | child N | PASS 40/40, med 320.5 s, hits 154, lives 29 | PASS 40/40, med 320.6 s, hits 159, lives 31 | PASS 40/40, med 320.5 s, hits 154, lives 29 | = base |
| 8-6 | middle N | PASS 40/40, med 197.9 s, hits 100, lives 29 | PASS 40/40, med 197.9 s, hits 101, lives 29 | PASS 40/40, med 197.9 s, hits 100, lives 29 | = base |
| 8-6 | middle E | PASS 40/40, med 165.4 s, hits 43, lives 0 | PASS 40/40, med 164.6 s, hits 42, lives 0 | PASS 40/40, med 165.4 s, hits 43, lives 0 | = base |
| 8-6 | expert N | PASS 40/40, med 169.5 s, hits 97, lives 13 | PASS 40/40, med 169.5 s, hits 98, lives 13 | PASS 40/40, med 169.5 s, hits 97, lives 13 | = base |
| 8-6 | other 5 tiers | same counts in all three | | | |
| 8-9 | kid N | PASS 0/40, med - s, hits 722, lives 121 | PASS 0/40, med - s, hits 721, lives 121 | PASS 0/40, med - s, hits 722, lives 121 | = base |
| 8-9 | adult N | PASS 0/40, med - s, hits 606, lives 104 | PASS 0/40, med - s, hits 600, lives 103 | PASS 0/40, med - s, hits 606, lives 104 | = base |
| 8-9 | adult E | PASS 7/40, med 151.2 s, hits 354, lives 5 | PASS 7/40, med 151.2 s, hits 357, lives 5 | PASS 7/40, med 151.2 s, hits 354, lives 5 | = base |
| 8-9 | child N | PASS 0/40, med - s, hits 1029, lives 210 | PASS 0/40, med - s, hits 1026, lives 210 | PASS 0/40, med - s, hits 1029, lives 210 | = base |
| 8-9 | other 5 tiers | same counts in all three | | | |
| 10-1 | kid N | PASS 1/40, med 134.1 s, hits 502, lives 304 | PASS 1/40, med 134.1 s, hits 501, lives 298 | PASS 1/40, med 134.1 s, hits 502, lives 304 | = base |
| 10-1 | child N | PASS 28/40, med 414.2 s, hits 994, lives 653 | PASS 28/40, med 414.2 s, hits 998, lives 644 | PASS 28/40, med 414.2 s, hits 994, lives 653 | = base |
| 10-1 | other 7 tiers | same counts in all three | | | |
| 10-7 | kid N | PASS 0/40, med - s, hits 791, lives 122 | PASS 0/40, med - s, hits 797, lives 123 | PASS 0/40, med - s, hits 791, lives 122 | = base |
| 10-7 | adult N | PASS 0/40, med - s, hits 477, lives 79 | PASS 0/40, med - s, hits 480, lives 78 | PASS 0/40, med - s, hits 477, lives 79 | = base |
| 10-7 | child N | PASS 0/40, med - s, hits 1591, lives 354 | PASS 0/40, med - s, hits 1583, lives 346 | PASS 0/40, med - s, hits 1591, lives 354 | = base |
| 10-7 | middle N | PASS 0/40, med - s, hits 596, lives 154 | PASS 0/40, med - s, hits 592, lives 140 | PASS 0/40, med - s, hits 596, lives 154 | = base |
| 10-7 | other 5 tiers | same counts in all three | | | |
| 10-9 | kid N | PASS 0/40, med - s, hits 833, lives 139 | PASS 0/40, med - s, hits 838, lives 139 | PASS 0/40, med - s, hits 833, lives 139 | = base |
| 10-9 | adult N | PASS 1/40, med 121.6 s, hits 546, lives 84 | PASS 1/40, med 121.6 s, hits 553, lives 84 | PASS 1/40, med 121.6 s, hits 546, lives 84 | = base |
| 10-9 | adult E | PASS 1/40, med 118.5 s, hits 326, lives 32 | PASS 1/40, med 118.5 s, hits 327, lives 32 | PASS 1/40, med 118.5 s, hits 326, lives 32 | = base |
| 10-9 | child N | PASS 0/40, med - s, hits 1840, lives 369 | PASS 0/40, med - s, hits 1812, lives 365 | PASS 0/40, med - s, hits 1840, lives 369 | = base |
| 10-9 | child E | PASS 0/40, med - s, hits 618, lives 72 | PASS 0/40, med - s, hits 613, lives 71 | PASS 0/40, med - s, hits 618, lives 72 | = base |
| 10-9 | expert N | PASS 0/40, med - s, hits 559, lives 84 | PASS 0/40, med - s, hits 556, lives 83 | PASS 0/40, med - s, hits 559, lives 84 | = base |
| 10-9 | other 3 tiers | same counts in all three | | | |
| 8-2 | child N | PASS 37/40, med 390 s, hits 68, lives 376 | PASS 37/40, med 395.9 s, hits 67, lives 380 | PASS 37/40, med 395.9 s, hits 67, lives 380 | DIFFERS from base |
| 8-2 | other 8 tiers | same counts in all three | | | |
| 1-5 | other 9 tiers | same counts in all three | | | |


Per seed (my rows against the rows MIDPLAY and MIDCAST kept for every run they pinned to the danger watch): every pinned run equals its
base row: 5-9 child E 9, 15, 35 and kid N 7, 10; 6-5 child N 30; 8-6 child N 9, 29, middle N 8, expert N 24; 8-9 adult E 4; 10-1 child N
25; 10-7 adult N 12, kid N 2; 10-9 adult E 28, adult N 28, kid N 21, 30 (item2-all.txt, "rows vs base ... every run the same").

**MIDPLAY's accepted moves from the other readers (the lead's question):**
- **8-2 (heart-fall gap): kept.** Mine equals MIDPLAY's head exactly: child N PASS 37/40, median 395.9 s, lives 380 (base 390 s, 376);
  seed 5 = shrine 442.8 s, 8 lives, as on MIDPLAY's head (base 330.5 s, 4 lives).
- **1-5: it was NOT the kick.** Mine equals the BASE (expert N cleared "punch 50"; MIDPLAY's head "punch 51"). By rows, decb7bceb vs mine
  moves exactly one run, expert Normal seed 23 (`seeds moved 1: 23`), and those two trees differ only in the danger reader: 1-5's one
  extra punch came from the danger watch. MIDPLAY's REPORT had it "not traced (not worse)"; the brief's "1-5's kick" was a guess.
  B removed a move that was better by one punch, nothing worse.
So B put back one reader and nothing else: every stage equals the base where only the danger watch had moved it (7 of 7), and 8-2's
heart-fall move, the one accepted move from another reader in these 9 stages, is still there.

## Item 3: the stages neither lane ran on 12-20, base 2b2428a60 vs 16d9d4f9d (castBots seeds 1-40, both settings, --par 2, two runs at once)
This lane ran the REPORT's list from the front; ENG-MIDCAST-B from the back (its REPORT has its rows; it named each stage to me first and
I never started one it named). The verdict is by rows (`tools/cmp.mjs`: every bot, setting and seed: end, pass, time, goal, rescues,
hits, lives, turn-backs) AND by the text log with every list put in one order (`tools/norm.py`; castBots prints some lists in run order).

| Stage | EXIT base / head | counts line (cmp-<s>.txt) | logs |
|---|---|---|---|
| 6-9 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-6-9-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-6-9.txt |
| 7-1 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-7-1-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-7-1.txt |
| 7-3 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-7-3-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-7-3.txt |
| 7-5 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-7-5-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-7-5.txt |
| 7-7 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-7-7-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-7-7.txt |
| 7-9 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-7-9-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-7-9.txt |
| 8-3 | base EXIT 0  head EXIT 0  | rows: kid normal WORSE base: pass 31/40 med 193.8 hits 118 lives 34 rescues 10 got 40 -> head: pass 31/40 med 195.5 hits 120 lives 35 rescues 10 got 40 -> seeds moved 3: 13,27,38; child normal WORSE base: pass 37/40 med 416.9 hits 234 lives 174 rescues 3 got 40 -> head: pass 37/40 med 410.2 hits 215 lives 184 rescues 3 got 40 -> seeds moved 13: 1,6,10,13,14,17,22,24,26,29,30,33,38; middle normal WORSE base: pass 39/40 med 241.1 hits 60 lives 94 rescues 1 got 40 -> head: pass 39/40 med 242.3 hits 62 lives 93 rescues 1 got 40 -> seeds moved 5: 14,17,24,29,40; expert normal WORSE base: pass 40/40 med 221.1 hits 59 lives 71 rescues 0 got 40 -> head: pass 40/40 med 221.1 hits 56 lives 75 rescues 0 got 40 -> seeds moved 4: 1,14,17,22; text: differs. **MOVED, ACCEPTED (the lead, 4:28 PM: the 8-2 ruling covers it), heart-fall reader only by the one-reader replay (replay/8-3-verdict.txt, 25 of 25); seeds kid N 13,27,38; child N 1,6,10,13,14,17,22,24,26,29,30,33,38; middle N 14,17,24,29,40; expert N 1,14,17,22** | logs/item3/castBots-8-3-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-8-3.txt |
| 8-5 | base EXIT 0  head EXIT 0  | rows: kid normal WORSE base: pass 0/40 med - hits 28 lives 73 rescues 157 got 40 -> head: pass 0/40 med - hits 30 lives 76 rescues 157 got 40 -> seeds moved 3: 10,25,26; child normal WORSE base: pass 7/40 med 299 hits 12 lives 326 rescues 125 got 40 -> head: pass 8/40 med 299 hits 11 lives 338 rescues 122 got 40 -> seeds moved 6: 5,9,10,21,25,37; middle normal moved base: pass 10/40 med 202.8 hits 16 lives 265 rescues 101 got 40 -> head: pass 11/40 med 203.9 hits 16 lives 259 rescues 99 got 40 -> seeds moved 4: 5,9,25,37; expert normal WORSE base: pass 26/40 med 185.7 hits 8 lives 112 rescues 21 got 40 -> head: pass 27/40 med 187 hits 8 lives 122 rescues 20 got 40 -> seeds moved 2: 21,25; text: differs. **MOVED, ACCEPTED (the lead, 4:48 PM: the 8-2 / 8-3 ruling covers it), heart-fall reader only by the one-reader replay (replay/8-5-verdict.txt, 15 of 15); PASS to FAIL child N 37; FAIL to PASS child N 5, 21, middle N 37, expert N 25; seeds kid N 10,25,26; child N 5,9,10,21,25,37; middle N 5,9,25,37; expert N 21,25** | logs/item3/castBots-8-5-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-8-5.txt |
| 8-8 | base EXIT 0  head EXIT 0  | rows: IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs); text: IDENTICAL. | logs/item3/castBots-8-8-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-8-8.txt |

**FINDING: 8-3 (sent to the lead 4:27 PM).** Four Normal tiers worse, passes unchanged, every moved run still at the shrine:
kid N lives 34 -> 35, hits 118 -> 120; child N lives 174 -> 184, hits 234 -> 215, median 416.9 -> 410.2 s; middle N hits 60 -> 62, lives
94 -> 93; expert N lives 71 -> 75, hits 59 -> 56. The lives are "pit" lives, moving both ways seed by seed (child N seed 29: 6 -> 12;
middle N seed 29: 9 -> 3). One-reader replay of the 25 moved runs (scratch tree at 16d9d4f9d, `tools/replayst.sh`, `tools/verdict.py`,
`replay/8-3-verdict.txt`): **the heart-fall gap reader alone** (engine.ts:10305 switched back to `p.x + p.width / 2`) returns 25 of 25
to their base rows; kick, behind, tip band and the untouched control leave 25 of 25 as head. The same reader as 8-2's move, accepted
12-20 7:19 PM; 8-3 is a heart-fall stage (MIDPLAY's survey) that nobody had run. **ACCEPTED by the lead (its reply queued 4:28 PM): the 8-2 ruling covers it, a correct read is not re-tuned to match a wrong one; nothing changes in the code. The lead also set the rule for the rest: a move that is the heart-fall reader alone, with every PASS count unchanged and every moved run at the shrine, is logged the same way and the lane goes on.**

**8-5 (sent to the lead 4:48 PM as a STOP under its rule: one moved run went PASS to FAIL; ACCEPTED, below).** Four Normal tiers moved; every tier's PASS
count stayed or ROSE: kid N 0/40 both, lives 73 -> 76; child N 7 -> 8/40, lives 326 -> 338, hits 12 -> 11, median 299 s both; middle N
10 -> 11/40, lives 265 -> 259, median 202.8 -> 203.9 s; expert N 26 -> 27/40, lives 112 -> 122, median 185.7 -> 187 s. Every moved run
ends at the shrine (a pass also needs 0 rescues): PASS -> FAIL child N seed 37 (0 -> 2 rescues, 17 -> 24 lives); FAIL -> PASS child N 5
and 21, middle N 37, expert N 25; the rest fail on both (`replay/8-5-moved-runs.txt`). One-reader replay of the 15 moved runs
(`replay/8-5-verdict.txt`): **the heart-fall gap reader alone** returns 15 of 15 to base; kick, behind, tip band and the control leave
15 of 15 as head. Every moved life is a "pit" life. **ACCEPTED by the lead (its reply queued 4:48 PM) under the 8-2 / 8-3 ruling: the same correct read, moving runs both ways by seed. Moved, ACCEPTED, heart-fall reader only; the one PASS to FAIL is child N 37, the four the other way child N 5 and 21, middle N 37, expert N 25.**

**The 45 covered.** This lane: 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 (9; 7 IDENTICAL by rows and text, 8-3 and 8-5 moved by the
heart-fall reader alone). ENG-MIDCAST-B: the other 36, all IDENTICAL by rows (t-eng-midcast-b 4b3c39eb7,
reference/qa-reports/ENG-MIDCAST-B/REPORT.md; REPORTED by it, not re-run here). The lists met between 1-4 (its last) and 8-3 (mine). No
stage on either side moved through any reader but the heart-fall gap; the danger watch, back on the base's read, moved nothing.
**Stages not run: none.**

## Item 4: the danger watch's reach, a design question (facts and options; the lead decides)

**What it does today (16d9d4f9d = the live game's read, base 2b2428a60).** Every frame Dot's guide asks `inDanger` (dotGuideWatch.ts:100).
It is true when he is blinking from a hit, falling faster than 260 px/s (not gliding or holding on), an animal still in the fight is
within 190 px across AND 150 px up or down of him, or a thrown thing (rock, spit, thorn) is within 240 px of his chest. While it is true
NO new line starts (dotGuide.ts:1058 mayStart, :662 handOff), except an urgent one (a danger warning, a must-know rule) or one marked
`anyway`. A line already on screen stays. The page adds a boss, a chase, and 0.3 s in the air (DotGuide.tsx:1143); the bots copy the same
queue and the same `inDanger` (tools/inspect/firsttimer.ts:1112) and heed the tips, which is why the watch moves bot runs.

**Where it measures from.** Not his middle, and not by which way he faces: half his width (22 px) to the RIGHT of it, whichever way he faces (dangerFrom, ruling B).
At his top run speed (PHYS.maxRun 285 px/s, the same on Easy and Normal):

| | facing / going right (most of every stage) | facing / going left |
|---|---|---|
| animal ahead | 212 px = 0.74 s | 168 px = 0.59 s |
| animal behind | 168 px = 0.59 s | 212 px = 0.74 s |
| thrown thing ahead / behind | 262 / 218 px = 0.92 / 0.76 s | 218 / 262 px = 0.76 / 0.92 s |

An animal walking at him closes faster than this (its own speed adds); one he is running away from, slower. The seconds are his alone.

**Facts the choice rests on.**
- The lesson cards' "safe to stop" check (engine.ts:8652 safeToStop, lessons.ts:543 CARD_SAFE) uses the same three numbers (190, 150,
  240) and DANGER's own comment says they are "the same distances", but it measures from his true middle and his feet (`e.x - p.x`).
  Today the two watches disagree in a 22 px band each side: an animal 168-190 px behind him (going right) stops a card but not a tip;
  one 190-212 px ahead holds a tip but not a card.
- An animal's x is read as its middle here and by the lesson cards, but the kick reach reads `e.x + e.width / 2` as its middle
  (engine.ts:5076) while its shadow is drawn centred on `e.x` (engine.ts:9323). Which point is an animal's middle is not settled in the
  engine; any reach design should settle it first (Found, not mine).
- Measured cost of moving the watch onto his middle (ENG-MIDPLAY's change, 190 px each way), castBots seeds 1-40 both settings, on the
  45 stages run on 12-20 (ENG-MIDPLAY 21, ENG-MIDCAST 24): 3 runs PASS to FAIL (5-9 child Easy seed 35 and kid Normal seed 10; 6-5 child
  Normal seed 30); more hits or lives, passes kept, on 8-6, 8-9, 6-6, 9-1, 9-2, 9-4, 9-5, 9-6, 9-9, 10-1, 10-7, 10-9; fewer on some
  others (1-5's one more animal punched was this reader too: item 2). Every one traced to this reader alone. The flip logs show both
  sides at work: animals 190-212 px ahead becoming "clear" (a tip may start with a boa 0.7 s ahead: 8-6) and animals 168-190 px behind
  becoming "at hand" (tips held while a spider sits just behind him: 67 of 104 flips on 5-9's failing run).

**Options.**
1. **Keep it as it is (today's ruling B), and write it down as the design.** What a player gets: exactly the live game. Tips wait for
   an animal 0.74 s ahead going right; going left the watch leans the wrong way (0.59 s ahead, 0.74 s behind). Cost: nothing to run.
   Debt kept: the lesson cards and the tips keep different reaches; the "22 px right" is an accident of an old misread, now on purpose.
2. **Centre it on his middle, 190 px each way (what ENG-MIDPLAY did).** What a player gets: going right, a tip may now start with an
   animal 190-212 px ahead (about 0.7 s away at a run), and is held while one is 168-190 px behind; going left, the reverse of today.
   Tips and lesson cards agree. Cost, measured: bots worse on about a third of the stages run, 3 PASS to FAIL; the level line would
   need to re-check those stages' tips, and DANGER.foeDx is the number a later job would be tempted to re-tune (it must not be, without
   a ruling).
3. **Lean the way he faces: 212 px ahead and 168 px behind his middle, both ways (`px + 22 * facing`; GuideView has `facing`, dotGuideView.ts:90; its `travel` is the STAGE's way, not his).** What a player gets: going
   right, exactly today (so the bots' runs on right-running stretches should not move); going left, the watch looks ahead too (fixes the
   backwards lean on return legs and climbs that go left). Can be paired with the lesson cards taking the same lean so the two agree.
   Cost: a toy test plus a castBots sweep of the stages with leftward stretches (the moves would be there only); the lean is still a
   number (22 px, about 0.08 s) chosen by history, so the lead may prefer to state it in seconds of his run (e.g. ahead 0.75 s).

**RULED by the lead 12-21 (its reply queued 4:32 PM): option 3, as job ENG-WATCH; option 1 ships meanwhile.** (The lesson cards take
the same lean; an animal's middle is settled first, the kick's `e.x + e.width / 2` checked as a possible second 22 px-style misread;
option 2 closed.)

**What ENG-WATCH will need (a first list from greps on 16d9d4f9d; nothing run for it; not proven exhaustive).**
- The watch's point and its readers: dotGuideWatch.ts:97 `dangerFrom`, :105 `cx`, :109 (animals: `Math.abs(e.x - cx)`), :113 (thrown
  things: `Math.hypot(h.x - cx, ...)`); its callers DotGuide.tsx:1143 (the page) and tools/inspect/firsttimer.ts:1112 (the bots' copy);
  the toy midPlay.test.ts:94-108 and the gate heroMidRead.test.ts:76-99 (its one listed exception) change with it; DANGER at
  dotGuideWatch.ts:86.
- The lesson cards' check: engine.ts:8652 safeToStop (an animal `dx = e.x - p.x` at :8658, `Math.abs(dy) < 400` filter; thrown things
  `Math.hypot(h.x - p.x, h.y - p.y)`, from his FEET, where the watch uses his chest), lessons.ts:543-548 CARD_SAFE / cardSafe; its
  callers engine.ts:8191, :8242, :8313.
- An animal's middle, read as `e.x`: dotGuideWatch.ts:109, engine.ts:8658 (cards), :3555 (an animal's attack reach `Math.abs(e.x - p.x)
  < 260`), :3564 (its facing), :4388, :2501, :5231, :9323 (its ground shadow centred on `e.x`), :10245 (soft shadow), firsttimer.ts:1095
  (the bots' "foe near" at 150 px). Read as `e.x + e.width / 2`: engine.ts:5076 only (the kick reach). Settle which is right first.
- Leftward stretches: in the rows this lane holds (16 stages: 1-5 5-9 6-5 6-9 7-1 7-3 7-5 7-7 7-9 8-2 8-3 8-6 8-9 10-1 10-7 10-9, 360
  runs each) the bots turned back 0 times, so I have seen no leftward stretch on them. The only leftward ways I found in code: a rolled
  tower of legs whose leg travels left (gen2/pipeline.ts:3604, gen2/tower.ts:22 Flow 'legs', worlds/w2.ts:341: World 2's towers), the
  TravelMode `left` (stageModes.ts:33-40), and Dot's behind (dotBehind.ts:19). ENG-WATCH's first step: list the stages that roll a
  left leg, then the stages where the bots or the testers spend time facing left (a facing-left seconds count from castBots rows).


## Found, not mine
- 8-5 kid Normal is PASS 0/40 on the base and the head alike, with 157 rescues (inherited; the lead carries it).
- An animal's middle is not settled in the engine: the kick reach reads `e.x + e.width / 2` (engine.ts:5076), its shadow is drawn
  centred on `e.x` (engine.ts:9323), the danger watch and the lesson cards read `e.x`. Any reach design (item 4) should settle it first.
- DANGER's comment (dotGuideWatch.ts:86) says its distances are "the same distances the lesson cards wait for"; the numbers are, the
  point they are measured from is not (item 4).
- darkBots.test.ts ran past 30 min under load (castBots, lock and tests at once) and was re-run alone with a 90 min limit (part darkBots log).
- castBots' text log lists hit causes and rescue spots in run order, so two identical runs can differ as text (6-9, 7-1 here); compare
  rows, or put the lists in one order first (tools/norm.py).

## Learned
- "The same reach" in two places is not the same reach unless both measure from the same point: the danger watch and the lesson cards
  share 190/150/240 but not their origin. A gate that lists readers by the point they read (heroMidRead's new scan) catches that.
- A move nobody traced can be credited to the wrong reader (1-5): when one reader is reverted, re-run the stages its neighbours were
  credited with; a tree that differs from another by one reader is itself the one-reader replay.

## Hours and cost
Start line 2:11 PM ET (get_session, CHECKED: session created 2:10 PM ET); REPORT final at the time in STATE. About 2 h 40: past the
2 h 30 budget, inside the 3 h 30 hard stop. The extra went to the 8-3 and 8-5 traces and to castBots runs that shared four cores with
the lock, the calibration and 98 test files. get_session gives no dollar figure (model as configured, effort high).
