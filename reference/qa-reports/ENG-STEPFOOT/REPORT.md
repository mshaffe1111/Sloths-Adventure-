# ENG-STEPFOOT: the square hole at the foot of a step, then the black slabs at a bank's end

STATE: two hashes on `t-eng-stepfoot`, base main db5991b365c2410e8af774c5fe2ec930d96f5807. Drawing only.
1. **5eca5adf1be1e3cb27a590ae0b99ba7c8df823b7**: the step feet. FINAL, taken for 0.10.18 and J3.
2. **44e8265f7ffc69e8063dd9db368138a2d8b3f624**: the black slabs, on top of 1. For the release after. FINAL.
3. **e29fd49decad96cd799ad046015921423869acb6**: World 5's looks and 5-9's slits (section 3), on J3 d5867ccb with 2 merged in. FINAL.
NEXT STEP: the lip that pokes about 60 px into the air beside a hanging bank (3-1) or a narrow post (2-7): not started, see Owed.

## 1. The step feet
CAUSE (measured on painted pixels, all ten worlds, not only World 5):
- A floor's lip fades out onto the EARTH BEHIND IT. Under a higher bank's undercut face the lip ran on but the earth did not, so the fade
  opened onto the backdrop. The band is solid to only 1.4 px under the line in World 5 (9 in 3 and 9, 12 in 8, 17 to 23 in 1, 2, 4, 6);
  the bank's own soil started at 24. DIRECT-51's "65 px" is the whole strip with its hanging roots.
- On tall steps the face stands back up to 94 px; the lip ran 60.
- 0.10.17's lip fade (ENG-SOILSEAM) made it worse, and opened a see-through line under the moss along every World 5 bank.
CHANGED: src/game/protoArt.ts bankOpen, soilOutline, underFoot, lipUnder, faceBack, bankOver, lipGone: the floor's earth runs on under the
bank with its lip, as far as the face stands back; the face is cut where the world's lip has faded out, not at a flat 24; no earth where the
bank hangs over open air. src/game/groundPaint.ts soilTopAt: the soil starts where the lip is still solid (moves World 5 only).

