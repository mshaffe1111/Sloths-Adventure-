# REL-50: the 0.10.18 candidate (4-9 "Nothing Climbs My Cliffs", World 4 complete)

**STATE (1:10 PM ET 12-22, from `date`): DONE, ALL GREEN on the freeze `42186957efb178af582ff53ee19060d5d9e5502e`.** CI run 51118811566: 31 of 31.
The lead CHECKED the run himself and played this head to her door, both shapes (REPORTED).
**Next step:** hold. The PR is opened (PR-BODY.md, not a draft) only when Matt has said "push". After the merge: the three runs, the live
title 0.10.18, the APK on Releases. This lane's next work is 0.10.19 on release-0.10.19, from one hash of ENG-W5C's line A.

Brief: reference/handoffs/briefs-1222/rel-50.txt at b701f4950 (claude/practical-hopper-ddpvwh). Start 9:26 AM ET. Base: main db5991b36.

## What is in (each line ONE commit, its only parent the head before it; the lead's ruling A)
| | Commit | Lane and hash | Merge base | Conflicts |
|---|---|---|---|---|
| M1a | e9faaaec6 | t-eng-spirefoot 77bac77b2 (4-9 with the spire engine, LOADFAST, ZOOMFLUSH, CARDLIFE job 4) | 69ad4d9d2 | 0 |
| M1b | 7763ff0fe | t-eng-bots2 289d05816 (four bot fixes, ENG-VAULT) | 9b8f32205 | 0 |
| M2a | 176c13690 | t-eng-49reds 09946ccd0 (12 petals on 4-9, the tower's 'far' layer, tests); patch-id equal | d15469057 | 0 |
| M2b | 640e1e998 | ENG-EDGEJUMP 1515cb701 (the eaten jump); patch-id equal | 289d05816 | 0 |
| M2c | 409e875ba | ENG-AIRREACH 9d05f3e3d; patch-id equal | 289d05816 | 0 |
| M2d | 6ee7da79f | ENG-AIRREACH 86fcc9c0e: a test and nine recorded runs, no game code | 9d05f3e3d | 0 |
| M3 | 800127b6b | ENG-STEPFOOT 5eca5adf1, drawing only: groundPaint.ts, protoArt.ts, stepFoot.test.ts, tools/engine/stepFoot.ts, stepfoot.mjs | db5991b36 | 0 |
| list | a7c27eb25 | 1-7's stale entry, seed 8 | | |
| line | 24cab4ba7 | 4-9, Dot's glide line at ring 5, the lead's words | | |
| speed | 58cda3ab3 | a listed stage's replay asks no air test; read by ENG-AIRREACH: sound | | |
| words | 0734ca2ca, cf684025b | VERSION 0.10.18, What's New (the lead's four lines) | | |

Tree proof (logs/m1/tree-proof.txt): against a true two-parent merge of the same hashes, 716 files are missing, the same 716 named in
STILLS-OFF-MAIN.md, 0 differences outside reference/qa-reports.

## M1's checks (CHECKED, on 7763ff0fe unless said)
| Check | Counts | Result |
|---|---|---|
| tsc, M1a and M1b | EXIT 0 each | PASS |
| registrycheck --stage 4-9, M1a and M1b | "4-9: a hand-made level, its sheets registered" | EXIT 0 x2 |
| What's New line 2 on the page (lookwalk.mjs, both shapes) | view's foot 1208 -> 2790 -> 1208 upright, 1023 -> 2708 -> 1023 sideways, "ERRORS 0" | true |
| the 9 walkers outside CI's suite | 84 tests, 84 pass, 0 fail (logs/m1/walkers/results.txt) | 9 of 9 EXIT 0 |
| 4-9's page plays, fresh saves, lessons off (logs/m1/plays/) | adult Normal 201.0 s upright, 201.2 s sideways; kid Easy 188.1 s upright, 192.3 s sideways: 0 hits, 0 lives, 0 rescues, 0 page / 0 console errors; "BAR PASS" x4 | SHRINE x4 |
| gen2/darkBots.test.ts, its own process, 2,661 s (logs/m1/darkBots.txt) | "# tests 42 # pass 42 # fail 0" | EXIT 0 |

