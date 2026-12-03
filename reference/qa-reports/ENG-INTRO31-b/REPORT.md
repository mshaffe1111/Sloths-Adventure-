# ENG-INTRO31-b: R-165.663, the first climb-down taught by shape (the risen way-down trunk): the build

## EXACT NEXT STEP (stamped STAMP)
State: the fix is built and test-first green (b7defe12e on t-eng-intro31-b). There are NO AFTER stills yet, and the renderer is not done:
the cut top and the light are on the kit branch only (see 3). The lock and the shipped-stage reach probe were still running at the line,
in this container. The next box, in order:
1. Read the logs that finished here: logs/lockall-fix.txt (must end 'lock: wrote 3264 builds of 102 stages' / EXIT 0),
   logs/readers-fix/summary.txt (20 files; base counts in ENG-INTRO31-a/base-1451a3bfa/summary.txt: 187 pass), and logs/downReach-fix.txt
   (which stages the engine.ts down rule reaches, by data). Re-run any that has no EXIT line, as a tracked background task; a cut run is
   not a pass.
2. The lock compare: `npx tsx tools/engine/lockall.ts --layouts 16 --check reference/qa-reports/ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json`
   on b7defe12e (or compare the two json files). Name every stage that moved and why. Expected: the down towers move (vines: every
   way-down trunk's topY 110 px higher plus `risen`; gen2: tower.intro), and no other stage. A SHIPPED stage that moves (1-x, 2-x, the
   towers) gets `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on its moved rolls, base and fix (D170).
3. The engine.ts readers, each alone, base (1451a3bfa) and fix, counts named. Find the set with
   `git grep -l -E "engine(\.ts)?'|RealPlay|realPlay" -- 'src/**/*.test.ts'`. It is big, so run it as a background task, two heavy
   runs at most.
4. THE LEAD'S ANSWER on the kit files (asked 12-03, see 3): with (A), on the scratch merge into origin/t-kit-w3a 708789804 (never pushed),
   make vinePair.ts wayDownTrunk and w3CapsArt.ts throughFloor read the floor at `v.topY + (v.risen ?? 0)`, draw trunkTopBox at the
   risen top (v.topY), and put the hole light there. Build the dev page and shoot the AFTER stills at a's spots: 3-1 list index 1 and 4,
   upright and sideways, plus Pokey mid-climb down (shots31.mjs, four phones at a time at most). Push the stills and message the lead
   BEFORE the shipped-stage runs.
5. The introduce refusals (ruling (c)) are NOT built yet: on the intro's storey, a hurt bed, a tip socket within one view, or a first
   mechanic each refuse by name (TowerRefusal), and so does a closed storey with no trunk reaching below. Plant each RED first in
   towerRise.test.ts.

## 1. What was built (b7defe12e), test first
| file | function | change |
|---|---|---|
| src/game/gen2/tower.ts | `TOWER.rise` (new) | 110 (ruling (a)) |
| src/game/gen2/tower.ts | `riseTrunks` (new) | Going down, every way-down trunk rises TOWER.rise. A way-down trunk is a tree_climb whose top lies level (2 px) with sound wood across its x (6 px in from the wood's ends) and which goes on down more than 20 px. Sets `Vine.risen = 110`, `topY -= 110`. The floor stays whole. It stays a Vine and no platform is added (ruling (d)). |
| src/game/gen2/tower.ts | `vineCuts` (so `stopVines` and `towerVineCuts` too) | Skips a risen trunk's own floor (y = topY + risen, 2 px), so stopVines does not cut it to a 110 px stub. Every other cut is as it was. |
| src/game/gen2/tower.ts | `introTrunk` (new) | The introduce: `firstMet` by `routeAt` over the risen trunks, at (x, floor). Never the highest or the first by x (D130). |
| src/game/gen2/pipeline.ts | the stopVines site (was :3389-3390) | `riseTrunks` runs before `stopVines`, both the unrouted way (flow down) and the routed way (each down leg's own vines and wood). |
| src/game/gen2/pipeline.ts | `introOf` (new), the gen2.tower assembly (:4528) | Marks `gen2.tower.intro = { vine, x, y }` when the stage has a risen trunk. |
| src/game/types.ts | `Vine.risen`, gen2 `tower.intro` | New optional fields. |
| src/game/engine.ts | the `downAtTop` line (:2299) | Down on a floor also climbs when the climb trunk in reach passes his feet and goes on below them (`p.y > topY + 14 && p.y < bottomY - 10`). Keyed by data, never by `risen`, so it reaches every stage where that shape exists (see logs/downReach-fix.txt). Plain floor, a trunk standing on the floor, and a flush top do what they did (T0). A bush: the hide is the input's inCover (engine.ts :1910), which this line does not touch. A bush with a climb trunk passing through it is not planted in T0; the next box adds it. |

NOT touched (the neighbours, for the 12-04 6 PM batch): tower.ts rule 4d toWall (ENG-EASY31-b), walledEnd and the lay's near ends (ENG-WALL31-b),
handOn, easyMode.ts. walledEnd reads platforms only and the risen trunk adds none (T4).

THE MARK THE KIT READS: `stage.gen2.tower.intro = { vine: <Vine.id>, x, y: <its floor> }` (and `Vine.risen` on every risen trunk). Kit side (the
12-04 rebuild): Dot's climb-down lesson picks the vine `intro.vine`, and 'tip-still' moves to the first shelf.

## 2. Counts (each file run alone; every log ends EXIT n)
| run | tree | count line | log |
|---|---|---|---|
| T0 realPlay climbDownRisen.test.ts | base src (= 1451a3bfa; branch 7039e6eba has no src change) | tests 3, pass 2, fail 1 (the defect: "down on the floor took hold of the trunk (y 1600, climbing false)"), EXIT 1 | red/T0-climbDownRisen-base.txt |
| T1-T4 towerRise.test.ts | base src | tests 4, pass 2, fail 2 (T1: TOWER.rise undefined; T3: no intro mark). T2 and T4 are the other way and green on both, EXIT 1 | red/T1-T4-towerRise-base.txt |
| T0 | b7defe12e | tests 3, pass 3, fail 0, EXIT 0 | green/T0-climbDownRisen-fix.txt |
| T1-T4 | b7defe12e | tests 4, pass 4, fail 0, EXIT 0 | green/T1-T4-towerRise-fix.txt |
| D168 text-readers (hurtFloor first, the gates.md grep, cameraWall; d168.sh) | b7defe12e | 16 files, tests 224, pass 224, fail 0, EXIT 0 (expected 224: LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-fix.txt |
| D168 text-readers | the RED-toys commit (src edits started during the run: not a base claim) | 224/224, EXIT 0 | logs/d168-red-toys.txt |
| tower.ts readers (ENG-INTRO31-a's 20 files) | b7defe12e | READERS | logs/readers-fix/summary.txt |
| lockall --layouts 16 | b7defe12e | LOCK | logs/lockall-fix.txt |
| downReach (by data, every listed stage, 16 layouts x 2 settings) | b7defe12e | REACH | logs/downReach-fix.txt |

## 3. The kit interaction (asked of the lead 12-03; answer pending at the line)
The cut top and the way-down light that ruling (a) puts at the risen top exist ONLY on origin/t-kit-w3a:
- vinePair.ts:35 `wayDownTrunk` (it feeds the dark light at engine.ts:8268 and Dot's pick at lessons.ts:441);
- w3CapsArt.ts:128 `throughFloor` (it gates the snapped trunk top and its teal hole at engine.ts:7823 and 8281).
Both read the floor at `|p.y - v.topY| <= 14`. Merged as is, a risen trunk gets NO light and NO snapped top: a square-topped trunk lost in
the dark. That fails the bar. The fix is two lines: read the floor at `v.topY + (v.risen ?? 0)`, and draw trunkTopBox and its hole light at
v.topY (the risen top). My pick is (A): do it on the scratch merge for the stills, and the 12-04 rebuild carries it.

## Polish check
- NO AFTER STILLS this box. Nothing Matt sees is claimed done. On this branch alone, the trunk's top is drawn by protoArt's plain trunk:
  clipped flat at topY - 30, which is the "flat and square" top ruling (a) refuses. It is fixed only by the kit-file change in 3, and is
  judged on the merge stills.
- The shape itself was proven in a's mock (mock/l1-up-rise110.jpg, l4-side-rise110.jpg). It reads as one tree going down past the floor, and it is to scale:
  110 px is about his height and a head.

## Learned
- The look of a way-down trunk is keyed in two kit files by "top within 14 px of a floor". Any change to where a trunk's top sits must
  grep for that test (`Math.abs(p.y - v.topY) <= 14`) across every lane's branch, not just its own base.
- A test helper that reads "a vine with wood RISE under its top" also matches a 109 px vine standing on wood (its foot). The way-down
  shape needs "goes on down past that wood" in the same line.

## Lessons applied
D168 (the text-readers before the first push of a gen2/engine.ts edit: 224/224). D130 (the introduce by route, firstMet). D151 (no roll
pinned: T1-T4 read every way-down trunk by property on seeds 1-6). D159 (the lock base named by hash, 1451a3bfa). Law 22 (no test
loosened). A test is RED on the base, then GREEN on the fix.
