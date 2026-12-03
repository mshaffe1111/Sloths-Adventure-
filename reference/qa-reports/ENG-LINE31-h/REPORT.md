# ENG-LINE31-h REPORT (t-eng-line31-h): towerMend:69 fixed at the root (B); R-165.670 / w3Thorns traced, not yet built

EXACT NEXT STEP (Wed Dec 2 1:00 PM ET; AT THE BOX LINE; the successor, read this first):
0. origin/t-eng-line31-h = 79a87ac91 (step 1, green) + this report commit, on 7f7788dec (origin/t-eng-line31-f). Step (1) is DONE:
   towerMend.test.ts alone '# tests 14 # pass 14 # fail 0'; tower.test.ts alone '# tests 60 # pass 60 # fail 0'; tsc 0.
   THE LOCK, done: my tree vs its base 7f7788dec (which reads 89/102 vs main): '102/102 stages unchanged' (3264 builds; a control
   diff sees moves). My fix moves no stage; 3-1's rolls do not move.
1. R-165.670 (w3Thorns.test.ts :57 :123; still red here: '# tests 7 # pass 5 # fail 2', logs/w3Thorns-79a87ac91.txt). THE ROOT, read
   off 3-1 seed 1 Normal (the thorn toy; logs/thorn-79a87ac91.txt): lip piece 3 (846-1099 @927), far lip piece 4 (537-760 @1121), the
   bed 6 (760-846 @1275, pit 'hurt') with banks 720-760 and 846-886 @1275. Lip 3's left end (fall line 822) drops 348 px into the bed,
   past TOWER.see (300), so openEnds names it; rule 2 BRIDGES it off piece 4: catch 71 (760-912 @1121) runs piece 4 on across the
   whole hollow, and 72 (912-1213 @1121) beside it. The hazard is roofed: dropsOf (nearest floor) reads the drop as 'floor 1121', and a
   planted shelf's descent lands on 71, never in the bed. overGap (tower.ts:639) keeps wood out of a design gap only within 100 px of
   the gap's own y (1121 is 194 under 927), so nothing kept the bridge out of the bed's column.
   THE SEAM THAT EXISTS: keepOut (towerCatches' boxes no bough may lie in) is enforced for EVERY rule through fair -> byGate
   (tower.ts:645); pipeline.ts builds keepOut at ~2747 (wheels, gate bands) right before towerCatches (pipeline.ts:2757).
   THE BUILD (test first, a toy each way, as packeted): (a) a toy where a hurt bed lies under a gap and the lay's only catch for the
   lip's end would roof it: RED (a catch in the bed's column), GREEN with the bed's column kept out; (b) a toy where a must-take
   descent's fall line lands in a bed and the catch for it stops short (3-1 seeds 1/5/14/48/67, 1-7 px short, verdicts.ts:203): RED,
   GREEN when the catch covers the fall line with margin.
   THE QUESTION FOR THE LEAD BEFORE (a) IS BUILT (a design number, not mine to set): once the column is kept out, lip 3's own drop is
   348 px into the bed, past TOWER.see (300, D46 no blind fall). openEnds will still name it and the guarantee will refuse the roll,
   unless EITHER the judge reads a lip's drop into its OWN hurt bed as the gap's hazard (judged by the drop verdicts, not as a blind
   step-off) OR the thorn section lays its bed within TOWER.see of its higher lip. Ask '@parent' which; do not pick it in the code.