Stopped and thrown away: a first pair of page plays, two at once beside three tests (the box had no idle time left).
Named, not a blocker (the lead agreed; it goes to ENG-WATCH3): Dot's door line keeps its read time, so it is still up for a moment after he
is through the door, both shapes.

## M2a's checks (CHECKED, on 176c13690)
- The 29 test files that read what it changed: 29 of 29 EXIT 0 (logs/m2a/tests/results.txt); petals 3/3, netKnotTeach 6/6, pieceHook 9/9, the
  three red on the lead's join, among them.
- The lock against live main db5991b36, 16 layouts x both settings, 3264 builds each side: "lock: 98/102 stages unchanged". 4-9 is new. **9-3, 9-5
  and 10-3 move in 9 of their 96 builds: pickups (petals, the find; 9-3 Normal 1 also dress 18 to 15), no platform.** Cause: the level check's
  air rule: 0 builds on 6de38171b (its parent), 4 on 1726d31af, 9 here, 6 on ENG-AIRREACH's 56cbc969c. **The lead's
  ruling (his message queued 10:09 AM ET): the six that remain after ENG-AIRREACH's final hash are ACCEPTED.** His cause: the check now refuses a sealed pocket on those
  builds, which shifts where the hidden find is dealt; ENG-AIRREACH flew every moved pickup in the real engine, all takeable (REPORTED).
  More than those six, or any platform moved: stop and tell him.
- CI's short gates on 9cc2eb053 (logs/m2a/gates/): artcheck, knowncheck, generality, coveragecheck, timecheck PASS; the shipping build and
  chunkcheck PASS. roadmapcheck "FAIL (13)" HERE ONLY: 13 old commits "not on any branch of this clone"; each is on a branch of the remote
  (checked with a commits-only clone of all 1042), ROADMAP.md is unchanged from main, and CI fetches every branch.
- The test page fits: 433 files (limit 480, 40 to stay free), 4-9's eight pictures inlined whole. Not published.

## Rulings (the lead, message queued 10:09 AM ET)
- Past 1:26 PM is OK. ENG-STEPFOOT (drawing only) joins last; the full set runs once on the exact head that ships.
- LOADFAST's two runs go on the first full join and stand for the final head only if STEPFOOT's diff touches no level check, generator or
  load code, its file list written here.

## Early warnings on M2a's code (the final head's readings are the ones that count)
- LOADFAST owed run 1 (barc2.sh 20, order rotated, quiet box): 1-1 Easy new/base 259.5 / 226.0 ms = **1.15**, Normal 234.0 / 197.5 = **1.18**
  (stop line 1.25). ENG-AIRREACH changes this code, so it runs again on the first full join.
