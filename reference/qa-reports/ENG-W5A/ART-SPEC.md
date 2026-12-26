# ART-SPEC: Pokey's World 5 sleepy frames (for the art lane; ENG-W5A, 12-21)

## The sheet every frame must match
- **Pokey's in-game set:** `src/assets/hero/hero-standard.webp` (1536x1918), rects in `src/game/heroStandardData.ts` (cut by
  scripts/cutStandard.py). Pose `idle` = rect 674,478 127x209, **feet anchor ax 57, ay 205** (from the rect's top-left).
- **Scale:** the standing frame is **200 atlas px** tall (`STD_STAND_H`, heroStandardData.ts:5) and is drawn **89.1 world px** tall
  (66 x 1.35, heroSprite.ts:30-33): 1 atlas px = 0.4455 world px. Paint at the SAME scale: standing Pokey 200 px from feet to ear-tips.
- **Facing:** three-quarter view, facing RIGHT (the game mirrors him for left). Same satchel on the right hip, strap over the left shoulder,
  bandaged forearms, same line weight, same soft cel shading, transparent background.
- **The seat:** a World 5 soft seat's top is 62 world px up (puzzleKit.ts:272 CHAIR.seat) = **139 atlas px** above the floor.

## Paint FROM (the 3 best existing side-on frames) and the pose model
1. `idle` (hero-standard.webp 674,478 127x209): eyes open, the base body for every frame.
2. `blink` (hero-standard.webp 418,478 127x210): the SAME pose, eyes fully shut, side-on: the end point of the droop.
3. `walk_0` (hero-standard.webp 1129,695 127x207, ax 83 ay 203): the stride, for the droopy walk.
Face reference only: `face_calm_closed` and `face_tired` (hero-standard.webp, heroStandardData.ts:88,98).
**Pose model:** Meeca's `mp5` calm in the chair, `mp6` silk starting, `mp7` wrapped and straining, `mp8` popping free
(`src/assets/props/meeca-night.webp`, rects meecaNightData.ts:9-12; her source sheet reference/prop-sheets/w5puzzle/meeca-poses.jpg).
Pokey's version: same staging, his body, his satchel, never her blanket.

## The frames (21 cells)
| # | Name | Frames | Play | What it shows |
|---|---|---|---|---|
| 1 | `droop_1..3` | 3 | held, one step per 0.25 s of being on soft; back up in reverse when he steps off | standing (`idle` body), eyelids 1/3, 2/3, almost shut (`blink` is the 4th, fully shut); head tipped 0, 3, 6 degrees forward |
| 2 | `droopwalk_0..7` | 8 | the walk cycle's own timing (same 8 strides as `walk_0..7`) | the walk with eyelids at step 2 (half shut), so walking on soft reads (the engine has no face layer: without these, walking on soft shows open eyes) |
| 3 | `nod_0..3` | 4 | 8 fps, once, when he stops on soft (just before he sits) | head drops, eyes shut, jerks back up half-awake |
| 4 | `sit_0..1` | 2 | 0: sinking (0.55 s, CHAIR.sink), 1: held | sat in a soft seat facing right, bottom on the seat, feet dangling, eyes heavy |
| 5 | `sitsilk_0..1` | 2 | 2 fps, looping while held | as `sit_1`, with pale silk threads wrapped round him and the seat (silk painted IN the frame, like mp6/mp7) |
| 6 | `wiggle_l_0..1` | 2 | 12 fps, on a wiggle to the left | straining left against the silk, eyes open now, effortful |
| 7 | `wiggle_r_0..1` | 2 | 12 fps, on a wiggle to the right | straining right (NOT a mirror: the satchel must stay on his right hip) |
| 8 | `pop_0..1` | 2 | 12 fps over the 0.5 s pop arc | bursting up out of the seat, silk snapping off, then airborne tucked (mp8's leap, his body) |

Cut order if money is short: keep 1, 4, 5, 6, 7, 8 (the rule cannot read without them); then 2; the nod last.

## What I want back
- **One file:** `src/assets/hero/pokey-w5-sleepy.webp` (lossless or q90), transparent, a grid of **256 x 256 cells, 8 columns**, in the
  table's order (droop_1..3, droopwalk_0..7, nod_0..3, sit_0..1, sitsilk_0..1, wiggle_l_0..1, wiggle_r_0..1, pop_0..1) = 3 rows.
- **Anchor:** every cell's **feet anchor at (128, 248)** (standing and walking frames: between his feet on the floor). Seated frames:
  his bottom on the seat at **(128, 248)** (the engine adds the seat's height). Pop frames: anchor where his feet would be.
- Every frame at the standard scale (standing Pokey 200 px tall; seated about 150 px). Nothing touches a cell's edge.
- A source PNG beside it in `reference/art/w5-sleepy/` and its line in `reference/art/HF-SPEND.md`.
The engine reads it through a new `src/game/heroSleepyData.ts` (rects from the grid); I wire it when it lands.
