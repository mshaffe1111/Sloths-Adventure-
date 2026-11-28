# ENG-DARKW (R-165.597, R-165.601; for 3-1 READY R6): box 6, branch t-eng-dark597 from 329b1672 (R-165.603 frozen)

## EXACT NEXT STEP (stamped Sat 11-28 4:36 PM ET by `TZ=America/New_York date`; box 6, at the line)
R-165.601 DONE both halves (darkRims' light + the bot's give-up on a woken light), each RED on 329b1672, GREEN, planted; lock 102/102;
lay x40 identical; dark set 80/80. RUNNING at the line (started 4:29 PM): castBots 3-1 1-40 both settings all five bots, base
329b1672 (box6/cast-329b1672.txt, rows-329b1672.jsonl) vs head (cast-fix.txt, rows-fix.jsonl). PREDICTED (the change acts only past
GLOW_GIVEUP on a woken light): the moved rows are exactly the base rows with a give-up (box 5: child Easy 23, 24). NEXT: diff the rows;
each moved row traced (rule 28: the rescue spot first); any other moved row is a red to trace before anything else. Then R-165.597.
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
601's second half DONE (below). ALSO OPEN: the D168 set vs the LANDING base once the lead sends t-eng-w3's hash with 603 in it
(merge it by hash; files changed: dark.ts, dark.test.ts, darkBots.test.ts, firsttimer.ts + every importer), frozen, 0 fail; FREEZE.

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
- The lay and the bots' input IDENTICAL: every dark light (x y r sleep id), every darkRims rim's light and every runOffRims rim's
  light, 3-1 x40 both settings, base vs dark.ts fix: 80 rolls, 7129 lights, 7184 rims, 1524 run-off rims, cmp equal, both EXIT 0
  (box6/lay-329b1672.txt, lay-fix.txt, tr/lay.mts). R-165.601 moves no 3-1 roll and no bot input on 3-1.
- R-165.601's give-ups TRACED (box6/gave-fix.txt, gave2-fix.txt; tr/gave.mts, gave2.mts): child Easy 23, 24, 57 reproduce box 5's
  exact give-ups (123.73 s, 249.67 s, 206.07 s). At each give-up he stands still FACING the rim (23: x 918, f -1, the rim's left end
  876, after a step back 879 -> 918 and the turn; 24: x 134, f 1; 57: x 145, f 1), the light is in reach (glowReaches true) and has
  WOKEN: woke at stop + 2.27 / 2.33 / 2.14 s; glowGo needs woke + 1.6 (DARK_AHEAD easy) + 0.4 (stopReact) = stop + ~4.3 s; GLOW_GIVEUP
  fires at stop + 4 s. Not the facing, not the piece: class (i), the BOT's fault, against its own doc (firsttimer.ts:3612 "a light that
  never wakes he waits out GLOW_GIVEUP s"). No unlit crossing in any (unlit []). The toy row (onDarkToy) reproduces all 3; rolls 1-6: none.
  FIX firsttimer.ts:3682-3686: a woken light is waited for until glowGo (bounded: woke + lead); plant flag noWokeWait (:372-374).
  Tests darkBots.test.ts:764 (GREEN) and :772 (the plant, RED-shaped). RED on 329b1672 at :768 (gaveUp ['the rim at x 876, y 5509 at
  123.73 s']; pass 0 fail 1 EXIT 1, box6/twoke-red-329b1672.txt); on the fix both pass 2 fail 0 EXIT 0 (box6/twoke-fix.txt).
- tsc EXIT 0 (box6/tsc-fix2.txt, after both fixes); generalitycheck PASS, 68 files, 26 literals, 26 known (box6/gen-fix2.txt).
- dark + darkBots + darkHarness on the R-165.601 dark.ts fix (before the give-up fix): tests 59, pass 59, fail 0, EXIT 0 (box6/tdark-fix.txt).

## At the line (4:36 PM ET)
- Lock (D170): base 329b1672 vs head, `lockall --layouts 16 --out` both: 3264 builds of 102 stages each, 0 stages moved (box6/lock-cmp.txt;
  lock-329b1672.json, lock-fix.json; both EXIT 0). 3-1 itself unmoved (R-165.601 moves no roll, above).
- Dark set on the head (both fixes): dark, darkBots, darkHarness, sporeBots, w3HazardAsks, rootLay, rootRow: tests 80, pass 80, fail 0,
  EXIT 0 (box6/tdark-fix2.txt). D168 vs the LANDING base: not yet (603 not landed; the lead sends the hash).
- R-165.597: NOT done (code not started): cut for scope inside the box, plan above. No FREEZE yet: the head is not frozen until castBots
  is read and R-165.597 is in, or the lead rules 601 lands alone.

## Learned (box 6)
- A toy for a bot decision is built where the decision is made, not searched for by placing him and waiting: the placed bot re-plans
  and the first press seen is not the one judged (tr/s597.mts caught presses 800 px out). Proposed rule-28 note: a bot toy names the
  press it plants (x from the rim, kind, d2) and asserts it happened before asserting the outcome.
- Lessons applied: D15/D19 (no stage literal in engine: generality PASS), D40 (built on 603's frozen head, nothing patched that 603
  replaces), D168 (set below), D170 (lock), rule 28 (castBots after both fixes), D59 (runs named UNRUN at hand-over).

## Box 5 (full text at 53ecf26e on t-eng-darkw-wip): the landing 47b7953e; R-165.603's D168 set 77/77; the six one-rescue fails class
   (ii); the three glow give-ups (child Easy 23/24/57) are run-off rims whose light a stop FACING the rim reaches (R-165.601's lead).
