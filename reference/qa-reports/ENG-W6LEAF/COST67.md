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
2. `ec5fd2a77c457507906238760f75e85199631539`: the ground, in EVERY world. It changes a standing rule: ENG-PERF47 left squares with paint whole, because a cut one came out up to 6 of 255 different on a graphics chip. Two tests said so and now say: all its paint, px for px, nothing twice. In 4-3 I measured at most 1 of 255; **on a real graphics chip I measured nothing.** The lead's to take or leave.

CHECKED: 80 tests of both, types, generality. NOT run: the lock on this base, drawcheck, a phone.
Tools: `w67/mill.mjs.txt` (every drawing timed, and what of it is seen), `w67/cut.mjs.txt` (old against new).
