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
| `paint` | leave it out: 'patch' | |

## THE NUMBER: 2,300 px wide, 3,900 to 4,600 px tall
- At most 2.2 times as tall as it is wide, at least 900 px tall. Past 2.2 it is refused: held sideways, the whole picture is a thread.
- So a longer climb is WOUND from side to side, never made taller. The toy's nine storeys are 410 px apart and about 19,000 px of road.
- 410 to 450 px between storeys: colour comes in 250 px round him, so each storey's colour meets the last one's and a little paper is left at the edges.

## Never
- Never a painted ground block (`floors`) in it: only `roots` and `climbs` have an ink picture. Under the first storey is paper.
- Never two rows, and never another piece's own back wall behind it (`backdrops`, `views`, `sky`): the paper lies over them.
- Another piece in this level (a liana, a round root, a creaking branch, water) shows in its own colours from the start until it asks
  `host.colourAt(x, y)` (0 ink, 1 painted) and draws its ink: one call makes that from the paint, `strokeArt.ts inkOf`.
- Leaves, fireflies and the dark edge of the screen are left out all level long.
