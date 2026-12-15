# ENG-43A-pad: the pad he rides, painted (code head f57c53649, base 38e7b6f0d)

The lead's GO came at 3:12 PM ET on 12-15, with the painting on the lead branch (f9c366d3c): reference/art/hf43/cut/pad.webp, spec-43p
take pad-s11, 300x65 = 150x32.5 world. It now replaces the code ellipse. **Every 4-3 piece is now painted; no code shape is left in the
bud's draw.** Every run below was made in a clean worktree at the code head, except one RED variant (A2), named where it is.

## What changed (file:line on f57c53649)
- `src/assets/w4-43/pad.webp` (300x65).
- **The catalog and inventory.** `reference/art/CATALOG-MASTER.csv` has a new row `w4-43#pad`:
  - layer platform; walk_y 24 file px (12 world, the painted top's middle); walk x 4-295;
  - pokey_scale 0.36, scale_ok y.

  The inventory was regenerated with `catalog_master.py --emit`: w4.json gained 1 row, with 0 changed or removed. Its engine_slot
  names no brick slot, so no stage's lay picks it (the lock below is unchanged).
- **`src/game/budArt.ts`.**
  - 'pad' joins `BUD_ART`, so the stage manifest's 'w4-43' preload loads it with the rest.
  - `PAD_WALK` = 12 and `PAD_OVER` = 10.
  - `drawBudPad`, at the end of the file, draws it stretched in x to the spot's width + 20 with its height kept (32.5), and his walk
    line PAD_WALK under its top.
- **`src/game/w4Play.ts` drawBud.** It draws the stalk first, then the painted pad over it, then the bud on the pad, as the lead's note
  orders. The ellipse is deleted. The stalk still runs from the ground to 12 px under his feet line, so its top tucks under the pad's
  middle. The pad never bobs or tilts; it only lifts with the spot (patience.ts).

## The proof (counts lines copied from the logs; paths under reference/qa-reports/ENG-43A-PAD/)
| Check | Result | Log |
|---|---|---|
| tsc | EXIT 0 | pad-fast.txt |
| touched (tools/team/touched.ts 38e7b6f0d, 10 files, one run) | `# tests 114 # pass 114 # fail 0` EXIT 0 (10 `# file` lines) | touched-f57c53649.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged`, 3264 builds, EXIT 0 | lock-f57c53649.txt |
| RED on the base / GREEN on the head (budArt.test.ts, 6 tests) | see below | pad-redgreen.txt |
| 3 plants, one at a time | 3 of 3 RED (`# fail 1` each); put back: 0 files changed | pad-plants.txt |
| drawcheck, 4-3's toys 4-30..4-33 | `PASS (188 s)` EXIT 0 | pad-drawcheck.txt |
| artcheck, generalitycheck, inventory.test.ts | PASS; PASS (26 literals, 26 known); `# pass 10 # fail 0` | pad-fast.txt |

- **The art-green assertion** (budArt.test.ts test 4). The bud's spot draws `pad.webp`, the spot's width + 20 wide, its walk line 12
  under its top, lifted with him, and no code shape at all. The draw order is stalk, then pad, then bud.
- **RED on the base**:
  - A: the head's test file on 38e7b6f0d as it is cannot load, because PAD_WALK and PAD_OVER are not exported there (`# fail 1`).
  - A2: the base's budArt.ts, w4Play.ts and inventory with only those two constants added. Test 4 goes RED: the base draws `'ellipse'`
    and no `'pad.webp'`. The other 5 pass. This variant ran in the main tree on files checked out from 38e7b6f0d, which were put back
    after (0 changed).
- **GREEN on the head**: `# pass 6 # fail 0`.
- **The plants**:
  1. the code ellipse back in place of the pad -> test 4;
  2. the pad drawn with its top on his feet, so he would stand in its rim -> test 4;
  3. the pad's inventory row with no walk line -> test 1.

## Pictures (real game, the dev server of the head; 390x844 and 844x390 at 2x; pics/)
- **The pad on the floor**: `4-30-bud-closed-*.jpg`, `4-30-bud-mid-*.jpg`, and the bud in shade `4-31-normal-bud-in-shade-*.jpg`.
- **The pad lifted on its stalk**: `4-30-bud-open-*.jpg` (18-20 px up) and `4-30-bud-lifting-*.jpg` (112 px up).
- **The rest, unchanged** from ENG-43A-art: the great bud `4-30-great-*`; 4-31's frond; 4-32's frond bridge and mist. Each still's
  level and lift come from the engine (shoot-open.txt).

## Polish check (judged on the stills, upright and sideways)
- **On the floor**, his feet stand on the pad's top surface, the bud stands on its far end, and its rim lies on the ground. PASS.
- **Lifted**, the pad rides up under his feet and the painted stalk tucks under its middle; no stem pokes out under it. PASS.
- **In shade**, the bud is dimmed and the pad is not. The pad is not the thing that "will not open", so this is a choice, not a miss;
  the lead can rule it. PASS.
- Nothing code-drawn is left on screen for 4-3's buds.

## Lessons applied
D1/D2/D12 (both orientations, the real game), D16 (it stands on its walk line), D19 (the test draws with the real drawBud), D41 (sized
against 89.1: 0.36), inventory first (its own World 4 row), D57 (read the queue before reporting), and no run left in the background.

## Method update (hf-props.md; proposed)
- **A platform piece's catalog row carries its walk line** (walk_y, walk_x0, walk_x1, measured on the cut). Its engine_slot names the
  code that draws it, not a brick slot. A brick-slot name would let gen2's worldSlots pick it for a world's platforms and change every
  lay (the lock proves it did not).

## Hours and cost
- 3:12 PM GO to 3:23 PM ET. One code head.
- Cost is not visible to me. Context: about 30% by my estimate (I can't see it).

## The shade commit (code head 419951bf1, base f57c53649; the lead's ruling, 3:27 PM ET)
In shade, the pad dims WITH its bud, by the same amount, so the plant reads as one plant in one light. drawBudPad takes an `alpha`, and
drawBud passes the bud's `dim` to the pad and to the stalk.

| Check | Result | Log |
|---|---|---|
| touched (10 files, one run) | `# tests 114 # pass 114 # fail 0` EXIT 0 | touched-419951bf1.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged` EXIT 0 | lock-419951bf1.txt |
| RED/GREEN (budArt.test.ts test 4: the pad's alpha in shade = the bud's) | base `# pass 5 # fail 1`; head `# pass 6 # fail 0` | shade-redgreen.txt |
| plant: the pad drawn undimmed again | `# fail 1`; put back, 0 files changed | shade-redgreen.txt |
| drawcheck 4-31 | `PASS (66 s)` EXIT 0 | shade-drawcheck.txt |

Stills: pics-shade/4-31-normal-bud-in-shade-{upright,sideways}.jpg. The pad and the bud are dimmed together. Written 3:40 PM ET.
