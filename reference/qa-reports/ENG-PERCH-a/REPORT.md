# ENG-PERCH-a: R-165.687, every kit's perch frame drawn by its inventory footing. Step 1 (show first, no code)

## EXACT NEXT STEP (stamped Thu Dec  3 15:34:45 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch, base 1451a3bfa)
THE LEAD RULED (message after step 1): (a) W1/W5/W8 floor = the STUMP TOP (walk_y stands); the inventory WALK SPAN of those rows is the
coarse part: correct it to the stump's flat top, measured by alpha on the art, in reference/art/CATALOG-MASTER.csv (then
`python3 tools/art/catalog_master.py --emit`; the json is never hand-edited), noting how it was measured. Shipped 1-4 moving 22-48 px is
accepted. (b) W4 is IN: one rule, every world, no per-world offsets. (c) THE BODY: never a hard cut in the air; the body runs down whole
at its scale, drawn BEHIND what it meets (the climb trunk, the floor or wall below); where it would end in open air it fades over its
lower part as branchSlices' bare draw does. The walk span covers the box, capped to Pokey's scale: COUNT the pieces the cap cannot cover
and send the lead the count.
1. DONE: TEST FIRST, src/game/perchFooting.test.ts (by behaviour: the perch frame's drawImage call into a recording context, footing
   read from the inventory json at run time). RED on 1451a3bfa: `# tests 1 # pass 0 # fail 1`, 66 draws off their footing across all 9
   frames (W1 -22.4..-38.8, W2 -2.1..-3.7, W3, W4, W6-W10; spans short of the box), logs/test-perchFooting-RED-1451a3bfa.txt.
   NOTE: W2/W6-W8 frames are never drawn on a listed stage today; the test still holds them to the rule (one rule for every frame).
