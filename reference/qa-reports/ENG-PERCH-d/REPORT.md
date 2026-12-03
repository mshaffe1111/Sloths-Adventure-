# ENG-PERCH-d: R-165.687, the two-size mock (with W1's in-front variant), W9's see-through guard, then step 4 (picked up from ENG-PERCH-c)

## EXACT NEXT STEP (stamped Thu Dec  3 17:33:08 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-d, code head 5bf012428)
THE LEAD'S PICK (its message after 91d72e99f; it stands): W1 1-4 IN FRONT at the cap (k 0.586), W5 and W8 follow by shape; W4 BEHIND at
the cap (0.765); W9 BEHIND (cut by the ladder's alpha) at k 1; W10 BEHIND at the cap (0.303); W3 one still at its shape's size. FEET:
judge by p.y (the lead filed engine.ts:3391 as R-165.691, CI #131); new dumps drop the +48 column (perchshot-d.mjs still prints feetY =
p.y + p.height: drop it, judge by playerTop).
THE LEAD ON THE AFTER SHEET (its message after 2c3273c55; it stands): W9 at k 1 ACCEPTED (the shoot a sprout, not a hazard; check it
once more sideways: after-w9-side.jpg, my read below: a small blade, not a spike); W10 at the cap ACCEPTED; W4 at the cap ACCEPTED for
the perch (its pillar top: on the base too, compared below). W1 'in front' has ONE ROUGH: the climb's vine shows as a half-see-through
ghost through the stump's lower fade (left half, mid-height down; stills/pair-1-4-joint-before-b-vs-after-d-up.png, right). The joint
where the fade meets the trunk piece below: ON THE BEFORE TOO (same pair, left: ENG-PERCH-b's ruleA still, the frame drawn whole, the
climb piece's pale sawn top under the stump at the same place): the climb's own piece art, not fixed here.
0. FIRST: W1's ghost vine, one of two clean reads, picked by which reads better, shown as a pair (up + side) to the lead: (a) the vine
   drawn whole OVER the stump (as a vine wrapping the trunk would be), or (b) the vine hidden wherever the stump's body is more than half
   opaque. Do NOT change the fade. Find where the climb's vine is drawn (the tree_climb loop's vine, before the perch) and whether it is
   drawn in the same pass; plant a test by behaviour first (a 'front' perch: no vine pixel drawn at partial alpha under the body, i.e.
   the vine either fully over or cut by the body's alpha >= 0.5), RED on 5bf012428. A front row's rule, never a per-world branch.
   WHERE (read at the line, not built): in W1 the vine is PAINTED ON the trunk frame itself (the climb loop, protoArt.ts ~2296-2330,
   blits 'trunk' pieces; drawPerchArt is called after it at :2391), so what ghosts through the fade is the trunk picture's vine. For (a)
   the cut-out already exists: trunkVine() (protoArt.ts:1635) keeps the trunk frame's olive strands and takes its stone out (made for
   the falls pillar); drawn over a front perch's body at the climb's own pieces (the same phase as the cut, `foot + 10 - th`, step
   `th - 6`), clipped to the body, it is the vine wrapping on over the stump. For (b) the trunk pieces would have to stop where the
   body passes 0.5 alpha (the whole trunk, not only its vine, since they are one picture).
BUILT (each RED/GREEN line below in "Step 4 so far"): data 81b743465 (meets on the perch rows; W9 pokey_scale 4.27; the pick as basis;
--emit), the planted test ff2587f48 (RED), the code cb181a294 + 5bf012428 (GREEN). NOT done, in order:
1. READ the runs I started (D59: UNRUN until their EXIT line): readers each alone then the full unit suite, alone, on 5bf012428
   (tools/readers-d.sh in ../wt-readers: logs/readers-5bf012428.txt vs ENG-PERCH-b/logs/readers-base-1451a3bfa.txt row by row, then
   logs/unit-full-5bf012428.txt); the base lock: DONE, `lock: wrote 3264 builds of 102 stages` EXIT 0 (logs/lock-run-1451a3bfa.txt, --out logs/lock-1451a3bfa.txt); the lock on
   5bf012428 with `--check` against it (../wt-lockbase, logs/lock-run-5bf012428.txt, --out logs/lock-5bf012428.txt; 0 moves expected); the AFTER stills
   (tools/after-d.sh: W1 W3 W4 W9 W10 up and side on 5bf012428's fresh dev build, dumps logs/dump-after-*.txt). The AFTER stills ARE read (below); the readers had 16 of 34 rows when stamped (UNRUN; every row so far exit 0; the lead handed over at 5:32 PM and this lane passed to ENG-PERCH-e: re-run them, the full suite and the lock on the final head; my container's runs are partial); the full suite starts after them.
2. Judge the AFTER stills at phone size, up and side, against the lead's two watch items: W9 at k 1, the green shoot on the stump's top
   about a head high beside his feet (judged below: a sprout, not a spike, by my eye; the lead's call); W4's pillar top: DONE, on the
   base too (below). Then W5 (W1's frame: find a 5-x perch piece with tools/perchshot-d.mjs's args from a stage scan) and
   W8 (its own frame, now front) up and side; W2, W6, W7 unchanged (behind as before).
3. The lock on the final head vs logs/lock-1451a3bfa.txt (0 moves expected: draw and data only, no layout), seedlist --check 1-4,
   paintcheck (18 min, background), drawcheck (6 min), BEFORE/AFTER 1-4 and one World 5 stage to the lead, 3-1 on a scratch merge into
   origin/t-kit-w3a (its head at the time, named; never pushed). D168 text-readers: not owed so far (no engine.ts or gen2 edit).
4. HAZARD to name to the lead: `catalog_master.py --merge` rewrites CATALOG-MASTER.csv from its parts: it recomputes pokey_scale (add_scale)
   and drops the new meets column, so a re-merge would undo the pick. Either merge carries meets and the picked scales, or a test pins
   feet.json's meets and the picked pokey_scale (the next member's call with the lead).

## Step 4 so far (each with its counts line; every count from the clean worktree ../wt-guard at that commit)
- **Data, 81b743465:** CATALOG-MASTER.csv gains a `meets` column (round-trip of the csv proven identical before the edit): 'front' on
  props-atlas#perch (W1's frame; W5 has no kit perch and draws it) and game/kits/w8#perch; 'behind' on w2, w3, w4, w6, w7, w9, w10's
  perch rows. game/kits/w9#perch pokey_scale 1.80 -> 4.27 (380 / 89.1 = 4.265, rounded up so the cap gives k 1 exactly). scale_basis on
  the four picked rows: "lead's pick 12-03 on reference/qa-reports/ENG-PERCH-d/stills/sheet-<w>-up.png; was the painter's formula
  (<old basis>)". catalog_master.py --emit: feet.json alone carries meets (cols + ['meets']); w4/w9/w10.json change only by W9's
  pokey_scale (that row lists worlds 9, 4, 10); no other world file changes.
- **Planted, ff2587f48 (perchBody.test.ts test 1 held to the row's meets):** a 'front' row's bake may not cut (no destination-out); a
  'behind' row's must; a row with no meets cell is a miss. **On ff2587f48 (code = 81b743465): `# tests 2 # pass 1 # fail 1`, EXIT 1,
  12 lines "cut out of it (its row meets the climb in front...)" for W1 and W8** (logs/test-perchBody-meets-RED-ff2587f48.txt).
- **The code, cb181a294 + 5bf012428:** inventory.ts FrameFoot gains `meets` ('front' | 'behind'; read from feet.json's cell, anything but
  'front' is behind); protoArt.ts drawPerchArt passes `foot.meets === 'front'` to perchBody, which then sets no cut mode and draws no
  cut (the fade unchanged), and keys the bake by it. cb181a294 alone was still RED (`# pass 1 # fail 1`: the mode was set before an
  empty loop; logs/test-perchBody-cb181a294.txt); **5bf012428: perchBody `# tests 2 # pass 2 # fail 0` EXIT 0, perchFooting `# tests 1
  # pass 1 # fail 0` EXIT 0, tsc EXIT 0** (logs/test-perchBody-5bf012428.txt, test-perchFooting-5bf012428.txt, tsc-5bf012428.txt).
  A type changed (FrameFoot, inventory.ts): named for the lead (ENGINE.md: interfaces are the Architect's; ENG-PERCH-b added it).

## AFTER stills of the pick (5bf012428, a FRESH dev build of it, logs/devbuild-5bf012428.txt EXIT 0; tools/after-d.sh; dumps logs/dump-after-*.txt, all EXIT 0, none NOT-IN-VIEW)
Sheets: stills/after-sheet-up.png (cropped round each perch), stills/after-sheet-side.png (whole screens, half size); raw stills
stills/after-<w>-<up|side>.jpg.
| still | p.y (his feet) | piece top | grounded | walk line | k | frame (x y w h) | bark top |
|---|---|---|---|---|---|---|---|
| after-w1 up / side (front) | 5891 | 5891 | yes | 5891 | 0.586 | 291 5849 260 216 | 5893.3 |
| after-w9 up / side (behind, k 1) | 326.0 | 326.0 | yes | 326 | 1 | 15509 316 304 380 | 326.8 |
| after-w4 up / side (behind) | 329 | 329 | yes | 329 | 0.765 | 1001 219 260 325 | 329.8 |
| after-w10 up / side (behind) | 352.6 | 352.6 | yes | 352.6 | 0.303 | 15392 323 73 160 | 354.6 |
| after-w3 up / side | 477 | 477 | yes | (no perch) | - | - | - |
W3: 3-1 layout 2 piece 80 is NOT a perch on this base (ENG-PERCH-b's 3-1 perch was on the t-kit-w3a merge, piece top 2696): W3's still
belongs to step 4's scratch merge into t-kit-w3a. The after-w3 stills are kept as proof of that, not as a W3 AFTER.

## What was done (each with its counts line)
- **The two-size mock** (the lead's answers 1 and 2; brief update (c): W1 + in-front, W4, W10 AND W9 in one message). Scratch commit
  1739e4311 in a separate worktree (never pushed): `window.__perchMock = {full}` drops the maxH cap (k = min(box cover, 1)), `{front}`
  skips the destination-out cut (the same fade). Dev build of it (EXIT 0), served on 8771; tools/perchshot-d.mjs (c's shooter + the
  mock flag + Pokey's height in the dump) shot 18 stills, Pokey dropped 30 over the piece and settled by physics (tools/mock-d.sh). Every
  dump EXIT 0, none NOT-IN-VIEW. Sheets by tools/sheet-d.py: upright cropped round the perch, sideways the whole screen at half size (the
  side camera scales the world; the dump does not carry the scale, so a crop by world units would cut the wrong place).
  (Pokey two ways: his collider 48, and the catalog's pokey_scale unit 89.1, his drawn standing height, feet.json pokey_units /
  catalog_master.py:757-760. My first message to the lead used 48 only; corrected in a second message. The caps equal each row's pokey_scale.)
  | world | size | k | frame drawn | frame / 89.1 (pokey_scale) | frame / 48 | under the walk line / 48 | covers the box? |
  |---|---|---|---|---|---|---|---|
  | W1 1-4 p30 | cap ('behind' and 'in front') | 0.586 | 260x216 | 2.42 | 4.50 | 3.6 | no (bough drawn) |
  | W1 1-4 p30 | largest k <= 1 ('behind') | 1 | 443x368 | 4.13 | 7.67 | 6.2 | no |
  | W4 4-2 p8 | cap | 0.765 | 260x325 | 3.65 | 6.77 | 4.5 | no |
  | W4 4-2 p8 | largest k <= 1 | 1 | 340x425 | 4.77 | 8.85 | 5.9 | no |
  | W9 9-1 p54 | cap | 0.422 | 128x160 | 1.80 | 3.33 | 3.25 | no |
  | W9 9-1 p54 | largest k <= 1 | 1 | 304x380 | 4.26 | 7.92 | 7.7 | no |
  | W10 10-1 p51 | cap | 0.303 | 73x160 | 1.80 | 3.33 | 2.7 | no |
  | W10 10-1 p51 | largest k <= 1 | 0.954 | 230x506 | 5.68 | 10.54 | 8.6 | YES (no bough drawn) |
  Dumps (logs/dump-mock-<w>-<cap|front|full>-<up|side>.txt), all 18: p.y = piece top = walk line, grounded true: W1 5891, W4 329, W9
  326.0, W10 352.6; the bough's measured bark top W1 5893.3, W4 329.8, W9 326.8, W10 354.6 (W10 at k 0.954: no bough).
- **W9's see-through GUARD** (the lead's update (b): W9 found by c, no fix owed; a guard, not a RED/GREEN): perchBody.test.ts's second
  test. Each bake's cut is replayed on two pixel columns of the bake with the trunk sheet's picture stubbed as a ladder (two rails,
  rungs, clear between): under the cut's soft edge a rail pixel is cut out and a gap pixel off the rungs survives. The cut's place is
  found from whatever is drawn first in destination-out (a picture or a box), so a box cut fails on the gap, not on "nothing to read".
  **On 5f3a231c6 (code = 92a5fce4f's protoArt.ts, `git diff 92a5fce4f HEAD -- src/game/protoArt.ts` empty), alone, clean worktree:
  `# tests 2 # pass 2 # fail 0`, EXIT 0** (logs/test-perchBody-guard-5f3a231c6.txt). **It bites: a box-cut mutant (the cut's drawImage
  made `fillRect` of the trunk's box; never committed) `# tests 2 # pass 1 # fail 1`, EXIT 1, 54 lines "only 0 of N rows of the body
  survive between the rails"** (logs/test-perchBody-guard-MUTANT-boxcut.txt, the diff at its top). `npx tsc --noEmit -p .` EXIT 0 on
  5f3a231c6 (logs/tsc-5f3a231c6.txt). (An earlier form of the guard, 79f9f6344, found the cut only by the trunk picture, so the mutant
  failed it as "nothing to read"; tightened in 5f3a231c6 and its logs replaced.)
- **A fact for the lead (not mine to fix):** the engine treats p.y as his FEET (landing engine.ts:2858/2917/2976 `p.y = plat.y`; centre
  :4632 `p.y - p.height / 2`; head :6679/:6681/:8461 `p.y - p.height`). Only :3391 (`const feet = p.y + p.height`, the rolled-stage
  tip's band, R-165.236) adds the height, so that band tests 48 under his feet, and ENGINE.md's trap line ('His feet are p.y + p.height
  (engine.ts:3391)', CI #130) carries it into every engine brief. My dumps carry both (playerTop = p.y, feetY = p.y + p.height) and
  judge 'he stands' by p.y = piece top, grounded. Sent to the lead.

## Function table (for the 12-04 6 PM batch; ENG-PERCH-b's and ENG-PERCH-c's rows stand; neighbours ENG-INTRO31-e, ENG-WALL31-f, ENG-EASY31-d, KIT-W3a-at: none of their files touched)
| file | what changed |
|---|---|
| src/game/perchBody.test.ts | NEW second test: the see-through guard (the cut by the climb picture's alpha, not its box); test 1 held to the row's meets (meetsOf) |
| src/game/protoArt.ts | drawPerchArt passes foot.meets; perchBody (+ front: no cut mode, no cut; key + f/b) |
| src/game/art/inventory.ts | FrameFoot + meets; frameFoot reads feet.json's meets cell |
| tools/art/catalog_master.py | emit: feet.json carries meets |
| reference/art/CATALOG-MASTER.csv, src/game/art/inventory/feet.json, w4.json, w9.json, w10.json | meets column; W9 pokey_scale 4.27; the pick as scale_basis (--emit) |
| ENG-PERCH-c's rows | src/game/protoArt.ts drawPerchArt (+ footY; one baked draw; the cut's phase), NEW perchBody (+ phase), PERCH_FADE_FROM, PERCH_TRUNK_IN, PERCH_TRUNK_SOFT, perchBakes; setClimbFeet clears perchBakes; the branch loop's call passes the climb's foot; src/game/perchBody.test.ts NEW (rule c, + the phase assert); src/game/perchFooting.test.ts finds the frame through its bake too |
| ENG-PERCH-b's rows | protoArt.ts drawPerchArt/PERCH_TUCK, inventory.ts frameFoot, inventory/feet.json, the two catalog rows, catalog_master.py emit |

## Polish check (each still opened and looked at the way Matt will on a phone, upright and sideways)
AFTER the pick (after-sheet-up, after-sheet-side):
- W1 1-4 front, cap: one stump on the trunk's top, he stands on its rim, the body fades into the trunk below. MILD ROUGH, named: where
  the fade ends, the climb trunk's next piece shows its own pale sawn top (upright, under the stump), a seam; the vine shows faintly
  through the fade. Same as the mock's 'front' the lead picked.
- W9 9-1 behind, k 1: a stone stump with the ladder up its face, the body between the rails. The lead's watch item, the green shoot on
  the stump's top at his right foot: at phone size it is a small green blade, about a third of his height upright, less sideways; it
  reads as a sprout or a shard of glass, not a spike, and nothing near it hurts him. NOT a hazard look by my eye; the lead's to judge
  (after-w9-up.jpg, after-w9-side.jpg).
- W4 4-2 behind, cap: as the mock. The pillar's square top stands over his floor to his left (about half a Pokey on the upright crop);
  COMPARED (stills/pair-4-2-before-a-vs-after-d-up.png: ENG-PERCH-a's before-4-2-L1-normal-p8-up.png beside after-w4-up.jpg, same
  size): the pillar's square top stands over his floor by the same height in BOTH, so it is ON THE BASE, not from rule c or the pick
  (the lead files it). What changed: the gnarled body drew solid over the pillar before and runs behind it now.
- W10 10-1 behind, cap: as the mock. Sideways he is caught in his landing puff (dust round his feet), grounded; a moment, not a defect.
THE MOCK (before the pick):
- W1 1-4 (sheet-w1-up, sheet-w1-side): cap 'behind': the pale climb column with its vine runs across the stump's face to under the rim:
  two trunks in one place, ROUGH (the lead's call stands). Cap 'in front': one wide stump on the trunk's top, he stands on its rim; the
  fade into the trunk below is soft; the stump is wider than the trunk under it and the vine shows faintly through the fade: MILD, reads
  as the trunk's own top. k 1 'behind': a big stump (4.13 Pokey; 7.7 collider heights), the climb column still plain down its middle. Sideways: the perch sits
  at the screen's foot in all three, its body under the screen edge; he is whole and on it.
- W9 9-1 (sheet-w9-up, sheet-w9-side): cap: a slab on a ladder, the stump barely there (dark on dark). k 1: a tall grey stump plainly
  behind the ladder, the ladder in front rail for rail; reads as a stump with a ladder up it; its top rim is the slab's grey.
- W4 4-2 (sheet-w4-up, sheet-w4-side): both sizes read right (he in the gnarled branch's crook). At k 1 the thin branch tips step
  visibly upright on a 2x phone (painted size, doubled). The pillar's square top stands about a Pokey over the floor beside him at
  BOTH sizes (step 4's check against before-4-2).
- W10 10-1 (sheet-w10-up, sheet-w10-side): cap: a small rusty post, the grate runs on. k 0.954: the frame's own plank covers the box,
  the post towers about 2 collider heights over his feet as a wall at his left, the plank ends short of the next grate: HEAVY.
My recommendation to the lead: W1 in front at cap; W9 k 1 (or a middle k); W4 cap; W10 cap or a middle k.

## Learned
- A data pick that a generator can recompute is held only while the generator agrees: `--emit` reads the csv, but `--merge` recomputes
  pokey_scale and knows no meets column. Name the regenerating path the same turn the data lands.
- A front/behind switch that leaves a composite MODE set with nothing drawn still reads as a cut to a test of the bake: set no mode at
  all (cb181a294 RED, 5bf012428 GREEN).
- A sideways still is drawn through a camera scale the dump does not carry: crop by world units only upright, or dump the scale.
- A guard that finds its subject by the very thing a regression would change (the trunk picture) fails a regression as "nothing to
  read": find the cut by its mode (destination-out), then judge its pixels.
- 'Pokey heights' has two units in this repo: his collider (48) and his drawn height (89.1, the catalog's pokey_scale unit). A size
  sent for a pick names its unit; mine went out in 48 first and was corrected.
- A brief's formula is a fact to check like any other (law 3): 'feet = p.y + p.height' disagreed with the landing code and every dump.

## Method update (proposed; the lead decides)
- ENGINE.md trap (CI #130): 'His feet are p.y (the landing code sets p.y = plat.y, engine.ts:2858); a dump prints p.y, the piece top and
  grounded' in place of 'p.y + p.height (engine.ts:3391)'; and :3391's band checked by its owner.
- A mock that compares sizes is shot from ONE scratch build with a page flag per variant (no rebuild per variant): 18 stills in one run.

## Lessons applied
Law 3 (the brief's feet formula checked against the engine), D151 (the guard by behaviour, proven to bite with a mutant), D115 (every
count from a clean worktree per commit), D59 (runs going at the line named UNRUN), D30 (times pasted from `date`), D173 (stills from a
fresh dev build, not a hot reload), CI #127 (settled by physics, dumps beside each), CI #129 (the pick will be the basis of pokey_scale,
named in its note; done: scale_basis on the four picked rows). LESSONS.md read: its newest entries (D173-D175) only, not in full in this box: MISSED, named.
