# ENG-INTRO31-c: R-165.663, the climb-down introduce's quiet storey refused by name (ruling (c)), and b's cut runs re-run

## EXACT NEXT STEP (stamped 3:34 PM ET, Thu 12/3)
TWO BRANCHES for the 12-04 6 PM batch:
- engine side: t-eng-intro31-c. Code at 526e440c9 (= b's bfda46e69 + the refusals below). Later commits add only logs and this REPORT.
- kit side: t-kit-w3a-rise at a1cace2f8, unchanged this box (never onto t-kit-w3a).

STOP FIRST: R-165.663 AS BUILT CANNOT SHIP. b's rise (bfda46e69) breaks the 3-1 gen2 draft on its own, with no refuser:
w3.test.ts on bfda46e69 (clean worktree, alone) pass 7, fail 3, EXIT 1; base 10/10 (ENG-INTRO31-a/base-1451a3bfa/w3.test.txt). The
reds are #4 (the game builds 3-1 on gen2), #5 (every roll clean, both settings) and #10 (Easy). Each is "no seed of 24 builds cleanly",
and every first miss is towerLids: "a roof over a vine's top: wood ... 86-155 px over the top of the vine ... in his climb-off (180 px)".
Rising a top 110 px puts it under wood within his climb-off on every roll. The lock moved 0 because the live 3-1 is not the draft (w3 #3).
Sent to the lead with three options: (a) rise only as far as the room allows, by data; (b) rise BEFORE the catches lay, so the lay's
keep-out keeps wood off the risen top (towerCatches is ENG-WALL31-c's lane); (c) a smaller TOWER.rise.
THE LEAD'S RULINGS (received at the line, 12-03; do not re-ask):
 (1) towerLids stays exactly as it is (law 22): the shape must meet it (vineTop.ts 46-48: the vault off a risen top starts at the top).
 (2) Option (b), in pipeline.ts only: riseTrunks runs BEFORE the lay (before towerCatches at the lay site), and each risen top's hop room
     (the box towerLids/hopRooms reads: ROOF over the top, ROOF_SIDE each side) goes into the lay's existing keepOut, built just above
     the towerCatches call. Do NOT edit towerCatches or anything in tower.ts's lay (ENG-WALL31-d owns bandCauses/mendBandEnds today). If
     towerCatches must change, STOP and message the lead the exact lines first.
 (3) Where the wood in a risen top's hop room is NOT the lay's own (a section piece or a storey), the rise is capped by the room, by
     data: rise = min(TOWER.rise, room - ROOF). A capped rise under his body height (read BODY_H) leaves the trunk FLUSH (not risen),
     and only a full-rise trunk can be the introduce (introTrunk). Never a blanket smaller TOWER.rise.
 (4) Count before building past it: on 3-1's 24 seeds x both settings, each lid hit classed lay's own vs section piece; after the fix,
     trunks full / capped / flush per setting and the smallest capped rise. SHOW FIRST: a still pair (upright + sideways, settled, dump
     numbers, CI #127) of the smallest capped rise, to the lead with the counts.
 (5) BARS: w3.test.ts 10/10 alone on the fix; 3-1 refusals by cause per setting against the base (only layout 26 seed 73 Easy is
     known; anything new goes to the lead before landing); readers vs the base's 187; the shipped lock 0 moved.
 (6) 1-4 (291 reached) and 1-5 (4 reached): Matt's rule is "straight up/down on a vine always climbs", so the change is in line ONLY where
     down did nothing there before. By data, for every reached place: what down did on the base (nothing, drop-through, anything else);
     any place where it did something goes to the lead before landing. Plus D170: seedlist --check 1-4 and 1-5 and castBots on the
     reached layouts, base 1451a3bfa vs fix, and one still pair (upright + sideways) of a reached 1-4 spot: down on the branch takes
     the trunk.
Test first: w3 #4/#5/#10 are the RED on bfda46e69 (logs/readers-bfda46e69-wt/w3.test.txt), plus a toy for the room cap and one for the
keepOut (each RED on 526e440c9, GREEN on the fix).

SECOND FIND (sent to the lead): downReach on bfda46e69 lists a SHIPPED stage: "1-4 builds=32 risen=0 reached=291" (first: normal 1,
trunk x 1161 (6131-6612) passes piece 69 solid/branch x 915-1249 y 6331); 1-1/1-2/1-3 reach 0. On 1-4, down on a branch a climb trunk
passes now takes hold of the trunk: play changes with no lock move. D170: seedlist --check 1-4 and castBots on its reached layouts, base
1451a3bfa vs fix, judged in the REPORT. THE FULL LIST (finished after the line, EXIT 0, logs/downReach-bfda46e69.txt): 1-4 291, 1-5 4,
1-6 176, 1-7 32, 1-9 32, 6-8 18; TOTAL 553 over 102 stages, none risen. The lead's ruling (6) named 1-4 and 1-5 from the partial list;
1-6, 1-7, 1-9 and 6-8 were sent to the lead after the line: ruling (6)'s data (what down did on the base at each place) and D170
(seedlist --check, castBots on the reached layouts, base vs fix) apply to every stage on this list unless the lead rules otherwise.

The next box, in order (the rulings above come first; then these):
1. Read the runs that finished in this container after the line (each must end EXIT n; a run with no EXIT line is NOT a pass: re-run it
   as a tracked background task, never cut by a timeout):
   - DONE at the line: lock on 526e440c9, 'wrote 3264 builds of 102 stages', EXIT 0; lockdiff against the 1451a3bfa base: 0 stages
     moved (logs/lockdiff-base-vs-526e440c9.txt). The 3-1 draft is not in the lock: w3.test is the reader that builds it.
   - DONE: the 20 tower.ts readers on bfda46e69, each alone, 184 of the base's 187: every file = base except w3 7/10 (above).
     qaW123 8, towerBots 9, tower 60, climbDownRisen 4/4 (logs/readers-bfda46e69-wt/summary.txt; the rest above).
   - logs/downReach-bfda46e69.txt: by data, every stage the engine.ts down rule reaches. Every SHIPPED stage it lists (1-x, 2-x) gets
     `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on its reached layouts, on 1451a3bfa and on 526e440c9 (D170): the down
     rule changes play there without moving the lock.
   - 3-1 ON THE KIT MERGE THROWS (found at the line, sent to the lead): on a1cace2f8 + 526e440c9, 3-1 Normal layout 1 builds no stage:
     "no seed of 24 from 4 builds cleanly (the first: tower: a roof over a vine's top: wood at x 1091-1240, y 2406, lies 155 px over the
     top of the vine at x 1202 (y 2561) ...)" (logs/probe31-merge.txt, cut by my 240 s timeout after that build: NOT a pass). Two runs
     queued here to tell the cause apart, layout 1 Normal, full messages: logs/probe31-control-bfda46e69.txt (a1cace2f8 + bfda46e69, NO
     refuser) and logs/probe31-merge-l1.txt (a1cace2f8 + 526e440c9). If the control throws too, b's rise breaks 3-1 by itself
     (towerLids: wood within his climb-out over a top raised 110 px; then probe the kit alone, origin/t-kit-w3a 708789804, the same way,
     to prove 3-1 layout 1 built before the rise); if only the fix throws, it is the introduce refusal (read which
     miss). Either way, send the lead the numbers and the miss lines and WAIT for its ruling (rise, the roof rule, or the kit moving a
     piece). Never loosen a rule to pass (law 22). Then run probe31 on layouts 1-16, both settings, with no timeout.
2. The readers of pipeline.ts on 526e440c9, each alone: re-run ENG-INTRO31-a's 20-file list (logs/readers-list.txt on b's folder) plus
   src/game/vineTop.test.ts, src/game/climbDownRisen.test.ts, src/game/gen2/towerRise.test.ts and src/game/gen2/towerIntroduce.test.ts,
   in a CLEAN WORKTREE at 526e440c9 (never the working tree you edit: my miss below), two heavy runs at most. Base counts:
   ENG-INTRO31-a/base-1451a3bfa/summary.txt (187 over 20 files) and logs/readers-1451a3bfa/vineTop.test.txt (5).
3. THE AFTER STILLS (step 4 of b's plan, not started): the scratch merge is origin/t-kit-w3a-rise a1cace2f8 + 526e440c9 (merges clean;
   engine.ts auto-merges). Build the dev page, shoot with reference/qa-reports/ENG-INTRO31-a/shots31.mjs at 3-1 list index 1 and 4,
   upright and sideways, four phones at a time at most, plus Pokey mid-climb DOWN the risen trunk and Pokey at its top after climbing UP.
   THE STILL STANDARD (the lead, CI #127, 12-03): every still that shows him standing lets him SETTLE by physics, never pinned to the art;
   its dump prints his feet y, grounded, and the floor piece's top y (within 2 px). Mid-climb stills print his y against the trunk's topY
   and bottomY. A perch in a still is ENG-PERCH-a's lane (R-165.687, protoArt.ts drawPerchArt): name it, never edit it.
   Judge: one tree going down past the floor's end, to scale with Pokey; its top is the tree's cut top with no square clip behind it
   (protoArt.ts clips the trunk at topY - 30); its hole lit sideways. Push the stills and message the lead BEFORE the shipped-stage runs.
4. Shipped-stage runs (D170) for every stage step 1 names; any shipped move goes to the lead with its numbers before the lane is done.

## 1. What was built this box, test first
Ruling (c)'s four refusals (the lead's open gap, b's step 2):
| file | function | change |
|---|---|---|
| src/game/gen2/pipeline.ts | `introduceMisses` (new, next to tipMisses) | On a built stage with an introduce (gen2.tower.intro), each miss by name: (i) a hurt bed (pit 'hurt') on its storey, from the floor down to TOWER.see under it; (ii) a said tip socket (fills role 'tip', not unsaid) within one view of the trunk; (iii) a first mechanic on its storey: the first piece of each kind other than plain wood (fragile, bouncy, moving, drift) met by route (firstMet), level with the floor (2 px); (iv) a closed storey: both ends walled (tower.ts walledEnd) and no climb trunk in it reaching more than 20 px below the floor. THE STOREY: tower.ts runOf at the introduce's floor holding its trunk, widened by half an upright view (PORTRAIT_VIEW_W / 2) at each end. ONE VIEW: PORTRAIT_VIEW_W across, WORLD_VIEW_H tall (cameraFollow.ts, the camera's own numbers, no new number). No introduce: no misses. |
| src/game/gen2/pipeline.ts | `towerIntroduce` (new) | Throws `new TowerRefusal(miss)` with the first miss. |
| src/game/gen2/pipeline.ts | `applyVerdictsOn`, the tower verdict block (after `tipMisses`) | Pushes each miss as `tower: the climb-down introduce (...): ...` into the tower's falls (towerMiss), so the roll is refused by name in its errors and the search rolls again, the same path tipMisses takes. |
| src/game/gen2/pipeline.ts | imports | `PORTRAIT_VIEW_W, WORLD_VIEW_H` from cameraFollow.ts; `runOf, walledEnd, firstMet` from tower.ts. |
| src/game/gen2/tower.ts | `runOf` | `export` added only. No body change. |
| src/game/gen2/towerIntroduce.test.ts | new | R0 control, R1-R4 the four refusals (below). |

The full function table for the batch (b's rows stand, plus the rows above):
- tower.ts: TOWER (rise), vineCuts, riseTrunks (new), introTrunk (new) [b]; runOf (export only) [c].
- pipeline.ts: the stopVines site, introOf (new), the stage return's gen2.tower [b]; introduceMisses (new), towerIntroduce (new),
  applyVerdictsOn's tower verdict block, the cameraFollow and tower.ts imports [c].
- engine.ts: the downAtTop line [b]. vineTop.ts: ledgeOut [b]. types.ts: Vine.risen, gen2 tower.intro [b].
- NOT touched (neighbours): tower.ts layCatches rule 4d toWall (ENG-EASY31-c); walledEnd (read only), BAND, bandCauses, bandEndMisses,
  mendBandEnds, towerCatches (ENG-WALL31-c); protoArt.ts drawPerchArt (ENG-PERCH-a).

The toys: each builds the down toy tower (towerCfg 5-93 down, seeds 1-3, every one marks an introduce), PLANTS the one defect on the
built stage, and hands it to the refuser. On bfda46e69 there is no refuser: the plant goes through and nothing refuses, so each is RED by
behaviour ("Missing expected exception"). R4's plant asserts walledEnd reads both ends walled before it is judged.

## 2. Counts (each file alone; every log ends EXIT n)
| run | tree | count line | log |
|---|---|---|---|
| R0-R4 towerIntroduce.test.ts | bfda46e69 (clean worktree) | pass 1, fail 4 (R1-R4 each "Missing expected exception: seed 1: ..."; R0 the control green), EXIT 1 | red/R0-R4-towerIntroduce-bfda46e69.txt |
| R0-R4 towerIntroduce.test.ts | 526e440c9 | pass 5, fail 0, EXIT 0 (each a TowerRefusal whose message names its cause) | green/R0-R4-towerIntroduce-fix.txt |
| towerRise.test.ts (b's T1-T4) | 526e440c9 (clean worktree) | pass 4, fail 0, EXIT 0 (b: 4/4 on bfda46e69) | green/towerRise.test-526e440c9.txt |
| climbDownRisen.test.ts (b's T0 + vault) | 526e440c9 (clean worktree) | pass 4, fail 0, EXIT 0 (b: 4/4 on bfda46e69) | green/climbDownRisen.test-526e440c9.txt |
| D168 text-readers (d168.sh) | 526e440c9 (clean worktree) | tests 224, pass 224, fail 0, EXIT 0 (expected 224: LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-526e440c9.txt |
| D168 text-readers | bfda46e69 + the toy file, working tree | 224/224 EXIT 0, BUT my pipeline.ts edit landed while it ran: a MIXED tree, NOT A PASS for either tree | logs/d168-toys-on-bfda46e69.txt |
| lockall --layouts 16 | bfda46e69 (b's code; loaded before my edit, one process) | wrote 3264 builds of 102 stages, EXIT 0 | logs/lockall-bfda46e69.txt, logs/lock-bfda46e69.json |
| lock diff vs ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json | bfda46e69 | 3264 = 3264 builds; 0 stages moved, EXIT 0 | logs/lockdiff-base-vs-bfda46e69.txt |
| lockall --layouts 16 | 526e440c9 (clean worktree) | wrote 3264 builds of 102 stages, EXIT 0 | logs/lockall-526e440c9.txt, logs/lock-526e440c9.json |
| lock diff vs the 1451a3bfa base | 526e440c9 | 3264 = 3264; 0 stages moved, EXIT 0 | logs/lockdiff-base-vs-526e440c9.txt |
| w3.test.ts | bfda46e69 (clean worktree) | pass 7, fail 3, EXIT 1: RED against base 10/10 (b's rise: towerLids on every 3-1 draft roll) | logs/readers-bfda46e69-wt/w3.test.txt |
| qaW123.test.ts | bfda46e69 (clean worktree) | pass 8, fail 0, EXIT 0 (base 8) | logs/readers-bfda46e69-wt/qaW123.test.txt |
| vineTop.test.ts (new reader of vineTop.ts) | 1451a3bfa (clean worktree) | pass 5, fail 0, EXIT 0 | logs/readers-1451a3bfa/vineTop.test.txt |
| tower.ts/vineTop.ts readers, each alone | bfda46e69 | vineTop 5/5, towerFoot 1/1, towerBeds 2/2, towerCatchWater 2/2, waterWarnRouted 2/2, towerMend 14/14, towerBedEnds 13/13, w2DryGap 3/3, w1Arc14 12/12: each = base. Ran on the working tree BEFORE my edit; CUT by PID at the edit (w3 mid-run) | logs/readers-bfda46e69/summary.txt |
| the rest: w3, qaW123, towerBots, tower, climbDownRisen | bfda46e69 (clean worktree) | RUNNING at the line | logs/readers-bfda46e69-wt/summary.txt |
| b's earlier readers (camRepick 8, cameraFollow 14, cameraWall 3, easyRouted 1, firstMet 2, glowStops 3, legs 10; legsLay 10) | bfda46e69 | each = base | ENG-INTRO31-b/logs/readers-bfda46e69/, green/legsLay-fix2.txt |
| downReach --layouts 16 | bfda46e69 (clean worktree) | 1-4 291, 1-5 4, 1-6 176, 1-7 32, 1-9 32, 6-8 18; TOTAL reached=553 over 102 stages, EXIT 0 | logs/downReach-bfda46e69.txt |
| probe31 (3-1, layouts 1-4, both settings) | scratch merge a1cace2f8 + 526e440c9 (never pushed) | 3-1 Normal 1 THROWS (no seed of 24 builds cleanly; first miss a roof over a vine's top); then CUT by my own 240 s timeout, EXIT 124: NOT A PASS | logs/probe31-merge.txt |
| probe31 control, 3-1 layout 1 | scratch merge a1cace2f8 + bfda46e69 (NO refuser) | Normal and Easy both THROW: no seed of 24 builds cleanly; the first misses are all towerLids "a roof over a vine's top" (75-171 px over the top, in his 180 px climb-off). EXIT 0. The rise alone is the cause, as w3 showed | logs/probe31-control-bfda46e69.txt |
| probe31, 3-1 layout 1, full messages | scratch merge a1cace2f8 + 526e440c9 | Normal and Easy both THROW with the SAME lines as the control (diffed): the refusal adds nothing to roll 1's misses. The error names only the first roll's misses; the other 23 rolls' causes need the per-cause count of ruling (4)/(5). EXIT 0 | logs/probe31-merge-l1.txt |

## 3. Stages that move
- On bfda46e69 against 1451a3bfa: NONE (0 of 3264 builds). The engine branch alone has no stage with a way-down trunk, so riseTrunks
  rises nothing and no stage marks an introduce. 3-1's move lives on the kit merge (the 12-04 rebuild).
- On 526e440c9: 0 of 3264 builds move (logs/lockdiff-base-vs-526e440c9.txt).
- NOT IN THE LOCK: the 3-1 gen2 draft (World 3's kit, not listed). On bfda46e69 it builds no stage on either setting (w3.test 7/10).
  This is the move that matters, and it is a defect, not a judged change.
- The engine.ts down rule is keyed by data, so it can change PLAY on a shipped stage without moving the lock: downReach decides which
  (queued). No shipped stage is waved through: each one it lists gets seedlist --check and castBots, base and fix (D170).

## Polish check
- NO AFTER STILLS this box (step 3 above). Nothing Matt sees is claimed done. This box changed no drawing and no play: it refuses rolls
  whose introduce storey is not quiet. What Matt sees changes only where 3-1 rerolls on the merge (probe31 names how many).

## Learned
- Build the one shipped stage the lane is for (3-1) on the real merge FIRST, before toys and locks: the engine-only lock moved 0 builds
  while 3-1 on the kit merge builds no stage at all. A probe of one layout took 4 minutes and told more than the 3264-build lock.
- Never put a timeout on a probe you mean to read: mine cut itself (EXIT 124) after one build.
- Run every long check in a clean worktree at the commit, never in the tree you are editing. My pipeline.ts edit landed while the readers
  and the text-readers ran from the working tree: one cut by PID, one marked MIXED. A worktree costs seconds (`git worktree add --detach`
  plus a node_modules symlink).
- A refusal toy can be RED by behaviour on a base that has no refuser: build the real stage, plant the defect on the built stage, and
  read the refuser off the module namespace. Absent, the plant goes through, which is exactly the defect.
- Proposed rule change for level.md (the lead decides): "a teaching beat's storey is quiet" as a pipeline verdict by name (the four
  misses above), not a builder's habit.

## Lessons applied
- D168: the text-readers on the committed fix before the first push, 224/224, in a clean worktree.
- D130: the refuser reads the introduce the route meets first (introTrunk), and "first mechanic" by route (firstMet), never by x.
- D151: no roll pinned; the toys plant on seeds 1-3 by property.
- D159/D170: the lock base named by hash (1451a3bfa); shipped stages are judged by downReach + seedlist + castBots, never by the lock alone.
- Law 22: no test loosened; a 3-1 conflict goes to the lead, never a narrowed rule.
- A cut or mixed run is not a pass (b's Learned): both are marked so in their logs.
