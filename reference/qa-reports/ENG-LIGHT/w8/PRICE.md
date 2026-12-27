# World 8's price (ENG-LIGHT, 12-25 and 12-26, asked by the lead)

Each level whole, by its builder's own hand on the engine, gray off, beside 4-3 on the same machine, two walks each way (the two numbers). **Bar: the middle frame under 1.2 of 4-3's, and frames over 50 ms no more often than in 4-3.** "With lean" is how it ships: `direct/world8.ts` sets it for every level of the world in one line.

| level | commit measured | upright, with lean | sideways, with lean | without lean (upright; sideways) | frames over 50 ms with lean, a walk (4-3 beside it) |
|---|---|---|---|---|---|
| **8-1** | ENG-W5T d255797bd | 0.85, 0.89 | 0.73, 0.77 | not measured (lean is in it) | 0 to 2 (1) |
| **8-2** | DIRECT-65 0b150f679 | 0.71 to 0.75 | 0.61 to 0.62 | **1.32 to 1.43**; 1.13 to 1.23 (aaa6f381d, before `ownLight` too) | 0 to 4 (1 to 37) |
| **8-3** | ENG-W5F's joined 7162148b7 | 0.67, 0.69 | 0.64, 0.64 | not walked | 0 to 1 (1 to 2) |
| **8-4** | DIRECT-68 41e7d46ba, as it ships | 0.78, 0.83 | 0.67, 0.68 | **1.22 to 1.28**; 1.14 to 1.16 (43a267944) | 0 (1 to 3) |
| **8-5** | ENG-W5F's joined 7162148b7 | 0.64, 0.65 | 0.51, 0.51 | not walked | 0 (1 to 2) |
| **8-6** | ENG-SWIM ede38f063 | 1.01, 1.03 | 0.93, 0.93 | **1.42, 1.46**; 1.21, 1.20 | 2 to 4 (1 to 9) |
| **8-7** | ENG-W6MUD's joined 2ddb5151b | 0.86, 0.91 | 0.59, 0.60 | 1.01, 1.10; 0.68, 0.69 | 0 to 2 (1 to 9) |
| **8-8** | ENG-W6LIGHTS ec73ff8bc | 0.20, 0.20 | 0.17, 0.18 | 0.25, 0.24; 0.21, 0.21 | 0 (1 to 3) |
| **8-9** | ENG-W6BASKET c32e8a31e, the painted toy 8-93 | 0.47, 0.49 | 0.44, 0.47 | 0.56, 0.58; 0.52, 0.56 | 0 (1) |
| **8-10**, the guardian | ENG-W6MUD's joined bdfd7e364 | 1.02, 1.01 | 0.89, 0.91 | not walked | **upright 9 and 32 (1 and 1)**, sideways 12 and 9 (18 and 13) |
| **8-10** with the cure | 92d928d02 on it | 0.99, 1.00 | 0.89, 0.87 | | upright 12 and 4 (6 and 4), sideways 0 (1 and 2) |

**With `lean` no level of the ten has its middle frame over the bar; 8-10 has places over it for longer than a second, below. Without it three were: 8-2, 8-4, 8-6.** Dearest stretch: 8-6 in its last quarter, upright, 1.2 to 1.35 (four woods and the great tree).

## What `lean` does to the picture (stills with and without, the same step)
- **8-6 upright gets clearly brighter** (the moon, the hole in the great tree): the shade at the picture's edges is turned the right way round, as in World 7. The lead: yes. `8-6-lean.png`
- **Two small pictures get grainy and must ask for the finest filter themselves**: 8-6's two little crowns at the bough's root (`swoopTops.ts` layCrown; tried: 383 px off before, 0 after; `8-6-crown.png`), told to ENG-SWIM; 8-9's cubs (`cubsPaint.ts`, both draws; tried for the pose: 409 to 916 px before, 0 after), told to ENG-W6BASKET. 8-2's hanging flower and tapir have it already. Both lines are in ENG-W6MUD's bdfd7e364.
- 8-3, 8-5: nothing. 8-7, 8-8: at most 1.5 % of the picture off by more than 8 of 255; I see no difference, small figures up close included.
- 8-4: at most 0.07 %. 8-1 was only looked at as it ships.

## The long frames that come back
- **8-6**, 170 to 230 ms as he comes out at the foot of the wood: under full black. Leave it.
- **8-7** sideways, 79 to 95 ms once as he comes down the first vine: a square of ground painted. Inside the bar.
- **8-1** sideways, 75 to 92 ms once: **his first skid**. The whole sheet of effects (boss-fx.webp, 2048 x 2003) is unpacked for one puff of dust. Every level has this at its first skid, and 1-1's single long frame may be the same (not checked). The other dust has its own small cuts already (`bossFx.ts` `cut`, `warmFxCuts`); `heroSprite.ts` drawSkidPuffs does not use them. That line would move px in live levels, so it waits for the lead's word.

