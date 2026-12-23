# His climb paints the picture, for the level builder (ENG-W6STROKE)

The level starts as ink on bare paper. Behind him runs one brushstroke, the way he took; where it passes, colour comes in and stays. Stopping never breaks
it, a fall leaves a blot. At the door the whole climb is on one screen and his line draws itself again, him running up it; a tap ends it.
It asks nothing of the player and nothing of the bots. Every bad row throws as the level is laid and says what is wrong.
Working example: `src/game/direct/strokeHarness.ts` (6-83). To open it: `#fixture=stroke`.

## The row, one a level: `stroke: { x0, x1, top, foot, roots, climbs }` on the layout
| Field | What | Limits |
|---|---|---|
| `x0`, `x1`, `top`, `foot` | the part of the world that is the picture | inside the world; the start and the door in it; the door higher than the start |
| `roots` | `{ x0, x1, y, look }`: roots he stands on, ink until his line has passed | 90 px wide or more; `look` 'shelf', 'arch' or 'plank' |
| `climbs` | `{ x, top, bottom }`: roots he climbs, coloured a length at a time as he goes up | 120 px tall or more |

## THE NUMBER: 2,300 px wide, 3,900 to 4,600 px tall
- At most 2.2 times as tall as it is wide, at least 900 px tall. Past 2.2 it is refused: held sideways, the whole picture is a thread.
- So a longer climb is WOUND from side to side, never made taller. The toy's nine storeys are 410 px apart and about 19,000 px of road.
- 410 to 450 px between storeys: colour comes in 250 px round him, so each storey's colour meets the last one's and a little paper is left at the edges.

## The two rules of the look (the lead, 12-23)
1. **Nothing in ink ends in a straight cut.** The stand-ins' heads and feet run out into the paper by themselves (`INK_FRAMES` `fade`). A picture of your own
   must fade or taper too (ART-W6's free roots taper: root-shelf, root-thin-arch, root-hanging, root-pole).
2. **The road's long curves draw something a child knows**, seen from far at the door: not nine even shelves. What the piece allows:
   - His line bends any way at all: it is where his body went. Lianas, glides, slants, loops, going back over himself all cost the same.
   - `roots` are level tops and `climbs` stand upright; a curve is drawn by lianas, round roots and glides.
   - Make it big: a curve 600 px across or more, 250 px or more between two passes of the line. Held sideways, 100 px of world is 12 px of a phone.

## The colours
Violet at `foot`, rose, coral, gold at `top`, by height alone. The sky behind is the stage's own strips: 6-8's row in `stageBackdrops.ts` must name `w6gold`
(the toy's does). His line and his blots are always the light that comes next, so they stand out. Ask for no other colours.

## Never
- Never a painted ground block (`floors`) in it: only `roots` and `climbs` have an ink picture. Under the first storey is paper.
- Never two rows, and never another piece's own back wall behind it (`backdrops`, `views`, `sky`): the paper lies over them.
- Another piece in this level (a liana, a round root, a creaking branch, water) shows in its own colours from the start until it asks
  `host.colourAt(x, y)` (0 ink, 1 painted) and draws its ink: one call makes that from the paint, `strokeArt.ts inkOf`.
- Never count on his line after a restart: a level opened again at a flag begins its line there, and what is under it stays ink.
- Leaves, fireflies and the dark edge of the screen are left out all level long.
