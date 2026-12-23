# His climb paints the picture, for the level builder (ENG-W6STROKE)

The level starts as ink on bare paper. Behind him runs one brushstroke, the way he took; where it passes, colour comes in and stays. Stopping never breaks
it, a fall leaves a blot. At the door the whole climb is on one screen and his line draws itself again, him running up it; a tap ends it.
It asks nothing of the player and nothing of the bots. Every bad row throws as the level is laid and says what is wrong.
Working example: `src/game/direct/strokeHarness.ts` (6-83). To open it: `#fixture=stroke`.

## The row, one a level: `stroke: { x0, x1, top, foot, roots, climbs, lianas, sun }` on the layout
| Field | What | Limits |
|---|---|---|
| `x0`, `x1`, `top`, `foot` | the part of the world that is the picture | inside the world; the start and the door in it; the door higher than the start |
| `roots` | `{ x0, x1, y, look }`: roots he stands on, ink until his line has passed | 90 px wide or more; `look` 'shelf', 'arch' or 'plank' |
| `roots` with `creak: 2.4` | the CREAKING BRANCH: cracked to the eye, shivers under him, breaks after so many seconds; whole again when he comes back to life. One branch, about 260 px: a long one is no branch, and a slow child does not get over it. The toy holds 2.4 s, on Easy 3.4 | 0.8 s or more |
| `climbs` | `{ x, top, bottom }`: roots he climbs, coloured a length at a time as he goes up | 120 px tall or more |
| `lianas` | `{ x, top, bottom }`: a liana that swings by itself. One on the stage's bar is laid as ever (`Beat.lianas`): every liana of the level is in ink. Under each gap it crosses lay a ledge, 90 px or less under the way on: without it a child who missed lost a storey, eight times | 160 px long or more |
| `sun` | `{ x, y, r }`: the sun in the look back, behind what he painted. Unset: low, on the side the door is not | 80 or more, all of it in the picture |

## THE NUMBER: 2,300 px wide, 3,900 to 4,600 px tall
- At most 2.2 times as tall as it is wide, at least 900 px tall. Past 2.2 it is refused: held sideways, the whole picture is a thread.
- So a longer climb is WOUND from side to side, never made taller. The toy's nine storeys are 410 px apart and about 19,000 px of road.
- 410 to 450 px between storeys: colour comes in 250 px round him, so each storey's colour meets the last one's and a little paper is left at the edges.

## The two rules of the look (the lead, 12-23)
1. **Nothing in ink ends in a straight cut.** The stand-ins' heads and feet run out into the paper by themselves (`INK_FRAMES` `fade`). A picture of your own
   must fade or taper too (ART-W6's free roots taper: root-shelf, root-thin-arch, root-hanging, root-pole). No liana or rope ends in a loop: World 6's own runs out in a point.
2. **The road's long curves draw something a child knows**, seen from far at the door: not nine even shelves. What the piece allows:
   - His line bends any way at all: it is where his body went. Lianas, glides, slants, loops, going back over himself all cost the same.
   - `roots` are level tops and `climbs` stand upright; a curve is drawn by lianas, round roots and glides.
   - Make it big: a curve 600 px across or more, 250 px or more between two passes of the line. Held sideways, 100 px of world is 12 px of a phone.

## What else is in ink, by itself
- Every liana, every claw root (`Beat.clawRoots`, its trunk, stumps and stilts too) and the water (`Beat.water`, and a tide's): ink until his colour is there, and in the
  look back. In the look back stand only the claw roots he has had on his screen. Water shows there only if it lies at the foot of the climb.
- A piece not in this list stands in full colour. It needs one line where it draws its baked picture: `if (!host.inked?.(ctx, pic, x, y, w, h)) ctx.drawImage(...)`.
- HOW NEAR THE GRAY COMES is the level's number already: `follows: { gap: 440, top }` on the tide (ENG-W6TIDE's row; 300 is its least).

## The foot of the picture
- A floor at `foot` or lower is the bed of the water it stands in and is never drawn: there is only paper, ink water and, where he has been, the gray itself.
- The gray's top is a straight, still line in ink too, as it is everywhere in the game.
- A climb says `travel: 'up'` in its config, or the camera and the bots read it as a walk.

## The colours
Violet at `foot`, rose, coral, gold at `top`, by height alone. The sky behind is the stage's own strips. 6-8's row in `stageBackdrops.ts` says `w6ink` today;
it must say `w6gold`: the ink is the paper's work, and `w6ink` would stay gray in the holes. The roots keep their own green in any hour; lianas and claw roots take the hour's wood. His line and his blots are always the light that comes next, so they stand out. Ask for no other colours.

## Never
- Never a painted ground block (`floors`) in it: only `roots` and `climbs` have an ink picture. Under the first storey is paper.
- Never two rows, and never another piece's own back wall behind it (`backdrops`, `views`, `sky`): the paper lies over them.
- Never count on his line after a restart: a level opened again at a flag begins its line there, and what is under it stays ink.
- Leaves, fireflies and the dark edge of the screen are left out all level long.
