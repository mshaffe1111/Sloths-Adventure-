# ENG-BOTS31-d: the walk-off carry (R-165.643): toy RED 15/21 -> GREEN 21/21; life runs and importer tests RUNNING; NOT frozen

EXACT NEXT STEP (stamped Mon 11/30 1:29 PM ET): read the late counts on t-eng-bots31-d-late: (a) the importer tests (castBots.test,
darkBots, firsttimer.test, firstTimerBot, concurrency 1) on 4120cc750; (b) the 24 Normal life runs AFTER on 4120cc750's bot (scratch
tree3 = a406a4462 + a605804ff merged by hash, b104fb03f, + this branch's firsttimer.ts and castBots.ts: box c's tree2 recipe;
run with GEN2_DRAFT=3-1, the header must read 'the floor 100 s (... a climb ...)'), against
box c's AFTER on 66929f56e (lives 27: child 3, middle 8, expert 16; all on #20 but middle seed 38's #39). If (a) is all green and (b)
shows no new stall and fewer #20 lives: causes C, B, A and the dip label (TAIL-31-e §3), toy first each, in that order; then x40 both
settings; tierBots before any freeze (w1Pits lays hurt floors in world 1, so 1-1's replay may move). If (a) has a red: that first.

Branch t-eng-bots31 from 7e0620c3b (by hash, as briefed). Commits: 321f2c3d0 (the fix and the toy, 3/21 red), 770b280b5 (report at
3/21; drops one stale comment line), 4120cc750 (the late-press fix: GREEN 21/21), this report.

## 1. The toy (castBots.test.ts:564), shapes from expert seed 1's s5 (y 2602 -> 500)
Storey ledge 60-359 @149 -> turn vine 379 (149-322) -> catch #73 291-471 @322 -> bank #17 359-581 @500, bed #20 581-677 (hurt), #18
677-881, bed 881-978, 978-1176, 1176-1280, the wall at 1280, turn vine 1202 down to the floor @1017; both shelves @376 as the lay's.
7 bots x 3 thumbs; fail = stood on a bed, lost a life, or never down to the floor.
- First build started him ON the catch: the walk-off came inside KID's and the child's first look (FirstTimer.look 1.2 s,
  firsttimer.ts:3110 "takes nothing in yet"), which the lay never gives. Rebuilt: he comes down the turn vine first, as on the lay.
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
- WHY steer, not let go (the brief said 'lets go'): the game's controls keep his speed when the thumb leaves (physics.ts airStep,
  refined: only Down or a steer back brakes). Traced: let go at x 491, vx held 268 to the landing at 583. A person pulls back.
- airLet (:1429, :4887): a coast he means arms his late lift-off once, as glowStop does (KID/ADULT re-arm every frame, R-165.59).
- carrySet (:3232-3235): the just-landed beat (0.1 s, steering on blind; bank #17 is 222 px, over the 220 px small-pad cut) is still.
- carryHop: the next jump (the bed's) is held as one that needs it (startJump `needs`, :4935-4939), and edgePlan's 'late' becomes 'stand' (:4787).
- Only a hurt piece past the lip triggers any of it (box c's own red: nothing under is the wall band). No hurt piece, no change.

## 3. Polish check / gates
No drawing, screen or stage changed (bot only). tsc EXIT 0. Full unit suite, tierBots and 1-1 seedlist NOT run: w1Pits lays hurt
floors in world 1, so 1-1's calibration replay MAY move; tierBots must run before any freeze (BOTS.md).

## Learned
- Read the controls before writing 'let go': on refined controls a let-go coasts (physics.ts:207). Three probes were spent on it.
- A toy must start him where the lay does: a start inside FirstTimer.look tests the stage's opening, not the shape.
- The bed-side pieces chain: landing short exposed the standing hop's hold and the kept 'late' edge draw, both met only there. Run
  every bot of a toy after each step: the Easy bots went from clear to red on the steer-back alone.
- MY OWN MISS (caught, no count used): the first life run went out without GEN2_DRAFT=3-1 (box c's REPORT names the tree, not the
  env; TAIL-31-e's names both). Its header read 'the floor 120 s' and 'lives 28 (water 28)': not the tower. Stopped, rerun with it.
Method update (methods/stage-fix.md, proposed): every scratch-tree recipe names its env (GEN2_DRAFT) with the tree, and the run's
header line is checked against the BEFORE's before a count is read. Also: a bot toy's first action must come after every bot's `look`; assert it in downArena.
Lessons applied: D15, D59, D151, D170 (my own red found by the toy, named), CI #93 (no green claimed without its counts line).
