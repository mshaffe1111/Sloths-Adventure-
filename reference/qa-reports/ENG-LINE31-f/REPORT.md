# ENG-LINE31-f REPORT (t-eng-line31-f): the merged World 3 line's unowned suite reds, classified, then traced to their roots

EXACT NEXT STEP (Wed Dec 2 12:26 PM ET; AT THE BOX LINE; the successor, read this first):
0. origin/t-eng-line31-f = 14146e1d2 + this report commit: origin/t-eng-line31 (b7f15319a) + the probes, the logs, and ONE src change:
   towerMend.test.ts's 'clean' toy re-pinned (the lead's ruling (a); now at :109). towerMend.test.ts alone: '# tests 13 # pass 12
   # fail 1' (only :69). PLANT (scratch tower.ts, a mend that adds one catch to a lay with no miss): '# tests 13 # pass 10 # fail 3',
   :109 RED (logs/towerMend-PLANT-addcatch*.txt). Every red was run ALONE on main d64312fb2, on 0cf2f2622 and on head b7f15319a
   (src/tools = 4b12008e8 except darkBots/moonBots tests). Logs: logs/<file>-<main|w3|head>.txt (swapFT / swapENG: the scratch swaps).
1. towerMend.test.ts:69 (the lead: a REAL mend gap; fix at the root, test first). The root has two candidates; DECIDE WITH THE ENGINE
   FIRST. The refused end (head's pass-1 catch 678-904 @1331, its left end) is WALLED by the run-on 549-677 @1300 at his body's height:
   probe/walledprobe.mts prints 'walledEnd(678, left, 1331): true', while openEnds reads a 320 px drop there
   (logs/walledprobe-head.txt). It is the same on the merge's own tower.ts (14a4230ca^), so 14a4230ca is cleared.
   (A) The judge: openEnds (towerFalls / downInvariant) reads a drop off an end he cannot walk off; handOn already skips walled ends
       (tower.ts:1475). This is a fix ONLY if the real engine proves he cannot step off there (a realPlay toy: walk left on the catch
       from x 800; he must stop at 678, never fall). Otherwise it is a loosening (law 22).
   (B) The lay: pass 1 runs the catch on from 708 to 678 and tucks its end 7 px under the wood above (1324 vs 1331), a lid at body
       height that the bots stop at (D170). Then the fix is in layCatches (keep the end out of walledEnd's box, or trim it back until
       its fall line lands in view), planted first.
   After either: towerMend.test.ts alone ('# tests 13'), tower.test.ts alone ('# tests 60 # pass 60'), the lock vs main must stay
   '89/102' with only 1-4/2-6/1-8/2-7/2-9/3-x, seedlist --check 1-4 and 2-6, castBots 1-4 and 2-6 if they move (D170), and tell
   '@parent' if 3-1's rolls move.
2. w3Thorns.test.ts :57 :123 belong with R-165.670 (the lead's ruling): towerCatches KNOWS hurt beds: a catch never roofs a bed the
   design lays as the hazard, and never stops short of covering one it must cover. A toy each way, test first; 3-1's list --check after.
3. lureBots.test.ts :104 :118 :171: NOT the lay, NOT engine.ts, NOT firsttimer.ts alone (below). Next: hash the stage the bot PLAYS
   (firstTimer's RealPlay stage after plantSeedList, not buildGen2Stage) on both trees; if equal, bisect the engine files realPlay loads
   (git diff --stat 0cf2f2622 HEAD -- 'src/game/*.ts': protoStage, groundStack, tempo, pacer, castPlay...).
4. Gates on 14146e1d2: tsc 0; knowncheck PASS; generality PASS; timecheck PASS. roadmapcheck reads 'FAIL (38)', and the base b7f15319a
   reads the same 'FAIL (38)': inherited.

## The table (step 2; sent to '@parent' before any fix)
| file:line | main d64312fb2 | W3 line 0cf2f2622 | head b7f15319a | class |
|---|---|---|---|---|
| w1Arc19.test.ts:191 | todo | todo | todo | NOT A RED: the R-165.312 `todo` test ('not ok # TODO'); '# tests 10 # pass 9 # fail 0 # todo 1', EXIT 0 on all three |
| lureBots.test.ts:104 | file absent | green | red | MERGE-BROUGHT |
| lureBots.test.ts:118 | file absent | green | red | MERGE-BROUGHT |
| lureBots.test.ts:171 | file absent | green | red | MERGE-BROUGHT |
| towerMend.test.ts:69 | file absent | green | red | MERGE-BROUGHT |
| towerMend.test.ts:105 | file absent | green | red | MERGE-BROUGHT |
| w3Thorns.test.ts:57 | file absent | green | red | MERGE-BROUGHT |
| w3Thorns.test.ts:123 | file absent | green | red | MERGE-BROUGHT |

Counts lines (each file alone; expected totals from the W3 tree's run):
- w1Arc19.test.ts: main, 0cf2f2622 and head each '# tests 10 # pass 9 # fail 0 # todo 1' (expected 10).
- lureBots.test.ts: 0cf2f2622 '# tests 6 # pass 6 # fail 0'; head '# tests 6 # pass 3 # fail 3' (expected 6).
- towerMend.test.ts: 0cf2f2622 '# tests 13 # pass 13 # fail 0'; head '# tests 13 # pass 11 # fail 2' (expected 13).
- w3Thorns.test.ts: 0cf2f2622 '# tests 7 # pass 7 # fail 0'; head '# tests 7 # pass 5 # fail 2' (expected 7).
The freeze counted w1Arc19's TODO line as a red: 1-9 is untouched by the line (identical counts on main).

## Verdicts
### towerMend:105 (the 'clean' toy, now :109): a MOVED PIN, re-pinned (the lead's ruling (a), with the plant)
- Pinned 8 catches on 0cf2f2622. Head returns 11: the 8, plus [45,1344,121,19], [1100,1525,156,20], [0,1344,45,19].
- probe/cleanprobe.mts: the old 8-lay judged by head's downInvariant has 3 blind RUNNING walk-offs (574 / 534 / 648 px; main's ENG-26g
  rule); by 0cf2f2622's, 0.
- probe/refitprobe.mts with a local hook in a scratch copy of head (tower.ts prints `before` and `first`; NEVER committed): head's FIRST
  lay (pass 1, before any mend) has 0 misses and OUT == FIRST: pass 1 lays main's run catches itself; the mend never runs. Forcing
  the mend (PLANT_MEND re-lay) returns the same 11. The test's property ('a lay with no miss is never touched by the mend') HOLDS.
- A setup refit cannot bring back the 8: toy ledges 0-166 @1344 and 1100-1256 @1525 re-shape pass 1 (874 -> 904, 739-1100 -> 920-1100,
  new 1477 catches).
- head's first lay (the re-pin under (a)): [[166,1344,180,19],[874,1230,180,19],[346,1344,233,19],[581,1300,180,19],[739,1525,361,20],
  [500,1658,353,20],[45,1344,121,19],[52,1631,180,19],[1100,1525,156,20],[853,1658,361,20],[0,1344,45,19]].
- Note: pass 1 lays two flush catches at the wall (0-45, 45-166 @1344). ENG-CATCH-m merges flush TRIM remnants only, and 0cf2f2622's
  pin already holds flush 166/346 catches, so I read these as design, not a defect. Named for the lead.

### towerMend:69 (runon-n2): a REAL mend gap (the lead's ruling); root located, not yet fixed
- Head: TowerRefusal 'unmendable miss: tower: a blind drop off the piece at x 678-904, y 1331: 320 px to its landing (in view: within
  300)'. The guarantee holds (the roll is refused by name), but a shape 0cf2f2622 laid clean is now unmendable.
- The hook: head's pass 1 lays the catch [678,1331,226] where 0cf2f2622 laid [708,1331,196] (30 px further left, 1 px right of the
  run-on 549-677 @1300). Its own left end's step fall line moves from over piece 55 (675-998 @1581: 250 px, in view) to over piece 56
  (547-675 @1651: 320 px). The mend (layCatches(true)) re-lays the identical lay: no remedy trims a catch for its own end.

