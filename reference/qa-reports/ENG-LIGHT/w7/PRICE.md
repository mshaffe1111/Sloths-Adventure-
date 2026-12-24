# World 7's price, early (ENG-LIGHT, 12-23, asked by the lead)

Each level as its builder's own bot plays it, beside 4-3 walked along the floor on the same machine, `walk7.mjs` (roadwalk.mjs for levels that are not in the game's list yet), the roads by `roadby.mts`. **Bar 1.2.** No cure was tried.

| level | on | upright | sideways | dearest place |
|---|---|---|---|---|
| **7-4** (`7-54`) | DIRECT-58 73d19fe7e | **1.36**, OVER | 1.00 (its slowest twentieth 1.31) | the slide: up to 2.2 upright, 2.4 sideways; the tower while both heads roll, x 6,833 y 4,712: 2.1 upright |
| **7-3** (`7-53`) with ART-W6's ten friends (f03cc35d8) | DIRECT-61 1e2b0369f | **1.25**, OVER | 0.62 | his stair, x 3,479 y 1,463: 1.66 upright |
| **7-5** (`7-55`) | DIRECT-63 ef47938bd, the gallery 5a4e6ea24 in it | 0.86 | 0.73 | x 19,461: 1.08 upright |
| **7-10** (`7-76`), rounds 1, 2, 3 | DIRECT-65 cc05ecd95 | 0.96, 1.05, 0.95 | 0.84, 0.86, 0.82 | the first two seconds of a round: 1.22 to 1.24 upright |

What was on the screen: `at-the-dear-places.jpg` (7-4 four times, 7-3 three times, 7-5, 7-10). All lines of the walks: `walks.txt`.

## After, the same night (`lean.ts`, commit `ca020147f07882c331d85db9f588a3a46bc323f2` on DIRECT-58's 73d19fe7e)
| level | before, upright | after, upright | |
|---|---|---|---|
| 7-3 | 1.25 | **0.58** | his carvings 22 to 6.3 ms a frame: the dimmed hall behind them was laid twice over the screen through the dearest filter |
| 7-4 | 1.39 (beside the new one) | **1.33, STILL OVER** | the slide 32 to 25 ms upright, about 40 to 28 sideways; the tower as it was |

**I WAS WRONG about the ground.** Below it says the ground painted anew is the tower's fault and that 6-9's cure would fit. Tried in 7-4 it made the tower 4 to 5 ms SLOWER: the view stands off there for long, and squares painted for the near view are shrunk every frame. Thrown out, and stamping only a square's painted parts too (nothing gained). What the tower does pay, each layer switched off in play: the ground 6 to 8 ms, the backdrop 7, the two heads with all that stands round them 3 to 5. The ground and the backdrop both show once the gray comes off.
Left for 7-4: the slide is about 1.5 of 4-3 at its dearest, the tower 1.33 to 1.39.
Not walked again: sideways, both levels.

## Where it goes (each draw read back by itself, so these are shares, not ms of play)
- **7-4's slide**: `drawSlide` lays the boards in 735 to 850 slices a frame, 22 of about 36 ms upright, 31 of 47 sideways. Its two full-screen fills are 2.7 to 2.9.
- **7-4's tower**: ground squares are painted anew (`shadeUpTo` in `protoArt.ts`, 120 to 180 fills a frame) while the view stands off, 700 to 785 wide for 440 at rest. The heads themselves are cheap: 1.7 to 2.8 ms for both.
- **7-3**: the backdrop 6 to 7 ms, the ground 5 to 8, the stone wall behind the chairs 3 to 4. Where the view stands off (x 3,326), ground squares are painted anew, over 10 ms a frame. The ten friends are cheap: about half a ms.
- That fault, ground painted anew when the view stands off, is the one cured in 6-9. The cure (`restView.ts`) is switched on for World 6's hours only, so nothing live changes.

## What these numbers are not
- The levels are gray, but the engine draws World 7's painted backdrop and ground under the gray, then covers them. So most of the painted price is in already, and the gray is on top of it (1 to 2 ms).
- 7-10's giant is not painted yet: a painted face as big as the screen will cost more than the gray one.
- 7-3 was walked one commit before DIRECT-61's newest (278454861), where nobody gets to the door yet; one part of ART-W6's patch was fitted by hand. In the page he was set back on the road 9 times (7-5 upright: 3).
- 7-10's rounds 2 and 3 are started by the test's own hand, not played on from round 1.
