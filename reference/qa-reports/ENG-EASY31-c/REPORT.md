# ENG-EASY31-c: rule 4d's seam (R-165.668), step 1 show-first: ROOT CAUSE FOUND, it is not 4d's and not a seam (now R-165.687)

## EXACT NEXT STEP (stamped Thu Dec  3 16:04:27 EST 2026 by `TZ=America/New_York date`; branch t-eng-easy31-c)
0. **THE LEAD'S RULINGS ON THE NORMAL MOVERS (12-03, after the by-cause counts were accepted):**
   (a) **Scope rule 4d to Easy.** A FRESH box builds it, **ENG-EASY31-d**, from this branch: a toy RED by behaviour (a Normal roll
       whose own lay runs toWall changes on e00d65c23) then GREEN (Normal's lay never runs 4d; Easy's still does). NOT built here.
       Proof it is needed (this box, scratch probe, never pushed: kitprobe = ce9cb7d33 + two probe lines): towerCatches
       (tower.ts:487) takes no setting and toWall (80733d182) has no Easy gate, so Normal's OWN lay runs 4d (seed 1: two run-ons,
       1134+146@1054 and 0+167@2398). The 200-seed count: logs/probe4d-normal-lay-3-1-kitprobe.txt ('COUNTS ... Normal's own lay ran
       rule 4d on N seeds').
   (b) **The (ii') movers are ACCEPTED** as the shared Easy gate working as designed (pipeline.ts ~5387 'a plan is taken only when Easy
       lays it cleanly too', RT-ENGINE #4; pipeline.ts:5293 the search hands back a refused roll when none is clean): where the base's
       Easy hit R-165.668, Normal's search fell back or swapped; with Easy fixed it takes the plan it refused (seed 2: Normal's lay runs
       no 4d, rerolls 0 on both, the plan grows 1019 -> 1338 chars). They are NAMED BY SEED (logs/movers-diff-3-1-kit-vs-kitfix.txt +
       the probe) and judged at the 12-04 3-1 list rebuild by the same bars as every listed roll.
   **THE COUNTS (all runs finished, EXIT 0; nothing running in this container):**
   - movers (logs/movers-diff-3-1-kit-vs-kitfix.txt; kit 708789804 vs kit + fix ce9cb7d33, seeds 1-200, fingerprint of every piece and
     vine): `moved 164`: NORMAL REROLLED 76, NORMAL RELAID 48 (same rerolls, other pieces), EASY RELAID 40 (Normal identical), EASY
     RESCUED 0 / EASY NOW REFUSED 0 (every rescued Easy roll also moved its Normal, through the gate).
   - Normal's own lay runs 4d (logs/probe4d-normal-lay-3-1-kitprobe.txt): `Normal's own lay ran rule 4d on 31 seeds (58 run-ons)`.
   - **Normal movers by the lead's causes (logs/normal-movers-by-cause.txt): 124 = (i) 18 + (ii') 106.**
     (i) Normal's own lay runs 4d (ENG-EASY31-d's scope fix must take these back; each then either stops moving or becomes (ii')):
     1 15 27 31 32 38 54 86 96 97 104 125 131 146 170 174 180 194.
     (ii') the Easy gate only, ACCEPTED (b), judged at the 12-04 3-1 list rebuild: the 106 seeds listed in that log.
     Also: 13 seeds where Normal's lay runs 4d but Normal does not move (4d only in attempts the search left): 25 35 46 62 65 77 87 90
     99 147 159 160 199. The scope fix's toy can use any (i) seed by BEHAVIOUR, never pinned by its roll number (D151).
   - The probe: logs/kitprobe-scratch-diff-ce9cb7d33.txt (two lines, scratch only, never in src on any branch); tools/probe4d.mts.
   ENG-EASY31-d reads this box's later logs from this branch: movers-3-1-*.txt, movers-diff-3-1-kit-vs-kitfix.txt,
   probe4d-normal-lay-3-1-kitprobe.txt, widen665-3-1-easy-kitfix-ce9cb7d33.txt (each ends EXIT n).
1. STEP 1 RULED by the lead (12-03): option (a), as its OWN lane and R-id, **R-165.687** (drawPerchArt places every kit's perch frame
   by fixed fractions, not by the inventory footing). A new Engine box takes it, show first across every world with Pokey settled by
   physics (never pinned to the art), reading the root-cause section below. Not a D40 park. THIS LANE BUILDS NOTHING ON THE PERCH.
   **Rule 4d's look depends on R-165.687 landing in the same 12-04 batch**: until it does, 4d's run-on (and rule 1's) draws as a stump
   whose top floats 81-110 px over the floor he walks on (World 3).
2. (For the R-165.687 box, from this lane's reading; not this lane's work) TEST FIRST: a data test (no pixels, no roll numbers, D151)
   that for every kit's perch frame drawn by drawPerchArt over a piece [x0, x1] at y, the frame's walk line (top + walk_y*k) is within
   2 px of y and its walk span covers [x0, x1]; RED on e00d65c23 (World 3: walk line 0.41 h above y), GREEN on the fix. The inventory
   numbers: src/game/art/inventory/*.json, rows '<kit>#perch' (the table below).
3. STEP 2: a's runs NOT LANDED (origin/t-eng-easy31 still e00d65c23 at my last read; they live in a's container), so this box STARTED
   the missing ones here (brief: run them yourself, each named, each with its base). All stream under $SP =
   /tmp/claude-0/-home-user-Sloths-Adventure-/6228da3f-2781-5665-ae08-946b1cc4a40d/scratchpad/logs/, each ends 'EXIT n' when done (no
   EXIT line = still running or cut: NOT a result). Trees: $SP/base1451 = 1451a3bfa (the engine base); this checkout = e00d65c23's code
   (the fix; t-eng-easy31-c adds reports only); $SP/kit = origin/t-kit-w3a 708789804; $SP/kitfix = 708789804 + origin/t-eng-easy31 (ce9cb7d33).
   - lock: `lock-base-1451a3bfa.{txt,json}` (base1451) and `lock-fix-e00d65c23.{txt,json}` (this checkout): diff the two json with
     `python3 -I reference/qa-reports/ENG-EASY31-c/tools/lockdiff.py <base.json> <fix.json>` (tried on tools/engine/lockall-main-0.9.5 vs
     0.9.6: 'stages moved 1: 1-1', 32 builds, parts named); name every
     moved stage; a moved SHIPPED stage (1-x, 2-x, towers) is judged: `npx tsx tools/engine/seedlist.ts <id> --check` and castBots on
     its moved rolls, base vs fix (D170). Expected: 3-1 moves (seed 73 already does, step 3); a shipped mover needs its why.
   - readers each alone: `readers-base-1451a3bfa.txt` (19 files, logs/readers-list-base-19.txt) and `readers-fix-e00d65c23.txt` (20: the
     19 + towerWallOn.test.ts), one line per file with tests/pass/fail; any file whose counts differ base vs fix is named.
   - 3-1 Easy by cause, seeds 1-200: `bycause-3-1-easy-kit-708789804.txt` vs `bycause-3-1-easy-kitfix-ce9cb7d33.txt` (tools/bycause.mts:
     its COUNTS line + CAUSE lines; 'R-165.668 cause' = a blind walk-off/drop off a piece whose end is within TOWER.catchW 180 of x 0 or
     1280, this script's own reading, not a's count.py). DONE WHEN 'R-165.668 cause 0' on kitfix. ('CUT-bycause-first-start.txt' is a
     first start killed by PID to run base and fix side by side: not a result.)
   - R-165.665: `widen665-3-1-easy-kit-708789804.txt` (tools/widen665.mts: easyMode.ts easyStage over each 3-1 Easy roll at 708789804,
     counting pieces it widens/moves and adds; refused rolls named, not counted). 0 and 0 over the built rolls => back to the lead as
     NOT REPRODUCED in easyMode, with that line (first 4 seeds: 0 and 0, refusals at 2, 3, 5).
   Copy each finished log into reference/qa-reports/ENG-EASY31-c/logs/ and send the lead every counts line with its base file.
   **UNRUN until read (D59):** at this box's line (Thu Dec  3 15:26:03 EST 2026) none had an EXIT line: by-cause 87/200 (kit) and 94/200
   (kitfix); readers 17 of 19 on the base (all 17 rc=0 so far), fix not started; lock at 3-7 on both trees; widen665 105/200. At about
   10 s a seed the counts need ~15-20 more minutes; the lock is still in World 3. If this container is reclaimed they are lost and
   must be started again with the same tools (reference/qa-reports/ENG-EASY31-c/tools/*), never reported from a partial log.
4. Step 3 DONE (below, 'Step 3'): the one line is sent. The rest of item 4 is how it was read: The dump tool (tools/dump.mts here) prints seed 73's side and vines at its y:
   `npx tsx <dump.mts> 73 2717` in a kit worktree (origin/t-kit-w3a + origin/t-eng-easy31), then read whether 1123 is within 180 of the side.
   Scratch here (while this container lives): /tmp/claude-0/-home-user-Sloths-Adventure-/6228da3f-2781-5665-ae08-946b1cc4a40d/scratchpad
   `kitfix` = origin/t-kit-w3a 708789804 + merge origin/t-eng-easy31 (ce9cb7d33), node_modules symlinked from the main checkout.

## Step 1: why rule 4d's paint sits where it does (read from the real draw path and the inventory; logs/dump-kitfix-ce9cb7d33-seed2.txt)
- **Who draws the run-on**: both run-ons (rule 1 on Normal 2, rule 4d on Easy 2) are 'branch' pieces (h 24) with the way-down climb
  vine's top standing inside them, so the branches loop draws each as (line numbers on e00d65c23 / this branch; on the kit base
  708789804: 983-989, 2295, 2308, 2311): src/game/protoArt.ts:2294 `tops` = tree_climb vines (no rope, pair or field); :2300 `trunk` = a top with
  `v.x` inside the piece and `|v.topY + 2 - p.y| < 4`; :2302-2303 when `p.width <= 220` and not fragile: `drawPerchArt(ctx, trunk.x, p.y, p.x + p.width)` (the
  'perch at a climb top'), not as a branch fitted to its box. The dump (kit base + fix, 3-1 seed 2): Normal run-on 1182-1280, vine x 1208;
  Easy run-on 1134-1280, vine x 1160. The vine is 26 px inside the box on BOTH settings.
- **Where the painter puts it** (src/game/protoArt.ts:982 drawPerchArt; :985 the width, :988 the blit): `w = max(120, right - trunkX + 70)`, left `= trunkX - 0.2 w`, frame top `= y - 0.42 h`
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

## Step 2: the counts (each with its base file; logs/)
- **lockall --layouts 16, base 1451a3bfa vs fix e00d65c23**: `builds compared 3264; stages moved 0: none` (lockdiff-1451a3bfa-vs-
  e00d65c23.txt, EXIT 0; lock-base-1451a3bfa.txt and lock-fix-e00d65c23.txt each 'wrote 3264 builds of 102 stages', EXIT 0). No shipped
  stage moves, so no seedlist --check / castBots is owed (D170). NAMED: this is the engine line's lock; the move rule 4d makes on 3-1 lives
  on the World 3 kit (origin/t-kit-w3a), which this lock does not build (step 3's seed 73 moves there on both settings). A kit lock
  (708789804 vs 708789804 + the fix) was NOT run; it would name 3-1's moved rolls.

- **tower.ts's readers each alone, base 1451a3bfa** (readers-base-1451a3bfa.txt, EXIT 0): 19 of 19 files rc=0, 184 tests, 184 pass, 0 fail
  (camRepick 8, cameraFollow 14, cameraWall 3, easyRouted 1, firstMet 2, legs 10, legsLay 10, tower 60, towerBedEnds 13, towerBeds 2,
  towerBots 9, towerCatchWater 2, towerFoot 1, towerMend 14, waterWarnRouted 2, w1Arc14 12, w2DryGap 3, w3 10, qaW123 8).
- **tower.ts's readers each alone, fix e00d65c23** (readers-fix-e00d65c23.txt, EXIT 0): 20 of 20 files rc=0, 187 tests, 187 pass, 0 fail.
  The ONLY difference from the base: src/game/gen2/towerWallOn.test.ts (new on the fix, 3 of 3). Every one of the 19 has the same counts.
- **3-1 Easy by cause, seeds 1-200 (tools/bycause.mts; Normal built, its plan replayed on Easy)**:
  - base, kit 708789804 (bycause-3-1-easy-kit-708789804.txt, EXIT 0): `easy OK 143, easy refused 55, normal refused 2, R-165.668 cause
    46` (41 running walk-offs + 5 drops off an end within catchW of the side: seeds 2 12 13 16 17 19 21 23 29 34 38 41 44 68 71 74 80
    83 88 92 95 96 97 104 105 111 117 118 130 141 149 150 156 158 165 166 167 168 170 171 174 179 180 196 197 198); mid-tower
    (R-165.683) 7: seeds 3 5 35 40 82 131 161; one dark-rim error (51); one 'a catch passes its storey' (64).
  - fix, kit + e00d65c23 (ce9cb7d33; bycause-3-1-easy-kitfix-ce9cb7d33.txt, EXIT 0): `easy OK 197, easy refused 1, normal refused 2,
    R-165.668 cause 0`. **DONE WHEN met: the R-165.668 cause is 0 on the fix.** The one Easy refusal is seed 35, R-165.683, the SAME
    line as the base ('a blind drop off the piece at x 771-1011, y 2381: 326 px'), not this lane's. Normal refused on both trees,
    unchanged: seeds 72 and 119 ('every roll refused: ... a blind running walk-off off the piece at x 677-818 / 684-838, y 5729 / 5716':
    mid-tower, not 4d's reach).
  - Named: the classifier is this script's own (an end within TOWER.catchW 180 of x 0 or 1280 = R-165.668 cause), not a's count.py;
    seed 3's end at x 1091 is 189 px from the side, so it counts as mid-tower here, and it builds on the fix (its roll moves: the
    movers run below names why). The other mid-tower and odd refusals that build on the fix (5 40 82 131 161, 51, 64) are rolls the fix
    MOVES, not ends it mends: the movers diff names each one's cause.
- **R-165.665, easyMode's widenings over 3-1 Easy at 708789804** (widen665-3-1-easy-kit-708789804.txt, EXIT 0): `COUNTS 3-1 Easy seeds
  1-200: rolls built 144, refused 56; easyMode widened 0, added 0`. NOT REPRODUCED in easyMode.ts on every roll the base builds; the 56
  refused rolls never reach easyStage (refused in the gen2 lay first), so the same count runs on kit + fix (ce9cb7d33), where rule 4d
  builds more of them: widen665-3-1-easy-kitfix-ce9cb7d33.txt (EXIT 0): `COUNTS 3-1 Easy seeds 1-200: rolls built 197, refused 3;
  easyMode widened 0, added 0` (refused: 35, R-165.683; 72 and 119, Normal itself). **Together: easyMode.ts widens and adds nothing on
  every 3-1 Easy roll either tree builds (all 200 seeds but 35, 72, 119). R-165.665 NOT REPRODUCED in easyMode.ts.**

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
- Upright (b's after-easy2-port-x1000, looked at full size): the same float. The stump's mossy top at screen y ~250 against the bank's
  floor at ~335 (zoom 0.88: about 95 world px), the vine's glowing top at the floor line, the stump body below it. ROUGH (the same
  defect). No AFTER was built, so no AFTER upright exists: the R-165.687 box shoots both orientations.
- Named: b's stills pinned Pokey ~50 px ABOVE the run-on (feet at ~y 2612, screen 185 against the floor line at 220): its x1190/x1215
  stills show him in the air beside the stump top, not standing on the run-on. A shooter must prove his feet on the floor first.

## Learned
- **(the lead's note, 12-03)** A still that claims 'he stands on X' prints his feet y, whether he is grounded, and X's top y, from the
  page; never a pin, never the art. b's stills and the lead's reading of them both missed his feet ~50 px over the floor.
- Read the draw path for the exact piece before measuring paint: a 'branch' piece can be drawn by a different painter (here the perch at a
  climb top) placed by a neighbour (the vine), not by its own box. The dump (tools/dump.mts) printing each piece's painter and the art's
  rect would have shown the 81-110 px float before any pixels were read.
- Fixed fractions in a painter (0.42 h, 0.2 w) are World 1-era footing; the inventory already carries each frame's walk_y and walk span.
  Proposed rule (for level.md / the art gates, the lead decides): a painter that places a standable frame reads its footing from the
  inventory, and a gate checks walk line vs piece top for every kit frame drawn under a piece he stands on.
- The box was nearly lost to grepping for the painter by name (stump, kit frame); the fast route was the platform loop itself
  (protoArt.ts drawProto's 'branches' loop) and the inventory row.

## Fast gates on this branch (law 5, scoped: this branch changes no game code; logs/fastgates-bf5ae3aaf.txt)
knowncheck PASS; generalitycheck PASS (26 literals, 26 known); roadmapcheck and timecheck COULD NOT RUN here (shallow clone: 'proofs
cannot be checked' / 'blame needs the full history'): NOT passed, named; tsc PASS (logs/tsc-bf5ae3aaf.txt: no output, EXIT 0; the first run's exit was hidden by a pipe, D91, so it was run again plainly).

## Method used / Method update
- Used: reference/roles/ENGINE.md's test-first and show-first; the brief's lock and readers steps; b's tools (plant.mts's build-and-replay
  pattern) re-used as tools/dump.mts and tools/side73.mts.
- Update (proposed, for the lead): (1) a box-vs-paint check starts from the PAINTER, not the pixels: print which draw function draws the
  piece and the rect it draws (tools/dump.mts does this for perches), then compare to the inventory footing; pixels in a dark stage are a
  second witness only. (2) A still that claims a stand prints his feet y and grounded from the page (the lead's note). (3) A long count
  (by-cause, widenings) runs base and fix side by side from the first start, never chained, and logs one line per seed so a cut run
  still shows how far it got.

## Lessons applied
Check the fact before acting on it (law 3, D7/D24: b's "rule 1 has no seam" and "Pokey on the run-on" re-read on the real stills;
both wrong); test the measuring tool first (D15: b's brightness columns caught different parts of the art on each setting); D59 (runs
left in flight named UNRUN, not results); D83 (the scratch tools pushed here import by process.cwd(), never an absolute /home path);
D91 (a gate's verdict word read from its output, never its exit through a pipe);
show first (nothing built; mock + BEFORE pushed, the lead asked); no roll numbers in any test (none written); logs as .txt ending EXIT n.
