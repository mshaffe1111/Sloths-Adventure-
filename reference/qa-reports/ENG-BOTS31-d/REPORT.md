# ENG-BOTS31-d: the walk-off carry (R-165.643): toy RED 15/21 -> GREEN 21/21; Normal lives 27 -> 0; ONE RED OF MY OWN; NOT frozen

EXACT NEXT STEP (stamped Mon 11/30 1:36 PM ET): (0) MY OWN RED: carryToLip (tools/inspect/firsttimer.ts:1959-2005) pushes back in the
first frames of a walk-off while he is still level with the wood he left, and the push carries him back onto its end: middle seed 27
stood on the catch at x 476 y 2452 (5 px past its 471 end, 178 px over #17) until rescued ('a drop of 178 px ahead, the way on is 134 px
down'). Fix: no push back until his feet are under the top of the wood he left by a body height and his x is past its end by half a
body; the spot never within half a body of that end. Toy first: the walk-off toy with the catch's end 20 px short of the bank's lip,
RED (he stands on the catch), then GREEN 21/21, then these 24 runs again. (1) Then causes C, B, A and the dip label (TAIL-31-e §3), toy
first each: with no lives on #20 the bots now reach the later stalls those name ('in a dip', 'the way on is N px down'). (2) x40 both
settings, tierBots, then the freeze. Importer tests on 4120cc750 (castBots.test, darkBots, firsttimer.test, firstTimerBot, concurrency 1):
'# tests 83 # pass 83 # fail 0', EXIT 0 (box c's 82 and the new toy).

## 0. The 24 Normal life runs, castBots' own lines (tree3, GEN2_DRAFT=3-1; header 'the floor 100 s (... a climb, 20 s short)')
BEFORE = box c's AFTER on 66929f56e (t-eng-bots31-c-late); AFTER = 4120cc750's bot; rows and .out files in this folder.

| bot | PASS | lives | rescues (from the fail lines) | stall spots | time median |
|---|---|---|---|---|---|
| child (5) | 1/5 -> 1/5 | 3 -> 0 | 10 -> 10 | 14 -> 14 | 397.2 -> 314.4 s |
| middle (6) | 0/6 -> 0/6 | 8 -> 0 | 24 -> 18 | 21 -> 22 | - -> - |
| expert (13) | 1/13 -> 1/13 | 16 -> 0 | 41 -> 33 | 39 -> 40 | 355 -> 216.7 s |
| total | 2/24 -> 2/24 | 27 -> 0 | 75 -> 61 | 74 -> 76 | |

By seed, rescues went UP on two only: child 1 (1 -> 2: new spot #43 374-615@6641 'fell back down from here 8 times') and middle 2
(1 -> 2: new spot #134 395-575@6594 'the way on is 121 px down'); neither traced to the frame yet. Spots: 18 new, 19 gone; the new ones
lie mostly further down the tower (no life on #20 resets him). Of them, ONE is my change, traced from its row: middle seed 27 (above).
Branch t-eng-bots31 from 7e0620c3b. Commits: 321f2c3d0 (fix + toy, 3/21), 770b280b5 (report), 4120cc750 (GREEN 21/21), this report.

## 1. The toy (castBots.test.ts:564), shapes from expert seed 1's s5 (y 2602 -> 500)
Storey @149 -> turn vine 379 -> catch #73 291-471 @322 -> bank #17 359-581 @500, bed #20 581-677, then the cause-L toy's lay; 7 bots x 3.
- Started ON the catch, the walk-off fell inside the bots' first look (firsttimer.ts:3110, 1.2 s): rebuilt down the turn vine, as the lay.
COUNTS: RED on 7e0620c3b: '15/21 on a thorn bed' (ADULT, CHILD, CHILD easy, MIDDLE, EXPERT; KID easy and MIDDLE easy clear).
On 321f2c3d0: 3/21 (CHILD easy 1-3). On 4120cc750: GREEN 21/21 ('# pass 1 # fail 0', the toy alone). My own red on the way, fixed: the steer-back alone took MIDDLE easy and CHILD easy INTO the bed
(they had run across before): stopped 35 px short, his standing hop drew a tap's hold (startJump's `needs` look, edge.aim + 100 ahead,
read #18 past the bed as floor), fixed by `carried` (firsttimer.ts:4935-4939). CHILD easy then: its thumb reverses latest, it landed
13 px from the lip at a stand and took its drawn late press (lateShare 0.25) off the lip after coyote time, into the bed; fixed in
edgePlan: after a steered-short landing a 'late' draw is a stand (a late press is one made moving; he is standing).
## 2. The fix (tools/inspect/firsttimer.ts)
- carryToLip (:1959): in the air off a walk-off, if his carry lands on a hurt piece, or on wood within his edgeAim of a lip with a
  hurt piece past it, he steers (steerToLand, :3100) to come down on that wood edgeAim + 30 px short of the lip, never behind his
  take-off, within his push back's reach; read once per fall (latched: re-read as he slowed, it came out short and he steered on).
- WHY steer, not let go (the brief's word): on the game's controls a let-go keeps his speed (physics.ts:207; traced: let go at x 491,
  vx held 268 to 583); only Down or a steer back brakes. A person pulls back.
- airLet (:1429, :4887): a coast he means arms his late lift-off once, as glowStop does (KID/ADULT re-arm every frame, R-165.59).
- carrySet (:3232-3235): the just-landed beat (0.1 s, steering on blind; bank #17 is 222 px, over the 220 px small-pad cut) is still.
- carryHop: the next jump (the bed's) is held as one that needs it (startJump `needs`, :4935-4939), and edgePlan's 'late' becomes 'stand' (:4787).
- Only a hurt piece past the lip triggers any of it (box c's own red: nothing under is the wall band).
## 3. Polish check / gates
Bot only: no drawing, screen or stage changed. tsc EXIT 0; importer tests 83/83. Full suite, tierBots, 1-1 seedlist NOT run (w1Pits
lays hurt floors in world 1: 1-1's calibration replay MAY move; tierBots before any freeze).
## Learned
- Read the controls before writing 'let go': on refined controls a let-go coasts (physics.ts:207). Three probes were spent on it.
- A toy must start him where the lay does: a start inside FirstTimer.look tests the stage's opening, not the shape.
- Landing short exposed the standing hop's hold and the kept 'late' draw; run every bot after each step (Easy went clear -> red).
- A push back has to wait until he is clear of the wood he left, or it puts him back on it (middle seed 27).
- MY OWN MISS (caught by its header, no count used): the first life run went without GEN2_DRAFT=3-1 ('the floor 120 s', water lives).
Method update (methods/stage-fix.md, proposed): every scratch-tree recipe names its env (GEN2_DRAFT) with the tree, and the run's
header line is checked against the BEFORE's before a count is read. Also: a bot toy's first action must come after every bot's `look`; assert it in downArena.
Lessons applied: D15, D59, D151, D170 (my own red found by the toy, named), CI #93 (no green claimed without its counts line).