## Where it went, 8-2 and 8-4
The dearest filter on big soft pictures (a dream's sky, a tree as high as the screen, the dark): 8-4 in the tree 40 to 22 ms a frame, 8-2 in the dream about 60 to 35. 8-2 also had the engine's backdrop painted under its own sky (4 to 8 ms, 0 px different without it): `ownLight` keeps it out.

## 8-10, the guardian (12-26, evening)
All three rounds, the seams and her book in the real level, 141 s, by its own hands (`road810.mts.txt`), no heart lost, played back exactly. The middle frame of each part, beside 4-3's middle frame, two walks each way:

| part | upright, bdfd7e364 | upright, with the cure | sideways, bdfd7e364 | sideways, with the cure |
|---|---|---|---|---|
| his lids down (each time 2.4 to 3 s) | **1.79, 1.86** | **1.24, 1.24** | **1.39, 1.37** | 0.97, 0.94 |
| the dream circle (each time 0.6 to 1.9 s) | **1.40, 1.33** | 1.13, 1.11 | 1.17, 1.18 | 0.98, 0.95 |
| her book (about 7 s) | **1.39, 1.28** | 1.14, **1.23** | 1.10, 1.10 | 1.15, 1.12 |
| all the rest | 0.96, 0.96 | 0.89, 0.94 | 0.84, 0.86 | 0.85, 0.83 |

- **Why**: the whole wood was painted behind the lids; both worlds were painted whole, one over the other, in the circle; for the book nothing was changed (it differs by the walk).
- **The cure: 92d928d021c2a356c532b9a62f698b18c6b5635f** on bdfd7e364, 4 files, 15 lines, **not joined yet** (ENG-W6MUD: it goes on 3c2865141c without a clash; not tried by me). The wood only where the eye is open; the first world not under the circle; `layCrown` asks for the finest filter only for a crown drawn at less than half its picture's size.
- **The picture**: twenty stills of 8-10, both ways up: inside the frame no px off by more than 4 of 255; at the glass's very rim a hair is plum now where the night shone through beside the lid. 8-5, six stills: 14 at most.
- CHECKED: tsc 0, generality PASS, the 15 test files of the guardian, the dream, the moths and the flight, 256 of 256. NOT RUN: build, chunk check, every other test file, 8-6 looked at again (its small crowns are drawn at a quarter, so they keep the finest filter), lock, seeds, draw check.
- **Still a hair over**: the lids upright, 1.24. What is left is mostly the lids themselves: each is laid in 14 slanted slices (about 6 ms). 4-3 itself runs at 1.5 of its own middle for 7 s at a time.
- **8-5's first five seconds**, the same runs: upright 1.35, 1.53 before, 1.24, 1.22 with the cure (the finest filter ran over its whole canopy); sideways 0.96, 1.00 and 0.97, 0.90.

## 8-3 and 8-5 (12-26, on 7162148b710b5df3c16af57d2464abb1cc7b8199, the tree with all nine levels in it)
- 8-5, 135 s, wood to door, by ENG-W5F's hand. Its dearest place is the first five seconds in the wood, upright: 1.43 of 4-3's middle frame, about 23 ms; everything after is 0.5 to 0.75.
- 8-3, 129 s, by ENG-W5E's hand. Dearest: the great chain, 0.93 upright, 0.80 sideways. The picture goes over to where he will come down and back while he hangs there, about 0.7 s without him in it: meant so (`troopPiece.ts` look).
- `lean` on or off: at most 15 of 255 on any px in twelve stills each; nothing to cure.
- **In that tree both filter lines are in** (`layCrown`, `cubsPaint.ts`).

## How
Any level that has its owner's hand in `tools/inspect/wayHands.ts`: `roadway.mts.txt` (8-3, 8-5). 8-10: `road810.mts.txt`. The older roads: `road8.mts.txt` (8-2, 8-4), `road86`, `road81`, `road88`, `road89` `.mts.txt`, `pick87.mts.txt`; each plays back exactly from its thumbs alone. The walk: `walk7.mjs.txt`, 12 frames in one task (a long frame that `BLOCK=1` does not show is the tool's). "Jumped 12 times" at 8-4 is the engine's camera before the piece sets its own picture; he is in every first picture.
NOT RUN: lock, seeds, draw check (this session may not run them).
