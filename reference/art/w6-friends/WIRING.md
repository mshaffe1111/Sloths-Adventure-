# World 6's friends in paint: the turtle, the heron, the manatee, her calf (ART-W6, Wed 12-23)
Look: `in-6-9-and-6-3.jpg` (the real levels, t-w6-scout e8375b3db), `states.jpg`. $0. The turtle and the heron are Matt's own paint, cut and bent (`cuts.py`). The manatee and her calf are sculpted
to stand beside them (`cows.py`): wet skin, folds at the neck, old scars, algae, small kind eyes. Run 1 still paints both; the painted ones then take these places by the same names.

**6-3 (and every level with neighbours): `neighbours.webp` in place of `src/assets/w6/neighbours.webp`** (270 -> about 375 KB). Same names, same rects: neighboursAtlasData.ts stays. 17 frames are new.
One frame more, at (1736, 0) 304 x 72: his neck. `neighboursArt.patch`: the neck is laid along its bend in 40 slices of that frame in place of three thick strokes. The bend is the engine's, unchanged.
If somebody runs `standins.mjs` again, it writes the flat ones over this sheet: take it out, or have it leave the file alone.
**6-9: `friends69.webp` (91 KB) + `friends69.json` + `friendsPaint.ts`, and `roofLeafArt.patch`** (3 lines: `pic()` asks for the painted one first). Names and sizes are ROOF_FRAMES' own; nothing else moves.
`loadFriends()` with the stage's other pictures; my patch throws the baked ones away once it is in.
- Eyes in the dark, from the middle and the foot (roofLeafPiece.ts EYES): turtle dx 21, up 26; heron dx 19, up 131; calf dx 27, up 71; manatee dx 61, up 110.
- 6-9's turtle is 96 px wide, 6-3's 160: the levels' own sizes, I left them.

**Not checked:** frame time (40 slices for each heron on the screen), drawcheck, no tests; HERON_TOP (heronTop.ts) is measured off the sheet: his head is the same picture, but the sheet's fingerprint in it is
new, so `headTop.py` has to run again. The inventory's rows. I judged stills, not play.
