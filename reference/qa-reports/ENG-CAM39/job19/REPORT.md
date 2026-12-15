# ENG-CAM39 job 19: the boulder wall check (before 4-3)

Branch t-eng-wall43. Code head **c80536218** (code as 70938f9ac; the logs after it), accept vs base **8a21a3b3f** (job 17, accepted). Brief
reference/handoffs/briefs-1215/eng-cam39-j18-19.txt (the lead's). Read from 9:51 AM ET; checkpoint (a) to the lead 9:56; ruled A with three
conditions 9:57; report written 10:45 AM ET; gates ended 11:09 AM ET.

**The wall check's bottom has been in since c5018680a (12-05), so STATUS's item was stale.** physics.ts blockBeside
(`feetY > block.y + 6 && feetY - height < block.y + block.height`) is what engine.ts's side-wall pass (:3135) reads, and every other
reader reads the block's span too (levelCheck.ts:584, gen2/landings.ts stopFrames, gen2/tower.ts:406, engine.ts faceBeside/stepAt).

## What it does
- The w4Runtime boulder todo was already passing (`ok … # TODO`); now it is a plain test.
- 4-3 still failed in the real engine for another reason. RealReach's own search reached 90 of 97 platforms and never climbed the 130 px
  stair from platform 90 (x 29200, y 1244) to 91 (x 29409, y 1114) on the way to the shrine. The engine itself makes that climb: a double
  jump from x 29250 lands on 91. The search generates 84 moves for that step but tries the first perTarget = 8
  (realReach.ts:160, `.slice(0, limit)` :731). The old order put every take-off and glide variant of one second-jump moment first (frame
  10), so all 8 tries used one moment and missed; moves 13, 27, 28, 38 and 39 (moments 7, 13 and 4) land.
- **The fix (tools only):** realReach.ts movesFrom orders its plain moves along the diagonals of the two lists (moment index + take-off
  index). Each moment's own moves keep their old order, so a plain-jumps-only search (stage11's `single`) tries exactly what it did.
  4-3 leaves w4RealReach's OPEN. No engine file changed.

## Readers of realReach.ts (all re-run)
src/game/w4RealReach.test.ts, src/game/w5RealReach.test.ts and src/game/stage11.test.ts construct RealReach. No tool, bot, seed list
or CI line imports it (only comments in engine.ts, protoStage.ts, rollGuard.test.ts and edgeFooting.test.ts name it). The tests run in
the src/game test sweep.

## No target lost (targets-before-after.md: the same search with 8a21a3b3f's realReach.ts and with the new one, seed 1, the tests' roll)
| stage | before: platforms / pickups / shrine / traps | after | lost | gained |
|---|---|---|---|---|
| 4-1 | 67 / 84 / yes / 0 | 67 / 84 / yes / 0 | none | none |
| 4-2 | 205 / 169 / yes / 0 | 205 / 169 / yes / 0 | none | none |
| 4-3 | 90 / 113 / NO / 189 | 97 / 120 / yes / 0 | none | p91-p97, flowers c113-c119, the shrine |
| 4-4 | 67 / 144 / yes / 0 | 67 / 144 / yes / 0 | none | none |
| 4-5 | 153 / 112 / yes / 0 | 154 / 112 / yes / 0 | none | p180 |
| 4-6 | 132 / 97 / yes / 0 | 132 / 97 / yes / 0 | none | none |
| 4-7 | 62 / 258 / yes / 0 | 62 / 258 / yes / 0 | none | none |
| 4-8 | 119 / 171 / yes / 0 | 119 / 171 / yes / 0 | none | none |
| 5-1 | 88 / 198 / yes / 0 | 88 / 198 / yes / 0 | none | none |
| 5-2 | 65 / 178 / yes / 0 | 65 / 178 / yes / 0 | none | none |
| 5-3 | 128 / 103 / yes / 0 | 128 / 103 / yes / 0 | none | none |
| 5-4 | 128 / 160 / yes / 0 | 128 / 160 / yes / 0 | none | none |
| 5-5 | 45 / 157 / yes / 0 | 45 / 157 / yes / 0 | none | none |
LOST in all: 0. The searches also ran as fast or faster (4-3 32 s → 13 s, 4-2 46 → 34). stage11 (1-1, plain jumps only): see Counts.

## Counts
| check | result |
|---|---|
| plant A: blockBeside without its bottom | the boulder test red: "the boulder above moved", EXIT 1, reverted (plantA-wall-bottom.txt) |
| GREEN A: the boulder test, plain | 1/1 (greenA.txt) |
| plant B: the old move order (8a21a3b3f's realReach.ts) | 4-3 red: "seed 1: the shrine is never reached", EXIT 1, restored (plantB-old-order.txt) |
| stage11.test.ts on the old order | 5/5, EXIT 0 (stage11-old.txt) |
| readers whole on the new order: w4RealReach / w5RealReach / stage11 | 8/8 (4-3 included, no todo) / 5/5 / 5/5, every EXIT 0 (readers-*.txt) |
| tsc | 0 |
| touched vs 8a21a3b3f (chunked; 4 files) | 34 pass, 0 fail, EXIT 0 (touched-c80536218.txt) |
| lock vs the record on 8a21a3b3f | lock: 102/102 stages unchanged, EXIT 0: no stage moves (a search-tool change) (lock-c80536218.txt, lock-record-8a21a3b3f.txt) |

## Pictures (stills/): looked at
m19.mjs plays 4-3 on the real page. It finds a ledge's boulder with a floor 48-400 px under it, stands him 110 px before it and holds
right. The still is taken as he passes under the boulder's middle: x 10380-10389, vx 268-285 (walking), grounded. The boulder stays at x
10325 in both shapes (m19-walk.json).
- `4-3-under-boulder-{upright,sideways}.jpg`: the game's own view as he walks under it. **The boulder is not in it.** It sits 415 px over
  his feet: sideways it is above the top edge (css y -85..-22); upright it is under the hearts and lives (css y 103..180). Dot's card also
  covers part of the view.
- `…-FRAMED.jpg`: the same moment drawn with the view lifted, so the ledge's boulder and he are both in it. The game's camera is not
  changed; Dot's card is hidden by CSS for these two stills only. Both show the mossy boulder on its ledge and Pokey mid-stride on the floor
  under it.

## Rough, plainly
- **Found, not mine (art):** the drawn boulder sits about 150 world px LEFT of its collision box. Box x 10325..10421; drawn ≈ 10175..10341
  in both shapes (from the stills and the camera). Logged for the art / 4-3 lane.
- The game's own view never shows a boulder 415 px over his head while he walks under it. That is camera framing, not this job's.

## Lessons applied
Checked the brief's cause against the code before building (it was already fixed: said so at the checkpoint, not patched again); the
real cause measured in the engine first (the double jump lands), then in the tool; every reader re-run with a before/after table, no
target lost; a plant for each claim, reverted; pictures looked at and the ones that did not show the boulder named, with framed stills
labelled as such; long runs one after another, at most 2 worktrees.
