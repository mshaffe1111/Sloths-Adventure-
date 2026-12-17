# ENG-46F: her told line over a rising rider; the faint join behind the twist (base 5dfb549d3, branch t-eng-46f)

Started 4:26 PM ET. Final head 8a1d89684 (its source = 7355d3fe3; 8a1d89684 only gives two test stand-in hosts focus/frame).

## What changed (file:line on the head)
1. **Her told line under the HUD** (the lead's ruling A, 4:44 PM: both shapes).
   - `src/game/pieces/divePiece.ts` step / lineFocus / LINE_FOCUS / lineDue / nearestOnLine: while a dive's line is told (and
     FOCUS_CAM.lead s before) and passes within 900 px of his head, the piece asks the view to keep him and the part of the line nearest
     him (160 px of it upright, 70 sideways). UPRIGHT through `host.focus` (cameraFollow.ts focusY: moved only when not already in the
     clear view); SIDEWAYS through `host.frame` (the giant's framing: the view eases OPEN until the box fits, capped at GIANT_FRAME.max
     1.65, and back). Where her line already comes down to him (a lip) the box is about him alone: nothing moves.
   - `src/game/engine.ts` (airRide; updateCamera `riding`): riding rising air with the leaf open (warm air, a vent, a piece's wake), the
     camera's HUD rule keeps HIS OWN height until he is down or holds on. Before, hovering at the wake's top 113 px over the height he left
     (under a jump's rise) was taken for a hop and the view held: his head was 74 px into the HUD band for seconds, sideways.
2. **The "falls" join is the wake's fade** (`divePiece.ts` WAKE_SLICE 16 -> 4): a draw probe at the seam on 16a: the only call with an
   edge there was drawWake, its whole piece ending where the first foot-fade slice began at alpha 0.9; the fade stepped about 0.2 a 16 px
   slice, each step a faint line across the column just over his head. In 4 px slices it steps 0.05.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| diveCam.test red on base (base engine.ts + divePiece.ts, only the two helpers the test imports) | `# pass 0 / # fail 4` | logs/red-base-diveCam.txt |
| plant (the piece's focus/frame call out) | `# pass 0 / # fail 4` | logs/plant-diveCam.txt |
| green on the head | `# pass 4 / # fail 0`: upright 48/48 and 59/59 tell frames, he in view, steps <= 11; sideways line in view 37/48 and 44/59, on every frame he and the line fit the opened view (27/27, 39/39), he in the clear view on every frame (0 out) | logs/green-diveCam.txt |
| every camera test (the 22 camera files + every test that drives updateCamera) | head `# tests 351 / # pass 351 / # fail 0` (base `347/347`; +4 = diveCam) | logs/camera-tests-head.txt, logs/camera-tests-base.txt |
| castBots 4-6 1-40 both settings, fake | 9 lines each `PASS 40/40`, 360 rows, 0 rescues | logs/castbots-4-6-fake.txt, -rows.jsonl |
| dive bots | `diveBots fake input, seeds 1-12: 540/540 PASS, 540/540 CLEAN` | logs/divebots-fake.txt |
| drawcheck 4-6, head 8a1d89684 | `PASS (458 s)` (a run under load; on 7355d3fe3 `PASS (115 s)`); base `PASS (93 s)` | logs/drawcheck-4-6-head.txt, -base.txt |
| tsc | `head 8a1d89684`, EXIT 0 | logs/tsc.txt |
| touched (first line `# touched 8a1d89684 base 5dfb549d3`; 40 files) | `# tests 198 / # pass 198 / # fail 0`, EXIT 0 | logs/touched.txt |
| lock: record on 5dfb549d3, check on 7355d3fe3 (= the head's source) | `lock: wrote 3264 builds of 102 stages`; `lock: 102/102 stages unchanged`, EXIT 0 | logs/lock-record-base.txt, logs/lock-check-head.txt |

The inherited reds on this base (validate 40-43, zones #14, stageQuality 1 and 8; ENG-46E) are in none of these runs; not touched.

## Frame cost (PERFORMANCE-RULES 8.1, limits.json), 4-6's worst counted frame, base 5dfb549d3 -> head
| | limit | sideways | upright |
|---|---|---|---|
| drawImage calls | 400 | 201 -> 231 | 109 -> 140 |
| drawImage screens | 7.5 | 6.70 -> 6.68 | 5.35 -> 5.35 |
| clips | 19 | 5 -> 5 | 3 -> 3 |
| new canvases | 0 | 0 (base 2) | 0 |
drawcheck's spots do not hold the opened view, so it was measured at the moment it is widest (sideways, 4-6's twist, 16b, the whole
screen, a draw-call recorder over two frames): drawImage 116 -> 214 a frame, fills 343 -> 740, drawImage screens 6.14 -> 5.82. WITHIN
every limit. The +30 a frame everywhere is the 4 px fade slices.

## Pictures (stills/, the lead to look)
- twist-4-6-upright-before-after.jpg: 16a / 16b / 16c, before | after. After: her second line under the HUD, a dark diagonal over the
  falls (16b clearest); before it was in the HUD band or off the screen.
- twist-4-6-sideways-before-after.jpg: rows 16a / 16b / 16c, before | after. After: the view opened (Pokey smaller, low in the view, the
  line's near end over him). Over the white falls the lane reads faintly: its art (ENG-46C's shaded channel), not its framing.
- toy-4-92-upright-before-after.jpg and -sideways: a rider in her first wake, her second line told early and late; before | after.
- seam-2x-before-after.jpg: the wake's foot over his head on 16a, 2x crops. Before: bands at each fade step (the sharpest row step on
  the falls side 5.9 grey levels, at y 958 = the join); after: a smooth fade, no row step above the painted basin floor's.


## The lead's added bar (5:05 PM): airRide changes the camera on every stage with rising air
1. **Every stage that lays rising air** (built by the game, both settings, layouts 1-3; a sweep of st.proto.w4.updrafts, the 'geyser'
   zones World 9's vents lift from, and stage.dives): **4-2** (4 updrafts), **4-6** (14 dives' wakes), **4-7** (11 updrafts), **4-9** (1
   updraft), **9-1** (1 geyser), **9-3** (4), **9-4** (3), **9-5** (5), **9-6** (5), **9-8** (9), **9-9** (10). No other stage.
2. **4-2's first updraft ride, base vs head, the same frames** (shoot42.mjs: he is set in the updraft at its foot with the leaf open and
   Jump held; the engine is frozen at the same game times on both heads, so only the camera differs; logs/4-2-ride-{base,head}.txt):
   - UPRIGHT: the camera identical at every frame (camY 1456, 1357, 925, 493, 109, 0, 0 on both).
   - SIDEWAYS: the head's view sits 13-40 px higher (he lower on the screen) while he rises: at 0.3 s base had his head 37 px into the HUD
     band (head 1801, clear view from 1838), the head keeps it 3 px clear; 1.8-7 s 15 px clear vs base 2. Better, never worse.
   - At the TOP of the ride (8 s, 9.5 s, he hovers at y 176-198) both heads have the view at the level's top edge (camY 0; base 10 at
     9.5 s): his head is under the HUD band there on both, upright and sideways. That is 4-2's height (the updraft's top 160 px from the
     level's top), not the camera rule: found, not mine (named for the lead).
   - stills/4-2-first-updraft-ride-upright-base-head.jpg (base row over head row) and -sideways-base-head.jpg (base | head).
3. **Every camera test file** (the 22 camera files plus every test that drives updateCamera, 351 tests): head 351/351 (above).


## The lead's 5:17 PM items
- **Camera tests that drive a rising-air ride:** of the 351, only `diveCam.test.ts` (4 tests). A grep of every camera file for updraft,
  geyser, vent, glide, wake, DIVE_, lifts: dotBox mentions 4-2's glide tip (Dot's box, no ride); the rest match "wake" as in waking a
  creature. No existing camera test rode rising air.
