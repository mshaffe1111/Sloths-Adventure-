# ENG-ROUTE job 2 REPORT: the route takes only the ways the game allows (validate.test.ts 40-43 and two exposed faults)
**STATE:** DONE. Two bot plants the block rule moves wait on the lead's ruling (Found). Branch t-eng-route2, from 0597afad6. Code head b87834be0 (route.ts,
beats.ts and the tests unchanged since 6029d198b). The plan (PLAN.md) was ruled at 10:58 AM ET; job 2 started at 11:00 AM ET (budget 3 h,
hard stop 4:00 PM). Nothing lands until 4-1 and 4-2 ship.
**NEXT (landing, the lead):** merge onto the release base. Re-CHECK tierBots once there, and re-record only if it moves. Run the full set
once. The level jobs below go to the level line.

## What changed (file:line on the head)
- **tools/inspect/route.ts:**
  - :279-290 (landsOf, vineLandsOf) and :331. The fall sweep runs on EVERY stage. A ledge's falls are worked out the first time the
    search leaves it, so a ledge the search never reaches costs nothing (the trial's eager sweep was up to 6.5x slower).
  - :708. A link down onto still wood is a move only where the fall lands (engine.ts onFloor 3211-3233; climbing a trunk down is the
    one pass, 3216).
  - :722-732. A side move down lands where the fall off that end can: on ground in between, or past its far end (41, flown).
  - :790. A leap off a climbing vine is a move only where it lands.
  - :120 merged, used at :245. The sweep's spans are merged: on 4-6 they doubled storey by storey and overflowed the stack.
  - :657 humpClear and :667 overBlock, applied at :734. A body block across the way that his best arc cannot clear is landed on, never
    passed (2-2's log). Flown: probeBlock.txt, probeHump.txt.
  - DOWN. The way-down clock (the capped fall, a hop's own fall) stays on laid towers only (PLAN §5).
- **tools/inspect/beats.ts:155-165.** Rotten wood that goes before a run gets across it is a hop (engine.ts:3272 / 3411, PHYS.maxRun).
- **tools/validate/validate.test.ts:**
  - 40-43 restated, each citing its engine line. 41 as ruled, with flight41-normal.txt and flight41-easy.txt as its proof. 42 on
    deepFall as ruled.
  - Two new tests: the body block (2-2's log), and the span merge (a sweep off every ledge of 4-6).
- **CI (19741da2a):** validate.test.ts is off src/game/ciTests.known.json and on the suite line of deploy.yml and candidate.yml.
- **1-1's list 161 -> 139 and tierBots re-recorded, together (565dac5a2, the lead's ruling 12:02 PM).** The commit names each of the
  22 seeds with its reason. BOTS.md carries the line; calibration-compare.txt has the counts.
- **The pins (ea5305c06, the lead's ruling 12:40 PM):**
  - seedlist.test #5 is planted BY PROPERTY: the first 1-1 search seed whose list-search roll breaches room for help on Easy and not on
    Normal. It found seed 12.
  - finishProbe.test 212's property loop skips a seed whose roll does not lay cleanly (cleanReplayOf). Both tests still FAIL if nothing
    is found.
- **reference/specs/sims/:** probe41, probeBlock, probeHump, probeUnder and the trace probes (quiet31, polishTrace, pickWhy, segsOf,
  roomScan, deep47, polish7). All re-runnable.

## Proof (counts lines; logs in this folder)
| bar item | counts line | log |
|---|---|---|
| the 6 route/beats tests GREEN | `# pass 6 # fail 0` | j2-route-tests-green.txt |
| each restated or new test RED with its fault planted alone | 40: tests 1-3 red; 41: 1; 42 (the check's deepFall off): 1; block: 1; merge: 1 (the 4-6 sweep alone: 'Maximum call stack size exceeded'); 43: 1 | j2-plants.txt |
| flights (InputEngine, both settings) | 41: past the middle ledge at 825-880; 2-2's log: 0/133 a setting; humps: never "no" where a flight got over | flight41-*.txt, probeBlock.txt, probeHump.txt |
| tsc, generality, knowncheck | EXIT 0, PASS, PASS | j2-generality.txt, j2-knowncheck.txt |
| the 20 test files that import route.ts or beats.ts | `# tests 198 # pass 198 # fail 0` | j2-direct-6029d198b.txt |
| ciTests.test with the CI wiring | `# pass 4 # fail 0` | j2-citests.txt |
| a drop deeper than deepFall, route-wide | 4-7 (the only stage with one): 0 of 173 moves | j2-deepfall-stages.txt |
| what the build moves (probe, head vs base, the same layouts) | as the trial to 0.2 s, plus 2-4 +0..+1.7 s (quiet 3.4 -> 3.6) from the block rule; 4-6's route works (199.6 = base) | build-vs-base-*.md |
| rollGuard on the head | `# tests 36 # pass 36 # fail 0` (4-6 green with the merge) | build-rollguard.txt |
| 1-1's list after the drop | `seedlist 1-1: PASS (139 seeds, each clean on both settings)` | proof-list-1-1.txt |
| tierBots on the new record | `# pass 9 # fail 0`; 190 of 200 runs moved (every variant but 1 and 3), every verdict kept | proof-tierbots.txt, calibration-compare.txt |
| libstage 307 / 308 | 307 ok; 308 red on 3-1 seed 2 (3-1's list, a level job) | proof-libstage.txt |
| the pins | seedlist.test `# tests 16 # pass 16 # fail 0` (planted on seed 12); finishProbe.test `# tests 7 # pass 7 # fail 0` | pins-*.txt |
| the 18 seed lists on the head | PASS: 1-2..1-5, 1-8, 1-9, 2-1..2-7, 2-9. FAIL (moved; each PASSES on base): 1-6 (4), 1-7 (5), 3-1 (5). 1-1 passes after the drop | lists/ |
| the 142 CI files that read the route, on b87834be0 | ended 3:03 PM: `# tests 1184` over 3 chunks, 1180 pass, 3 fail. libstage 308 (3-1's list, a level job). padRide.test:90 and hopJudged.test:681: both PASS on base and with the block rule off (two-*.txt); the block rule moves them, see Found | head-ci-chunk*.txt |

## Found, not mine (for the lead)
- **LEVEL JOBS: lists the fix moves.** Each PASSES on base 0597afad6 and sits at or near the minimum of 100, so each needs new seeds:
  - 1-6: 4 of 100 (19, 35, 38, 40; replay).
  - 1-7: 5 of 100 (8, 23, 37, 53, 80; four over the quiet line at 4.6-4.7 s).
  - 3-1: 5 of 102 (20, 47, 53, 72 over the quiet line at 4.6-5.6 s; 70 replay). libstage 308 also wants seed 2, now clean, on it.
- **Why these lists move, traced and flown** (probeUnder-*.txt; 0 of 60-102 flights a setting land under the ledge): the old route
  read their rolls under the quiet line only by crediting drops through his own ledge (3-1 rolls 2 and 66379; 1-1 seed 33825's roll
  34137344).
- **Two bot plants the block rule moves (RULING NEEDED):** padRide.test:90 (2-2 child Normal, its planted seeds 1, 4, 6, 15, 19, 20, 39: seed 4 now loses 5 lives with waitRise on or off) and hopJudged.test:681 (2-1 child Normal seed 20: the toy no longer meets its landing on a log). In both, without the rule the bots' route GLIDES through a 260 px log 55 px over the floor (2-2 seed 4 at x 5630-5890; 2-1 seed 20 at x 6434-6694; botroute-*.txt), the shape flown 0/124-133 a setting (probeBlock.txt, probeHump.txt). With it they hop onto the log and walk it. So the plants rested on a move the game does not allow; each should be re-found by property, as #5 and 212 were.
- **A phantom "glide" remains:** a side move the check links but no jump confirms, on a stage where the leaf is not held (1-1 roll
  34137344 at x 1986). It is not proven impossible (a double jump may cover it), so it was not changed: a flight would settle it.
- **humpClear's known gap:** humps 120 px high and 130-183 px across still read as clearable (no flight got over them).
- **The meter refuses** 3-2..3-9, 4-1, 4-2 and 4-6 on base (unpriced pieces). 1-4's route is 'failed' on base. Both inherited.

## My slips (named plainly)
- **Times not read from the clock:** checkpoint (a)'s "9:56" and the plan's first "10:45".
- **A wrong path:** I first said castBots does not read the route, having traced tools/engine/castBots.ts, a file that does not exist.
  Caught and measured.
- **A test red of my own making:** a scratch print-all patch changed the FAIL wording seedlist.test 259 checks. It passes without it.
- **The probe on a mid-write tree:** I ran the 3-1 probe in the branch tree while the 1-1 drop was writing it; it crashed and I re-ran
  it in the clean tree.
- **Three parts started on base:** a worktree switch to the head aborted on untracked files after its reset, so three 3-1 parts started
  on base code. Stopped within seconds and relaunched on the head.
- **One commit, as ruled, not kept:** the stop hook required the 1-1 drop + re-record committed at 12:19, so the pins followed in their
  own commit.
- **Three pushes without [skip ci]:** 7f505923e, 19741da2a, 565dac5a2. Every push since carries it.

## Learned
- Fly a rule before you write it. The meter's hump rule ("a jump over it always comes down on it") is wrong for narrow humps: flights
  clear a 51 px hump up to 200 px across.
- When a list moves, read the SAME roll with both routes first. Here they agreed; the search's path was what parted, and the roll where
  it parted was the one to trace and fly.

## Hours
Plan 9:47-10:55 AM ET (1 h 08). Job 2 11:00 AM to the 4:00 PM report.
