# ENG-DARKW (R-165.597, R-165.601; for 3-1 READY R6): box 6, branch t-eng-dark597 from 329b1672 (R-165.603 frozen)

## EXACT NEXT STEP (stamped Sat 11-28 4:47 PM ET by `TZ=America/New_York date`; box 6, castBots read past the line)
R-165.601 DONE both halves (darkRims' light; the bot's give-up on a woken light), each RED on 329b1672, GREEN, planted; lock 102/102;
lay x40 identical; dark set 80/80; castBots x40 base vs head: 358 of 360 rows byte-identical, the 2 moved are exactly the base
give-ups (below). NEXT: R-165.597 (plan below), then castBots again, D168 vs the landing base, FREEZE, hash to '@parent'.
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
- R-165.601 toy (dark.test.ts:399-421, onDarkToy): deepDrop's 560 px drop (its own light 1153,1347 at the stop's reach, over the
  landing) + a neighbour's sleeping light 1153,1397 nearer it, past every stop on the rim's piece. RED on 329b1672 at dark.test.ts:418
  ("its own at 1153,1347 ... (got 1153,1397)"; pass 0 fail 1 EXIT 1, box6/t601-red-329b1672.txt). FIX dark.ts:199-203 (stopWakes; darkGaps
  :385 uses it) and :221-229 (the nearest covering light; if it sleeps and no stop on the rim's piece facing it wakes it, the nearest
  covering light awake, clocked or woken there; none: the nearest). GREEN pass 1 fail 0 EXIT 0 (t601-fix.txt); the plant = the base run.
- Real rolls 3-1 x40 both on 329b1672: 0 of 80 borrow (p601-329b1672.txt); deepDrop shapes: 12+ (seed 1 rim 1099,927 took 1112,1445).
- Lay and bots' input IDENTICAL base vs fix, 3-1 x40 both: 80 rolls, 7129 lights, 7184 rims, 1524 run-off rims, cmp equal (lay-*.txt).
- The give-ups TRACED (gave-fix.txt, gave2-fix.txt): child Easy 23, 24, 57 give up at box 5's exact times (123.73, 249.67, 206.07 s),
  standing still FACING the rim (23: x 918 f -1 after a step back and the turn; 24: x 134 f 1; 57: x 145 f 1), the light in reach and
  WOKEN at stop + 2.27 / 2.33 / 2.14 s; go needs woke + 1.6 (DARK_AHEAD easy) + 0.4 (stopReact) = stop + ~4.3 s; GLOW_GIVEUP fires at
  stop + 4 s. Class (i), the BOT's, against its own doc (firsttimer.ts:3612: the give-up is for "a light that never wakes"); unlit [] in
  all 3; the toy row reproduces all 3 (rolls 1-6: none). FIX firsttimer.ts:3682-3686: a woken light is waited for (bounded: woke + lead);
  plant noWokeWait (:372-374). darkBots.test.ts:764 GREEN, :772 the plant. RED on 329b1672 at :768 (gaveUp ['the rim at x 876, y 5509
  at 123.73 s']; pass 0 fail 1 EXIT 1, twoke-red-329b1672.txt); head: pass 2 fail 0 EXIT 0 (twoke-fix.txt).
- tsc EXIT 0 (tsc-fix2.txt); generalitycheck PASS, 68 files, 26 literals, 26 known (gen-fix2.txt).

## At the line (4:36 PM ET)
- Lock (D170): base 329b1672 vs head, `lockall --layouts 16 --out` both: 3264 builds of 102 stages each, 0 stages moved (box6/lock-cmp.txt;
  lock-329b1672.json, lock-fix.json; both EXIT 0). 3-1 itself unmoved (R-165.601 moves no roll, above).
- Dark set on the head (both fixes): dark, darkBots, darkHarness, sporeBots, w3HazardAsks, rootLay, rootRow: tests 80, pass 80, fail 0,
  EXIT 0 (box6/tdark-fix2.txt). D168 vs the LANDING base: not yet (603 not landed; the lead sends the hash).
- castBots 3-1 1-40 both settings, all five bots, 329b1672 vs head (rows-*.jsonl, cast-*.txt, cast-counts.txt, rowcmp.txt; both EXIT 0):
  base 360 rows, pass 58, shrine 360, rescues 737, unlit 0, gaveUp 2; head the same but gaveUp 0. Rows: 358 same, 2 moved, both class (i)
  intended: child Easy 23 (t 245.4 -> 245.7 s) and 24 (294.1 -> 294.4 s), each the base give-up now waited out ~0.3 s, same end, rescues.
- R-165.597: NOT done (code not started): cut for scope inside the box, plan above. No FREEZE yet: the head freezes once R-165.597 is in,
  or as it stands if the lead rules R-165.601 lands alone (its castBots, lock and dark set above are then its freeze proof).

## Learned (box 6)
- A give-up in the dark record is a fairness LEAD only after the wake time is read: all 3 were the bot's own clock (woke + lead past
  GLOW_GIVEUP), not the piece. Proposed rule-28 note: a glow give-up's trace prints glowWake's time, the stop's start and the lead first.
- A bot toy is built where the decision is made (tr/s597.mts placed him and read the wrong press, 800 px out): it names the press it
  plants (x from the rim, kind, d2) and asserts that press happened before the outcome.
- Lessons: D15/D19 (generality PASS), D40 (on 603's frozen head), D59 (castBots waited for), D168 (pending the landing base), D170 (lock), rule 28.

## Box 5 (full text at 53ecf26e on t-eng-darkw-wip): the landing 47b7953e; R-165.603's D168 set 77/77; the six one-rescue fails class
   (ii); the three glow give-ups (child Easy 23/24/57) are run-off rims whose light a stop FACING the rim reaches (R-165.601's lead).
