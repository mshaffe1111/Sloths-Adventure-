# ENG-47FIX report: four engine faults that held 4-7 back

**STATE: DONE, every bar item run.** Code head **fce91d967** on t-eng-47fix (base edbc43824; no level data touched). Jobs 1, 2 and 4 are fixed in engine code.
Job 3 was not an engine fault: the stills read the card while its time was still counting up. Toys RED on the base, GREEN on the head.
The 4-7 page traces pass in both shapes. castBots fake and touch are identical to DIRECT-47B's logs. The 55 test files are green on the head; the lock is 102/102 unchanged.
**NEXT STEP (exact):** the lead rules on two things. (1) Job 1's rule, against the table (§Job 1: the graph flags 13 trunks with a
"dead-end foot" and 53 "drops whose foot goes on"; my reading of both is below). (2) The two named rough spots under "Found": the goal
line flying in ~200 px before the door, and way.4-7 now up only ~1 s before the warm-air teach on adult N upright.

Times are Eastern, from `date`. Started 2:38 PM (brief read, branch made); checkpoint 1 2:49 PM; checkpoint 2 3:06 PM. Frame numbers and
page timings come from a software renderer (headless Chromium in a cloud container), not a phone.

## What changed (file:line on fce91d967)
- **Job 1** `src/game/vinePair.ts:56` `wayDownTrunk(v, platforms, travel)`. A trunk is a WAY DOWN only where (a) its top is a floor (the
  old test, kept as `floorTopTrunk` :35 for the dark's light, so nothing drawn changes), (b) a floor lies within `FOOT_FLOOR_DROP` (120 px,
  :41) under its foot, and (c) that floor reaches further along the stage's travel (stageModes, the stage's own data) than the floor at
  its top. On a run right, its far right end lies past the top floor's; on a run left, mirrored; on a way down, always; on a climb up or
  in a room, never (down is back). `lessons.ts:485` reads `LessonScene.travel`, which `engine.ts:8369` sets from `this.mode.travel`.
  Callers updated: climbDownLesson.test, tools/engine/climbDownWait.ts. **The rule, in words:** climbing down a trunk is a way down where
  it sets him on a floor that carries him further on than the floor he stands on.
- **Job 2** `src/game/lessons.ts:387`: `lessonDone('shrine')` is true once the exit's piece is touched (the engine sets `touched` at the
  reach). From then the goal lesson is never picked or queued, and a card up or waiting is stale, so DotGuide's `stale` makes
  `dotGuide.ts` end it at once. `src/game/engine.ts:8312`: lessonTick asks nothing once `exitTotemReached`, because the stage is won.
- **Job 3:** no engine change. **Cause:** `StageCleared.tsx:250` counts the TIME chip up from 0 (`countUp.ts`: a 650 ms wait, then an
  800 ms ease-out). DIRECT-47B's 'clear' still was taken 2.5 s after the shrine, mid-count: stars still empty, petals 44/57 and 53/57
  of a final 55, the score at the same 0.80 as 114/142. Its end text's 2:22 was also mid-count, ~1.2 s in. The engine sends
  `round(cheerAt)` on the page (clips on) or `round(gameTime - exitHeld)` with clips off. Both are the game time of the shrine reach.
