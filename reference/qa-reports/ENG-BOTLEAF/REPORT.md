# ENG-BOTLEAF: the bots walk off a step when they know the leaf

Base origin/release-0.10.15 352618675240e129b6b23dd79f7c440083bfc6b1. Branch t-eng-botleaf. Head 35b20f5bd1e0194ea37a6f9172b206d8a9c80bd8.
Started 12:17 PM ET (clock). Bot only (tools/inspect/firsttimer.ts); no stage layout, no words, no game engine touched.

## The cause (CHECKED, frame trace, 4-5 adult Normal seed 1 on base)
The steps are 380 px (plat 11 y 2320 to plat 12 y 2700 at x 9500) and 400 px (plat 12 to plat 13 y 3100 at x 9800); "143 px down" is the
route's next point partway down the wall. firsttimer.ts walked-off air branch (base :4546) wanted the leaf because overDeep (>= 180 px) was
true the frame he left the lip; the thumb layer (:8311) pressed for it 0.07 s off the lip, inside the engine's coyote time, so the press was a
full jump UP; the leaf opened, he glided out to x 9676, steered back for the route's line at x 9500, glided back to the wall and grabbed the
ledge he had left. Again until the rescue. The lead's coyote guard alone (no leaf press in coyote time) was tried: not enough
("middle normal PASS 0/4", "expert normal PASS 0/4"): past coyote the press is his air jump (the double), and the leaf still carries him
back to the ledge (middle Normal seed 1: press at 75.07 s, back on plat 11 at 75.60 s). Dropped, with the lead's OK.

## What changed
- `SKILLS.leafStepOff` (firsttimer.ts:1255 doc, :4558-4559, `fallsOntoWay` :8409-8423, `LEAF_STEP` :1688): walked off a ledge (no late press,
  not in a lift), when the nearest floor under him carries the route's next points (within 400 px along x), the leaf is not wanted: he falls
  onto it. A gap's pit floor is not on the route, so a gap crossing keeps the leaf.
- `SKILLS.diveStand` (firsttimer.ts:1261 doc, :8526-8535), the lead's "wait at the lip" (12:52 PM): in the dive pass, while her wake is not
  blowing long enough to carry him, he walks on to the lip (end <= DIVE_SKILL.edge, look ahead still clear of her line) and waits there.
  Needed because leafStepOff moved 4-6's timing onto two dive-wait faults that were already there: middle Normal seed 3 stood 256 px back
  where a 5.4 s blow first seen at 5.367 s was never the 5.37 s he needed (rescue x 16444); child Normal seed 7 lost each blow to his walk
  35 px at a time (rescue x 18052).
- Tests (firsttimer.test.ts:607, :646): the two steps as a toy (380/400 px, a 300 px floor between, leaf and grab known), and the dive wait
  read at 256/100/80 px from the lip.

