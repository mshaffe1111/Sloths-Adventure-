# REL-50: the 0.10.18 candidate (4-9 "Nothing Climbs My Cliffs", World 4 complete)

**STATE (9:48 AM ET 12-22, from `date`): M1 and M2a in (code head 176c13690); two M2 lanes to come; nothing frozen.**
**Next step:** finish M1's runs (darkBots, 4-9's page plays, LOADFAST's owed runs on a quiet box), merge M2 on the lead's hashes, then the
final head once: candidate.yml on the freeze push (the lead's YES, 9:35 AM), the lock, drawcheck alone, frames, soil, lines, the test page.

Brief: reference/handoffs/briefs-1222/rel-50.txt at b701f4950 (claude/practical-hopper-ddpvwh). Start 9:26 AM ET. Base: main db5991b36.

## What is in (each line ONE commit, its only parent the head before it; the lead's ruling A)
| | Commit | Lane and hash | Merge base | Conflicts |
|---|---|---|---|---|
| M1a | e9faaaec6 | t-eng-spirefoot 77bac77b2 (4-9 with the spire engine, LOADFAST, ZOOMFLUSH, CARDLIFE job 4) | 69ad4d9d2 | 0 |
| M1b | 7763ff0fe | t-eng-bots2 289d05816 (four bot fixes, ENG-VAULT) | 9b8f32205 | 0 |
| M2a | 176c13690 | t-eng-49reds 09946ccd0 (12 petals on 4-9, the tower's 'far' layer, tests); patch-id equal | d15469057 | 0 |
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