| bar | result | log |
|---|---|---|
| painted pixels, 1800 feet of 60 to 400 px and 10 plain floors | base `bad 1062`; 5eca5adf `bad 0` | logs/pixels-*.txt |
| every shipped stage, layouts 1 and 2, both settings | base: 56 of 102 stages show it (listed below; my message of 10:39 said 58, a first pass that counted open air at two); 5eca5adf: 102 stages, 5672 feet, `bad 0` | logs/shipped-*.txt |
| src/game/stepFoot.test.ts | 4/4; on the base red in all ten worlds; planted faults caught | |
| 35 test files that import what I touched (paintFall, soilCover's, among them) | all EXIT 0 | logs/tests-35-5eca5adf.txt |
| lock, 16 layouts, both settings | `102/102 stages unchanged, 3264 builds, 0 differ` | logs/lock16-*.txt |
| drawcheck, one stage a world, alone | `played 20 of 20 asked`, `PASS (476 s)` | |
| merged with t-eng-stackseam 60127c25, and with release-0.10.18 176c1369 | no conflicts; groundStack 17, groundSeams 15, towerGround 3, stepFoot 4, none failed | logs/merged-trees.txt |
| tsc | EXIT 0 | |
STILLS: stills/feet-close.jpg, sheet-worlds-*.jpg, 5-1-step-*, w5d-jelly-pit-*, one before and after a stage.
SHIPPED STAGES THAT SHOWED IT on db5991b3 (feet on the worst of the four builds read): 1-1 (33), 1-2 (18), 1-3 (17), 1-5 (10), 1-6 (62), 1-7 (40), 1-9 (29), 3-2 (6), 3-3 (1), 3-4 (7), 3-6 (15), 3-9 (6), 4-1 (28), 4-2 (6), 4-3 (7), 4-5 (7), 4-6 (10), 4-8 (4), 4-9 (108), 5-6 (12), 5-7 (37), 5-9 (57), 5-M (95), 6-1 (85), 6-2 (13), 6-3 (81), 6-4 (68), 6-5 (10), 6-6 (77), 6-7 (78), 6-9 (14), 7-1 (8), 7-3 (8), 7-4 (1), 7-5 (1), 7-7 (6), 7-9 (1), 8-1 (79), 8-2 (75), 8-3 (67), 8-5 (51), 8-6 (111), 8-8 (18), 8-9 (83), 9-1 (7), 9-3 (5), 9-4 (11), 9-5 (4), 9-6 (7), 9-8 (13), 9-9 (6), 10-1 (1), 10-3 (2), 10-6 (1), 10-7 (1), 10-9 (1).

THE STEP'S END that curves back in like a mushroom: that is the painted end piece, the same in every world; left as it is.

## 2. The black slabs
CAUSE: solidEndAlpha made every clear pixel between a row's first paint and the rock's face solid, as a crack, so the open air behind
hanging roots and corner plants was filled: 287 to 2,187 sheet px a world, nearly all black.
CHANGED: groundPaint.ts openAir tells open air from a crack shut in by rock; solidEndAlpha leaves the air; a crack is filled whole in the
rock's own paint. In World 9 the gap by a thick root bundle stays filled, as a clean dark hollow: endcheck counts that bundle as rock.

| bar on 44e8265f | result | log |
|---|---|---|
| tools/engine/endslab.mjs, each world's baked piece | before `bad 10`; now `bad 0` | logs/endslab-*.txt |
| tools/perf/endcheck.mjs, the rock stays solid | PASS, ten worlds | logs/endcheck-44e8265f.txt |
| groundEnd.test.ts | 5/5; both new tests' planted faults caught | |
| 35 importing test files; tsc | all EXIT 0 | logs/tests-35-44e8265f.txt |
| lock, 16 layouts, both settings | `102/102 stages unchanged, 3264 builds, 0 differ` | logs/lock16-44e8265f-*.txt |
| drawcheck on 1-6, 9-6, 10-9, alone | `PASS (155 s)` | logs/drawcheck-44e8265f.txt |
STILLS: stills/slabs-corners.jpg (live), slabs-pieces-before-top-after-bottom.jpg (the pieces).

HOURS: 10:01 to 11:15 AM, 1 h 14 of 1 h 45. Dollars not read.

## 3. World 5's two looks (the lead's message of 11:53 AM)
**The pale slab.** drawWallArt's trunk picture is always 230 wide: on a narrower bank it stood out past the far end, pale and cut flat (5-4's
130 and 200, 5-1's 253). protoArt.ts EARTH_FACED: World 5's high banks keep their own earth end; the old World 5 clip in drawGround is gone.
**The breaking bough.** Drawn by protoArt.ts drawBranchArt (not terrain.ts). src/game/dryBough.ts and src/assets/w5/dry-bough.webp (31 KB,
made by tools/art/w5/dry_bough.py from World 1's painted creaking log and broken halves): shown at rest in a world that borrows World 1's
log. World 5 alone (SHOWS_BREAK), by the lead's ruling of 12:12 PM. Loaded with the stage (stageManifest 'dry-bough').
**5-9's root foot** was the pale slab. **5-9's slits:** the jelly's floor is laid 2 in under the bank on each side; stepDownTo and bankOver took
only ends less than 2 apart, so the banks' undercut faces ran on down beside the floor. STEP_MEET: 2 counts. Shipped, the same slit
stands at one foot of 4-5 alone (layouts 1 and 2, both settings), and closes there too (x 16,788, a gap of about 50 px that read as a pit; the lead's OK). 4-5's 32 builds (16 layouts, both settings) are the same
bit for bit, ground, hitboxes and whole stage: logs/4-5-identical.txt. Still for the release text: stills/4-5-x16788-slit-before-after.jpg.
**5-1's climbs** (DIRECT-51 merged in, on the page, x 22,930 and 11,720): from the pole's top he steps onto the bank and stays on it.

| bar on e29fd49d | result | log |
|---|---|---|
| src/game/w5Looks.test.ts, stepFoot.test.ts | 3/3, 5/5; every planted fault caught | |
| the other nine worlds' walls, toy bank, painted pixels | identical (read on 5b8509b9) | |
| tsc | EXIT 0 | |
| the 47 importing test files | all EXIT 0 | logs/tests-47-e29fd49d.txt |
| lock against J3 d5867ccb, 16 layouts, both settings | `102/102 stages unchanged, 3264 builds, 0 differ` | logs/lock16-e29fd49d-*.txt |
| drawcheck 5-1, 5-8, 4-5-falls, alone | `played 6 of 6 asked`, `PASS (158 s)` | logs/drawcheck-e29fd49d.txt |
STILLS: stills/w5-pale-slab.jpg, w5-boughs-*.jpg, w5-slits-5-9-*.jpg. 5-5 lays no breaking bough here: three were set on the page.
stills/later-worlds-crack-at-rest.jpg shows Worlds 10, 9 and 8 with the switch ON: not what ships; kept for their rebuilds.

## 4. A narrow bank's grass and the gap's level lines (5-1 x 5220; the lead's order of 1:17 PM)
**2e7913a0391b23269dbea81bcc2fef15028f9823**, one commit on J5 f61b57e6. World 5 alone (protoArt.ts GAPS_MENDED), drawing only.
**Ghost turf.** Each bank end's painted piece runs some 170 in from its side; on a bank narrower than that the far part of its turf hung in
the air past the other side. Each end's turf now keeps to its own half; the rock under it stays whole. **Level line.** pitShade laid the
shade of a gap's sides in three flat bands; it now comes in and goes out softly (shadeSteps).

| bar on 2e7913a0 | result |
|---|---|
| narrowBank.test.ts (new) | 3/3; four planted faults each turn it red |
| the 48 importing test files; tsc; generalitycheck | all green |
| drawcheck 5-1, alone, on J5 and on the joined 5-1 (2416a9b8 with this patch) | PASS, PASS |
| lock against J5, 16 layouts, both settings | `102/102 stages unchanged, 3264 builds, 0 differ` (logs/lock16-2e7913a0-vs-J5-f61b57e6.txt) |
STILLS (before on top): stills/w5-5-1-narrow-banks-sideways-before-top-after-bottom.jpg, w5-5-1-narrow-banks-upright-before-top-after-bottom.jpg.
Rough, plainly: on an 80 wide bank the two ends are mirror images that meet in the middle.

## 5. A step set into a floor (5-4 x 2200; for release A)
**f891ff414b6eca1272d26c31cc95332a7a36dbf1**, on line A 36459bf2. A bank's rock stops at the lower bank whose END meets it. 5-4's pit floor is
laid right through under the low step, so none ends there and the rock ran on down as a grey strip. floorThrough (protoArt.ts) finds it.
Scan of 5-1 to 5-4, every bank end, 16 layouts, both settings: 5-4 alone, one bank in Normal, four in Easy. 49 test files green; drawcheck
5-4 PASS; lock 5-1 to 5-4 against 36459bf2: 128 builds, 0 differ. STILLS: stills/w5-5-4-step-in-a-floor-*.jpg, w5-5-4-easy-step-in-a-floor-*.jpg.

## 6. Narrow banks are pillars (the lead's order of 2:18 PM; for release A)
**44142d2c4f2b9298fac5a31ffd8c71ffc6a2ebcb** (a5e7decd, the pillars; 44142d2c, the gap mist beside one), on f891ff41.
**Cause.** Each end's painted rock face curves back in by some 40 on its way down and the soil carries on from there: on a bank 124 wide the
two came within 18. The square block was where the painted rock stops. **Cure.** Under 240 wide and open both sides, the faces are held near
the ends (pillarHold, heldBack): each row of the piece is slid out, never stretched, by the rock's true edge (HELD_EDGE); the rock goes out
into the soil slowly. The floor's grass strip no longer runs out past a narrow step (5-1 x 13280, 5-8 x 1690). ENG-LIGHT's gap mist
stays behind a narrow bank with lower ground past it.

| bar | a5e7decd | 44142d2c |
|---|---|---|
| test files | 50 green | the 4 that name what it changes, green |
| drawcheck, alone | 5-1, 5-4 PASS | 5-1 PASS |
| lock 5-1 to 5-4, 16 layouts, both settings | 128 builds, 0 differ | not rerun |
Narrow banks open both sides on the real layouts, Normal: 5-1 20, 5-2 10, 5-3 0, 5-4 10, 5-5 1, 5-6 7, 5-7 0, 5-8 11, 5-9 7.
STILLS: stills/w5-narrow-pillars-*.jpg, w5-5-1-x13160-pillars-and-mist-after.jpg. Rough: up close a pillar is two mirror images.
A hung narrow bank's foot (5-9 x 1720) had two horns; round now, on the branch for J6.1 (2f246664).

## 7. The ground's pacing (J6.1): candidate, NOT final
**7c8c8ed312c71acc2b0e4fa4b016d35ef2f39629**, cut on t-eng-w5join aa880f998: one square a frame at a run instead of three, sooner only as the
view closes in; squares ahead of him first; painted on while the zoom eases (older fault: 4-3 and 6-1 upright drew every new column of a
roll live); the slid rock shaded on a canvas of its own size (5-1's painting frames 50 to 53 ms, now 45 to 48; 11 pictures, no pixel differs).

| proof | result |
|---|---|
| same picture (64ec6baf): ten levels, both ways up | 3,323 squares, 1 differs, 2-7 sideways 18,5; 0 of 164 in two repeats; cause not proven. logs/ringproof-64ec6baf.txt |
| missing squares | no leg worse; rolls 4-3 12 to 0, 6-1 15 to 0 (upright) |
| ten films of 90 frames (1a9fad90) | 0 squares on screen not painted before. logs/ringfilm-1a9fad90.txt, films/ (three looked through whole) |
| 4x throttle, run, upright, two runs each (64ec6baf) | typical 5-1 383, 393 to 181, 148 ms; 1-6 276, 271 to 110, 95. Worst 5-1 530, 517 to 459, 343; 1-6 494, 439 to 193, 193 |
| the same, sideways, 5-1 | typical 328, 284 to 367, 233; worst 566, 490 to 979, 610: NO gain claimed on a run; roll 525, 565 to 278, 265 |
| test files on 7c8c8ed3; tsc; generalitycheck | 51 of 51; clean; PASS |
| drawcheck on 7c8c8ed3, a level of each world, alone | PASS (500 s). logs/drawcheck-ten-worlds-7c8c8ed3.txt |
| lock against aa880f99, 16 layouts, both settings | 102 stages, 3264 builds, 0 differ. logs/lock16-7c8c8ed3-vs-aa880f99.txt |
| **5-1 sideways on a run, three times each in turn, 4x throttle** | **MISSES THE LEAD'S BAR**: typical 171.6 to 177.4 ms, worst 252.6 to 311.8 (medians of three) |

**5-1 sideways, the rest of the same runs** (logs/sideways-5-1-3x.txt), typical and worst: roll 225 to 164 and 330 to 239, fling 223 to 165 and
275 to 194, fall 306 to 208 and 378 to 247: all better. On the run the frames that paint nothing already take 134 to 156 ms, so new ground is
a small part of them; the worst frame came with ONE square painted (260, 312, 398), so something beside the count of squares makes it. NOT
found yet.
A false alarm of mine: at 3:15 PM I told the lead the pillars had doubled 5-1's painting time. I had compared two different 5-1s (29 banks
and 93). On the same banks the pillars cost some 10%.

## Open jobs, in the lead's order
1. **5-1 sideways on a run is worse than before** (above), so 7c8c8ed3 is NOT final and nobody should take it. Find what the worst frame is: log
   which square it paints and what else runs in it (a World 5 square full of narrow banks, the slid rock made the first time, a zoom come
   to rest). `node tools/perf/ringproof.mjs <port> <out.json> sideways 5-1 4`, before (aa880f998) and after in turn, three times each. The bar:
   typical and worst no worse than before, by the median of three. Then the hash to ENG-W5JOIN and the lead.
2. **The rock's softer edge** (the lead's yes, World 5 only, release B): banks of 240 and wider keep a pale band with a visible inner edge and a
   blunt foot (5-9 room 10). Same rock, same outline, no mud in the gold levels, no frame time. A sheet to the lead FIRST: one wide bank
   each of 5-1, 5-4, 5-6 and 5-9, both ways up, before and after. The pillars' slow foot is drawEnd's cut and fade (246, 95).
3. **Touching banks of the same height** (5-9 room 10: a 50 wide ledge, x 4120 to 4170, against the landing): the first's rock is painted over in
   one straight line. Either draw them as one bank or have the level check refuse them by name: choose, tell the lead, and count such pairs
   in the 102 stages. DIRECT-59 was asked to lay the two as one floor.
Dropped: the arch's mossy top (5-7 has a log laid across it now).

## Owed
- Worlds 6 to 10: each shows its own painted cracked piece from the start when it is rebuilt (add it to SHOWS_BREAK).
- A row for dry-bough.webp in the master catalog (reference/art/CATALOG-MASTER.csv).
- The lip poking into the air in 3-1 and 2-7. Lead: bankOpen's `touches` counts a bank hanging far overhead as meeting the floor's end, so
  the end is drawn closed with a lip stub. groundSeams test 9 pins the lip's reach under a narrow bank at that bank's width.
- The cost against the base was not measured (stopped on the lead's word). The end piece's bake is about 4 ms longer, once a world, here.
- Not run by me: paintcheck, clipcheck, the builds, the rest of the full gate set.

## Found, not mine
- 8-1's bank end has a lighter blue panel with a straight right side, the same before and after.

## Learned
- Before saying a change made something slower, time the old and the new on the same level: two builds can hold two different 5-1s.
- A scan by a level's number reads the old generated stage until its laid level is joined: 5-6 to 5-9 counted wrong once; lay the level itself.
- Taking away one fault can uncover another it hid (the mist's edge behind the frayed rock): look at the place again after the cure.
- Commit only what has just run green: a new test went into a commit red, caught and put right before it was pushed.
- Run the shipped stages, not only the toy: the toy said 0 while 3-1 and 4-2 had my earth hanging in the air.
- Run the gate that guards the thing you change (endcheck) before the stills: it caught a fault my own new check could not.
