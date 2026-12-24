# World 6's speed against 4-3 (ENG-W6MUD, 12-23)

The bar: a frame costs at most 1.2 times 4-3's. A software renderer: read the ratios, not the ms.

## So far (middle frame against 4-3; the whole table on one head is being walked)
| Level | Head | Upright | Sideways |
|---|---|---|---|
| 6-8, before its cure | 74d9f5d34 | 1.25 | 1.03 |
| 6-8, with it (4be199c92) | 74d9f5d34 | 1.13 | 0.93 |
| 6-7 | 74d9f5d34 | 0.94 | 0.99 |
| 6-4 | 45f09b55f | 0.93 | 1.00 |

## The walk these numbers come from
`tools/perf/roadwalk.mjs`. The pair walk of REL-52 goes along the floor. On World 6 that is into the gray: he was put back every 24 frames or so, and much of a reading was the flag's picture. A road without his buttons was wrong too: 6-4's sea never came in, 6-7's wheels never turned, and nothing showed it. So:
- A bot plays the level and every button is kept (`roadof.mts`). The page presses them again on an engine of its own.
- The walk names what he set off, out of the level's list (`walklist.mjs`). One missing: no number.
- It counts the places where the picture jumped. More than three, or he is out of the picture for a tenth of the steps, or he strays from the road: no number.
- `name=port:stage:kind` leaves a kind of piece undrawn, to see what it costs.

## 6-6
Its V and its mud cost nothing measurable: 0.98 and 1.03 with that piece undrawn, 0.99 and 1.01 with it (read before the walk pressed buttons).

## 6-8, over the bar upright, and what it was
Worst at y 2,500 to 2,650, x 640 to 1,370: 1.5 to 1.9.
1. **The half inked pictures.** While his colour comes in, one root picture is made again in two frames of three, at 5 to 10 ms, a thin stem as dear as a shelf. Each pass ran over a shared scratch as large as the largest picture, and always over the whole picture. Now only the box where colour has come in since is made again, about 2 ms.
2. **His lianas.** Seventeen strips a frame, each laid at the baked picture's whole width, of which the rope is a seventh. Now only as wide as there is paint.
- **The picture is the same.** Thirteen places of the road, old and new: six the same to the pixel, five apart by at most 7 of 255 along a liana's edge, two with other falling leaves (they are thrown by chance).
- **What it was not:** the air in the root pictures. That was my first answer, from a CPU profile; tried side by side it was worth 4% at one place and nothing at the next. The browser books the making of a picture under its next drawing.
- `src/game/strokeInk.test.ts` holds both the box and the copy; five planted faults, all red.
