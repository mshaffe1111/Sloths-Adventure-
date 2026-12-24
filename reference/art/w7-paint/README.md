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

## 7-2's GREAT BIRD, the same way (12-23)
**Look:** `in-7-2-bird.jpg` (the real 7-2 of `t-direct-52` aaf429a51: first row before and now, then her whole ending both ways), `../w7-greatbird/states.jpg` (every state).
**To put her in (ENG-W6LEAF's code already asks for painted parts by name):**
1. `stone-faces.webp` + `stone-faces.json` over the two in `src/assets/w7/`: 54 parts, 396 KB (was 206), 1024 x 3732. The faces are in it too, with the brighter tops of the climbing stones.
2. `git apply reference/art/w7-paint/bird.patch`: the gate's posts are 14 px taller (`bake('post', -36, -126, 72, 132`), so that her bar lies ON them; it hung over them by 13 px. And `stonePaint.test.ts` reads her art file too.
3. THE TURN (same patch): half turned, she has a picture of her own (`breastTurn`, `headTurn`), so she goes front, half, side, and round in the air side, half, half the other way, side: never her edge
   (`../w7-greatbird/turn-in-7-2.jpg`, every frame of both turns, off the game's own canvas). `turnAt` stays as it is.
Nothing changes in how she is called. Made by `bird.py` (`PARTS=<dir> python3 bird.py`), packed with the faces by `atlas.py <dir> stone-faces`.
**Checked:** her real ending through the level's own door, upright and sideways, 0 page errors; `stonePaint.test.ts` and `greatBird.test.ts` pass (11 of 11, on `t-direct-52` 2c549a375). **Not checked:** frame time, drawcheck; motion only in stills.
**Seen, not mine:** upright, in the dive to the left, the tip of her beak leaves the picture (the view wants about 20 px more on the side she looks to); "The old stones let you pass." is written across Pokey as he hangs.

**For the engine:** nothing changes in how they are called (`../w7-faces/WIRING.md`). `bake()` in `greatStoneBirdArt.ts` takes a part from the picture if it is in, else it draws the flat one.
1. The two art files anew (both changed), `stonePaint.ts`, and the two `faces` files. 2. `loadStonePaint()` where the level loads its water; wait for it, or he sees the flat ones for a moment.
3. The picture's row in the art inventory. `bake()` still needs the `canvasLost` check.

**Not checked:** frame time (the number of stamps is one more for a nose, its shadow), drawcheck, no tests; motion only in stills. The breath's half-shut look was seen on `states.jpg`, not in the level.

## How stone is made from the wall (so that another hand can)
1. **Outline:** the shape as a path, in the game's px. `Sheet.mask` wears it: the edge wanders by about 1 px, a few chips are knocked out of it. Never a ruled line.
2. **Height:** `dome()` for the body, `bump()` for a cheek or a brow (minus for a hollow). A face of 370 px stands about 40 px out; keep it calm.
3. **Cut lines:** `groove()`: cracks, wrinkles, folds; thick in the middle, running out at both ends. They go in as `cuts`, so they get a dark bed and a lit lower lip.
4. **Light:** `carve()` lights the height from the upper left, half smooth and half in six soft steps: that is how the wall is painted. It breaks big surfaces into flat planes (`planes`).
5. **Skin:** `skin()` takes seven plain blocks out of `temple-walls.webp`, takes their own light off, and lays them over each other. For another world: other blocks in `BLOCKS`.
6. **Line:** warm black, not black; thick below, thin above, broken where the light falls. `line=` about 1.
7. **Moss:** `hang()` cuts the wall's own moss (`MOSS`) and lets it down from a line, with its own shadow. Only where water would run: along a top edge, never as a pattern.
8. **Shadow:** on the wall behind (down and to the right), and a dark flat one on the floor it sits on. Without them it floats.
9. **Where he stands is the brightest thing on it,** and nothing else is.
10. **Judge it in the level,** at the game's size, beside the wall. Too much contrast looks dirty, too much grain looks like noise: first take half of both.

`bird.webp`, `bird.json`: the great bird alone, as `atlas.py` packs her on the way. The game does not need them: `stone-faces.webp` holds her together with the faces.
