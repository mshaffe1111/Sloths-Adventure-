# 7-7 "Heavy Sleeper" whole in paint, and World 7's way up (ART-W6, Thu 12-24, 1:01 PM ET)

Pictures: `sideways.jpg`, `upright.jpg` (twelve places each), `8b4point-up.jpg` (the one who sits), `way-up.jpg`, `1start-side.jpg`. The carved statues of the soil are switched off in them.

**Newest:** DIRECT-62 has joined 7-7's paint and mended a hole in it: a ground square in the middle of a long slope was taken for empty (`groundIn` in protoArt.ts, with a test). Take the slopes from t-direct-62 d533cbc5c, not from `heavy.patch`. On that head the lead's five are `five.patch` and the pictures.

## 1. `climb.patch`: for ALL of World 7, by itself

`climbStone.ts` into `src/game/`, `climb.webp/.json` into `src/assets/w7/`, catalog row `w7#climb`. It stands on REL-52's w7base-3rc9 and needs nothing else.
- **Every way up**: the kit's pillar was cut flat at both ends and had a glue line every 330 px. Now an old column with a broken head and a foot, two roots round it, **green leaves all the way up**: only a green leafy thing says "climb" in this game (the lead).
- **Every lit word** is cut in a carved slab.

## 2. `heavy.patch`: 7-7, after `climb.patch`

On t-direct-62 a371dfa7d merged with w7base-3rc9 (clean). `heavyStone.ts`; `heavy.webp/.json`; **new `sleepers.webp/.json`** (from `../w7-paint/`, together with the one line in sleeperStone.ts, or the standing stones break); **new `hand-buried` and `hand-awake` `.webp/.json`** (from `../w7-paint/`: his sign); row `w7#heavy`, and the rows of the three changed pictures. Then `gray: true` out of `heavyLayout`.
- The great hand he starts on; seven hollows; the holes a square stone fills, lined; both slopes, painted into the ground's baked squares; the one who sits, his closing hand, his pointing finger, his eyes; the creeper before him; the standing stone that bears the word; the last ground runs 300 px on past the level's end.
- **The lead's five, 12:46 PM:** (1) his sign is a spiral, no C in a ring: on his chest here, on his hand in 7-6 and 7-10; (2) the pointing finger is stout, the wrist closed; (3) the standing stones have courses, joints and moss; (4) the green leaves; (5) the open hand on the floor is his own stone, with thumb and joints.

Made by `heavy.py`, `climb.py`, `../w7-paint/friends.py`, `../w7-paint/hand.py`; $0, no painter. To see it before the gray goes: `../w7-paint-plan/gray-off.patch` and `window.__paint = true`.

**Checked, on that merge in a scratch copy:** both patches go on, one after the other; types clean; 274 of 274 (heavyHall, heavyHarness, litWord, roller, stoneArms, climbTop, groundInk, groundSeams, groundStack, pieceHook, towerGround, w5Draw, w5Looks, pacerBehindBanks, copyHand, golemFight, greatHand, stumps); the draw check of 7-57 with the gray off PASS both ways up: 4.2 and 5.2 screens of 7.5, 76 and 122 stamps of 400. The build and chunkcheck passed before the five; not run again.

**Not done:** not played door to door in paint; Easy not looked at; no phone; the way up and the new sign looked at in 7-7 only; `paintcheck` and the whole suite not run.
