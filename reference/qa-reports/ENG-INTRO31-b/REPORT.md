# ENG-INTRO31-b: R-165.663, the first climb-down taught by shape (the risen way-down trunk): the build

## EXACT NEXT STEP (stamped 3:07 PM ET, Thu 12/3)
TWO BRANCHES for the 12-04 rebuild to merge:
- engine side: t-eng-intro31-b at bfda46e69. Its code is final for this box; later commits add only logs and this REPORT.
- kit side: t-kit-w3a-rise at a1cace2f8, cut from origin/t-kit-w3a 708789804 (the lead's ruling A).

There are NO AFTER stills yet, and ruling (c)'s refusals are NOT built. The lock, the tower readers and the reach probe on bfda46e69 were
still running in this container at the line. The next box, in order:
1. Read the logs that finished here; re-run as a tracked background task any log with no EXIT line (a cut run is not a pass):
   - logs/lockall-bfda46e69.txt must end 'wrote 3264 builds of 102 stages' / EXIT 0.
   - logs/lockcheck-bfda46e69.txt is `--check` against ENG-INTRO31-a/base-1451a3bfa/lock-base-1451a3bfa.json.
   - logs/readers-bfda46e69/summary.txt: 20 files. The base is ENG-INTRO31-a/base-1451a3bfa/summary.txt, 187 pass. legsLay was 9/10 on
     b7defe12e; it is 10/10 on bfda46e69 in green/legsLay-fix2.txt.
   - logs/downReach-bfda46e69.txt: by data, every stage the engine.ts down rule reaches.
   Name every stage that moves and why. Expected: the down towers move, in vines (topY, risen) and gen2 (tower.intro). Nothing else
   should move. Any shipped stage that moves, or that downReach lists, gets `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on
   its moved rolls, on the base and on the fix (D170).
2. THE REFUSALS (the lead's gap, 12-03; not built). Each gets its own toy in src/game/gen2/towerRise.test.ts, RED on bfda46e69, then
   GREEN, each refused by name as a TowerRefusal at build:
   (i) a hurt bed on the introduce's storey;
   (ii) a tip socket within one view of the introduce trunk;
   (iii) a first mechanic on its storey;
   (iv) a closed storey with no trunk reaching the storey below.
   Pointers, checked at the line:
   - TowerRefusal is at tower.ts:666 (`new TowerRefusal(miss)`; the miss text is the by-name reason).
   - The tip sockets and their reach: pipeline.ts TIP_NEAR (:4911) and tipMisses (:4917); tipMisses runs at the verdict site (:5139).
   - The stage's hurt places: pipeline.ts hurtMeta (:4986) gives gen2.hurt.
   - The introduce: introTrunk (tower.ts) gives the trunk and its floor y. Its storey is the run of wood at that y (tower.ts runOf). Its
     "view" is one phone screen around the trunk; take the size from the camera rule the tip reach uses, never a new number.
   - firstDown.mts holds no introduceMiss code. a's REPORT names the rules only. Build them in tower.ts as `towerIntroduce(...)` next to
     introTrunk, and throw at the pipeline's verdict site.
3. The engine.ts readers, each alone, base (1451a3bfa) and fix. Find them with
   `git grep -l -E "engine(\.ts)?'|RealPlay|realPlay" -- 'src/**/*.test.ts'`. Add the vineTop.ts readers
   (`git grep -l "vineTop" -- 'src/**/*.test.ts'`). Run in the background, two heavy runs at most.
4. AFTER stills on a scratch merge, never pushed: origin/t-kit-w3a 708789804 + t-kit-w3a-rise a1cace2f8 + t-eng-intro31-b. Build the
   dev page. Shoot with ENG-INTRO31-a's shots31.mjs at 3-1 list index 1 and 4, upright and sideways, plus Pokey mid-climb down, four phones
   at a time at most. Judge: the snapped top drawn at the risen top (trunkTopBox at v.topY) reads as the tree's cut top, with no square
   clip showing behind it (protoArt.ts clips the trunk at topY - 30); its teal hole is lit sideways; it is to scale with Pokey. Push the
   stills and message the lead BEFORE the shipped-stage runs.

## 1. What was built, test first
Engine side (t-eng-intro31-b):
| file | function | change |
|---|---|---|
| src/game/gen2/tower.ts | `TOWER.rise` (new) | 110, ruling (a). |
| src/game/gen2/tower.ts | `riseTrunks` (new) | Going down, EVERY way-down trunk rises TOWER.rise, ruling (b). A way-down trunk is a tree_climb whose top lies level (2 px) with sound wood across its x (6 px in from the wood's ends) and that goes on down more than 20 px. It sets `Vine.risen = 110` and `topY -= 110`. The floor stays whole. The trunk stays a Vine and no platform is added, ruling (d). |
| src/game/gen2/tower.ts | `vineCuts` (and so `stopVines` and `towerVineCuts`) | Skips a risen trunk's own floor (y = topY + risen, within 2 px), so stopVines does not cut the trunk to a 110 px stub. Every other cut is as it was. |
| src/game/gen2/tower.ts | `introTrunk` (new) | The introduce: `firstMet` by `routeAt` over the risen trunks, at (x, floor). Never the highest or the first by x (D130). |
| src/game/gen2/pipeline.ts | the stopVines site (was :3389-3390) | `riseTrunks` runs before `stopVines`, both unrouted (flow down) and routed (each down leg's own vines and wood). |
| src/game/gen2/pipeline.ts | `introOf` (new); the gen2.tower assembly (:4528) | Marks `gen2.tower.intro = { vine, x, y }`. |
| src/game/types.ts | `Vine.risen`; gen2 `tower.intro` | New optional fields. |
| src/game/engine.ts | the `downAtTop` line (:2299) | Down on a floor also climbs when the climb trunk in reach passes his feet and goes on below them (`p.y > topY + 14 && p.y < bottomY - 10`). It is keyed by data, never by `risen`, so it reaches every stage with that shape (logs/downReach-*.txt). Plain floor, a trunk standing on the floor, and a flush top do what they did (T0). The bush hide is the input's inCover (engine.ts :1910), which this line does not touch. A climb trunk passing through a bush is not planted yet. |
| src/game/vineTop.ts | `ledgeOut` (so `vaultSide`, the engine's vault and towerVaults) | Reads a risen trunk's ledge at its floor (topY + risen). Without this, straight up at a risen top vaulted the way he faced and could fall past the floor's end. The realPlay toy caught it, and legsLay's towerVaults verdict went red on b7defe12e. The rule is unchanged: the vault really lands on the floor (realPlay, both cases). |

Kit side (t-kit-w3a-rise a1cace2f8, cut from 708789804; never onto t-kit-w3a itself):
- `vinePair.ts wayDownTrunk` and `w3CapsArt.ts throughFloor` read the floor at `v.topY + (v.risen ?? 0)`.
- So the way-down light (engine.ts:8268), the snapped trunk top with its teal hole (engine.ts:7823, drawn at v.topY, the risen top; its
  hole light at :8275) and Dot's climb-down pick all stay on a risen trunk. Dot's pick is lessons.ts:441, which reads wayDownTrunk.
- On the kit alone no vine has `risen`, so every kit stage reads exactly as before (`?? 0`).

THE MARK THE KIT READS: `stage.gen2.tower.intro = { vine: <Vine.id>, x, y: <its floor> }`, plus `Vine.risen` on every risen trunk.
Kit side (the 12-04 rebuild): Dot's climb-down lesson picks `intro.vine`, and 'tip-still' moves to the first shelf.

NOT touched (the neighbours' lanes, for the 12-04 6 PM batch): tower.ts rule 4d toWall (ENG-EASY31-b); walledEnd and the lay's near
ends (ENG-WALL31-b); handOn; easyMode.ts. walledEnd reads platforms only, and the risen trunk adds none (T4). Every tower.ts function
touched: TOWER, vineCuts, riseTrunks (new), introTrunk (new). Every pipeline.ts function touched: the layout body at the stopVines site,
introOf (new), and the stage return's gen2.tower.

## 2. Counts (each file run alone; every log ends EXIT n)
| run | tree | count line | log |
|---|---|---|---|
| T0 realPlay climbDownRisen.test.ts (3 tests) | base src (= 1451a3bfa) | pass 2, fail 1 (the defect: "down on the floor took hold of the trunk (y 1600, climbing false)"), EXIT 1 | red/T0-climbDownRisen-base.txt |
| T1-T4 towerRise.test.ts | base src | pass 2, fail 2 (T1: TOWER.rise undefined; T3: no intro mark; T2 and T4, the other way, green), EXIT 1 | red/T1-T4-towerRise-base.txt |
| T0 (3 tests) | b7defe12e | pass 3, fail 0, EXIT 0 | green/T0-climbDownRisen-fix.txt |
| T1-T4 | b7defe12e | pass 4, fail 0, EXIT 0 | green/T1-T4-towerRise-fix.txt |
| T0 + the vault toy (4 tests) | b7defe12e (without the vineTop fix) | pass 3, fail 1 ("floor ending 26 px past the trunk: he lands on the floor (y 1972, x 728, grounded false)"), EXIT 1 | red/T0b-climbDownRisen-vault-before-vineTop.txt |
| T0 + the vault toy | bfda46e69 | pass 4, fail 0, EXIT 0 | green/T0-climbDownRisen-fix2.txt |
| legsLay.test.ts | b7defe12e | pass 9, fail 1 (towerVaults: 2 risen tops vault onto no wood, seed 2), EXIT 1 (base 10/10) | logs/readers-b7defe12e-CUT/legsLay.test.txt |
| legsLay.test.ts | bfda46e69 | pass 10, fail 0, EXIT 0 (base 10/10) | green/legsLay-fix2.txt |
| D168 text-readers (d168.sh: hurtFloor first, the gates.md grep, cameraWall) | b7defe12e | 16 files, tests 224, pass 224, fail 0, EXIT 0 (expected 224: LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-fix.txt |
| D168 text-readers | bfda46e69 | 224/224, EXIT 0 (same expected) | logs/d168-bfda46e69.txt |
| tower.ts readers (ENG-INTRO31-a's 20 files) | b7defe12e | CUT by PID (stale after the vineTop edit): NOT A PASS. 7 files ran before the edit and matched the base; legsLay 9/10 is above | logs/readers-b7defe12e-CUT/ |
| tower.ts readers | bfda46e69 | RUNNING at the line | logs/readers-bfda46e69/summary.txt |
| lockall --layouts 16, then --check against the base | bfda46e69 | RUNNING at the line (the b7defe12e run was cut by PID: NOT A PASS) | logs/lockall-bfda46e69.txt, logs/lockcheck-bfda46e69.txt |
| downReach (by data, every listed stage, 16 layouts x 2 settings) | bfda46e69 | queued after the readers | logs/downReach-bfda46e69.txt |
| KIT w3TrunkRise.test.ts | 708789804 | pass 1, fail 1 (the risen trunk is no way down), EXIT 1 | t-kit-w3a-rise: ENG-INTRO31-b-kit/w3TrunkRise-base-708789804.txt |
| KIT w3TrunkRise.test.ts | a1cace2f8 | pass 2, fail 0, EXIT 0 | ENG-INTRO31-b-kit/w3TrunkRise-fix.txt |
| KIT readers of vinePair.ts and w3CapsArt.ts, each alone | base 708789804 = fix a1cace2f8 | vinePair 4/4, vineField 8/8, feelPairRoom 12/12, all EXIT 0 | ENG-INTRO31-b-kit/*-base-708789804.txt, *-fix.txt |

## Polish check
- NO AFTER STILLS this box. Nothing Matt sees is claimed done. On the engine branch alone, a risen trunk's top is protoArt's plain trunk,
  clipped flat at topY - 30: the flat, square top ruling (a) refuses. With t-kit-w3a-rise merged, the snapped top and its lit hole are
  drawn at the risen top. That is judged on the merge stills (next step 4), upright and sideways. It is not judged here.
- a's mock proved the shape (mock/l1-up-rise110.jpg, l4-side-rise110.jpg): one tree going down past the floor. At 110 px, it is about
  his height plus a head.

## Learned
- A trunk's look and its lessons are keyed in kit files by "the top within 14 px of a floor" (vinePair.ts, w3CapsArt.ts). A change to
  where a trunk's top sits must grep that test across every lane's branch, not only its own base.
- A realPlay toy for the moves AROUND the change (climbing UP the risen trunk) found the defect that the tower toys and the lock could not.
  That defect was the vault off a top with no wood at its height. Planting the reverse move is cheap; plant it every time.
- A test helper that reads "wood RISE under its top" also matches a 109 px vine standing on wood (its foot). The way-down shape needs
  "goes on down past that wood" in the same line.
- A run started before an edit is a run on a mixed tree. Cut it by PID, mark it NOT A PASS, and restart it on the commit.

## Lessons applied
- D168: the text-readers before every push of a gen2/engine.ts edit, 224/224 twice.
- D130: the introduce is picked by route (firstMet).
- D151: no roll pinned; T1-T4 read every way-down trunk by property on seeds 1-6.
- D159: the lock base is named by hash (1451a3bfa).
- D170: shipped stages are named for seedlist and castBots in the next step.
- Law 22: towerVaults was not loosened. The finder was made to read where he really lands, and realPlay proves it.
- A test is RED on the base before it is GREEN on the fix. A cut run is not a pass.
