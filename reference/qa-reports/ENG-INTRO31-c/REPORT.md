# ENG-INTRO31-c: R-165.663, the climb-down introduce's quiet storey refused by name (ruling (c)), and b's cut runs re-run

## EXACT NEXT STEP (stamped STAMP_PENDING)
TWO BRANCHES for the 12-04 6 PM batch:
- engine side: t-eng-intro31-c. Code at 526e440c9 (= b's bfda46e69 + the refusals below). Later commits add only logs and this REPORT.
- kit side: t-kit-w3a-rise at a1cace2f8, unchanged this box (never onto t-kit-w3a).

The next box, in order:
1. Read the runs that finished in this container after the line (each must end EXIT n; a run with no EXIT line is NOT a pass: re-run it
   as a tracked background task, never cut by a timeout):
   - logs/lockall-526e440c9.txt must end 'wrote 3264 builds of 102 stages' / EXIT 0. Then
     `node reference/qa-reports/ENG-INTRO31-c/lockdiff.mjs reference/qa-reports/ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json
     reference/qa-reports/ENG-INTRO31-c/logs/lock-526e440c9.json`. Expected 0 moved, as on bfda46e69: on the engine branch alone no stage
     marks an introduce (no shipped stage there has a way-down trunk). Any stage that moves is named and judged (D170).
   - logs/readers-bfda46e69-wt/summary.txt: w3, qaW123, towerBots, tower, climbDownRisen (clean worktree at bfda46e69). Base counts:
     ENG-INTRO31-a/base-1451a3bfa/summary.txt (w3 10, qaW123 8, towerBots 9, tower 60).
   - logs/downReach-bfda46e69.txt: by data, every stage the engine.ts down rule reaches. Every SHIPPED stage it lists (1-x, 2-x) gets
     `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on its reached layouts, on 1451a3bfa and on 526e440c9 (D170): the down
     rule changes play there without moving the lock.
   - logs/probe31-merge.txt: 3-1 on the scratch merge (below), layouts 1-4, both settings: its intro, and how many rolls the introduce
     refusal turned away. IF the refusal turns away most 3-1 rolls (for example the kit's 'tip-still' or a crumbling piece sitting on the
     introduce's storey), STOP and send the lead the numbers and the miss lines before going on: the lead rules whether the kit moves
     the piece or the rule narrows. Never loosen the rule to pass (law 22).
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
| lockall --layouts 16 | 526e440c9 (clean worktree) | RUNNING at the line | logs/lockall-526e440c9.txt |
| vineTop.test.ts (new reader of vineTop.ts) | 1451a3bfa (clean worktree) | pass 5, fail 0, EXIT 0 | logs/readers-1451a3bfa/vineTop.test.txt |
| tower.ts/vineTop.ts readers, each alone | bfda46e69 | vineTop 5/5, towerFoot 1/1, towerBeds 2/2, towerCatchWater 2/2, waterWarnRouted 2/2, towerMend 14/14, towerBedEnds 13/13, w2DryGap 3/3, w1Arc14 12/12: each = base. Ran on the working tree BEFORE my edit; CUT by PID at the edit (w3 mid-run) | logs/readers-bfda46e69/summary.txt |
| the rest: w3, qaW123, towerBots, tower, climbDownRisen | bfda46e69 (clean worktree) | RUNNING at the line | logs/readers-bfda46e69-wt/summary.txt |
| b's earlier readers (camRepick 8, cameraFollow 14, cameraWall 3, easyRouted 1, firstMet 2, glowStops 3, legs 10; legsLay 10) | bfda46e69 | each = base | ENG-INTRO31-b/logs/readers-bfda46e69/, green/legsLay-fix2.txt |
| downReach --layouts 16 | bfda46e69 (clean worktree) | QUEUED behind the readers (two heavy runs at most) | logs/downReach-bfda46e69.txt |
| probe31 (3-1, layouts 1-4, both settings) | scratch merge a1cace2f8 + 526e440c9 (never pushed) | RUNNING at the line | logs/probe31-merge.txt |

## 3. Stages that move
- On bfda46e69 against 1451a3bfa: NONE (0 of 3264 builds). The engine branch alone has no stage with a way-down trunk, so riseTrunks
  rises nothing and no stage marks an introduce. 3-1's move lives on the kit merge (the 12-04 rebuild).
- On 526e440c9: the lock is running. introduceMisses returns nothing without an introduce, so 0 is expected; the log decides.
- The engine.ts down rule is keyed by data, so it can change PLAY on a shipped stage without moving the lock: downReach decides which
  (queued). No shipped stage is waved through: each one it lists gets seedlist --check and castBots, base and fix (D170).

## Polish check
- NO AFTER STILLS this box (step 3 above). Nothing Matt sees is claimed done. This box changed no drawing and no play: it refuses rolls
  whose introduce storey is not quiet. What Matt sees changes only where 3-1 rerolls on the merge (probe31 names how many).

## Learned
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