2. R-165.672 (the lead numbered it; NOT this line's job): walledEnd (tower.ts:1311) reads 'walled' where the engine lets him walk off.

## Step (1): towerMend.test.ts:69 (runon-n2), fixed at the root, (B)
- THE REALPLAY TOY (the lead's ruling: (A) only if he cannot step off at 678): probe/walkleft.mts, the bare world of head's lay around
  the end (run-on 549-677 @1300 h 24, bridge 678-904 @1331, 675-998 @1581, 547-675 @1651, floor 1871), stood at x 800, left held.
  logs/walkleft-head.txt:
  - 'runon y 1300 h 24: ... x 20.0 y 1871.0' (he leaves the bridge at x 653.7 on frame 16 and falls to the floor; walktrace.mts);
  - CONTROL 'runon y 1260 h 90: ... x 696.0 y 1331.0' (a log whose body reaches under his feet stops him: the probe can see a wall);
  - 'runon y 1300 h 40: ... x 20.0 y 1871.0' (a 40 px bough whose underside is 9 px BELOW his feet still does not stop him).
  So walledEnd's 'walled' (logs/walledprobe-head.txt of ENG-LINE31-f) is false here; (A) would be a loosening. It is (B).
- THE ROOT (a put() hook in a scratch copy, never committed; the same hook on 0cf2f2622 in a scratch worktree): the end is not a
  pass-1 run-on, it is rule 2's BRIDGE (tower.ts, the anchor loop): anchor 904-1084 @1331, serving storey 52's left end (792-877
  @1235, fall line 768): far = 768 - catchW / 2 = 678. Both trees lay the identical 678 bridge in pass 1. 0cf2f2622's mend (remedy 1)
  moved it to 708 and that lay held; under main's running walk-off judge (ENG-26g) a run off 708 lands 320 px down on 547-675 too, so
  the remedy takes no miss off and head refuses the roll. Every far end from 588 to 708 is as blind: no bridge off 904-1084 can hold.
- THE FIX (tower.ts, rule 2's anchor loop, `lands`): in the mend's RE-LAY only (`cover`: towerCatches lays again only when the first
  lay left a miss, and keeps the re-lay only if it leaves fewer), a bridge whose own far end is blind (openEnds: a step and a run off it;
  an end by a side counts, rule 1 runs it into the wall) and that no far end along its slide (SLIDE.out to catchW past the fall line)
  can land is not laid: the next anchor, or rule 4's bough (which prefers a bough whose ends land, `landed`). runon-n2 now lays
  708-877 @1408 under the storey's end; its lay holds the invariant.
- TRIED AND REJECTED (the tests said no): the same rule in pass 1 broke tower.test.ts:439 (ENG-ROOF (b): a later pass closes that
  bridge's blind end with wood under it, so the bridge is right there) and moved the 'clean' pin (same wood 739-1280 @1525, seam moved
  1100 -> 1150). Sliding the far end to a landing one (no skip) did not fix runon-n2 (none lands) and moved 'clean' the same way.
- PLANTED: towerMend.test.ts:111 (new), 'going down, rule 2 lays no bridge whose own far end is blind beyond the lay's reach'.
  On 7f7788dec's tower.ts with this test file: '# tests 14 # pass 12 # fail 2' (:69 and :111, both TowerRefusal 'a blind drop off the
  piece at x 678-904, y 1331: 320 px'; logs/towerMend-PLANT-head.txt). With the fix: '# tests 14 # pass 14 # fail 0'
  (logs/towerMend-fix.txt). tower.test.ts alone with the fix: '# tests 60 # pass 60 # fail 0' (logs/tower-fix.txt).

## The lock
LOCK (Wed Dec 2 1:00 PM ET): 'lock (fix vs base): 102/102 stages unchanged' (logs/lock-fix-vs-base-7f7788dec.txt): 3264 builds
(102 stages x 16 layouts x both settings), each tree's `lockall.ts --layouts 16 --out` compared part by part (probe/lockdiff.mjs).
CONTROL: the same diff of an older main lock (reference/qa-reports/FIX-SOIL/lock-main-cdffdc627.json) against this tree lists
'60/102 stages unchanged', so the diff can see a move. So against main this branch reads exactly what its base reads (89/102, only
the ruled 1-4, 2-6, 1-8, 2-7, 2-9, 3-x moves); my fix moves NO stage, and 3-1's rolls do not move (no list rewrite owed).
No seed list moved, so no seedlist --check or castBots run is owed by this change (D170: nothing shipped moved).

## Polish check
No screen, art or drawing changed: a lay rule in the mend's re-lay and a test. Nothing reaches Matt's link from this branch. No still is
owed; the realPlay toy (frames, not stills) is the proof that matters here, and its control case shows the probe can see a wall.

## Learned
- Fly the judge's model on the real engine before ruling on it: walledEnd's box said 'walled' and the engine walked him off; a 90 px
  log control in the same probe proved the probe could see a wall at all. Three minutes, and it settled (A) vs (B) (and found R-165.672).
- A put() hook (one console.log with the caller's line, in a scratch copy) names which RULE laid a piece; the predecessor's 'pass 1
  runs the catch on' was the bridge rule, not a run-on. Read the caller before choosing the fix.
- A lay rule that refuses wood at lay time must be tried on the first lay's own tests (tower.test.ts) before it is kept: the same rule
  was right in the re-lay and wrong in pass 1 (a later pass legitimately closes a bridge's end with wood under it).
- The lock takes ~8 minutes per tree here; start both trees' locks the moment the fix is green, side by side, not after the next step.
Lessons applied: D15 (check the fact in the engine), D167 (cat-file before 'same'), D170 (a fix that moves a shipped stage runs its
bots: queued in the next step if the lock lists one), D173 (proof from the real engine, not a model).

## Method update (law 4)
- Proposed for reference/methods/stage-fix.md: 'Before ruling a judge wrong or right about where he can walk, fly a bare-world realPlay
  toy of the exact shape WITH a control case the judge and the engine agree on (here: a 90 px log). A probe that cannot fail proves
  nothing.' (Evidence: probe/walkleft.mts, logs/walkleft-head.txt.)
- What worked: hooking `put` with the caller's stack line (one line, scratch copy, `git checkout` after) to name the laying rule.
