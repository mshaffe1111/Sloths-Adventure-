# ENG-PERCH-c: R-165.687 body rule (c), the perch frame's body (picked up from ENG-PERCH-b)

## EXACT NEXT STEP (stamped Thu Dec  3 16:25:16 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-c, code head 92a5fce4f, test head 749c6085a)
Built and pushed: body rule (c), planted RED first, GREEN on the fix. NOT done: the two-size mock (the lead's answer 2), the target
column (answer 3, waits on the pick), the rest of step 5. In order:
0. THE LEAD'S ANSWERS (its message after 4a83398df; they stand): (1) W9's cut phase FIRST, then the mock: planted and built here
   (below). (2) W4 and W10 'behind' ACCEPTED. (3) W1 is ROUGH by the lead's eye (the pale pole across the stump's face, two trunks in one
   place; the BEFORE read better): for the stump-and-branch shape (W1, and W5/W8 that follow it) the mock adds ONE variant beside
   'behind': the body IN FRONT of the climb trunk, no cut-out, its lower part fading into the trunk below so the stump reads as the
   trunk's own top; same capped size, up + side, dumps. If the pick is 'in front', it is carried as DATA on the inventory row (how the
   frame meets its climb), never a per-world branch in code, and perchBody's case is held to it.
   THE PHASE, PLANTED (749c6085a, perchBody.test.ts, a second assertion in the same test): every trunk piece cut out of the body sits on
   the climb's own pieces counted up from its foot (`foot + 10 - th`, step `th - 6`). **On 7dbd1fa3d: `# tests 1 # pass 0 # fail 1`, 96
   pieces off** (logs/test-perchBody-phase-RED-7dbd1fa3d.txt; the 4 soft strips each repeat a piece, so a piece counts up to 4 times).
   **On 749c6085a (code 92a5fce4f): `# tests 1 # pass 1 # fail 0`** (logs/test-perchBody-phase-GREEN-749c6085a.txt).
   CAUTION (my miss): to run that RED I wrote the new test into the 7dbd1fa3d worktree where the full unit suite was running, for about
   25 s (16:22:2x), then restored it. If logs/unit-full-7dbd1fa3d.txt shows perchBody failing with "trunk pieces cut", that is this, not
   the code: re-run the full suite on the final head anyway.
1. W9, FOUND AT THE LINE: THE BAKE IS RIGHT. tools/perchbake-c.mjs saved the page's own baked canvas (stills/bake-9-1-92a5fce4f.png, on
   magenta): the stump whole, the ladder cut out rail for rail and rung for rung, the body showing between the rails and fading out at
   the bottom. At full size (stills/zoom-9-1-92a5fce4f-up.png, the upright still cropped, not halved) the charred body IS there behind the
   ladder, between its rails, fading down; the half-size pair hid it (dark stump, dark ladder, dusk). So W9 now reads as a slab on a
   ladder with a dark stump behind it: whether that is enough is the lead's eye, in the mock. The stump's top rim is the slab's grey and
   blends into it.
2. Look at W1 (stills/pair-1-4-p30.png) and W10 (pair-10-1-p51.png) with the lead: the climb trunk now passes in front of the stump from
   just under its rim (PERCH_TRUNK_IN 6, soft over 14) and the body fades out under it; W1 reads as a kapok climbing up the front of the
   stump, its straight column edge plain on the stump's face. It is the ruling as written; the lead judges it.
3. Then the lead's answer 2, the TWO-SIZE MOCK with (c) built in (unchanged): W1 1-4 L1 normal piece 30, W4 4-2 piece 8, W9 9-1 piece 54,
   W10 10-1 piece 51; (i) the capped size (these stills), (ii) the largest k <= 1 that covers the box. The shooter is ready:
   tools/perchshot-c.mjs (args per world in logs/dump-c-7dbd1fa3d-*.txt's rows; frame rects: W1 1047 647 443 368 walk 72 2 149; W4 1029
   0 340 425 144 101 251; W9 1020 0 304 380 10 76 233; W10 403 0 241 530 97 1 240; `PW=/opt/node-tools/node_modules/playwright/index.js`;
   serve a `NODE_ENV=development npx vite build --mode development` dist). Size (ii) needs a temporary k override in a scratch commit
   (never pushed). Message '@parent' with the sheet and each size's k and Pokey heights; build nothing past (c) until the pick.
