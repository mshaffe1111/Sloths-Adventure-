# ENG-BOTS31-d: the walk-off carry (R-165.643): toy RED 15/21 -> 3/21; NOT green, NOT frozen

EXACT NEXT STEP (stamped Mon 11/30 1:26 PM ET): the toy 'walking off a shelf at a run ...' (tools/inspect/castBots.test.ts:564) is RED
3/21 on 321f2c3d0: CHILD easy, thumbs 1-3. Next box: (0) the third shape, CHILD easy: his thumb reverses latest (travel lag), so he
lands at 566 still at vx 181, stops 13 px from #17's lip, then takes his measured late press (FT_CHILD_EASY lateShare 0.25) off the
lip; the press comes after coyote and he drops into the bed (trace below). Fix to try first: after a carryToLip landing, the bed's edge
plan is a stand, never 'late' (a late press is measured on presses made moving; he is standing at the lip). Toy RED (as now), then
GREEN 21/21, then the whole castBots.test file. (1) The 24 life runs, castBots' own lines, BEFORE 66929f56e -> AFTER (D170), NOT run.
(2) Causes C, B, A and the dip label (TAIL-31-e §3), NOT started. (3) x40 and the freeze wait for 0-2.
Importer tests (castBots.test, darkBots, firsttimer.test, firstTimerBot, concurrency 1) on 321f2c3d0: RUNNING at the line, late counts
to t-eng-bots31-d-late. Until they land, nothing here is claimed green but tsc.

Branch t-eng-bots31 from 7e0620c3b (by hash, as briefed). Commits: 321f2c3d0 (the fix and the toy), this report (also drops one
stale comment line, firsttimer.ts:3098; no code change).

## 1. The toy (castBots.test.ts:564), shapes from expert seed 1's s5 (y 2602 -> 500)
Storey ledge 60-359 @149 -> turn vine 379 (149-322) -> catch #73 291-471 @322 -> bank #17 359-581 @500, bed #20 581-677 (hurt), #18
677-881, bed 881-978, 978-1176, 1176-1280, the wall at 1280, turn vine 1202 down to the floor @1017; both shelves @376 as the lay's.
7 bots x 3 thumbs; fail = stood on a bed, lost a life, or never down to the floor.
- First build started him ON the catch: the walk-off came inside KID's and the child's first look (FirstTimer.look 1.2 s,
  firsttimer.ts:3110 "takes nothing in yet"), which the lay never gives. Rebuilt: he comes down the turn vine first, as on the lay.
COUNTS: RED on 7e0620c3b: '15/21 on a thorn bed' (ADULT, CHILD, CHILD easy, MIDDLE, EXPERT; KID easy and MIDDLE easy clear).
On 321f2c3d0: 3/21 (CHILD easy 1-3). My own red on the way, fixed: the steer-back alone took MIDDLE easy and CHILD easy INTO the bed
(they had run across before): stopped 35 px short, his standing hop drew a tap's hold (startJump's `needs` look, edge.aim + 100 ahead,
read #18 past the bed as floor), fixed by `carried` (firsttimer.ts:4931-4935). CHILD easy is still worse than on 7e0620c3b: named, open.

## 2. The fix (tools/inspect/firsttimer.ts)
- carryToLip (:1959): in the air off a walk-off, if his carry lands on a hurt piece, or on wood within his edgeAim of a lip with a
  hurt piece past it, he steers (steerToLand, :3100) to come down on that wood edgeAim + 30 px short of the lip, never behind his
  take-off, within his push back's reach; read once per fall (latched: re-read as he slowed, it came out short and he steered on).
- WHY steer, not let go (the brief said 'lets go'): the game's controls keep his speed when the thumb leaves (physics.ts airStep,
  refined: only Down or a steer back brakes). Traced: let go at x 491, vx held 268 to the landing at 583. A person pulls back.
- airLet (:1429, :4883): a coast he means arms his late lift-off once, as glowStop does (KID/ADULT re-arm every frame, R-165.59).
- carrySet (:3232-3235): the just-landed beat (0.1 s, steering on blind; bank #17 is 222 px, over the 220 px small-pad cut) is still.
- Only a hurt piece past the lip triggers it (box c's own red: nothing under is the wall band). No hurt piece, no change.

## 3. Polish check / gates
No drawing, screen or stage changed (bot only). tsc EXIT 0. Full unit suite, tierBots and 1-1 seedlist NOT run: w1Pits lays hurt
floors in world 1, so 1-1's calibration replay MAY move; tierBots must run before any freeze (BOTS.md).

## Learned
- Read the controls before writing 'let go': on refined controls a let-go coasts (physics.ts:207). Three probes were spent on it.
- A toy must start him where the lay does: a start inside FirstTimer.look tests the stage's opening, not the shape.
- The bed-side pieces chain: landing short exposes the standing hop and the late press, both met only near a hurt lip.
Method update (methods/stage-fix.md, proposed): a bot toy's first action must come after every bot's `look`; assert it in downArena.
Lessons applied: D15, D59, D151, D170 (my own red found by the toy, named), CI #93 (no green claimed without its counts line).
