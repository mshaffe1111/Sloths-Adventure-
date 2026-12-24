# World 6's friends in paint: the turtle, the heron, the manatee, her calf (ART-W6, Wed 12-23)
Look: `in-6-9-and-6-3.jpg` (the real levels, t-w6-scout e8375b3db), `states.jpg`. $0. The turtle and the heron are Matt's own paint, cut and bent (`cuts.py`). The manatee and her calf are sculpted
to stand beside them (`cows.py`): wet skin, folds at the neck, old scars, algae, small kind eyes. Run 1 still paints both; the painted ones then take these places by the same names.

**6-3 (and every level with neighbours): `neighbours.webp` in place of `src/assets/w6/neighbours.webp`** (270 -> about 375 KB). Same names, same rects: neighboursAtlasData.ts stays. 17 frames are new.
One frame more, at (1736, 0) 304 x 72: his neck. `neighboursArt.patch`: the neck is laid along its bend in 40 slices of that frame in place of three thick strokes. The bend is the engine's, unchanged.
If somebody runs `standins.mjs` again, it writes the flat ones over this sheet: take it out, or have it leave the file alone.
**6-9: `friends69.webp` (165 KB) + `friends69.json` + `friendsPaint.ts`, and `roofLeafArt.patch`** (3 lines: `pic()` asks for the painted one first). Names and sizes are ROOF_FRAMES' own; nothing else moves.
`loadFriends()` with the stage's other pictures; my patch throws the baked ones away once it is in.
- Eyes in the dark, from the middle and the foot (roofLeafPiece.ts EYES): turtle dx 21, up 26; heron dx 19, up 131; calf dx 27, up 71; manatee dx 61, up 110.
- 6-9's turtle is 96 px wide, 6-3's 160: the levels' own sizes, I left them.

**6-2: the otter under the gray and his spear** (`in-6-2.jpg`; `reaver.py`). He is Matt's own Marsh Reaver (reaver-anim.webp), sculpted, because Matt has no picture of him that looks at us. In the same
`friends69.webp`; `theVArt.patch` and `ringsArt.patch`: three lines each, the painted picture is asked for first. Names and sizes are V_FRAMES' and RINGS_FRAMES' own: lurk 0 to 2, peep, under, spear.
- NEW, `lurk3`: caught nothing, he sulks. The engine never asks for it yet: V_FRAMES.lurk n: 4, and drawLurk's `i = 3` for the second or so after a miss, before he goes. I forced it for the picture.
- His eyes look up and to the spear in the picture itself; they don't follow Pokey's feet. If they shall, I give the pupils as a piece of their own.
- `peep` and `under` (at night) I have only seen on my own sheet, never in the level.

**Not checked:** frame time (40 slices for each heron on the screen), drawcheck, no tests; HERON_TOP (heronTop.ts) is measured off the sheet: his head is the same picture, but the sheet's fingerprint in it is
new, so `headTop.py` has to run again. The inventory's rows. I judged stills, not play.

## Second batch (12-23, 8:30 PM): the shallows, the fish, the jackfruit, the arch
Look: `in-6-2-shallows.jpg` (top: now; bottom left: the drawn ring and barnacles as they were), `in-6-3-arch.jpg`, `in-the-rings-toy.jpg`. $0. Made by `shallows.py` (water, barnacles) and `roots.py` (arch, fish, jackfruit, its springy root, bones, bubbles).
**On DIRECT-62's own version (`t-direct-62` 5a0d80ebe; his `friendsPaint.ts` with `wearFriends` stays):**
1. `friends69.webp` + `friends69.json` anew (290 KB, was 166; everything that was in it still is, by the same names).
2. `git apply reference/art/w6-friends/shallows.patch`: `ringsArt.ts` (the rings, the hump, the splash, the drops, the fish ask for the paint too: on every stage with rings), `theVArt.ts`
   (barnacles, fruit, stalk, wake, nose, bubble, bones, burp), `pieces/jackfruitPiece.ts` (the whole fruit and the springy root). Names and sizes are the stand-ins' own.
3. `neighbours.webp` anew (427 KB): the arch in it is one root now. THE HERON HAS FEET (`heron-legs.jpg`: before, now; READ-1 found his legs cut off in clear water): his toes hold the top of a sunken root,
   a new frame `heron-root` at (1736, 84), which `neighboursArt.patch` draws behind him and puts into neighboursAtlasData.ts. In gray water it is cut off at the surface as he is. Made by `heronroot.py`. `neighboursArt.patch`: every other arch is mirrored, so two side by side are no twins.
**The ring's white is a fifth down** (the lead, 8:26 PM): water that catches light. **The warning is as easy to see as before:** its bright line is as thick as the drawn one's or thicker (3.7 to 6.2 px, was 3.4 to 5), with one whole dark line under it all round.
**Checked:** the real 6-2, 6-3 and the rings toy, upright and sideways, 0 page errors; `ringsUp.test.ts` and `theV.test.ts` 38 of 38. **Not checked:** frame time, drawcheck, the inventory's rows.

**For World 6's base (`t-w6-scout` 2ffdc8d24, which has the first batch and 6-9's animals already):** `friends69.webp/json` and `neighbours.webp` anew, `shallows.patch`, and in place of `neighboursArt.patch`:
`heron-and-arch.patch`; then `headTop.py`. Tried there: 96 of 96 in the five test files that touch them (neighbours, ringsUp, theV, friendsRow, roofLeaf); 6-3 and 6-9 looked at both ways.