4. After the pick: answer 3 (pokey_scale overwritten on each perch row, note "lead's pick 12-03 on <mock file>; was the painter's
   formula", `python3 tools/art/catalog_master.py --emit`), answer 4 (BEFORE/AFTER 1-4 and one World 5 stage to the lead; seedlist
   --check 1-4), answer 5 (W4's pillar top vs ENG-PERCH-a's before-4-2 still), step 5 (readers on the final head, the lock, paintcheck,
   drawcheck, AFTER stills W1 W3 W4 W5 W9 W10, W2 W6-W8 unchanged, 3-1 on a scratch merge into 708789804).
92a5fce4f (the cut's phase) is draw-only like 7dbd1fa3d: perchBody 1/1, perchFooting 1/1, tsc EXIT 0 on it (logs/*-92a5fce4f.txt);
stills c2-*.png and dumps logs/dump-c2-92a5fce4f-*.txt (every dump the same as 7dbd1fa3d's: feet = walk line, grounded, the same bark tops).
RUNS FINISHED AFTER THE LINE (read from their EXIT lines; logs pushed):
- The full unit suite on 7dbd1fa3d (logs/unit-full-7dbd1fa3d.txt): `# tests 4591 # pass 4588 # fail 0 # todo 3`, EXIT 0 (the 3 todo are
  the known TODO rows, e.g. R-165.312). It shows no perchBody failure, so it read the committed test, not the one I wrote into its
  worktree for 25 s. NOT re-run on the final code head 92a5fce4f (the phase change): the next member runs it there.
- The lock on 7dbd1fa3d: `lock: wrote 3264 builds of 102 stages`, EXIT 0 (logs/lock-run-7dbd1fa3d.txt; --out logs/lock-7dbd1fa3d.txt).
  NOT YET COMPARED: ENG-PERCH-b never pushed its base --out file, so the next member runs `--out` on 1451a3bfa and compares the two files.
  The code after 7dbd1fa3d (92a5fce4f) changes only the bake, which builds no stage.
- The readers on 38142ac84 (logs/readers-fix-38142ac84.txt): 34 of 34, EXIT 0, every row the same as the base
  (ENG-PERCH-b/logs/readers-base-1451a3bfa.txt; stumps.test 3/2/1 fails on the base too), perchBody 1/1. NOT on the final head.

## What was done (each with its counts line)
- **Planted (D151, by property): src/game/perchBody.test.ts.** Every picture drawn into the scene and into every offscreen canvas is
  recorded. A frame drawn straight from the sheet, solid, into its lowest quarter (open air: the climb's foot 900 under the walk line),
  or over the climb trunk's core (trunk x +-14) under the walk line, is a miss; whatever of it shows there must come from a bake that
  fades it to alpha 0 (a destination-in gradient) and cuts the trunk out (destination-out), and the body must run down its whole length.
  **On 795933d73: `# tests 1 # pass 0 # fail 1`, 36 misses** (logs/test-perchBody-RED-795933d73.txt; e.g. "W1 box 195-415: frame drawn
  solid down to 6064 in open air", "frame drawn over the climb trunk's core (321-349)"). **On 38142ac84 and 7dbd1fa3d: `# tests 1 # pass 1
  # fail 0`** (logs/test-perchBody-38142ac84.txt, logs/test-perchBody-7dbd1fa3d.txt).
- **The fix (38142ac84, protoArt.ts):** drawPerchArt takes `footY` (the climb's foot; the call site passes `trunk.bottomY ?? topY + 300`,
  the trunk loop's own bottom) and draws ONE baked picture (perchBody, cachedBake, perchBakes cleared in setClimbFeet as each stage starts):
  the frame at its painted size, the climb trunk's own picture (84 wide, as the loop draws it) cut out of it from 6 under the walk line,
  soft over 14 (4 steps), then its lower part faded: solid to PERCH_FADE_FROM (0.4) of the body under the walk line, to 0.35 at 55% of the
  rest, 0 at its bottom; where the floor meets the body first, it fades out by the floor. Key: world, frame, k, the trunk's place, the stop.
- **7dbd1fa3d:** the bake is made only once both sheets have decoded (img.complete, naturalWidth > 0, ready.has(kitWorld)): my first
  build's W9 still showed NO stump (a bake made while the kit sheet was decoding keeps an empty picture forever; the climb foot's
  canBake rule, applied here too).
- **perchFooting.test.ts kept to ruling A, not loosened:** it now finds the frame either straight from the sheet or through its bake (a
  canvas the frame was drawn into whole, at its painted size); every check is the same. Proof: **on 1451a3bfa `# pass 0 # fail 1`, 78
  lines** (logs/test-perchFooting-c-on-1451a3bfa.txt; ENG-PERCH-b's base: 78), **on 795933d73 `# pass 1`**
  (logs/test-perchFooting-c-on-795933d73.txt), **on 7dbd1fa3d `# pass 1`** (logs/test-perchFooting-7dbd1fa3d.txt).
- `npx tsc --noEmit -p .`: EXIT 0 on 38142ac84 and on 7dbd1fa3d (logs/tsc-*.txt). Dev build of 7dbd1fa3d: logs/devbuild-7dbd1fa3d.txt
  EXIT 0.
- ENG-PERCH-b's line logs merged (1ce90ccb1: logs/unit-full-795933d73.txt, no EXIT line: UNRUN as b said).

## Readers (each file alone, clean worktree; base ENG-PERCH-b/logs/readers-base-1451a3bfa.txt)
On 38142ac84 (logs/readers-fix-38142ac84.txt, EXIT 0), 34 of 34, every one the same as the base: stumps.test 3/2/1 (fails on the base
too), helpLadder11 5/5, towerGround 3/3, perchFooting 1/1, columnDressFoot 3/3, w1NewArt 12/12, chasePiece 19/19, w1Pits 21/21, footing
3/3, rockLooks 6/6, bankCull 2/2, groundSeams 11/11, stageManifest 6/6, boughSpans 2/2, pitPocket 2/2, qaW123 8/8, groundStack 16/16,
deepRiverLid 2/2, columnDressLay 5/5, w1Arc17 10/10, w3Thorns 7/7, pieceHook 8/8, stackViewFloor 5/5, w2NextArt 2/2, w6WheelArt 4/4,
inventory 10/10, invDress 6/6, w2 10/10, w2Arc29 14/14, w3 10/10, w1Arc18 14/14, brickSlots 5/5, dressArt 2/2, perchBody (new) 1/1.
NOT yet on the final code head 92a5fce4f (next member).

## Stills (AFTER of (c) at the capped size; dev build of 7dbd1fa3d; Pokey dropped over the piece and landed by physics)
Dumps: logs/dump-c-7dbd1fa3d-a.txt, -b.txt (tools/perchshot-c.mjs: the perch's REAL draw on the page, found as the scene draw of the
canvas the frame was baked into; the bough's bark top MEASURED: its slices redrawn and alpha scanned at their centre column).
| still | feet y | grounded | piece top | walk line | bough bark top | k | frame (x y w h) | frame bottom | climb foot |
|---|---|---|---|---|---|---|---|---|---|
| c-1-4-p30-up / side (W1) | 5891 | yes | 5891 | 5891 | 5893.3 | 0.586 | 291 5849 260 216 | 6064 | 6331 |
| c-9-1-p54-up / side (W9) | 326.0 | yes | 326.0 | 326 | 326.8 | 0.422 | 15599 322 128 160 | 482 | 574 |
| c-4-2-p8-up / side (W4) | 329 | yes | 329 | 329 | 329.8 | 0.765 | 1001 219 260 325 | 544 | 574 |
| c-10-1-p51-up / side (W10) | 352.6 | yes | 352.6 | 352.6 | 354.6 | 0.303 | 15392 323 73 160 | 484 | 574 |
BEFORE (ENG-PERCH-b's ruleA stills) beside AFTER, upright, cropped to the perch: stills/pair-1-4-p30.png, pair-9-1-p54.png,
pair-4-2-p8.png, pair-10-1-p51.png (left before, right after).

## Function table (for the 12-04 6 PM batch; ENG-PERCH-b's rows stand; neighbours ENG-EASY31-d, ENG-INTRO31-d, ENG-WALL31-e: none of
## their files touched)
| file | what changed |
|---|---|
| src/game/protoArt.ts | drawPerchArt (+ footY; one baked draw; the cut's phase), NEW perchBody (+ phase), PERCH_FADE_FROM, PERCH_TRUNK_IN, PERCH_TRUNK_SOFT, perchBakes; setClimbFeet clears perchBakes; the branch loop's call passes the climb's foot |
| src/game/perchBody.test.ts | NEW (rule c, by property) |
| src/game/perchFooting.test.ts | finds the frame through its bake too (same checks) |
| ENG-PERCH-b's rows | protoArt.ts drawPerchArt/PERCH_TUCK, inventory.ts frameFoot, inventory/feet.json, the two catalog rows, catalog_master.py emit |

## Polish check (each still opened and looked at the way Matt will on a phone)
- W1 1-4 up (pair-1-4-p30, c-1-4-p30-up) and side (c-1-4-p30-side): he stands on the stump top (5891 = 5891, grounded), the mossy bough
  behind. The body no longer ends in the air: it fades out into the dark under the bough. The climb trunk now runs up in FRONT of the
  stump's face to just under its rim. NOT a stump on a pole any more, but the trunk's straight edges show as a column laid on the stump:
  MILD ROUGH, the lead's eye (step 2).
- W9 9-1 up / side (pair-9-1-p54; pair2-9-1-p54 on 92a5fce4f; zoom-9-1-92a5fce4f-up at full size): at half size it read as gone; at
  full size the body is behind the ladder between its rails, dark on dark, fading down (the bake: bake-9-1-92a5fce4f.png). MILD ROUGH
  (dark on dark), the lead's eye. Earlier text in this line: He stands on the slab (326 = 326, grounded), but the charred stump is nearly gone behind the
  ladder; what is left reads as a slab on a ladder. Step 1.
- W4 4-2 up / side (pair-4-2-p8): the gnarled body now runs down and left BEHIND the blue-grey climb pillar and fades out; he stands in
  its crook (329 = 329, grounded). Reads right. The pillar's square top still stands over the floor beside him (answer 5: not checked yet).
- W10 10-1 up / side (pair-10-1-p51): the rusty post runs down behind the scaffold leg and fades out; he stands on the grate (352.6 =
  352.6, grounded). Reads right; the post is small at the cap (1.8 Pokey), the mock is where the size is picked.

## Learned
- A bake made before its sheet has decoded is an empty picture kept forever; every cachedBake caller needs the sheets-decoded guard
  (the climb foot had it as canBake; the first perch bake did not, and W9's stump vanished on the page while the unit test was GREEN).
- "Behind the climb" cut by the climb's picture depends on the climb being drawn the same way at the same phase; a see-through climb
  (W9's ladder) shows every mismatch.

## Method update (proposed; the lead decides)
- ENGINE.md: "A new cachedBake caller copies the canBake guard (sheets decoded) and its still is taken from a FRESH page load, not a warm
  one": proof, W9's empty stump on 38142ac84, fixed on 7dbd1fa3d.

## Lessons applied
D151 (planted by property, RED 36 on 795933d73, GREEN on the fix); law 22 / D121 (perchFooting not loosened: 78 on the base as before);
D19 (the shooter reads the real draw, the bark top measured); D115 (every count from a clean worktree per commit); D59 (runs going at
the line named UNRUN); D30 (times pasted from `date`); D173 (stills from a fresh dev build). MISSED: LAWS.md read; LESSONS.md not read in
full in this box (the box was spent on the build); the two-size mock not reached.