### w3Thorns :57 :123: a REAL W3 defect that main's truthful reader exposed (the lead: R-165.670)
- probe/thornprobe.mts (3-1 seed 1 Normal, the thorn toy): the wood around the bed is IDENTICAL on both trees: bed 760-846 @1275, tower
  catches 71 (760-912 @1121) and 72 (912-1213 @1121) between the lip (927) and the bed. Main's ENG-26e dropsOf takes the NEAREST floor
  under the lip (was: the first in array order), so the drop reads 'floor 1121 / ground'. The W3 green was array order: the catch roofs
  the bed, and the hazard was never the drop's end.

### lureBots :104 :118 :171: merge-brought, cause not yet found (not the lay)
- probe/lureprobe.mts: the call and bait toys (lureHarness built()/baitBuilt(), both settings) hash IDENTICAL on both trees (platforms,
  enemies, vines, cast).
- Head with 0cf2f2622's tools/inspect/firsttimer.ts (scratch copy): still 3 reds (middle 'hits 1'; Easy expert 'rang false'; bait child
  'hits 2'): not the bots alone. Head with 0cf2f2622's src/game/engine.ts: the same 3 reds, same numbers as head: not engine.ts. (Both
  physics.ts and engine.ts swapped does not compile: DOWN_SECS.)
