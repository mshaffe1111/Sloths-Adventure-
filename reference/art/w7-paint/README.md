# World 7's stone faces out of the wall's own stone (ART-W6, Wed 12-23)
Matt, 6:44 PM, of the flat stand-ins: "Looks horrible... Never allow this quality ever". Code drawing alone stays flat beside a painted wall. So these are no longer drawn flat:
`sculpt.py` gives a shape a height, lights it from the upper left in soft tones, and covers it with **our own painted wall** (`temple-walls.webp`): its stone, its cracks' lip, its hanging moss.
The sneeze is the level's own green water (World 4's painted fall, coloured as `wallWaterArt.ts` does). $0, no painter.

**Look:** `in-7-2.jpg` (the real 7-2, before and now), `states.jpg` (every state, enlarged).

| File | What |
|---|---|
| `faces.webp`, `faces.json` | 34 parts in one picture (206 KB), and where each lies. What the game needs |
| `stonePaint.ts` | loads it, once |
| `sculpt.py`, `faces.py`, `atlas.py` | how they are made: `PARTS=<dir> python3 faces.py && python3 atlas.py <dir> faces` |

**For the engine:** nothing changes in how they are called (`../w7-faces/WIRING.md`). `bake()` in `greatStoneBirdArt.ts` takes a part from the picture if it is in, else it draws the flat one.
1. The two art files anew (both changed), `stonePaint.ts`, and the two `faces` files. 2. `loadStonePaint()` where the level loads its water; wait for it, or he sees the flat ones for a moment.
3. The picture's row in the art inventory. `bake()` still needs the `canvasLost` check.

**Not checked:** frame time (the number of stamps is one more for a nose, its shadow), drawcheck, no tests; motion only in stills. The breath's half-shut look was seen on `states.jpg`, not in the level.
