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

## Named, not done
- Sideways at the very start of the tell (her line 555 px over his feet), even the 1.65 view is short: the line shows from about the
  tell's second fifth (37/48 Normal, 44/59 Easy frames). A wider cap would cost more frame (more world drawn).
- The stills are pinned shots (shoot46 holds him in place); the test rides the real wake.

## Found, not mine
- None new.

## Learned
- Before writing a new camera rule, look for the piece hooks the engine already has (PieceHost.focus / frame): both shapes were one call.
- A camera test that measures the clear view must read the HUD band from the zoom of that frame: the view opens.

## Time
4:26 PM to about 5:15 PM ET. Two out-of-memory kills and a full disk under parallel runs: five finished worktrees removed, runs redone
one at a time.