- Head's failures: :104 'child: rang false cleared 215.57 passed 233.20 hits 0', 'middle: rang true cleared 138.77 passed 143.10 hits 1';
  :118 'kid: rang false ...', 'expert: rang false ...'; :171 "child: landed 227.77 cleared -1.00 by '' passed -1.00 hits 4".

## Probes (reference/qa-reports/ENG-LINE31-f/probe/; each takes a tree root, so one probe judges any tree)
mendprobe.mts (a toy laid; refusal or lay), cleanprobe.mts (0cf2f2622's lay of a toy judged by a tree's downInvariant), refitprobe.mts
(the test's lay() with extra toy pieces; prints FIRST when the tree carries the local hook), thornprobe.mts (the thorn toy on 3-1),
lureprobe.mts (the lure toys hashed), walledprobe.mts (is :69's refused end walled).

## Polish check
No screen, art or drawing changed (classification and traces only); no still is owed. Nothing here reaches Matt's link.

## Learned
- A freeze that greps 'not ok' counts TODO tests as reds (w1Arc19:191 cost a lane): read '# fail', or filter '# TODO'.
- A 'moved setup' verdict needs the FIRST lay, not the old lay judged by the new judge: the old 8-lay had 3 misses under main's rule, but
  pass 1 never returns it any more. A one-line local hook (never committed) settled it in a minute.
- A file absent on main cannot be INHERITED: `git cat-file -e` on all three trees first halves the runs (D167).
Lessons applied: D15, D151, D167, D168, D170, D171.

## Method update (law 4)
- Proposed for reference/methods/gates.md, 'Every total is checked against the expected count': a freeze's red list reads '# fail' and
  each 'not ok' WITHOUT '# TODO'. w1Arc19:191 was a TODO counted as a red; a lane was briefed for it.
- Proposed for dispatch-packet.md (classify step): run `git cat-file -e <rev>:<file>` on all three trees first. A file absent on main
  cannot be INHERITED, and that skipped 4 of 5 main runs here.
- What worked: a one-line probe hook in a SCRATCH worktree (never on the branch) to read a function's inner state (towerCatches' first
  lay). Two minutes, and it overturned a verdict ('moved setup' -> 'moved pin').