- **4-2's first updraft, ride up and LAND, the real camera headless (landbob.mts; logs/4-2-landing-{head,base}.txt):**
  | | head under the HUD (frames) | camera after landing |
  |---|---|---|
  | upright, base | 0 | one 28.7 px step, then settles; 1 turn of 1 px |
  | upright, head | 0 | steps of 11 at most, settles; 1 turn of 1 px (no bob) |
  | sideways, base | 10 | still 460 px behind him a second after landing, catching up at 11 px a frame |
  | sideways, head | 0 | follows him down; after landing it eases back up 54 px over about a second (1513 -> 1459): the air framing settling to the standing one, no jolt (steps <= 11) |
  Named for the lead: that 54 px settle sideways is the one place the head moves after landing where it is not still.
- **A non-World-4 stage:** World 9's geysers (9-1, 9-3) sit at the level's top: on base and head alike the view is held at the level's
  edge in both shapes (camY 0 upright, 283 sideways at every frame of the page runs), so this rule cannot move it there. A clean before/
  after ride was not got: the geyser has to be erupting when he is set in it, and the page runs met it on base but not on the head
  (logs/9-3-ride-*.txt). Not done, named.

## Named, not done
- Sideways at the very start of the tell (her line 555 px over his feet), even the 1.65 view is short: the line shows from about the
  tell's second fifth (37/48 Normal, 44/59 Easy frames). A wider cap would cost more frame (more world drawn).
- The stills are pinned shots (shoot46 holds him in place); the test rides the real wake.

## Found, not mine
- 4-2: at the top of its first updraft he hovers within the HUD band on base and head alike (the view is at the level's top edge).

## Learned
- Before writing a new camera rule, look for the piece hooks the engine already has (PieceHost.focus / frame): both shapes were one call.
- A camera test that measures the clear view must read the HUD band from the zoom of that frame: the view opens.

## Time
4:26 PM to 6:12 PM ET (TIME_END: the lead's added items done 6:12 PM; accepted at 8a1d89684, 5:46 PM). Two out-of-memory kills and a full disk under parallel runs: five finished worktrees removed, runs redone
one at a time.
