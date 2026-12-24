# 7-4 "The way up" in its house (ART-W6, Thu 12-24)

The heads, their beds, the great face, the bars, the lamps and the two bodies were painted before. Missing was the house: walls stood there as tree trunks, floors hung in the open. Now he rolls down through a great stone house in the rain. Carved out of our own paint, nothing generated, $0.

- **Pictures:** `in-7-4-sideways.jpg`, `in-7-4-upright.jpg`. Poses set by script in a scratch copy; the round heads at the edges and in the beds are not where they would be in play.
- **The paint:** `house.webp` + `house.json` (78 KB), made by `house.py`; `houseStone.ts` draws it, behind everything else.
- **To put it in** (against 0b29f6907): `house.webp`, `house.json` to `src/assets/w7/`; `houseStone.ts`, `houseStone.test.ts` to `src/game/`; then `house.patch`. For the leafy ways up `../w7-heavy/climb.patch` too, if it is not in already (7-7 has it).
- **The hour:** SCOUT-W6's `w7rain` (7960ad448). Without it the windows show another sky.

## What is new to the eye
- Storey under storey between two walls. The house reads them off the level's own floors and walls, so what is drawn is what is stood on.
- Great windows in the upper half, open: the rain falls outside, its light lies on the floor. From the first landing on there are none: under the ground, darker storey by storey, and the lamps lead.
- The chute's mouth in the first wall, where he comes out of his slide.
- At the bottom a high hall for the two bodies; the broken edge; one more window; and the house's own face, with the door outside in the rain.

## What the patch changes besides looks
No floor, wall or time moves. The ride's floors and walls are marked `kit` (a piece draws them), so no ground, plants or trunks are painted there any more. That also takes away what ENG-W6BASKET's db47da092 mends in this level; that fix is still right for others.

## The lamps (the lead, 2:27 PM)
Each acorn lamp hangs from a nail of its own in the wall. It is painted into the lamp itself (`../w7-heads/lampnail.py` makes `headround.webp` and `.json`: take both to `src/assets/w7/`), so it costs no stamp. The windows moved aside: none lies behind a lamp or the way up, and the test holds them to it.

## Checked
- 63 of 63 of the level's own tests (played whole by hand model on both settings, the heads, the two bodies, the house's own new test); type check clean; the shipping build and its size check pass.
- Draw check 7-54, gray off: PASS. 348 stamps upright and 333 sideways (limit 400), 5.1 and 5.5 screens (limit 7.5). The rain behind the house is 64 of the stamps: SCOUT-W6 could draw fewer drops while he is inside.

## Not done
- Nobody has played it in paint; the pictures are stills.
- The hall before the slide, and the slide itself, are as they were: painted, but not by me today.
- Easy looked at by the tests only; no real phone; the whole suite and `paintcheck` not run.
- One test of the base fails without this too (`climbTime.test.ts`, "old climbs: 9").