## Proof table (logs in reference/qa-reports/ENG-BOTLEAF/logs/)
| Bar item | Counts line | Log |
|---|---|---|
| Step test red on base code | "ADULT/normal: down both steps ... (at 932,600, stuck [{"x":1006,... "the way on is 143 px down"...}])" fail 1 | run in base worktree, base 352618675 + test file |
| Step test green on head, plant red | firsttimer.test.ts at 35b20f5: "# pass 27 # fail 0" (plant asserted inside the test) | touched-dive-35b20f5.txt |
| Dive test | green on head ("# pass 2" for both new tests); on base code `diveStep` returns {} at 256 px back (the RED assert's behaviour) | same |
| 4-5 seeds 1-12 both, every tier | base: "adult normal PASS 0/12 ... middle normal PASS 0/12 ... expert normal PASS 0/12"; head 35b20f5: every row "PASS 12/12", 0 rescues | cast-base-4-5.txt, cast-head-4-5.txt |
| 4-6 seeds 1-12 both, every tier | base every row 12/12; head every row 12/12, 0 rescues; "under the floor 0" (floor 100 s) | cast-*-4-6.txt |
| 4-6 child Normal seeds 13-40 | base "PASS 28/28"; head "PASS 28/28" | cast-*-4-6-child13-40.txt |
| 4-6 time moves (rows) | seeds 1-12: "runs 108; time moved 108; faster 106, slower 2"; child Normal -72.1 to -158.7 s (median -113.8); expert -0.1 to -64.5 (median -40.1); middle Normal -4.5 to -65.7 (median -37.8); middle Easy +1.0 to -24.6 (median -4.1); child Easy -2.2 to -46.3; kid/adult -0.6 to -1.2 (adult Normal one at -26.5). Child 13-40: 28 moved, all faster, -47.3 to -174.6 (median -117.2). Fastest head run 129.9 s | *.rows.jsonl, moves.py |
| 4-2 (the other wake stage) | base and head every row 12/12; medians identical but child Normal 382 -> 386.6 s, child Easy 280.1 -> 270.9 s | cast-*-4-2.txt |
| 4-1, 4-4 | identical, every row 12/12 | cast-*-4-1/4-4 |
| 4-3 | base "kid easy 4/12, adult 0/12 both, child 0/12 both, middle 0/12 both, expert 0/12" -> head every row 12/12 (the same fault) | cast-*-4-3 |
| 4-7, 4-8, 4-9, 4-10, 4-D | 0/12 every row on base and head alike | cast-* |
| 8-6..8-10 (taught the leaf on 8-6) | 8-6, 8-9, 8-10 identical; 8-7 two rows +1 (child easy 0->1, middle normal 4->5); 8-8 four rows up (kid easy 0->1, adult easy 6->8, middle easy 3->4). None worse | cast-*-8-* |
| Touched set (the 56 test files that import firsttimer.ts directly, each in its own process) | at af57e092e all 56: 53 green (tierBots "# pass 9 # fail 0", castBots 30/0, firsttimer 26/0), 3 red, all INHERITED (same on base 352618675): offWay test 5 (base also fails test 1, green on head), stillSpot test 3, hopJudged test 36. Re-run at 0b807fe15 (29 files, same 2 of those reds) and the four dive-related files at 35b20f5: firsttimer "# pass 27 # fail 0", eagleGlance 9/0, stillSpot 4/1 (inherited), chaseBots 20/0 | touched-set-af57e092e.txt, touched-set-0b807fe15.txt, touched-dive-35b20f5.txt |
| lockall --layouts 16 --check (record on base 352618675) | at 35b20f5 (first line names it): "lock: 102/102 stages unchanged" EXIT 0; also at 0b807fe15 the same | lock-check-35b20f5.txt, lock-check-0b807fe15.txt |
| tsc | EXIT 0; generalitycheck PASS (26 literals, 26 known) | tsc.txt |

Notes: the 4-3..4-10/4-D/8-x head runs are at af57e092e (leafStepOff only); the later commits only change diveStep, which runs only on a
stage with a dive piece (of these, only 4-6 has one: pieces listed per stage), so those runs stand for the head.

## Found, not mine
- 4-7, 4-8, 4-9, 4-10, 4-D fail every bot on base (0/12 most rows); 8-7..8-9 mostly fail on base. Not the leaf.
- Inherited test reds: offWay.test.ts test 5, stillSpot.test.ts test 3, hopJudged.test.ts test 36.
- The brief's "141-143 px" is the route's next point, not the step: the steps are 380 and 400 px.

## Learned
- A leaf the bot wants over a plain step is pressed as a jump (in coyote) or as the double (after): either lifts him back to the lip. Ask
  "is the floor under him the way on?" before wanting the leaf at all.
- A fix that changes timing on a dive stage moves every wait: check the dive pass's waits, not just the fault you came for.

## Hours and cost
12:17 PM to 1:22 PM ET (clock), 1 h 5 min. Cost: get_session gives none for this session.
