# ENG-PERCH-b: R-165.687, every kit's perch frame drawn by its inventory footing (the build, steps 2-3 and the lead's ruling A)

## EXACT NEXT STEP (stamped Thu Dec  3 16:00:33 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-b, code head 795933d73; reports after it)
Built and pushed: steps 2 and 3 and the lead's ruling (A). NOT built: body rule (c). NOT done: the show-first mock with (c), the rest of
step 5. In order:
1. THE LEAD RULED (its last message to me, after my answer that the scale is circular): every perch row gets a TARGET scale (how tall
   this stump or post should read, in Pokey heights). The lead picks it from a mock; the catalog row records it with its basis ("lead's
   pick on <mock file>"), then `python3 tools/art/catalog_master.py --emit`; the engine reads the row, never a typed number. THE MOCK the
   lead asks for (with (c) built in, step 2): per world W1 1-4 (L1 normal piece 30), W4 4-2 (L1 normal piece 8), W9 9-1 (L1 normal piece
   54) and W10 10-1 (L1 normal piece 51), TWO sizes side by side, each with Pokey settled on it by physics: (1) the current capped size
   (stills/ruleA-*.png are that size WITHOUT (c)); (2) the largest size at k <= 1 that covers the box, or the nearest to it. Upright and
   sideways, dumps (feet y, grounded, piece top, walk-line y, bough bark-top y). The lead picks per world; W3, W5 and W8 follow the pick
   by shape (W5 uses W1's frame; W8 is the same stump-and-branch shape; W3 gets a still at the picked size). Where the row's target is
   recorded, drawPerchArt's cap already reads it (feet.json maxH = pokey_scale x pokey_units): put the target in a column the emit
   reads (the lead's call whether pokey_scale itself is overwritten with the target or a new column carries it; ask in one line).
   The lead also asked (done below): every listed piece now gets a bough, 1284 of 1284, not 995.
2. Body rule (c) (the lead's ruling, stands): the frame's body runs down whole at its scale, drawn BEHIND what it meets (the climb trunk,
   the floor or wall below); where it would end in open air it fades over its lower part. Today (795933d73) the body is drawn whole, in
   the platform loop (protoArt.ts drawProtoScene, the 'branch' loop), over the trunks: its painted base ends in the air on a high perch.
   Look at stills/ruleA-*.png first (this box's AFTER of (A) without (c)). A fade needs an offscreen bake (columnDress.ts cachedBake is
   the pattern, keyed by frame and k); drawcheck (PERFORMANCE-RULES §1) must stay inside the budget.
3. SHOW FIRST (the lead, ruling A item 6; the two sizes in item 1): mock W1 1-4 (L1 normal piece 30), W9 9-1 (L1 normal piece 54), ONE W4
   piece (4-2 L1 normal piece 8) and W10 10-1 (L1 normal piece 51, beside ENG-PERCH-a's uncapped MOCK-after-10-1) with (c), upright and sideways, settled by physics, dumps (feet y, grounded, piece top, walk-line y, bough top y) with
   tools/perchshot-b.mjs (reads the real drawImage call; args in logs/dump-ruleA-795933d73.txt's command lines below), message '@parent',
   build on its word.
4. Step 5: readers each alone (logs/readers-base-1451a3bfa.txt vs logs/readers-fix-795933d73.txt; list logs/readers-list.txt), the lock
   (PASS on 416633c75 vs 1451a3bfa, 0 builds differ: logs/lock-compare-1451a3bfa-vs-416633c75.txt; re-run on the final head), paintcheck, drawcheck, AFTER stills W1 W3 W4 W5 W9 W10 up and side, W2 and W6-W8 unchanged, World 3 3-1 on a scratch
   merge into origin/t-kit-w3a (70878980482653343f74693965cf45ad4d558ce9), never pushed. Shipped 1-4 and World 5: BEFORE/AFTER pairs to
   the lead before anything lands; seedlist --check and castBots on 1-4's moved rolls are NOT needed for geometry (draw-only: the lock
   proves it) but the brief asks for them for a shipped stage that moves on screen: ask the lead.

## What was done (each with its counts line)
- **Step 2 (c03f8d9d2), ruling (a):** the walk spans of the two stump-plus-branch frames corrected to the stump's flat top, measured by
  alpha (tools/stumptop.py: the solid run, alpha >= 128, per row of the frame): W1 `props-atlas#perch` 2-426 -> **2-149** (row 72, the
  walk_y, is 2-149; the run holds 1-149 over rows 64-80); W8 `kits/w8#perch` 33-348 -> **33-169** (the stump's rim, held 33-169 over rows
  18-28; walk_y 9 kept, ruling a). Noted in each row's footing cell. `python3 tools/art/catalog_master.py --emit`: logs/emit.txt EXIT 0;
  only those two rows change in the json files. The test on c03f8d9d2 alone (clean worktree): `# tests 1 # pass 0 # fail 1`, **68** lines
  off (base 66, ENG-PERCH-a/logs/test-perchFooting-RED-1451a3bfa.txt): the +2 are W1 boxes 1165-1280 and 1536-1700, now "span short"
  (the old span ran over the leaves); W8's lines change their numbers, not their count (logs/test-perchFooting-after-step2-c03f8d9d2.txt).
- **Step 3 (8e8156824 -> 416633c75):** drawPerchArt places the frame by its inventory footing, the call site passes p.x. My first cut
  (8e8156824) read the footing with loadInventory and made protoArtReady wait for it: that held every painted piece back until a lazy
  json loaded; **towerGround.test.ts went 3/3 -> 0/3** (logs/readers-base-1451a3bfa.txt has it 3/3; the stopped fix run showed 0/3).
  Fixed in 416633c75: `--emit` also writes **src/game/art/inventory/feet.json** (the 9 perch rows of the world sheets, same cols and rows
  as a world file, generated, never hand-edited), imported with no wait by inventory.ts `frameFoot(file, frame)`; protoArtReady is as on
  the base. In a clean worktree: perchFooting 1/1, towerGround 3/3, inventory.test 10/10.
- **The lead's ruling (A) (795933d73):** k = min(cover the box, 1 (never past its painted size), the row's pokey_scale x pokey_units /
  frame h (never past its scale against Pokey, read from the row)). The stump's walk span sits over the climb (trunkX), clamped inside the
  box. Where the frame cannot cover the box, the box is drawn as the bough it is (drawBranchArt, the piece's own style) FIRST, cut at the
  stump's middle on a side the stump closes, so the bough runs in behind the stump's body; its top is drawBranchArt's own (the bark top 2 px
  under the walkable top). perchFooting.test.ts held to the ruling (walk line 2 px; k under the cap; frame span + bough cover the box;
  nothing drawn over the frame): **on 1451a3bfa `# tests 1 # pass 0 # fail 1`, 78 lines** (logs/test-perchFooting-ruleA-on-1451a3bfa.txt);
  **on uncapped 416633c75 `# pass 0 # fail 1`, 27 lines** (the cap; logs/test-perchFooting-ruleA-on-416633c75.txt); **on 795933d73
  `# tests 1 # pass 1 # fail 0`** (logs/test-perchFooting-ruleA-GREEN-fix.txt). `npx tsc --noEmit -p .` EXIT 0.
- **Sizes (ruling A item 5; logs/perchsize-capped-795933d73.txt, from ENG-PERCH-a's scan of every listed stage, layouts 1-16, both
  settings):** drawn height in Pokey heights (89.1 units), CAPPED vs TODAY: W1 2.42 vs 1.12-2.38; W3 4.11 vs 3.48; W4 3.65 vs 2.81-3.49;
  W5 (W1's frame) 2.42 vs 1.12-2.04; W9 1.80 vs 1.68-2.81; W10 1.80 vs 4.94. **Pieces with a bough beside the stump: 1284 of 1284** (W1
  97, W3 32, W4 604, W5 234, W9 196, W10 121): the row's Pokey-scale cap binds before k <= 1 on every frame (my first count, 995, was for
  k <= 1 alone; logs/perchsize-8e8156824.txt is the uncapped table). The 3-1 kit tree (708789804): logs/perchsize-3-1-kit708789804.txt
  (uncapped table; capped W3 is 4.11 Pokey, k 1.00).

## Readers (each file alone, clean worktrees; base logs run by me on 1451a3bfa)
Base: logs/readers-base-1451a3bfa.txt (EXIT 0, every file). Fix: logs/readers-fix-795933d73.txt (a run started in my container; rows
the last four rows finished after the line; the log ends EXIT 0 and every row is read: 33 of 33 files: 31 equal to the base, perchFooting new and GREEN, stumps the same 1 fail as on the base).
stumps.test.ts fails 1 of 3 on the BASE too (a log on a stump, conditions 1): not this lane's.

| file | base 1451a3bfa | fix 795933d73 | verdict |
|---|---|---|---|
| src/game/mixer/stumps.test.ts | tests 3 pass 2 fail 1 (exit 1) | tests 3 pass 2 fail 1 (exit 1) | SAME AS BASE (red on the base too: not this lane's) |
| src/game/helpLadder11.test.ts | tests 5 pass 5 fail 0 (exit 0) | tests 5 pass 5 fail 0 (exit 0) | PASS (same as base) |
| src/game/towerGround.test.ts | tests 3 pass 3 fail 0 (exit 0) | tests 3 pass 3 fail 0 (exit 0) | PASS (same as base) |
| src/game/perchFooting.test.ts | not on this commit | tests 1 pass 1 fail 0 (exit 0) | PASS (new test, GREEN) |
| src/game/columnDressFoot.test.ts | tests 3 pass 3 fail 0 (exit 0) | tests 3 pass 3 fail 0 (exit 0) | PASS (same as base) |
| src/game/w1NewArt.test.ts | tests 12 pass 12 fail 0 (exit 0) | tests 12 pass 12 fail 0 (exit 0) | PASS (same as base) |
| src/game/chasePiece.test.ts | tests 19 pass 19 fail 0 (exit 0) | tests 19 pass 19 fail 0 (exit 0) | PASS (same as base) |
| src/game/w1Pits.test.ts | tests 21 pass 21 fail 0 (exit 0) | tests 21 pass 21 fail 0 (exit 0) | PASS (same as base) |
| src/game/footing.test.ts | tests 3 pass 3 fail 0 (exit 0) | tests 3 pass 3 fail 0 (exit 0) | PASS (same as base) |
| src/game/rockLooks.test.ts | tests 6 pass 6 fail 0 (exit 0) | tests 6 pass 6 fail 0 (exit 0) | PASS (same as base) |
| src/game/bankCull.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base) |
| src/game/groundSeams.test.ts | tests 11 pass 11 fail 0 (exit 0) | tests 11 pass 11 fail 0 (exit 0) | PASS (same as base) |
| src/game/stageManifest.test.ts | tests 6 pass 6 fail 0 (exit 0) | tests 6 pass 6 fail 0 (exit 0) | PASS (same as base) |
| src/game/boughSpans.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base) |
| src/game/pitPocket.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base) |
| src/game/qaW123.test.ts | tests 8 pass 8 fail 0 (exit 0) | tests 8 pass 8 fail 0 (exit 0) | PASS (same as base) |
| src/game/groundStack.test.ts | tests 16 pass 16 fail 0 (exit 0) | tests 16 pass 16 fail 0 (exit 0) | PASS (same as base) |
| src/game/deepRiverLid.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/columnDressLay.test.ts | tests 5 pass 5 fail 0 (exit 0) | tests 5 pass 5 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/worlds/w1Arc17.test.ts | tests 10 pass 10 fail 0 (exit 0) | tests 10 pass 10 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/worlds/w3Thorns.test.ts | tests 7 pass 7 fail 0 (exit 0) | tests 7 pass 7 fail 0 (exit 0) | PASS (same as base) |
| src/game/pieceHook.test.ts | tests 8 pass 8 fail 0 (exit 0) | tests 8 pass 8 fail 0 (exit 0) | PASS (same as base) |
| src/game/stackViewFloor.test.ts | tests 5 pass 5 fail 0 (exit 0) | tests 5 pass 5 fail 0 (exit 0) | PASS (same as base) |
| src/game/w2NextArt.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base) |
| src/game/w6WheelArt.test.ts | tests 4 pass 4 fail 0 (exit 0) | tests 4 pass 4 fail 0 (exit 0) | PASS (same as base) |
| src/game/art/inventory.test.ts | tests 10 pass 10 fail 0 (exit 0) | tests 10 pass 10 fail 0 (exit 0) | PASS (same as base) |
| src/game/art/invDress.test.ts | tests 6 pass 6 fail 0 (exit 0) | tests 6 pass 6 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/worlds/w2.test.ts | tests 10 pass 10 fail 0 (exit 0) | tests 10 pass 10 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/worlds/w2Arc29.test.ts | tests 14 pass 14 fail 0 (exit 0) | tests 14 pass 14 fail 0 (exit 0) | PASS (same as base) |
| src/game/gen2/worlds/w3.test.ts | tests 10 pass 10 fail 0 (exit 0) | tests 10 pass 10 fail 0 (exit 0) | PASS (same as base; finished after the line, log EXIT 0) |
| src/game/gen2/worlds/w1Arc18.test.ts | tests 14 pass 14 fail 0 (exit 0) | tests 14 pass 14 fail 0 (exit 0) | PASS (same as base; finished after the line, log EXIT 0) |
| src/game/gen2/brickSlots.test.ts | tests 5 pass 5 fail 0 (exit 0) | tests 5 pass 5 fail 0 (exit 0) | PASS (same as base; finished after the line, log EXIT 0) |
| src/game/dressArt.test.ts | tests 2 pass 2 fail 0 (exit 0) | tests 2 pass 2 fail 0 (exit 0) | PASS (same as base; finished after the line, log EXIT 0) |

