# 7-9 "Hold hands" in stone (ART-W6, Thu 12-24)

The whole level: seven halls, the hands that are floors, the door that counts, and the great sleeper's brow. Carved out of our own paint, nothing generated, $0.

- **Pictures:** `in-7-9-sideways.jpg`, `in-7-9-upright.jpg`. Poses set by script in a scratch copy.
- **The paint:** `hold.webp` + `hold.json` (242 KB), made by `hold.py`; `holdStone.ts` draws it.
- **To put it in:** `hold.webp` and `hold.json` to `src/assets/w7/`, `holdStone.ts` to `src/game/`, then `hold.patch`. It is against 0.10.22 (dd88b0dee) and also applies on 0b29f6907. It needs nothing of 7-7's or 7-10's.
- **The hour:** SCOUT-W6's `w7blue` (7960ad448), first stars. The pictures have it.

## What is new to the eye
- The hall is a house now: great stones all round that go dark away from him, a wall behind each storey, darker the deeper, windows with the evening in the top one only, a broken roof with the sky over it. A hole goes down into the dark.
- A floor that can go has a gold rim and one of three signs, and never a crack: in World 7 a crack gives.
- The brow wears the Golem's face from 7-10, asleep; one eye opens to look; at the end he sits there whole.
- The three stood inside the wall as he came to the brow. There is a passage behind them now.
- The petals are the game's own flowers.

## What the patch changes besides looks
Nothing he stands on moves. Two things to know:
1. `hall.ts`: every floor is the hall's own to draw (`art: 'kit'`), and `floorRuns` / `passOf` are the old lines of `layHall` as functions, so that drawing and floor are one truth.
2. `protoArt.ts`, `rockLooks.ts`, `terrain.ts`: a `kit` block 50 deep is no longer also painted as a boulder. Behind 7-9's floors lay one as wide as each floor. No level of Worlds 1 to 7 has such a block (first layout, both settings); Worlds 8 to 10 not looked at.

## Checked
- 158 of 158 tests (halls, brow, draw counts, rock looks, terrain); type check clean; the shipping build and its size check pass.
- Draw check 7-59, gray off: PASS. Sideways 6.0 screens and 199 stamps, upright 4.6 and 135 (limits 7.5 and 400). It never gets to the brow, so I counted that by hand: at most 5.5 screens and 236 stamps.

## Not done
- Nobody has played it in paint; the pictures are stills.
- The hand that lifts him back up is seen only in a set pose (`lifting-hand.jpg`), not in a real lift; the stuck piece not at all.
- Not looked at: Easy, a real phone, the whole test suite, `paintcheck`.
