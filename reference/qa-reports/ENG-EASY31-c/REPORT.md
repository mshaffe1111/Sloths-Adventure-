# ENG-EASY31-c: rule 4d's seam (R-165.668), step 1 show-first: ROOT CAUSE FOUND, it is not 4d's and not a seam

## EXACT NEXT STEP (stamped Thu Dec  3 15:08:36 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31-c)
1. WAITING ON THE LEAD (message sent with this push): the "seam" is one symptom of a shared painter defect, so step 1's brief
   ("rule 1's run-on must not change") cannot hold: rule 1 has the same defect. Lead to rule scope: (a) fix `drawPerchArt`
   (src/game/protoArt.ts:982) to place each kit's perch by its own inventory footing (walk_y, walk_x0..walk_x1), every world, as a new
   R-id; or (b) a narrower World 3 fix; or (c) park it (D40) if a planned job replaces the W3 perch. No code was changed in this box.
2. On GO for (a): TEST FIRST: a data test (no pixels, no roll numbers, D151) that for every kit's perch frame drawn by drawPerchArt over a
   piece [x0, x1] at y, the frame's walk line (top + walk_y*k) is within 2 px of y and its walk span covers [x0, x1]; RED on e00d65c23
   (World 3: walk line 0.41 h above y), GREEN on the fix. The inventory numbers: src/game/art/inventory/*.json, rows '<kit>#perch' (the
   table below). Then stills of the real page, both settings, upright and sideways, with Pokey truly ON the run-on (b's pin left him in the
   air at ~y 2612: see 'Named'). Then the lock (lockall --layouts 16, base vs fix: a draw-only change must move no stage) and paintcheck.
3. Step 2 (a's counts): NOT LANDED at my last read (origin/t-eng-easy31 still e00d65c23). Not started here (step 1 came first, per brief).
4. Step 3 DONE (below, 'Step 3'): the one line is sent. The rest of item 4 is how it was read: The dump tool (tools/dump.mts here) prints seed 73's side and vines at its y:
   `npx tsx <dump.mts> 73 2717` in a kit worktree (origin/t-kit-w3a + origin/t-eng-easy31), then read whether 1123 is within 180 of the side.
   Scratch here (while this container lives): /tmp/claude-0/-home-user-Sloths-Adventure-/6228da3f-2781-5665-ae08-946b1cc4a40d/scratchpad
   `kitfix` = origin/t-kit-w3a 708789804 + merge origin/t-eng-easy31 (ce9cb7d33), node_modules symlinked from the main checkout.

## Step 1: why rule 4d's paint sits where it does (read from the real draw path and the inventory; logs/dump-kitfix-ce9cb7d33-seed2.txt)
- **Who draws the run-on**: both run-ons (rule 1 on Normal 2, rule 4d on Easy 2) are 'branch' pieces (h 24) with the way-down climb
  vine's top standing inside them, so protoArt.ts:2299-2305 draws each as `drawPerchArt(ctx, trunk.x, p.y, p.x + p.width)` (the
  'perch at a climb top'), not as a branch fitted to its box. The dump (kit base + fix, 3-1 seed 2): Normal run-on 1182-1280, vine x 1208;
  Easy run-on 1134-1280, vine x 1160. The vine is 26 px inside the box on BOTH settings.
- **Where the painter puts it**: `w = max(120, right - trunkX + 70)`, left `= trunkX - 0.2 w`, frame top `= y - 0.42 h`
  (h = w * f.h / f.w). Hard-coded numbers, the same for every kit's perch frame: the art is placed by the VINE and by fixed fractions,
  never by the frame's own footing nor the box.
- **The frame's own footing (inventory, w3.json row 'w3#perch', 260 x 366)**: walk_y 3, walk_x0 67, walk_x1 177 (checked on the pixels:
  row 3 opaque 72-172, row 6 64-177; stills/w3-perch-frame.png). So on World 3 the stump's walkable top is drawn at y - 0.42 h + 3k:
  **Normal 2: about 81 world px ABOVE the floor he stands on (h 200); Easy 2: about 110 px above (h 267)**; and its top spans
  Normal 1216-1276, Easy 1171-1251 (by walk_x0/x1): 34-37 px in from the box's left end on both, 4 and 29 px short of the side.
- **So the "seam" b measured** is the gap between the bank's top and the stump's ROOT body (the stump's top floats above the floor
  line): on screen he walks through the lower half of a stump, its mossy top over his head. Rule 1's run-on has the same defect (81 px);
  it read as 'no seam' only because the measured rows caught different parts of the art. Stills: before-marked-*.png (red: the perch as
  drawn; cyan: the run-on's real floor at y 2661, cutting through the stump's middle on both settings), before-zoom-*.png.
- **Every kit is placed by the same 0.42 / 0.2** while their frames' walk lines differ (walk_y / h, from src/game/art/inventory/*.json):
  W1 proto props-atlas#perch 0.196; w2#perch 0.410; w3#perch 0.008; w4#perch 0.339; kits/w6 0.398; kits/w7 0.375; kits/w8 0.026;
  kits/w9 0.026; kits/w10 0.183. Only W2's frame is near 0.42. NOT yet judged on a real still in any world but 3 (named, not claimed).

## Step 3: would rule 4d reach ENG-WALL31-a's 3-1 layout 26 (seed 73, Easy) end 'x 881-1123, y 2717'? (logs/side73-*.txt)
- **On the base (origin/t-kit-w3a 708789804), seed 73**: Normal lays the storey at y 2717 as 977-1171 (bank) + 1171-1280 (rule 1's
  run-on, into the right side at x 1280; vine x 1197); Easy lays 881-1123 (the bank ENG-WALL31-a names) with NO run-on, vine x 1149
  (2717-2868), errors [] on both (the base does not refuse it; ENG-WALL31-a's refusal is on its own merge, walledEnd reading the end open).
- **The line**: the side it faces is x 1280 at y 2717 (Normal's run-on ends there; nothing lies past it), so the end at 1123 is
  **157 px from the side, inside TOWER.catchW 180, going down: within rule 4d's reach by distance**. Whether 4d's guards (sealed, byGate,
  cramped, passes, lidded) let it lay there on t-eng-wall31's tree is NOT proven (that needs the merge, which the brief forbids here).
- **Named, a mover**: on the kit base + the fix (ce9cb7d33) seed 73 is a DIFFERENT roll on BOTH settings: its storey moves from y 2717 to
  y 2670 (Easy: 896-1138 + rule 4d's run-on 1138-1280, vine 1164; Normal: 992-1186 + 1186-1280), errors [] on both. So rule 4d moves
  3-1 seed 73's Normal too (a reroll or plan change upstream, not yet traced). 3-1 is not shipped; the lock (step 2) must name it.

## The planned AFTER (mock, NOT built: stills/MOCK-after-*.png, MOCK-zoom-*.png)
drawPerchArt places the frame by its own inventory footing: its walk line on the piece's y (top = y - walk_y * k), its walk span
(walk_x0..walk_x1) covering the piece's box edge to edge (left end tucked a few px into the bank it meets, right end at the side), so
bank and run-on read as one floor. Named rough spots in the mock: (1) to cover a 146 px box with a 110/260 walk span the frame is 345 x
486 world px (the roots hang ~480 px down into the storey below): the real build must crop the frame's lower body (as branchSlices'
bare draw clips) or scale it to Pokey (the inventory's pokey_scale) and the lead/Matt judge it; (2) the frame's moss past walk_x1 runs
~40 screen px past the side into the wall; (3) the mock's stump is unlit (the stage's darkness is faked by halving brightness).

## Polish check (each still looked at the way Matt will on a phone)
- before-marked-after-easy2-land-x1000 / before-zoom-*: the stump's mossy top floats ~110 world px over the floor; the bank's top
  meets nothing at its height; reads as a tall stump he would have to climb, not a floor. ROUGH (the defect).
- before-marked-before-normal2-land-x1050: the same on Normal, ~81 px. ROUGH (the same defect, rule 1).
- MOCK-zoom-after-easy2-land-x1000: the stump top level with the bank's top, one floor at his feet; too big a stump and unlit (named above).
- Upright: not shot this box (b's upright stills show the same geometry; the AFTER must be shot upright before it is called done).
- Named: b's stills pinned Pokey ~50 px ABOVE the run-on (feet at ~y 2612, screen 185 against the floor line at 220): its x1190/x1215
  stills show him in the air beside the stump top, not standing on the run-on. A shooter must prove his feet on the floor first.

## Learned
- Read the draw path for the exact piece before measuring paint: a 'branch' piece can be drawn by a different painter (here the perch at a
  climb top) placed by a neighbour (the vine), not by its own box. The dump (tools/dump.mts) printing each piece's painter and the art's
  rect would have shown the 81-110 px float before any pixels were read.
- Fixed fractions in a painter (0.42 h, 0.2 w) are World 1-era footing; the inventory already carries each frame's walk_y and walk span.
  Proposed rule (for level.md / the art gates, the lead decides): a painter that places a standable frame reads its footing from the
  inventory, and a gate checks walk line vs piece top for every kit frame drawn under a piece he stands on.
- The box was nearly lost to grepping for the painter by name (stump, kit frame); the fast route was the platform loop itself
  (protoArt.ts drawProto's 'branches' loop) and the inventory row.

## Lessons applied
Check the fact before acting on it (law 3: b's "rule 1 has no seam" and "Pokey on the run-on" re-read on the real stills; both wrong);
show first (nothing built; mock + BEFORE pushed, the lead asked); no roll numbers in any test (none written); logs as .txt ending EXIT n.