Full unit suite (the CLAUDE.md line) on 795933d73: logs/unit-full-795933d73.txt, finished after the line: # tests 4590, # pass 4587, # fail 0,
# todo 3 (the three marked TODO: R-165.312 flag placer, the 4-3 boulder wall check twice; not this lane), EXIT 0. src/game/mixer/ is not in
that line's globs, so stumps.test is read only in the readers table above (its 1 fail is on the base too).

## The lock
PASS: `npx tsx tools/engine/lockall.ts --layouts 16 --out` on the base 1451a3bfa (logs/lock-1451a3bfa.txt: wrote 3264 builds of 102
stages, EXIT 0) and on 416633c75 (logs/lock-416633c75.txt: 3264 builds, EXIT 0), compared file to file (logs/lock-compare-1451a3bfa-vs-
416633c75.txt): **builds that differ: 0; stages moved: none**. 416633c75 carries every catalog, json and feet.json change; the commits
after it (795933d73 and the REPORT commits) change only drawPerchArt's drawing and frameFoot's maxH (no generator file), so no stage's
build can move. The next member re-runs it on the final head after (c) (the lock is cheap: about 13 minutes).

## Stills (AFTER of ruling A, WITHOUT body rule (c); built dev page of 795933d73, Pokey dropped over the piece and landed by physics)
Dumps: logs/dump-ruleA-795933d73.txt (perchshot-b.mjs, the frame's REAL drawImage call on the page; walk line = its dest y + walk_y x k).

- stills/ruleA-1-4-L1-normal-p30-up.png: feet 5891.0, grounded True, piece top 5891.0, walk line 5891 (offset 0), k 0.586, frame [291, 5849, 260, 216], stump walk span [292, 378] in box 195-415; drawn just before it (the bough slices and trunk, dest x y w h): [[534, 6274, 97, 33], [630, 6274, 7, 33], [187, 5877, 22, 54], [208, 5877, 200, 54], [408, 5877, 9, 54]]
- stills/ruleA-9-1-L1-normal-p54-up.png: feet 326.0, grounded True, piece top 326.0, walk line 326 (offset 0), k 0.422, frame [15599, 322, 128, 160], stump walk span [15631, 15697] in box 15574-15794; drawn just before it (the bough slices and trunk, dest x y w h): [[15622, 315, 84, 138], [15622, 183, 84, 138], [15559, 324, 37, 47], [15595, 324, 174, 47], [15769, 324, 43, 47]]
- stills/ruleA-4-2-L1-normal-p8-up.png: feet 329.0, grounded True, piece top 329.0, walk line 329 (offset 0), k 0.765, frame [1001, 219, 260, 325], stump walk span [1078, 1193] in box 1082-1252; drawn just before it (the bough slices and trunk, dest x y w h): [[1080, 417, 84, 167], [1080, 256, 84, 167], [1077, 326, 17, 30], [1093, 326, 147, 30], [1240, 326, 18, 30]]
- stills/ruleA-1-4-L1-normal-p30-side.png: feet 5891.0, grounded True, piece top 5891.0, walk line 5891 (offset 0), k 0.586, frame [291, 5849, 260, 216], stump walk span [292, 378] in box 195-415; drawn just before it (the bough slices and trunk, dest x y w h): [[794, 6174, 97, 33], [890, 6174, 7, 33], [187, 5877, 22, 54], [208, 5877, 200, 54], [408, 5877, 9, 54]]
- stills/ruleA-9-1-L1-normal-p54-side.png: feet 326.0, grounded True, piece top 326.0, walk line 326 (offset 0), k 0.422, frame [15599, 322, 128, 160], stump walk span [15631, 15697] in box 15574-15794; drawn just before it (the bough slices and trunk, dest x y w h): [[15622, 315, 84, 138], [15622, 183, 84, 138], [15559, 324, 37, 47], [15595, 324, 174, 47], [15769, 324, 43, 47]]
- stills/ruleA-4-2-L1-normal-p8-side.png: feet 329.0, grounded True, piece top 329.0, walk line 329 (offset 0), k 0.765, frame [1001, 219, 260, 325], stump walk span [1078, 1193] in box 1082-1252; drawn just before it (the bough slices and trunk, dest x y w h): [[1080, 417, 84, 167], [1080, 256, 84, 167], [1077, 326, 17, 30], [1093, 326, 147, 30], [1240, 326, 18, 30]]
- Bough top: drawBranchArt's own rule (protoArt.ts drawBranchArt: the bark top 2 px under the walkable top); the dump records the bough's slices' dest rects, not its bark line: the next member adds the bough's bark-top y to the dump (the lead asked for it).
- stills/ruleA-10-1-L1-normal-p51-up.png (W10 at the row's capped 1.8 Pokey, the lead asked for it beside ENG-PERCH-a's uncapped stills/MOCK-after-10-1-L1-normal-p51-up.png; logs/dump-ruleA-10-1-795933d73.txt): feet 352.6, grounded True, piece top 352.6, walk line 352.6 (offset 0), k 0.303, frame [15392, 323, 73, 160], shelf walk span [15393, 15465] in box 15339-15559
- stills/ruleA-10-1-L1-normal-p51-side.png (W10 at the row's capped 1.8 Pokey, the lead asked for it beside ENG-PERCH-a's uncapped stills/MOCK-after-10-1-L1-normal-p51-up.png; logs/dump-ruleA-10-1-795933d73.txt): feet 352.6, grounded True, piece top 352.6, walk line 352.6 (offset 0), k 0.303, frame [15392, 323, 73, 160], shelf walk span [15393, 15465] in box 15339-15559

## Function table (for the 12-04 6 PM batch; neighbours: ENG-EASY31-c tower.ts rule 4d, ENG-INTRO31-d pipeline.ts/engine.ts/vineTop.ts,
## ENG-WALL31-d tower.ts BAND: none of their files is touched here)
| file | what changed |
|---|---|
| src/game/protoArt.ts | drawPerchArt (new signature: + perchLeft, + bough), PERCH_TUCK; the call site in drawProtoScene's branch loop passes p.x and p; import frameFoot |
| src/game/art/inventory.ts | FrameFoot, frameFoot(file, frame), static import of ./inventory/feet.json |
| src/game/art/inventory/feet.json | NEW, generated by --emit |
| src/game/art/inventory/w1,w2,w5,w6,w7,w8,w10.json | the two corrected rows (generated) |
| tools/art/catalog_master.py | emit(): also writes feet.json |
| reference/art/CATALOG-MASTER.csv | rows props-atlas#perch (walk_x1 149) and game/kits/w8#perch (walk_x1 169), each with how it was measured |
| src/game/perchFooting.test.ts | held to the lead's ruling A (cap, bough coverage, bough behind) |

## Polish check
Each still opened and looked at the way Matt will see it on a phone. These are (A) WITHOUT body rule (c): NOT the finished look.
- ruleA-1-4 up / side (W1, SHIPPED): the stump top is at his feet and the mossy bough runs behind it along the whole box, one floor
  (dump: walk line 5891 = feet 5891, grounded). The stump's leafy branch shows to his right. Reads right ON TOP. ROUGH below: the stump's
  body sits on the thinner climb trunk, so it reads as a stump on a pole. (c) is what fixes that.
- ruleA-9-1 up / side (W9): he stands on the stump top and the dark slab bough beside it, one floor (326.0 = 326.0, grounded). ROUGH: the
  stump's rooted base ends in the air on top of the ladder, so it reads as a stump balanced on a ladder. That is (c).
- ruleA-4-2 up / side (W4): he stands in the gnarled bough's crook at the floor (329 = 329, grounded), with the slate plank bough to its
  right. Its twisted body runs down and left in front of the climb's blue-grey pillar and ends over the ground. The pillar's square top
  stands about 60 px over the floor beside him. Its pillar is drawn the same way on the base, so that is not from this change, but the
  next member checks it against ENG-PERCH-a's before-4-2 still. MILD ROUGH.
- ruleA-10-1 up / side (W10, capped 1.8 Pokey, k 0.303): he stands on the iron grate bough, and the rusty post's small shelf sits under
  his feet at the grate's left end, one floor (352.6 = 352.6, grounded). The shelf is small (72 units) but the grate carries the floor, so
  it reads as a post holding up a grate. Reads RIGHT ON TOP, and to my eye truer to his scale than a's uncapped 4.9 Pokey post. ROUGH:
  the post's bottom ends in the air over the scaffold and the water. That is (c).
- Not done in this box: the W3 and W5 AFTER stills; W2 and W6-W8 unchanged (none is drawn on a listed stage, ENG-PERCH-a drawpath).

## Learned
- A painter must never wait on a lazy load to say it is ready: protoArtReady gates every painted piece, so making it wait on a 200 KB
  inventory chunk blanked a whole test file's art (towerGround 3/3 -> 0/3). Data a painter reads as it draws ships as a small generated
  table imported with no wait (feet.json), emitted by the same tool as the inventory so it can never drift.
- Run the readers of the file you change on the FIRST cut, not the last: towerGround caught the readiness regression in seconds.
- A cap "to Pokey's scale" read from the row is only as true as the row's on_screen_px: W6-W10's rows (part B2) carry a nominal 160, so
  the cap shrinks W10's shelf to a third of today. Check where a row's number came from before a painter is bound to it.
- The order the brief gave (step 2 then re-run the test before step 3) was kept by committing step 2 alone and running the test on that
  commit in a clean worktree after step 3 was written: the commit, not the working tree, is what a count names.

## Method used
ENG-PERCH-a's EXACT NEXT STEP 2-5 with the lead's rulings (a)(b)(c), then the lead's ruling (A) and its scale ruling; reference/roles/
ENGINE.md (test first, readers each alone against base logs I ran, clean worktrees). NOT read at the start: LAWS.md and LESSONS.md were
read in full only before this report (a miss: the brief says once at the start); reference/methods/level.md does not apply (no level).

## Method update (proposed; the lead decides)
- A painter that needs inventory data as it draws reads a small generated table (inventory/feet.json, emitted by catalog_master --emit)
  through inventory.ts, never a lazy world file: proof, towerGround.test 3/3 -> 0/3 with the lazy read (8e8156824), 3/3 with feet.json.
  Proposed for gates.md or ENGINE.md: "protoArtReady never waits on anything but the sheets".
- A catalog value that a painter will be BOUND to (pokey_scale, on_screen_px) is checked for where it came from before the rule ships:
  every perch row's on_screen_px was a nominal width (260 or 160), so the Pokey-scale cap read back the old draw (the lead's target-scale
  ruling fixes it).
- The perch shooter (tools/perchshot-b.mjs) reads the frame's REAL drawImage call on the page, not the painter's formula: a dump that
  re-computes the formula proves nothing about the draw (D19 in a new place).

## Lessons applied
Law 3 (the predecessor's counts re-run on commits; the cap count corrected 995 -> 1284 and sent); law 22 / D121 (the test changed only to
the lead's ruling, proven RED on the base (78) and on the uncapped commit (27), GREEN on the fix); D19 (the shooter reads the real
drawImage call); D41 (Pokey 89.1 units, from heroSprite.ts via pokey_units); D59 (every run still going at the line is named UNRUN: the
fix-side readers' last rows and the full suite); D115 (no run read the tree being edited: clean worktrees per commit);
D153/D159 (the lock base named by hash, 1451a3bfa; compared as two --out files of the same tool, never a --check with no file); D168 (every
test file that reads protoArt.ts or the inventory, each alone, base and fix); D173 (stills from a fresh dev build, not a hot reload);
D57 (ReadNotifications at the pushes; three lead rulings read and built on); D30 (every time pasted from `date`). Logs end EXIT n; runs
killed by PID only. MISSED: LAWS.md and LESSONS.md read in full only before the report, not at the start.
