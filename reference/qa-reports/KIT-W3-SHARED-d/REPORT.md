# KIT-W3-SHARED-d: freeze + land World 3's shared bricks; R-165.646 / .647. Written 12:51 PM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
0. **R-165.646 PAINT JOB (the lead's ruling A; for the next K3 box, in the HF environment).** Repaint 4 frames of
   `src/assets/kits/w3.webp` (2048x1229) IN THE SAME RECTS (kitAtlasData.ts '3' unchanged; nothing outside a rect touched):
   | frame | rect x,y,w,h | footing it must keep (catalog walk_y / walk_x0..x1; protoArt.ts measure/solidTop) |
   |---|---|---|
   | branch | 1068,892, 564x164 | painted top at row 15, solid from x 76 to 513 |
   | branchCreak | 957,626, 562x242 | top at row 5, x 66..516; the same bough with one crack; NO pink puff (today's magenta leftover) |
   | snapL | 780,892, 286x168 | the left half of the same bough, splintered right end, top near row 5-15 |
   | snapR | 1521,626, 284x181 | the right half, splintered left end, top near row 5-15 |
   Start image: `src/assets/w1-1113/w14-roughbough.webp` (707x180: a rotting bough, bracket fungus), img2img on Hugging Face. Look: WOOD
   (bark, moss, small bracket fungus), never stone; World 3's cool tint (about R x0.55, G x0.72, B x0.85 on the source, as
   `stills/R646-candidates-at-pokey-scale.jpg` row 5), painted EVENLY lit (STAGE-RULES §4: the game lights it); bracket fungus may carry a
   small teal glow. Cut on magenta #FF00FF. Proof: lock byte-identical (no collider moves), artcheck, artuse, stills of every W3 brick
   and 3-1's shelves lit + dark, upright + sideways, Pokey on them (feet on the paint). On landing, the four rows go back to
   float_class 'may float' (wood), with kind 'grotto bough', in the same commit.
0b. **The check that would have caught it (proposal, R-number the lead's):** 'anything drawn with nothing under it is catalogued may
   float'. Where: `tools/engine/paintcheck.ts` (it already walks every stage, listed seed and setting and knows which drawer draws each
   block, R-165.292): for every block the kit's thin painter draws (drawBranchArt: frames branch/branchCreak/snapL/snapR) with no solid
   top within its x-span below it (nothing under it), map the frame to its catalog row (`w<N>#<frame>`, inventory.ts) and fail unless
   float_class is 'may float' or 'hangs'. Plant: World 3's shelves with w3#branch 'grounded' -> RED by stage/piece/row (true today:
   it starts with a shrink-only known list, the W3 bricks and 3-1, cleared by the repaint). A fast twin in
   `src/game/art/inventory.test.ts`: every world's kit 'branch' family row must be 'may float' (red for World 3 today, so it lands
   with the repaint).
