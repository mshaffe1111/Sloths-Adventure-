# 7-7 "Heavy Sleeper", the last gray in it (ART-W6, Thu 12-24, 12:45 PM ET)

Pictures: `sideways.jpg`, `upright.jpg` (twelve places each), `1start-side.jpg`, `8b4point-up.jpg`.

**Carved, $0, no painter** (`heavy.py`, `climb.py`, out of World 7's own stone and moss):
- **the great hand he starts on**: he stands along its fingers, nails on it, moss in its joints;
- the little one's **hollow**, seven of them, a sleeping eye cut on both sides; the **holes** a square stone fills, lined with stone, so a child sees what goes in;
- **the one who sits**: bowed, brow and moss, the left arm that moves, the hand that folds over the little one, the finger that points, and eyes that open and look up the way or at him;
- **the creeper** before him; **the standing stone** that bears the word (it hung in the air); the word's **slab**;
- **both slopes**, in the ground's own soil and moss, into the ground's baked squares: no draw a frame;
- **every way up in World 7**: the kit's pillar was cut flat at both ends and had a glue line every 330 px. Now an old column with two roots round it, a broken head and a foot. This shows in ALL levels of World 7 with a climb;
- the last ground runs 300 px on past the level's end: its cut end and the dark under it stood in the picture.

**How to put it in:** `heavy.patch` against t-direct-62 a371dfa7d merged on w7base-3rc9 (the merge is clean); `heavyStone.ts`, `climbStone.ts` into `src/game/`; `heavy.webp/.json`, `climb.webp/.json` into `src/assets/w7/`; two rows of `../catalog-rows-w7.csv` (`w7#heavy`, `w7#climb`). Then `gray: true` out of `heavyLayout`. To see it before that: `../w7-paint-plan/gray-off.patch` and `window.__paint = true`.

**Checked, on that merge in a scratch copy:** types clean; 200 of 200 (heavyHall, heavyHarness, litWord, roller, stoneArms, climbTop, groundInk, groundSeams, groundStack, pieceHook, towerGround); before that w5Draw, w5Looks, pacerBehindBanks, stumps green too, but not run again after my last change to the climb; the draw check of 7-57 with the gray off PASS both ways up: 4.2 and 5.2 screens of 7.5, 76 and 122 stamps of 400 (it plays four spots; one more, wider stone sill since); the build and chunkcheck PASS. No floor of the game moved but the last one's length past the end.

**Not done:** not played by a finger from door to door in paint; Easy not looked at; no phone; the other nine levels not looked at with the new way up; `paintcheck` not run; the whole suite not run. The carved statues deep in the soil are in these pictures only because the base holds them; they stay out until Matt has answered.
