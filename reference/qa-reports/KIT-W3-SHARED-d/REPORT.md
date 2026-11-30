# KIT-W3-SHARED-d: freeze + land World 3's shared bricks; R-165.646 / .647. Written 12:51 PM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
1. **LANDING (the lead's 'your turn', in progress):** merge commit **2d361eafe** = 673cd050f + t-eng-w3 b3c361eee (by hash, clean; only
   w3.ts changed on both sides, auto-merged). On it: tsc exit 0, generality PASS (69 files, 26/26 known). Running past the line (allowed):
   suite 1/3, 2/3, 3/3 (CI glob, 674 files, `--test-shard=i/3`; every shard holds w3/moon files) and the lock (`--layouts 16 --out` on
   b3c361eee, `--check` on 2d361eafe). Logs: scratchpad `lg/`, copied to `t-kit-w3-shared-late` with each `exit N`. When all are green
   (0 fail, lock 102/102 unchanged): `git ls-remote origin t-eng-w3` (must still be b3c361eee, else merge the tip by hash and re-run
   tsc + both sides' files), push 2d361eafe to t-eng-w3 (no force), ls-remote equal, LANDED hash to '@parent'.
2. **R-165.646: none of the four named pieces fits (the lead's call: an art/engine job).** Sheet: `stills/R646-candidates-at-pokey-scale.jpg`.
3. **R-165.647: from the lip the floor reads SAFE on seed 3 Normal, lit and dark, upright and sideways** (real play, REAL=1). Easy seed 3 and
   Normal seed 5 were shooting at the line (scratchpad `lip-e3/`, `lip-n5/`): judge them, add them to the sheet, then report to '@parent'.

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
- R-165.647: `stills/REAL-w3-fall-climb-hollow{,-dark}-LIP-normal-{land,port}-s3.jpg` (sheet `R647-LIP-sheet-s3-normal.jpg`): pinned on
  the entry bank's lip, let go, the camera's own look-ahead (cameraFollow.ts landingAhead, AHEAD.down 560) shows the hollow's floor, the
  ocelot on it, the vine down the face and the far vine; dark: the floor inside his light and the glowworm on the far vine. Box c's
  'bottomless' still was a PIN on the floor, not the lip. No change made (nothing to fix on this roll).

## Polish check
- Lip stills, lit land/port: floor and ocelot in view, the drop reads as a climb down a trunk, PASS. Dark land/port: the floor is lit only
  near him; the far half of the hollow is near black in portrait (`...dark-LIP-normal-port-s3.jpg`); the floor still reads, PASS, but
  it is the darkest view of the set. The floating stone shelves stay a FAIL until R-165.646's art lands (sheet above).

## Pushback
- The brief's candidate list came from the catalog's float_class, which tags the whole World 3 kit 'may float' (stone included): the
  catalog row is the root cause of the miss, not the bricks. Suggest the catalog rows for w3#branch/branchCreak/snapL/snapR be re-tagged
  'never floats (stone)'.

## Suggestions (ready packets, the lead's call)
- **A (Content, no code): re-paint kits/w3.webp's branch/branchCreak/snapL/snapR frames as a cool-tinted grotto bough** from
  w14-roughbough + props-atlas#branchCreak/snapL/snapR, same frame rects (kitAtlasData.ts unchanged), so every World 3 thin 'branch'
  (shelves, climbs' top shelves, 3-1's shelves) becomes wood with no collider move. Proof: lock byte-identical, artcheck, stills of 3-1
  and every brick lit + dark. Moves a shipped look (3-1): Matt sees it first.
- **B (Engine): a World 3 'bough' slot** (WorldManifest.slots) drawing w14-roughbough, and the bricks name the slot.

## Unresolved
- The landing push (step 1), the Easy and seed-5 lip stills (step 3), and the contact sheet of changed bricks (no brick changed).

## Learned
- brickshoot.mjs never exits after 'done' (the vite child keeps it alive): wrap it in `timeout 200` and `pkill -f "vite --port N"`.
- A still that judges a DROP must be shot from the lip in real play: a pin on the floor shows a different picture.
- Lessons applied: D151/D168 (the whole suite on the merge, every shard named by a file), D153 (lock with --out/--check by hash), D40.
