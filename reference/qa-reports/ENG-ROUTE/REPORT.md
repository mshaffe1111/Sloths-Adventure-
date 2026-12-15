# ENG-ROUTE job 2 REPORT: the route takes only the ways the game allows (validate.test.ts 40-43 and two exposed faults)
**STATE:** IN PROGRESS. Branch t-eng-route2, from 0597afad6. The plan (PLAN.md) was ruled at 10:58 AM ET; job 2 started at 11:00 AM ET.
Budget 3 h, hard stop 4:00 PM ET. Nothing lands until 4-1 and 4-2 ship; the merge, the list drop and the recalibration are ruled then.

## What changed (file:line on the head)
- tools/inspect/route.ts:
  - :279-290 (landsOf, vineLandsOf) and :331. The fall sweep runs on EVERY stage. Each ledge's falls are worked out the first time the
    search leaves it, so a ledge the search never reaches costs nothing (the trial swept every ledge: up to 6.5x slower).
  - :708. A link down onto still wood is a move only where the fall lands (engine.ts onFloor 3211-3233; climbing a trunk down is the
    one pass, 3216).
  - :722-732. A side move down lands where the fall off that end can: on ground in between, or past its far end (test 41, flown).
  - :790. A leap off a climbing vine is a move only where it lands.
  - :120 merged, used at :245. The sweep's spans are merged: on 4-6 they doubled storey by storey and overflowed the stack.
  - :657 humpClear and :667 overBlock, applied at :734. A body block across the way that his best arc cannot clear is landed on, never
    passed. Flown: probeBlock.txt, probeHump.txt.
  - DOWN. The way-down clock (the capped fall, a hop's own fall) stays on laid towers only; every other stage keeps its clock (PLAN §5).
- tools/inspect/beats.ts:155-165: rotten wood that goes before a run gets across it is a hop (engine.ts:3272 / 3411, PHYS.maxRun).
- tools/validate/validate.test.ts:
  - 40-43 restated, each citing its engine line. 41 as ruled: "never lands under ground in between: on it or past its far end", with
    flight41-normal.txt and flight41-easy.txt as its proof. 42 on deepFall as ruled (w4Play.ts:256-258, levelCheck.ts:725).
  - Two new tests: the body block (2-2's log), and the span merge (every ledge of 4-6).
- reference/specs/sims/probe41.ts, probeBlock.ts and probeHump.ts: the flights, re-flyable.
- CI (not yet committed: it waits on the whole validate.test.ts going green on the head): validate.test.ts comes off
  src/game/ciTests.known.json and goes onto the suite line of deploy.yml and candidate.yml. ciTests.test 4/4 with it.

## Proof (counts lines; logs in this folder)
| bar item | counts line | log |
|---|---|---|
| the 6 route/beats tests GREEN on the head | `# pass 6 # fail 0` | j2-route-tests-green.txt |
| every restated or new test RED with its fault planted, one at a time | 40: 3 red (1, 2, 3); 41: 1; 42 (the check's deepFall off): 1; block: 1; merge: 1 (the 4-6 sweep alone: 'Maximum call stack size exceeded'); 43: 1 | j2-plants.txt |
| flights | 41: past the middle ledge at 825-880, both settings; the 2-2 log: 0/133 per setting; humps: never "no" where a flight got over | flight41-*.txt, probeBlock.txt, probeHump.txt |
| tsc | EXIT 0 | (run in the main tree) |
| generality, knowncheck | PASS, PASS | j2-generality.txt, j2-knowncheck.txt |
| the 20 test files that import route.ts or beats.ts (whole files) | `# tests 198 # pass 198 # fail 0`, EXIT 0 on 6029d198b (route code the same on the head) | j2-direct-6029d198b.txt |
| ciTests.test with validate.test.ts on CI's line, off the known list | `# pass 4 # fail 0` | j2-citests.txt |
| a drop deeper than the stage's deepFall (42's meaning, route-wide) | 4-7, the only stage with one: 0 of 173 moves deeper, both settings | j2-deepfall-stages.txt |
| what the build moves (probe on the head vs base 0597afad6, the same layouts) | as the trial to 0.2 s everywhere, plus 2-4 +0..+1.7 s (quiet 3.4 -> 3.6, under 4) from the block rule; 4-6's route works (199.6 = base) | build-vs-base-lists.md, build-vs-base-direct.md |
| tierBots on the head | 29 of 200 calibration runs move (trial 27; base 9/9) | build-tierbots.txt |
| 1-1's list on the head | FAIL on the SAME 22 seeds as the trial (6 over the quiet line) | lists/build-1-1.txt |

## Found, not mine (for the lead)
- **LEVEL JOBS (lists at the minimum of 100; the trial moves them):**
  - 1-6 needs 4 new seeds (19, 35, 38, 40: they no longer replay to their search).
  - 1-7 needs 5 new seeds (8, 23, 37, 53, 80: 4 of them over the quiet line at 4.6-4.7 s).
  - Both lists PASS on base (100 each), so these are moved by the fix.
- **3-1's list** may move: libstage.test 308 says seed 2 of its search range is now clean but not listed. Its list check is running.
- **The meter refuses** 3-2..3-9, 4-1 and 4-2 on base (unpriced pieces: creep, falling rocks, draft). Inherited.
- **1-4's route** is 'failed' on base and trial alike.

## Learned
- Fly a rule before you write it. The meter's hump rule ("a jump over it always comes down on it") is wrong for narrow humps: flights
  clear a 51 px hump up to 200 px across.
- A tracer that answers "no" for a file that does not exist will mislead you. Check the path first.