0c. **DONE here: the catalog's root cause.** The 7 World 3 stone frames tagged 'may float' are now 'grounded': branch, branchCreak, snapL,
   snapR, perch (a stone pillar), bank, mossStrip (`stills/` `stills/R646-w3-kit-stone-frames.jpg`; CSV +7/-7), inventory re-emitted by
   `python3 tools/art/catalog_master.py --emit` (w3.json and w8.json: only those 7 rows' float_class differ, checked row by row).
   inventory.test + invDress.test + w3.test: **tests 26, pass 26, fail 0, exit 0**. No engine code reads float_class (grep).
1. **LANDING (the lead's 'your turn', in progress):** merge commit **2d361eafe** = 673cd050f + t-eng-w3 b3c361eee (by hash, clean; only
   w3.ts changed on both sides, auto-merged). On it: tsc exit 0, generality PASS (69 files, 26/26 known). Running past the line (allowed):
   suite 1/3, 2/3, 3/3 (CI glob, 674 files, `--test-shard=i/3`; every shard holds w3/moon files) and the lock (`--layouts 16 --out` on
   b3c361eee, `--check` on 2d361eafe). Logs: scratchpad `lg/`, copied to `t-kit-w3-shared-late` with each `exit N`. When all are green
   (0 fail, lock 102/102 unchanged): `git ls-remote origin t-eng-w3` (must still be b3c361eee, else merge the tip by hash and re-run
   tsc + both sides' files), push 2d361eafe to t-eng-w3 (no force), ls-remote equal, LANDED hash to '@parent'.
2. **R-165.646: none of the four named pieces fits (the lead's call: an art/engine job).** Sheet: `stills/R646-candidates-at-pokey-scale.jpg`.
3. **R-165.647 CLOSED, NOT A DEFECT:** from the lip, the floor reads SAFE on seed 3 Normal AND Easy, lit and dark, upright and
   sideways (real play, REAL=1): `stills/R647-LIP-sheet-s3-normal.jpg`, `stills/R647-LIP-sheet-s3-easy.jpg` (8 stills). A second roll
   (seed 5, built 45649, the dark hollow, Normal): floor in view upright and sideways (`stills/REAL-...-dark-LIP-normal-*-s45649.jpg`).

## Done-items
- FREEZE (sent): every total on 673cd050f from t-kit-w3-shared-late 68a3a7e92 (box b's gates/): suite 1/3 1403/1403 (holds
  src/audio/acts.test.ts), 2/3 1505/1504 +1 todo (adaptive.test.ts, w4RealReach.test.ts), 3/3 1357/1355 +2 todo (assetFetch.test.ts,
  w1Arc19.test.ts), each exit 0; CI line 355/354/0 +1 todo; drawcheck PASS; lock 102/102 vs 0060fbd26; known16 100/14 both trees.
  Re-run here: tsc exit 0, generality PASS. The candidate branch was not moved (436f74bce).
- R-165.646 (floating stone): **none of the brief's four candidates fits as is**, judged at Pokey's scale (89 px) on a 230-px shelf:
  - w3#branch: IS the floating mossy stone slab (the catalog's 'branch / plank platform, may float' row is WRONG for World 3: the kit's
    branch, branchCreak, snapL and snapR are all stone; the World 3 kit rows were tagged 'may float' as a block).
  - w3-new#shelf-long / -short: a stone slab on a rock wedge: still a rock in the air (they would fit only against a wall).
  - w3-props#rootBridge: a sagging U of roots (catalog footing 'grounded'); a flat 24-px collider on a curve means he stands in the air
    at the ends or sinks at the middle (§5b.3).
  - What DOES fit by nature (may float, catalog-fit for World 3): **W1 hf1113/w14-roughbough** (a rotting bough with bracket fungus;
    catalog '3 Mossy Grotto') and **W1 props-atlas#branch** ('3 ~cool-dark: roots in the grotto'), both cool-tinted on the sheet.
    Neither has a World 3 draw path: World 3's thin 'branch' is drawn from kits/w3.webp's own frame (protoArt.ts drawBranchArt), and a
    piece's `style` offers no bough for World 3 (W8's fungus_shelf is catalogued 'no fit: 3, palette and subject clash').
- R-165.647: closed, not a defect (step 3 above; 8 REAL lip stills). Box c's 'bottomless' still was a PIN on the floor, not the lip.

## Polish check
- Lip stills, lit land/port: floor and ocelot in view, the drop reads as a climb down a trunk, PASS. Dark land/port: the floor is lit only
  near him; the far half of the hollow is near black in portrait (`...dark-LIP-normal-port-s3.jpg`); the floor still reads, PASS, but
  it is the darkest view of the set. The floating stone shelves stay a FAIL until R-165.646's art lands (sheet above).

## Pushback
- The candidate list came from the catalog's float_class, which tagged World 3's stone kit 'may float' as a block: fixed (0c).

## Suggestions
- The paint job (0) and the check (0b) above, as ready packets.

## Unresolved
- The landing push (step 1, gates running). No brick changed this box, so no changed-brick contact sheet; the re-skin is the paint job (0).

## Learned
- brickshoot.mjs never exits after 'done' (the vite child keeps it alive): wrap it in `timeout 200` and `pkill -f "vite --port N"`.
- A still that judges a DROP must be shot from the lip in real play: a pin on the floor shows a different picture.
- Lessons applied: D151/D168 (the whole suite on the merge, every shard named by a file), D153 (lock with --out/--check by hash), D40.
