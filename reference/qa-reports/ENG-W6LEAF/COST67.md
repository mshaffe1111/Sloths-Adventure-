# 6-7 "The Old Mill": what its frame costs, and the first cure (ENG-W6LEAF, Wed 12-23, 5:24 PM)
Level 385789b73 on World 6's base 112f92b07 (ENG-LIGHT's cuts in). Nine places of the real way, every wheel turned; ms of one whole frame closed by a readback, old and new way in turns in ONE page (32 frames each).

| | reeds | bank | pool | channel 1 | swings | roots | channel 2 | planks | door | mean | 4-3, 14 places |
|---|---|---|---|---|---|---|---|---|---|---|---|
| upright, before | 16.4 | 31.8 | 23.7 | 26.9 | 16.8 | 22.3 | 27.6 | 20.5 | 22.1 | **23.1** | 23.3 |
| upright, after | 14.5 | 26.7 | 18.8 | 23.0 | 14.9 | 19.0 | 23.1 | 19.6 | 20.5 | **20.0** | 23.1 |
| sideways, before | 36.0 | 44.1 | 35.5 | 46.7 | 25.9 | 26.6 | 36.3 | 29.1 | 43.4 | **36.0** | 29.6 |
| sideways, after | 27.4 | 30.0 | 31.1 | 34.9 | 23.7 | 22.9 | 29.9 | 29.5 | 40.4 | **30.0** | 28.4 |

Not the bar's own measure: that is a walk side by side. 4-3 alone read 21.6, 23.3 and 26.1 in three runs, so the ratio needs DIRECT-56's walk. Sideways ran after upright on a busier machine: compare before with after, not up with sideways.

## What it was (upright, ms a frame, mean of nine places)
| Drawing | ms | screens stamped | what of it is paint |
|---|---|---|---|
| vignette | 5.4 | 1.00 | 0.36 (every level pays it; ENG-LIGHT's) |
| ground squares | 4.6 | 0.49, in the channels 1.06 | 0.18 to 0.40 there |
| backdrop strips | 4.2 | 1.48 | mostly paint, half of it covered later (ENG-LIGHT's) |
| thorn roots and their stilts | 2.3; bank 10, root row 9 | 0.32; bank 1.4 | bank 0.55 |
| clear water | 1.1 | 0.16 | all |

**The cure:** a baked picture keeps a map of where it was painted (16 x 16 cells, from the painting calls, no pixel read back, 0.016 ms) and is stamped only there, in at most nine boxes cut on whole device pixels (`src/game/inkCells.ts`). Ground 4.5 to 1.9 ms.
**The picture:** the same frozen frame both ways, 18 places: at most 9 of 255 apart, on 28 px at most over 6; old against old 0. `w67/whole-cut-difference.jpg` (difference 20 times over).

## Two commits, on purpose
1. `a8a50e499eda38f02346bbba42bc9c7c8b332645`: the tool and the thorn roots. World 6 only.
2. `ec5fd2a77c457507906238760f75e85199631539`: the ground, in EVERY world, and `30063e3237b7696fee100c61056a0b417e9cfbaf`: its tests with a number in them. ENG-PERF47's rule (a square with paint is stamped whole, because a cut one came out up to 6 of 255 different on a graphics chip) goes out by the lead's word of 5:28; the reason stands in `groundInk.test.ts`. In its place: never more than 9 of 255 from the whole square, still and through a zoom, with four planted bad cuts that go red (`headlessStamps.ts`). Three faults planted in the code itself go red too.

**Other worlds, frozen frame against frozen frame, 14 places each:**
| | most apart, of 255 | ms before | after |
|---|---|---|---|
| 1-3 upright | 4 | 19.9 | 18.7 |
| 3-4 sideways | 4 | 30.8 | 29.1 |
| 5-1 upright | 6 | 19.4 | 18.3 |
| 4-42 sideways (the old rule's own stage) | 1 | 38.1 | 36.6 |

Stills, the worst place of each: `w67/worlds-1-5-3-whole-cut-difference.jpg`. That is this machine's software drawing.

**On Chrome's graphics path (REL-51's comparison, REPORTED, 5:51 PM):** 14 levels of Worlds 1 to 5, about 790 frames, no paint missing, no seam. The worst single pixels: 14 of 255 (1-6 sideways, x 21,791, y 769), 12 (4-2 sideways), 11 (5-1 sideways); grain inside one square, not to be seen five times enlarged. At the finest smoothing the chip reads two pixels past each side, and at a cut there is nothing past it. The lead's word of 5:56: take it; 14 on single pixels with no seam is the mark there, the tests keep 9, where 9 holds. A look on a real phone is still to come.
**Draw check, the gate's whole list, on 30063e323: PASS,** 58 of 58 runs (29 stages, both ways up), read 6:00 PM.

CHECKED: 80 tests of both, types, generality. Lock on ec5fd2a77: 102 of 102 live stages unchanged. Draw check on it with 6-7 in: 6-7, 4-3 and 4-42 pass. NOT run: a phone.
Tools: `w67/mill.mjs.txt` (every drawing timed, and what of it is seen), `w67/cut.mjs.txt` (old against new).

## 6-7's dear single frames (12-23, 9 PM; level t-direct-56 840a93a51)
They were the measuring walk's own. `pairwalk.mjs` sets him down by hand, and in 6-7 that is in gray water: he loses a heart, is put back at a flag (202 times in one walk) and the
view cuts there. All the ground of that place is painted in that one frame: 85 to 168 ms. A player meets it once a lost heart, as the picture cuts anyway.

The tool now counts such cuts and leaves them out, with the second after each. What is left, against 4-3, which is live (ms; a machine without a graphics chip, so read side against side):

| | middle | slowest twentieth from | worst | frames |
|---|---|---|---|---|
| 6-7 upright | 16.7 | 27.0 | 52.6 | 843 |
| 4-3 upright | 20.1 | 32.4 | 65.5 | 1935 |
| 6-7 sideways | 21.2 | 31.1 | 48.0 | 843 |
| 4-3 sideways | 24.6 | 34.9 | 73.2 | 1978 |

NOT MEASURED so: 1,269 of 6-7's 2,112 frames, those spent looking at the wrong place. The reeds (x 120 to 900) walked by themselves, on foot over their floors, never in the water: middle
17 to 19, worst 39 to 44 upright, 46 to 52 sideways. The worst there are a square of ground with many steps in it, and a bank's end piece made the first time it is seen (576 thin stamps,
about 15 ms). Both could be cut; neither is worth touching every world's ground for.