- **Job 4** `src/game/dotGuide.ts:627` (ownCutIn), `:864` (the waiting filter) and `Waiting.nearX` :285. The rule applies to a wayside
  card (ruling 2's: laid, or a story aside) that has no place of its own (no `pastX`) and is cut by the level's own line after it was on
  screen. Such a card comes back only while he is within LATE.px (600) of where that showing landed; past it, it is dropped and never
  said again. These still come back as before: a card cut before Dot landed with it (queueThree 4c), a card about a thing with a place
  (the fern clue, which goes by `behind`; queueLaid 5a), and a card a first-time hazard lesson cut (ENG-QUEUE ruling 1, queueBeats 1).
- **Tests:** `src/game/wayDownGoal.test.ts` (jobs 1-3, 5 tests) and `src/game/waysideOnce.test.ts` (job 4, 3 tests).
  `lessons.test.ts`'s two 3-1-tower scenes now carry the stage's travel ('down') and the storey under the trunk's foot, the two facts the
  rule now reads. Every assertion is as it was.

## Job 4: CARDLIFE job 4 does not fix it (checked first, as the brief asked)
I cherry-picked ff130cae4, a67c04fd1 and 5a1648f77 (CARDLIFE job 4 past 946b28278, which the base already has) onto a scratch of
edbc43824; the only conflict was a report log. Adult N upright page trace: **way.4-7 came back at 93.6 s x 34,526**, as on the base
(`job4/page-cardlife4-scratch-adult-normal-upright.txt`, its head in `job4/scratch-head.txt`). So I wrote job 4's own fix.
It took three passes; two misses were mine, and each was caught by a check:
1. 7689e25cb dropped every waiting wayside line once he was LATE.px past where it first went up. queueBeats 1, queueLaid 5a and
   queueThree 4b/4c went red: fresh re-sends and hazard-cut comebacks were dropped too.
2. fa087d5b0 narrowed it to `cutBack` on cards said and then cut by the level's own line. The toys were green, but the page trace still
   showed the comeback. On the page the card is cut 1.0 s in, inside its 1.5 s minimum, which takes ownCutIn's first branch, and my toy
   only cut after the minimum. The toy now cuts at both 1.0 s and 1.7 s and is RED on fa087d5b0.
3. fce91d967 (the head) anchors the limit at where the cut showing landed, and only for a card with no place of its own. All three
   toys are green, and the 18 Dot/queue test files are green.

## The bar (counts lines copied from the logs; all under reference/qa-reports/ENG-47FIX/)
| Item | Result | Log |
|---|---|---|
| (a) toys, base edbc43824 | wayDownGoal `# tests 5 # pass 1 # fail 4`: jobs 1 and 2 RED (pure + engine), job 3 GREEN (the engine was right). waysideOnce `# tests 3 # pass 2 # fail 1`: job 4 RED (the 2 passes are the pins) | toys-base-edbc43824.txt, toy4-edbc43824.txt |
| (a) toys, fa087d5b0 (my miss) | waysideOnce `# pass 2 # fail 1` (the 1.0 s cut) | toy4-fa087d5b0.txt |
| (a) toys, head fce91d967 | wayDownGoal `# tests 5 # pass 5 # fail 0`, waysideOnce `# tests 3 # pass 3 # fail 0` | logs/tests-fce91d967/ |
| (b) page trace adult N upright, fce91d967, fresh save | SHRINE, 0 hits/lives/rescues, 0 page errors; lines **BAR PASS** (moss 129, roads 71, rock 127, warm 42, way.4-7 461, **no "again"**); **no climb-down line**; goal line at 145.4 s x 49,170, faded out by reach+0.4 s (tail run: reach 146.27, opacity 0.80 at 146.43, 0.34 at 146.57, gone at 146.67); **card 2:26 = reach 146.10** (onVictory 146) | page/page-fce91d967-G-aNu.txt, trace-fce91d967-G-aNu.txt, page-fce91d967-aNu-TAIL.txt |
| (b) page trace kid E sideways, fce91d967 | SHRINE, 0 hits/lives/rescues; lines **BAR PASS** (125/89/146/51, way.4-7 38, no again); **no climb-down line**; **card 2:44 = reach 164.13** (onVictory 164) | page/page-fce91d967-G-kEs.txt, trace-fce91d967-G-kEs.txt |
| (b) adult N sideways, fce91d967 (stills run) | SHRINE; way.4-7 once; no climb-down; **card 2:26 = reach 145.83** | page/page-fce91d967-G-aNs.txt |
| (b) base, for contrast (edbc43824) | adult N sideways: climb-down at 145.4 s x 49,078 and again, up at the shrine and in the sail; way.4-7 again at x 34,526; card 2:26 = reach 146.43. adult N upright: way.4-7 again at x 34,526, climb-down at 135.5 s x 45,795, goal line up at the shrine and in the sail, card 2:27 = reach 146.70 | job3/page-base-edbc43824-adult-normal-sideways.txt, page/page-base-aNu.txt |
| (c) stills, both shapes, base beside head (last floor, shrine, sail, clear card) | STRIP-base-aNu.jpg / STRIP-headfce91d967-aNu.jpg; STRIP-base-aNs.jpg / STRIP-headfce91d967-aNs.jpg; the single stills `stills/*-9-lipF-climb, -9-shrine-edge, -shrine, -sail, -clear-final`. Base: the climb-down line (sideways) and the goal line (upright) are up at the shrine and in the sail. Head: in the sail, none in either shape; at the shrine, the goal card is caught in its fade-out (tail run above); the clear card (4 s after it opens, the count done) reads 2:26 in both shapes, stars in, 57/57 | stills/ |
| (d) job 1's table, every stage, both settings | below, and job1/table.md (all 110 rows), table-{normal,easy}-head.txt | job1/ |
| (e) castBots 4-7 1-40 both, fake, fce91d967 | **every tier 40/40, 0 lives, under the floor 0**; every tier line IDENTICAL to DIRECT-47B's castbots-fake-b8789c685.txt (`diff` empty): kid N med 145 (min 144.4), kid E 162.3, adult N 144.8, adult E 162, child N 252.5, child E 218.5 (hits 5, 'other'), middle N 168.4, middle E 181.6 (hits 1), expert N 156.7; wall 160 s | logs/castbots/castbots-fake-fce91d967.txt, diff-fake-vs-DIRECT47B-b8789c685.txt |
| (e) castBots 4-7 1-40 both, touch, fce91d967 | **every tier 40/40, 0 lives, under the floor 0**; every tier line IDENTICAL to DIRECT-47B's castbots-touch-b8789c685.txt (`diff` empty): kid N med 145.5 (min 145), kid E 162.8, adult N 145, adult E 162.1, child N 252.3 (hits 3), child E 219.8 (hits 3), middle N 168.3, middle E 181.1 (hits 1), expert N 156.4; wall 173 s | logs/castbots/castbots-touch-fce91d967.txt, diff-touch-vs-DIRECT47B-b8789c685.txt |
| (e) the lock, 16 layouts x both settings, fce91d967 vs a record on edbc43824 | record `lock: wrote 3264 builds of 102 stages`, EXIT 0; check **`lock: 102/102 stages unchanged`**, EXIT 0 (the 'gained verdicts and drops' line is the same not-hashed note DIRECT-47B's check printed). Nothing in level data moved | logs/lock-record-edbc43824.txt, logs/lock-edbc43824.json, logs/lock-check-fce91d967.txt |
| (e) tsc | EXIT 0 on fce91d967 | logs/tsc-head.txt |
| (e) generality check | `PASS` (26 literals, 26 known), EXIT 0 | logs/generalitycheck-fa087d5b0.txt (the engine files are unchanged by fce91d967 except dotGuide.ts's lines above) |
| (e) test files: playerText, dotGuide, cardLife, lessons, every test importing vinePair / dotGuide / lessons, the toys, climbDown*, levelLines, linesRow (55 files, one process each) | 7689e25cb: all green except lessons (2), queueBeats (1), queueLaid (1), queueThree (2), each green on the base (logs/base-*-edbc43824.txt), so mine; all fixed by fce91d967 (the job 4 passes above, the lessons fixture). **fce91d967: 55 files, every one EXIT 0; 569 tests, 569 pass, 0 fail** (playerText 82/82, dotGuide 28/28, cardLife 6/6, lessons 15/15, wayDownGoal 5/5, waysideOnce 3/3) | logs/tests-7689e25cb/, logs/tests-fce91d967/SUMMARY.txt |

## Job 1: the table (layout 1; `first` = the first such trunk top along the travel, a static reading, not play)
Base (the old test) fires on **54 stages / 460 trunks (Normal), 54 / 464 (Easy)**. The head fires on **24 / 88 (Normal), 24 / 87 (Easy)**.
4-7 goes from 6 to **0** both settings. 3-1 (travel down) keeps **21 of 21**. Every climb-up stage (1-4, 2-6, 4-1, 4-6, 5-8, 6-8, 7-2, 7-8,
8-7, 9-2, 9-7, 10-2, 10-4, 10-5, 10-8) goes to 0.
The independent read uses the level check's own reach graph (levelCheck validateStage inspect), with that trunk's node taken out: can
the exit be reached from the floor at its foot? It disagrees in two ways:
- **"Head drops, foot goes on" (53 Normal / 54 Easy).** These are mostly a floor he can also leave another way: a notch he hops out of
  (6-1 x 7,584: a 140 px notch between two floors), the storey below in a climb-up tower, the run he came along. Climbing down there goes
  back or sideways, not ON, so I read them as correctly dropped. Every row is in table.md.
- **"Head keeps, foot a dead end" (13 both): 4-2 6, 4-3 4, 3-7 2, 4-9 1.** On World 4 the graph has no warm-air rides or patience
  lifts (stageTime.ts says so), so a dip a lift carries him out of reads as a dead end. 4-3 x 1,124 (the dip at the start) fires on the
  base and the head alike. On 3-7 the two are a pocket under the start, and the lesson is taught before them, at the start's true way
  down (x 584, onto the long floor). **Not proven either way: the lead's call.**

| Stage (N) | Travel | Base: trunks, first top | Head: trunks, first top |
|---|---|---|---|
| 4-7 | right | 6, x 9,006 | **0** |
| 3-1 | down | 21, x 1,071 | 21, x 1,071 |
| 4-8 | right | 7, x 3,300 | 0 |
| 1-5 | right | 23, x 5,500 | 20, x 5,500 |
| 4-2 | right | 16, x 736 | 13, x 2,400 |
| 4-3 | right | 4, x 1,124 | 4, x 1,124 |
| (all 54, both settings) | | job1/table.md | |

## Job 3: other stages (every stage with a held exit)
Held exits in the engine are `exitHolds` (pieces/edgeExitPiece.ts: 4-7's sail; threadPiece.ts / humReplay.ts: 3-4's replay, which holds
only after a sung phrase) and the closing-lines hold (page only, any stage with a level line left). `job3/cardtimeAny-fa087d5b0.txt`
covers 3-4, 3-3, 3-7 and 4-7, set down at the shrine: **the card = the reach (±0.5 s, the round)** on all four. Only 4-7's exit held
there (136 frames, exitHeld 4.57 s, subtracted). Page: 4-7 in both shapes (above); card = reach in all five page runs.

## Found, not mine (each to the lead)
- **The goal line flies in ~200 px before the door** (the shrine first comes on screen as he tops lip F's climb) and fades out at the
  reach. Upright it is up ~0.7 s; sideways, ~3 s from x 48,726. That is a near-blink upright. A fix would be a distance floor on
  pickLesson's shrine pick, not in the brief: your call.
- **way.4-7 is up only ~1 s (adult N upright) before the level's own warm-air teach cuts it** (said x 25,256, the teach at 25,542). Kid E
  gets ~2.6 s. With job 4 it is no longer said again 9,000 px later, so on the adult run it is barely read. Its fix is the level's
  spacing (data: the warm line 300 px after the wayside's spot), the lead's.
- The dark's light still marks every floor-top trunk (`floorTopTrunk`), one-way climbs included. I left it unchanged so no picture
  moves; your call whether it follows the new rule.
- My first commit's Claude-Session trailer (b0c017588) names the lead's session, not mine. It cannot be fixed without a force-push.
- ee8422ba4 was pushed with tsc red (my fixture's type); fa087d5b0 fixed it.

## Learned
- A page still of the clear card is mid-count unless it is taken >1.5 s after the card opens: wait for `.clr-card` +4 s (pagebot47 here does).
- A queue toy must cut at the page's own moment (inside the minimum time), not a tidy one. Mine passed while the page failed.

## Hours and cost
Started 2:38 PM; done 3:36 PM (58 min, inside the 2 h budget). get_session shows no cost field (REPORTED: none to quote).
</content>
</invoke>
<invoke name="Bash">
<parameter name="command">R=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-47FIX/logs; head -12 $R/castbots/castbots-touch-fce91d967.txt 2>/dev/null | cut -c1-110; tail -3 $R/lock-check-fa087d5b0.txt | cut -c1-200; cat $R/tests-fce91d967/SUMMARY.txt 2>/dev/null | tail -2; ls $R/tests-fce91d967 | wc -l