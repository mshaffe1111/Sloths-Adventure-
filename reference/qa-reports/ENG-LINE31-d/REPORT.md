# ENG-LINE31-d REPORT (t-eng-line31-d, on origin/t-eng-line31-c 1055e6138): darkBots #18 re-pinned by a hand-built toy; #22 traced; rootBots run (merge-born, e16, untraced). Stamped Wed Dec 2 11:50 AM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line; test files and probes only, nothing in src/ outside the test):
1. DONE: #18 (darkBots.test.ts, the pair now at "landed ahead on the way's own floor: on the toy way down" GREEN and "followed by the
   point over his head" RED) re-pinned by a HAND-BUILT TOY, `aheadToy(noLandAhead)`, replacing ahead26. Assertions unchanged (law 22).
   - the pair alone: '# tests 2 # pass 2 # fail 0' (logs/darkBots-18-toy.txt; 2 expected).
   - the plant on the GREEN (aheadToy(false) -> aheadToy(true) on a temp copy, deleted; nothing committed): '# tests 1 # pass 0
     # fail 1', error 'no climb back up and fall again (["the way on is 480 px up","fell back down from here 8 times"])'
     (logs/darkBots-18-GREEN-PLANTED.txt).
   - tsc: no errors (empty output).
2. DONE: darkBots.test.ts WHOLE on this test file (run on fb3663e2c, the same test file as 92a1064e6 and this head; PID 2154, ended
   11:57 AM ET): '# tests 39 # pass 38 # fail 1' (logs/darkBots-whole-fb3663e2c.txt; 39 expected). The one red is #22 ('not ok 22',
   the walled catch, step 3), the known one; #18's pair passes in the whole file.
3. NOT DONE: #22 (darkBots.test.ts:578, GREEN 'the way down off a walled catch goes off its OPEN end'). TRACED: a PIN THE MERGE MOVED,
   not a defect. Alone on this head: '# tests 1 # pass 0 # fail 1' (logs/darkBots-22-alone.txt). Roll 22 Normal no longer lays the
   walled catch (logs/n22-pieces-head.txt, probe/n22.mts): vine 17 at x 833 now runs 8311-8484 (was to 8384), onto #124 (741-921,
   y 8484) with #205 (921-1081, y 8483) beyond it; the old catch #193 (824-1004, y 8384) is gone, and nothing walls #124's left end
   (log #51, 427-807, is at y 8311, 173 px over it). The route goes off #124's left end, which is open: correct. So the test's shape
   is gone from roll 22. NEXT: re-pin BY SHAPE (D151): search Normal rolls 1-40 of the toy for a vine whose foot stops on a catch
   with one end walled (tower.ts walledEnd: a piece beside that end, within a body's gap, over its top), then assert the route
   leaves by the open end; if no roll has it, hand-build it (aheadToy's way). Its partner :588 (the kid, 'no rescue at the walled
   catch', y 8311-8658) passes but no longer tests a walled catch either: re-pin it with the same shape.
4. NOT DONE (run, not traced): rootBots.test.ts (identical on 4b12008e8 and this head; this head's src = 4b12008e8's). Alone:
   on 0cf2f2622 '# tests 3 # pass 3 # fail 0'; on 4b12008e8 '# tests 3 # pass 1 # fail 2' (logs/rootBots-{0cf2f2622,4b12008e8}.txt).
   So it is NOT the W3 line's pre-merge red: the merge brought it. BOTH reds are ONE roll, Easy 16 ('e16'):
   - :78 'e16 took true crossed true seen 116 hits 0' (the adult, unrushed, is seen 116 frames on that root);
   - :83 'lit off, the rushed creep is unseen' fails with ['e16']: lit OFF he is STILL seen on e16.
   Seen with the light off means the seeing on e16 is not the light, so do NOT re-pin before a trace: it may be a pin that moved
   (main's change laid e16's root/ocelot differently) or a real defect (the ocelot sees him another way). NEXT: play e16 with
   noLit on the head and on 0cf2f2622, print each frame he is seen (who sees, his x, the ocelot's x, lit), and diff the root and
   ocelot pieces of e16 between the two revs; a pin moved -> re-pin by shape (D151); a real defect -> STOP and message '@parent'.

## The toy (#18; darkBots.test.ts, aheadToy)
Roll 26's shape, built on the draft's own engine in the first frame after 0.5 s (wokeToy's way), the middle on Normal roll 1, cap 30:
a run-off piece P (x 200-500, his y), a short piece Q (360-540, 280 under P), the floor F (0-1100, 200 under Q), one trunk from F up
through Q (80 in on Q, as roll 26's trunk at 244 stood on piece 6, 224-460) to 20 px under P. The way: along P, off its end onto Q
walking back under P, off Q's far end onto F, on along F. He is flown off P's end at 200 px/s, over Q onto F.
- Unplanted: lands ahead (aheadRun set), walks F to the way's end; 0 climbs, 0 rescues, stuck only 'nothing in the way the bot can see'.
- Planted (noLandAhead): the point over his head pulls him up the trunk onto P, he runs off P and falls to F again, 3 times in 30 s;
  stuck 'the way on is 480 px up', 'fell back down from here 8 times' (roll 26's own words). Path: logs/aheadtoy-200-200--100-260.txt.
How it was found (probe/aheadtoy.mts `VX GAP TX TOPUP`, with a strict counter added: climbs that start from F, falls back to F):
- sweep1 (trunk top 10 over Q, GAP 200/300, trunk x 370-480): planted climbs from F once, then follows the way off Q, or sticks on Q
  re-grabbing the trunk top (the latched counter reads 27 there, but fromF is 1: NOT the plant's shape; rejected).
- sweep2 (trunk top 150 or 260 over Q): top 260 (to just under P), x 440: fromF 3, fellAgain 3. x 370/480 give 2.
- sweep3: the trunk beside Q (x 310/340) is never climbed: rejected.

## Branch
t-eng-line31-d = origin/t-eng-line31-c 1055e6138 (rebased on the lead's NOT A STOP; c's REPORT/logs only over ddffa62a1) + 92a1064e6
(the toy, probes, sweeps) + this REPORT and its logs.

## Gates run
- tsc: no errors.
- darkBots #18 pair alone: 2/2; plant on the GREEN bites (above). #22 alone: 0/1 (traced, step 3).
- darkBots whole: 39 tests, 38 pass, 1 fail (#22). NOT RUN (box; test file only): the suite shards, tierBots, paintcheck, drawcheck, clipcheck.

## Polish check
No screen changed: one test file (darkBots.test.ts) and this folder. No stills; nothing draws differently.

## Learned
- A latched "has stood on the floor" counter can read 27 for a run that never fell back once (re-grabs at a trunk top). Before trusting
  a toy's count, add a strict counter (climb starts FROM the floor, falls back TO it) in the probe and require both.
- The plant's loop needs the climb to lead back to the run-off: the trunk must reach the piece he ran off (P), not just the piece the
  way drops onto (Q). Climbing only to Q, every bot follows the way from there and the plant shows nothing.
- When a whole-file run is started before a rebase that changes only docs, its counts still apply: say which hash the test file is from.
Lessons applied: D151 (hand-built shape, no roll number in the toy), D168 (whole file of what changed, step 2), ENG-LINE31-b's pkill miss
(old-head whole run killed by PID: 1218, 1235, 1246, 1252).
