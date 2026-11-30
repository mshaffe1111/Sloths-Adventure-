# ENG-BOTS31-e: box d's own red fixed test-first (toy RED 15/21 -> GREEN 21/21); 24 Normal life runs PASS 2 -> 9, rescues 61 -> 21; NOT frozen

EXACT NEXT STEP (stamped Mon 11/30 2:01 PM ET): (1) Causes C, B, A and the dip label (TAIL-31-e §3 on origin/t-tail-31e 89bb0e09e), toy
first each, in that order. None started. The stalls left in the AFTER rows below are theirs ('the way on is N px down', 'in a dip').
(2) Cause L is still live on the walk-off toys (not mine, NOT FIXED): landed on bank #9001 at 505 (75 px short of its lip), middle walks off
the bank's lip at vx 268 into bed #9002 (my toy, f33: 597,503 -> f43 on 9002). It shows only when the fly start lands him on the bank
at a stand. downEnd/endOf (firsttimer.ts:1929-1956) takes a walk-off onto a hurt piece. Toy: my toy's arena, asserting no hurt after the
bank. (3) x40 both settings, then the freeze. Gates on 638ae3f6a: the importer tests (castBots.test, darkBots,
firsttimer.test, firstTimerBot, --test-concurrency=1) '# tests 84 # pass 84 # fail 0', EXIT 0 (box d's 83 plus my toy). tierBots
'# tests 9 # pass 9 # fail 0', EXIT 0. `seedlist.ts 1-1 --check` 'PASS (161 seeds, each clean on both settings)', EXIT 0, so 1-1 did not move.

## 0. The 24 Normal life runs (tree3 = worktree of origin/t-kit-w3a 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts,
`diff -q` identical; GEN2_DRAFT=3-1; header 'the floor 100 s (... a climb, 20 s short)', the same as BEFORE's)
BEFORE = box d's AFTER rows (ENG-BOTS31-d/after-d-*.jsonl, 4120cc750's bot); AFTER = 638ae3f6a's bot (after-e-*.jsonl/.out here).

| bot | PASS | lives | rescues | stall spots | time median |
|---|---|---|---|---|---|
| child (5) | 1/5 -> 2/5 | 0 -> 0 | 10 -> 4 | 14 -> 5 | 314.4 -> 305.6 s |
| middle (6) | 0/6 -> 0/6 | 0 -> 0 | 18 -> 8 | 22 -> 9 | - -> - |
| expert (13) | 1/13 -> 7/13 | 0 -> 0 | 33 -> 9 | 40 -> 14 | 216.7 -> 165.6 s |
| total | 2/24 -> 9/24 | 0 -> 0 | 61 -> 21 | 76 -> 28 | |

Box d's two untraced new rescues: child 1 now PASS, 0 rescues (#43@6641 gone); middle 2's #134@6594 is gone, 1 rescue left at
#51 736-935@7857 'a drop of 119 px ahead, the way on is 119 px down' (that class is cause B/C's). Not traced to the frame: both are gone.

## 1. The red, traced on the real roll (middle seed 27, tree3, FT_FRAMES)
At 45.10 s he is at catch #70's end (471) at full run. At 45.13 the ground logic lets go (476, vx 172, braking). At 45.17 he walks off
at 478, y 2455, vx 58. At 45.20 carryToLip's push back ({"left":true}) sets him back on #70 at 477, y 2452. That is the engine's landing
catch: engine.ts onFloor, centre within the stand side of the end and feet within 14 px of the top. He then dithers 474/476 until 54.90:
a 9.8 s stand. With the fix he coasts (pad {} at vx 58) and lands on bank #17 at 498, 83 px short of its lip (581). The run is 20 s
faster. It now ends rescued at #62@9535 'in a dip 70 px deep': the dip label's class, reached on a different path once the thumb draws shift.

## 2. The toy (castBots.test.ts, 'he does not push back onto the catch he left, and comes down on the bank')
The walk-off toy's shapes. He starts as the walk-off's first frame, in the air just off the catch's end at vx 58: x 484, or 490 on Easy,
past the frame-1 catch that the arena's 2-2 assist gives Easy at 484. downArena's new `fly` sets that start and records the take-off as
FirstTimerRun.airFrom would. Asserted: never grounded on the catch, and the first landing is on the bank.
COUNTS: RED on e14ea4997's bot: '# pass 0 # fail 1', 15/21 (CHILD, CHILD easy, MIDDLE, MIDDLE easy, EXPERT: back on the catch 1-7
frames; KID and ADULT have no push back). GREEN on 638ae3f6a: '# pass 1 # fail 0', 21/21.
My own toy errors on the way, all caught before any commit:
- a longer catch (to 501) showed a different 20 s stand;
- the stand() start snapped him onto the catch;
- the route's first point on the catch steered every bot back;
- a start with no take-off recorded hid the fix.

## 3. The fix (tools/inspect/firsttimer.ts carryToLip, :1959)
- The wood he left is the piece under his take-off (airFrom). While his feet are within FORGIVE.mantle + 4 of its top, the push back
  waits. That clears both the 14 (+6 assist) px landing catch and the 26 px hoist. He coasts ({}, no airLet) and reads the spot again
  each frame. The read is latched once he is clear, as before.
- The spot is never within LAND_HALF + FORGIVE.landPx of that end.
- Unchanged: no hurt piece past the lip, no steer.

## 4. Polish check / gates
Bot only: no drawing, screen or stage changed. tsc: no output, so no errors. Importer tests 84/84, tierBots 9/9, 1-1 seed list PASS
(the counts lines are at the top).
Not run: the full suite, x40, the freeze shards.

## Learned
- Check the hand-over's diagnosis against the frames before fixing. Box d's cause was right, but the mechanism is the engine's landing
  catch (onFloor), not a carry. The frames gave the real clear distance.
- A fly-start toy must look like a real walk-off's first frame (no stand snap, no route point behind him, airFrom recorded), or it
  tests the arena.
- One frame-level fix moved every bot. Run the life runs after every fix: the numbers show what the toy can't.
Method update (stage-fix.md, proposed): a toy that starts him in the air records the take-off (downArena `fly`).
Lessons applied: D15 (the toy was checked red for the right reason before trusting it), D59 (every background run waited for or named),
D151 (asserted by property: not back on the wood, first down on the bank), D170 (judged on the real stage's 24 runs, not the toy alone),
CI #93 (every number has its counts line).
