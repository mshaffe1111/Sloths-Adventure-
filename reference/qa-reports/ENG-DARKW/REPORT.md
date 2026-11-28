# ENG-DARKW (R-165.597, R-165.601; for 3-1 READY R6): box 6, branch t-eng-dark597 from 329b1672 (R-165.603 frozen)

## EXACT NEXT STEP (stamped Sat 11-28 4:22 PM ET by `TZ=America/New_York date`; box 6; see "At the line" for the final state)
R-165.601: DONE to step 2 (toy RED on 329b1672, fix, GREEN, plant = the base run). OPEN: (a) read box6/tdark-fix.txt (dark +
darkBots + darkHarness on the fix: 0 fail needed); (b) the lock: base box6/lock-329b1672.json vs fix box6/lock-fix.json (both
`lockall --layouts 16 --out`); compare with `npx tsx tools/engine/lockall.ts --layouts 16 --intended 3-1 --check box6/lock-329b1672.json`
on the fix tree, or diff the two JSONs: expect 0 stages moved (lay identical, below); (c) castBots 3-1 1-40 both settings all five
bots, base vs fix, AFTER R-165.597 is in (one run for both fixes; for 601 alone the bots' input is proven identical below).
R-165.597 (not started in code; box 6's search tr/s597.mts measured the wrong press and was stopped): 1. the toy, RED on 329b1672:
box 3's geometry (middle Easy 13 on f6c18672: a double pressed x 278 toward the rim at x 70, y 3975) rebuilt as a SHAPE toy on the
toy row (darkBots.test.ts:39's pattern: placeAt the middle on Easy at a hop rim's piece, running, the rim's light asleep; force the
two-press jump through his own draws, never a stub), red = r.dark.unlit non-empty. 2. the fix in firsttimer.ts startJump (:4513):
judge AFTER every draw (the `this.jump = {...}` literal draws dblAt), so an unheld jump's stream is bit for bit the same: fly the
planned flight (takeOffStep, then airStep on his steer, hold while t < hold, the second press at d2 as engine.ts:2681 secondJumpV with
doubleV x Easy's ASSIST.doubleJump x drowsy x dragJump; first vy as engine.ts:7365), both ends of each later draw (the second press's
hold :2829, a non-tier double's dblAt range); going over = past r.x in r.dir before coming down on r.piece (RimWatch.step,
dark.ts ~:600); if it goes over and glowGo fails: undo the jump (climbJump, climbToX, edge, lateArmed, wheelHop, aimedDrop, nextStop,
snapHop/bonkHop/bonkHops, lianaHop, pending, this.jump) and set glowStop as glowJump does. Plant: the flight check off -> RED.
ALSO OPEN (601's second half, not started): trace box 5's give-ups (child Easy 23 rim x 876 y 5509 at 123.7 s; Easy 24 rim x 208 y 9805
at 249.7 s; Easy 57 rim x 210 y 9244): his facing and stillness in the 4 s before each (glowWait's turn, GLOW_REACH.back 260); fix
general if it is the bot's or the piece's, else name it with its proof. Then the D168 set vs the landing base (dark.ts + dark.test.ts
+ firsttimer.ts and every importer), frozen, 0 fail; FREEZE; hash to '@parent'.

## Done-items (box 6)
- R-165.601 toy (dark.test.ts:399-421, onDarkToy): deepDrop's 560 px drop (its own light 1153,1347 hangs at the stop's reach, over
  the landing, woken by a stop on its piece) + a neighbour's sleeping light 1153,1397 nearer the landing, past every stop on the rim's
  piece. RED on 329b1672 at dark.test.ts:418 ("the rim's light: its own at 1153,1347 ... (got 1153,1397)"): pass 0 fail 1 EXIT 1
  (box6/t601-red-329b1672.txt). FIX dark.ts:199-203 (stopWakes, darkGaps' own scan moved into it, :385) and :221-229 (darkRims: the
  nearest covering light; if it sleeps and no stop on the rim's piece facing it wakes it, the nearest covering light that is awake,
  clocked or woken there; none: the nearest, as before). GREEN: pass 1 fail 0 EXIT 0 (box6/t601-fix.txt). The plant bites: the same
  test on the base's darkRims is the red above (the fix is the only src change).
- Real rolls: 3-1 x40 both settings on 329b1672: 0 of 80 rolls have a rim whose light is borrowed (box6/p601-329b1672.txt, tr/p601.mts);
  deepDrop SHAPES (rolls 1-10, drops 400-608): 12+ borrow cases, e.g. seed 1 rim 1099,927 took 1112,1445 (99 px) over 1153,1347.
- The lay and the bots' input: every dark light (x y r sleep id), every darkRims rim's light and every runOffRims rim's light, 3-1 x40
  both settings, base vs fix (box6/lay-329b1672.txt, lay-fix.txt, tr/lay.mts): see "At the line".
- tsc EXIT 0 (box6/tsc-fix.txt); generalitycheck PASS, 68 files, 26 literals, 26 known (box6/gen-fix.txt).

## At the line
(filled at hand-over)

## Learned (box 6)
- A toy for a bot decision is built where the decision is made, not searched for by placing him and waiting: the placed bot re-plans
  and the first press seen is not the one judged (tr/s597.mts caught presses 800 px out). Proposed rule-28 note: a bot toy names the
  press it plants (x from the rim, kind, d2) and asserts it happened before asserting the outcome.
- Lessons applied: D15/D19 (no stage literal in engine: generality PASS), D40 (built on 603's frozen head, nothing patched that 603
  replaces), D168 (set below), D170 (lock), rule 28 (castBots after both fixes), D59 (runs named UNRUN at hand-over).

## Box 5 (full text at 53ecf26e on t-eng-darkw-wip): the landing 47b7953e; R-165.603's D168 set 77/77; the six one-rescue fails class
   (ii); the three glow give-ups (child Easy 23/24/57) are run-off rims whose light a stop FACING the rim reaches (R-165.601's lead).