- drawcheck 4-9 alone: "played 2 of 2 asked", PASS (62 s).
- Frames, 4-9 beside 4-3 on one build, a readback closing each timed render, 3 runs a shape, order swapped (a software renderer's numbers):
  p95 medians 24.6 / 40.6 ms upright = **0.61**, 27.3 / 43.5 sideways = **0.63** (bar 1.2x): PASS. The 25 s walk covers the foot and ring 1's start only.
- The lock on a scratch join (this head + 1515cb701 + 9d05f3e3d, never pushed) against live main: 98/102; 4-9 new, and exactly the six
  accepted builds: 9-3 two, 9-5 one, 10-3 three, pickups only.

## The first full join (409e875ba) and its CI run 51099736739 (cancelled by the freeze's push with 3 jobs unfinished)
- Two reds. rolled (9): tierBots 82 only, the known one, fixed by M2d. seedlists (7): **1-7 seed 8**, below. 26 other jobs green.
- LOADFAST owed run 1 (barc2.sh, rotated, quiet box): the first 20 reps read 1-1 Normal **1.33x, RED** (Easy 1.08x). Rule set before the
  next runs: 40 more, all 60 pooled. Pooled: Normal 219.5 / 178.5 ms = **1.23x**, Easy 251.5 / 207.0 = **1.21x** (line 1.25x; resampled
  range 1.10-1.31 and 1.13-1.39). ACCEPTED by the lead. It stands for the freeze: STEPFOOT touches no level check, generator or load code
  (its file list above), and a7c27eb25 changes one list entry.
- LOADFAST owed run 2 (the CI shard 3x3): **NOT RUN**, dropped by the lead; CI's own shard minutes stand beside yesterday's in PR-BODY.md.
- The lead played 409e875ba on the built page to her door, both shapes (REPORTED).

## 1-7 seed 8: the cause and the fix (logs/seed8/)
- First commit to turn it: 1726d31af (the air rule's first); its parent 6de38171b builds live main's roll.
- Live main's search refused the first roll for "the quiet line: 5.1 s with nothing to do at x 19300, over 4 s". Its route walked through the
  55 px step at x 19,493 (STEP_WALK is 14) and dropped onto a piece whose top is 7 px down inside the ground. Under the new rule that landing is
  no link: the route hops the step, 3.4 s, the roll stands.
- The real engine (RealPlay, Right held): stops at x 19,474; with one jump he stands on the step at y 712 and goes on.
- The entry laid again in place (--merge, --fill 7): 99 entries identical, seedlist 1-7 --check PASS in 3 parts, castBots 18 of 18, 0 rescues.
- The page's `?layout=N` is the tools' layout N+1: seed 8 is `?layout=6` on the page, layout 7 in castBots.

## The freeze d98094742
- The lock against live main: "lock: 97/102 stages unchanged": 4-9 (new), 1-7 (2 of 32 builds, seed 8), 9-3 two, 9-5 one, 10-3 three builds.

## The first freeze d98094742: RED on buildcheck (CI 51106743884, rolled (10): 1-1 Normal p95 173 ms, budget 150)
- Real, not a slow runner: here the freeze read 154 / 139 / 139 beside live main's 124 / 105 / 95 (logs/buildcheck/). M2a as slow: 4-9's line.
- The profile (logs/buildcheck/profile-main-vs-freeze.txt): airLedge 0 -> 137 ms over 30 builds; nothing else over about 7.
- The fix 58cda3ab3 (the lead's way 1): 3,826 replays, 18 listed stages, both settings, 0 differ (identity.txt); replayAir.test.ts, three plants
  red; the lock against the first freeze: only 4-9's hints. buildcheck beside main, six runs each: 106.5 / 108.5 ms (the middle of six).

## The final head 42186957e
- CI: 6,551 tests, 0 fail, 1 todo; names +196 / -3 against 0.10.17, all three located (PR-BODY.md). Result lines: logs/ci-51118811566/.
- 4-9's page plays: her door x4, 0 hits, 0 rescues, 0 errors, lines "BAR PASS" x4. Frames 0.61x / 0.53x of 4-3. Soil as live main (0.51 on 1-1).
- 1-1's whole start against live main, 30 reps rotated: Normal 1.13x, Easy 1.17x (logs/loadfast/start-*.txt).
- Store build, test page (433 files), smoke, 4-9 on the built page both shapes: EXIT 0 each. Not published by this lane.

## Owned slips
- I sent "about 12:05 PM" and then "about 12:55 PM" for all green; it was 1:09 PM. The first missed a red, the second missed that shard 1 had grown.
- Two page plays at once beside three tests overloaded the box; stopped and thrown away before they were read.
- The first load timing ran nothing (a script not executable) and the first 1-7 picture showed the wrong layout; both seen and done again.
- Checking the test page's builder for a help flag started a build; nothing was left behind.

## Learned
- A lock at 4 layouts missed two live stages that 16 showed; and a lock cannot see a stale seed list, because the game plays the stored copy.
- A speed check read once can pass by luck: read it beside live main, in turn, before calling it noise or real.
- New test files reshuffle CI's shards by file order: 31 min became 60. Deal them by measured length (noted for 0.10.20).

