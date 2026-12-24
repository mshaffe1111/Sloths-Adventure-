# World 6's speed against 4-3 (ENG-W6MUD, 12-23)

The bar: a frame costs at most 1.2 times 4-3's. A software renderer: read the ratios, not the ms.

## The table (middle frame against 4-3 / the slowest twentieth against 4-3's)
All played with a bot's own buttons, everything on each level's list set off, never put back, no jump, never off the road.

| Level | Upright | Sideways | Set off | Head |
|---|---|---|---|---|
| 6-1 | 0.80 / 0.79 | 0.92 / 0.84 | 4 of 4 | da4deee8a |
| 6-4 (the sea in) | 0.98 / 1.02 | 1.04 / 0.98 | 6 of 6 | da4deee8a |
| 6-6 | 1.01 / 0.91 | 1.03 / 0.97 | 28 of 28 | da4deee8a |
| 6-7 | 0.93 / 0.88 | 0.96 / 0.93 | 9 of 9 | bde669307 |
| 6-8 | 1.18 / 0.93 | 0.96 / 0.84 | 2 of 2 | da4deee8a with 4be199c92 |
| **6-9** | **1.30 / 1.19** | 1.16 / 1.11 | 18 of 18 | da4deee8a |

Every level but 6-7 was walked on one tree, da4deee8a with 4be199c92, which only 6-8 uses. 6-2, 6-3 and 6-5 are ENG-W5T's.

- **6-9 upright is over.** Nearly every leaf costs 1.6 to 1.8 as it opens, the great haul at noon 1.84; between them mostly 0.95 to 1.25. ENG-LIGHT has it.
- **6-8 upright is under with little to spare:** 1.13 in one walk, 1.18 in the next, the same cure. So two walks can differ by 0.05. Before the cure it read 1.25 and 1.27.
- **6-7** from the last wheel to the door: 0.88 upright, 0.91 sideways. Its slow single frames are at the start, x 3,840 to 3,910, 60 to 80 ms; none over 45 ms at the reeds (x 400 to 520). Its first recording had one put-back, and the walk refused it; the second is whole.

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
