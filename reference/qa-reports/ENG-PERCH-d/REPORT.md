# ENG-PERCH-d: R-165.687, the two-size mock (with W1's in-front variant), W9's see-through guard, then step 4 (picked up from ENG-PERCH-c)

## EXACT NEXT STEP (stamped Thu Dec  3 16:36:42 EST 2026 by `TZ=America/New_York date`; branch t-eng-perch-d, base 812e109d3 (t-eng-perch-c), test head 5f3a231c6, code = 92a5fce4f's protoArt.ts)
Built and pushed: the two-size mock for W1 (with the in-front variant), W4, W9 and W10 (message to the lead with the sheets, ecd77ab47),
and W9's see-through GUARD in perchBody.test.ts (5f3a231c6). WAITING ON: the lead's pick (layering for the stump-and-branch shape, size
for each world). NOT done: step 4 (it waits on the pick). In order:
1. Read the lead's pick (ReadNotifications). If 'in front' for the stump-and-branch shape: it is DATA on the inventory row (how the frame
   meets its climb, e.g. a `meets: front|behind` cell on the perch rows of W1, W5, W8), read by drawPerchArt through frameFoot (no
   per-world branch), and perchBody.test.ts's 'cuts the trunk out' check is held to that cell (a front row: NO destination-out, and its
   body still fades; a behind row: as now). Plant it RED first (the test reads the cell; RED on 5f3a231c6 for W1), then build.
   The scratch build's `front` (no cut, same fade) is the look the lead saw: commit 1739e4311 in ../mockd (never pushed).
2. The sizes: overwrite pokey_scale on each perch row with the pick (basis in the note cell: "lead's pick 12-03 on
   reference/qa-reports/ENG-PERCH-d/stills/sheet-<w>-up.png; was the painter's formula", CI #129), then
   `python3 tools/art/catalog_master.py --emit`. k 1 for a world = no maxH cap (the box-cover term and the painted size stay).
3. Then c's step 4 as the brief writes it: BEFORE/AFTER 1-4 and one World 5 stage to the lead; seedlist --check 1-4; W4's pillar top vs
   ENG-PERCH-a's before-4-2 still (the square top stands about a Pokey over the floor beside him at both sizes: sheet-w4-up.png); readers
   on the FINAL head each alone (base: reference/qa-reports/ENG-PERCH-b/logs/readers-base-1451a3bfa.txt); D168 text-readers if engine.ts
   or gen2 is touched (none so far); the full unit suite once on the final head, alone (the lead: c's 7dbd1fa3d run is suspect); the
   lock on the final head vs logs/lock-1451a3bfa.txt (0 moves expected: draw-only); paintcheck; drawcheck; AFTER stills W1 W3 W4 W5 W9
   W10 up and side with dumps; W2 and W6-W8 unchanged; 3-1 on a scratch merge into origin/t-kit-w3a (its head at the time, named).
RUNS STARTED IN MY CONTAINER AT THE LINE (D59: UNRUN until their EXIT line is read): the lock on 1451a3bfa (worktree ../wt-lockbase, `--layouts 16 --out logs/lock-1451a3bfa.txt`, its run log logs/lock-run-1451a3bfa.txt, at 1-5 when stamped); pushed when its EXIT line is read.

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
| src/game/perchBody.test.ts | NEW second test: the see-through guard (the cut by the climb picture's alpha, not its box) |
| ENG-PERCH-c's rows | src/game/protoArt.ts drawPerchArt (+ footY; one baked draw; the cut's phase), NEW perchBody (+ phase), PERCH_FADE_FROM, PERCH_TRUNK_IN, PERCH_TRUNK_SOFT, perchBakes; setClimbFeet clears perchBakes; the branch loop's call passes the climb's foot; src/game/perchBody.test.ts NEW (rule c, + the phase assert); src/game/perchFooting.test.ts finds the frame through its bake too |
| ENG-PERCH-b's rows | protoArt.ts drawPerchArt/PERCH_TUCK, inventory.ts frameFoot, inventory/feet.json, the two catalog rows, catalog_master.py emit |

## Polish check (each still opened and looked at the way Matt will on a phone, upright and sideways)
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
named in its note). LESSONS.md read: its newest entries (D173-D175) only, not in full in this box: MISSED, named.