2. NEXT: correct the W1 (props-atlas#perch) and W8 (kits/w8#perch) walk span rows by alpha (ruling a); re-run the test (W1/W8 lines move).
3. Then drawPerchArt(ctx, trunkX, y, right, left): `k` from the box over the walk span, capped to Pokey's scale (inventory pokey_scale);
   top = y - walk_y*k; left so the walk span covers the box; the call site (protoArt.ts ~2303) passes p.x. GREEN on the test.
4. SHOW FIRST before the body treatment (c) is built in: mock W1 1-4 and W9 9-1 with (c), upright and sideways, settled, dumps; send the
   lead; build on its word.
5. Then D168 text-readers is NOT needed (no gen2/engine.ts edit) unless one is made; each test that reads protoArt.ts alone, counts from
   base logs; lock (`npx tsx tools/engine/lockall.ts --layouts 16 --out`, base and fix: draw-only, must not move), paintcheck, drawcheck;
   AFTER stills in W1, W3, W4, W5, W9, W10 upright and sideways; W2 and W6-W8 pixel-identical (none drawn on a listed stage).
Tools: reference/qa-reports/ENG-PERCH-a/tools/ (perchshot.mjs on a `NODE_ENV=development npx vite build --mode development` build,
PW=/opt/node-tools/node_modules/playwright/index.js; perchscan.mts; drawpath.mts; mock-scratch-patch.py).

## Step 1: where a perch is drawn, by data on the real draw path (logs/perchscan-1451a3bfa-part{0,1,2}.txt, logs/drawpath-1451a3bfa.txt)
- **The scan** (tools/perchscan.mts): every listed stage (102, generateAllLevels, not secret), both settings, layouts 1-16, every 'branch'
  piece drawPerchArt's own guard takes (protoArt.ts 2291-2304: h < 50, not push/art, width <= 220, not fragile, a tree_climb vine
  (not rope/pair/field) whose top is inside it). It computes where the frame's inventory walk line lands: `walk - piece.y =
  h * (walk_y / f.h - 0.42)`.
- **The real draw path narrows it** (tools/drawpath.mts, engine.ts 7798): drawProtoScene runs only with paintKit, and is given
  `proto.ladders ? swingVines : plainVines`. **World 2 (2-6, the only W2 stage with rows) is a ladder stage: no tree_climb vine reaches the
  loop, so NO perch is drawn in World 2** (seen: stills/before-2-6-L1-normal-p78-up.png, a plank deck and a rope ladder, no w2#perch frame).
  The scan's 2-6 rows are dropped below. Worlds 6, 7 and 8: no perch rows on any listed stage (their frames are never drawn today).
- **Per world (logs/perch-offsets-by-world-1451a3bfa.txt; negative = the frame's walk line ABOVE the floor he stands on):**

| world | frame (KIT_FRAMES / PROTO_FRAMES) | inventory walk_y / h | stages drawing a perch | pieces (16 layouts x 2) | walk line vs floor | walk span short of the box's left end |
|---|---|---|---|---|---|---|
| W1 (shipped) | props-atlas#perch 443x368 | 72 / 368 (.196) | 1-4 | 97 | -22.4 .. -47.5 px | 77 of 97 |
| W2 (shipped) | w2#perch 356x615 | 252 / 615 (.410) | none (ladder stage) | 0 | (would be -2.1 .. -4.3) | - |
| W3 base | w3#perch 260x366 | 3 / 366 (.008) | 3-4 | 32 | -127.5 px | 32 of 32 |
| W3 kit (708789804) | same | same | 3-1 | (logs/perchscan-3-1-kit708789804.txt) | -69.6 .. -124.1 px | all |
| W4 | w4#perch 340x425 | 144 / 425 (.339) | 4-1 4-2 4-4 4-5 4-6 4-8 | 604 | -20.3 .. -25.3 px | 604 of 604 |
| W5 | W1's frame (no kit perch) | .196 | 5-M 5-6 5-8 | 234 | -22.4 .. -40.8 px | 228 of 234 |
| W9 | w9#perch 304x380 | 10 / 380 (.026) | 9-1 9-3 9-4 9-5 9-6 9-8 9-9 | 196 | -59.1 .. -98.4 px | 196 of 196 |
| W10 | w10#perch 241x530 | 97 / 530 (.183) | 10-1 10-3 10-6 10-7 10-9 | 121 | -104.2 px | 121 of 121 |

  No world's drawn perch is within 2 px today. The "short of the box" column: the frame is placed by the VINE (left = trunkX - 0.2 w),
  not by the box, so the piece's own left part (e.g. 1-4 piece 30: box 195-415, art 305-455) is an invisible floor.
- **The frames themselves** (stills/frames-all-kits.png: cyan = inventory walk line, green = inventory walk span, red = 0.42 h where the
  painter puts the floor, orange = 0.2 w where it centres the trunk): W3, W8, W9 are stumps whose only top is the frame's top (red cuts
  their middle); W10 is a post with a shelf (red is in empty air under the shelf); W2, W6, W7 are near (.410, .398, .375); W4's bough top
  is .339; **W1's and W8's frames are a stump plus a branch growing right: the inventory's walk_y is the stump top and its walk span
  (2-426, 33-348) runs over the leaves**, so for these two the inventory row may be the coarse one, not the painter: the lead rules (a).

## BEFORE stills (built dev page, fresh load, Pokey dropped 30 px over the piece and landed by the engine's own physics; dumps in logs/)
Dump fields: feetY (player.y: his feet, engine.ts 2669 lands him with p.y = plat.y), grounded, pieceTop, the drawn frame's rect and
walk-line y (drawPerchArt's own numbers + the inventory row), walk span.
- before-1-4-L1-normal-p30-up / -side (W1, SHIPPED): feet 5891 = piece top 5891, grounded true; walk line 5863: **offset -28**. He
  stands in front of the stump, its top at his waist; the box's left 110 px (195-305) has no art under it.
- before-2-6-L1-normal-p78-up / -side (W2, SHIPPED): feet 6161 = top 6161, grounded; NO perch frame on screen (ladder stage): the
  -3.7 is the frame that would be drawn. World 2 does not move.
- before-3-1-L2-normal-p80-up (W3, kit tree 708789804): feet 2696 = top 2696, grounded; walk line 2603.8: **offset -92.2**. He stands in
  the stump's middle, its mossy top over his head (the defect as ENG-EASY31-c found it).
- before-4-2-L1-normal-p8-up (W4): feet 329 = top 329, grounded; walk line 308.7: **-20.3**; he stands sunk into the bough's crook.
- before-9-1-L1-normal-p54-up (W9): feet = top 325.99, grounded; walk line 227.6: **-98.4**; in front of the stump's middle.
- before-10-1-L1-normal-p51-up (W10): feet = top 352.57, grounded; walk line 248.3: **-104.3**; he stands in AIR beside the post, the
  shelf 104 px over his head. stills/before-w4-w9-w10-up-sheet.png shows the three side by side.

## The planned AFTER (mocked on the real page: stills/MOCK-after-*-up.png, side by side with BEFORE in
## stills/BEFORE-vs-MOCK-after-up-sheet.png; logs/dump-MOCK-after-scratch.txt: feet = piece top, grounded, on all four)
The mock (scratch edit of drawPerchArt, never pushed): walk line on the piece top, walk span over the box with 4 px tucked each end,
the frame's body clipped 90 px under the floor. What it shows, judged the way Matt will:
- W10 10-1: the shelf now under his feet, the post beside him: reads right.
- W3 3-1: the mossy stump top at his feet, one floor with the bank: reads right on top; under it see the next point.
- W1 1-4 and W9 9-1: the stump top at his feet, BUT the 90 px clip leaves a flat-bottomed block (a cut stump floating on air; W1's
  reads as a crate). ROUGH: the real fix must not hard-clip a stump's body. Options for the build (lead's call): let the body run down
  to the next floor or behind the tower wall, or fade it out (as branchSlices' bare draw does), or scale it to Pokey without a crop.
- W1's frame scaled by the inventory walk span (2-426, stump + leaves) makes the stump narrow vs the box: ruling (a) again.
drawPerchArt places the frame by its own footing: `top = y - walk_y * k`, `left` so `[walk_x0, walk_x1] * k` covers [p.x, p.x + p.width]
(k from the box: k = width / (walk_x1 - walk_x0), capped so the frame stays to Pokey's scale, and the lower body cropped as
branchSlices' bare draw clips, never a giant stump). W2 is not drawn (no change). World 1 and 5 move by 22-48 px (the stump drops to his
feet) unless the lead rules (a) the other way.

## Polish check (each still looked at the way Matt will on a phone)
- before-1-4 up: the stump top at his waist, the branch and leaves to his right; reads as standing in front of a stump, the left part of
  his floor is air. ROUGH (the defect, shipped).
- before-3-1 up: his whole body inside the stump, moss over his head. ROUGH (the defect).
- before-4-2 up: sunk 20 px into the bough's crook. ROUGH, mild.
- before-9-1 up: in front of the stump's middle. ROUGH.
- before-10-1 up: standing on nothing, a shelf over his head. ROUGH (the worst read).
- before-2-6 up: a plank deck and a ladder, reads right (no perch drawn).
- Sideways (stills/before-w3-w4-w9-w10-side-sheet.png, and each -side.png; same dump numbers as upright, grounded true on all):
  3-1 he is inside the stump, its moss over his head; 4-2 sunk in the crook; 9-1 in front of the stump's middle; 10-1 standing in air
  beside the post, the shelf over his head. ROUGH, the same defect each way. 1-4 and 2-6 sideways: as upright.

## Learned
- The perch's real draw path has two gates outside drawPerchArt's own loop: paintKit (engine.ts 7729) and the ladder swap of the vine
  list (engine.ts 7798). A scan that copies only the loop's guard counts World 2 perches that are never drawn: read the call site too.
- player.y is his FEET (engine.ts 2669), not his top: the first dump printed y + height (48 px low) until the still showed it.
- In a dev build `window.__engine` is the engine OBJECT (engine.ts 1108 replaces App's function): use clip.mjs's typeof guard; a
  sideways still needs more than 2.5 s for the camera to reach a dropped Pokey.

## Lessons applied
Law 3 (check the fact: the scan's W2 rows were checked against the real still and dropped); show first (no code); logs end EXIT n;
no roll numbers in any test (none written).
