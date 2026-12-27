# World 7's speed, all ten in their paint (ENG-LIGHT, Thu 12-24, 5:58 PM ET)

Each level played whole by its owner's hand or its bot, both ways up, beside 4-3 on the same machine with nothing else running. `gray` was read out of each level's file first. **Bar 1.2 of 4-3 in the middle frame; frames over 50 ms no more often than in 4-3.** Tools as used: `walk7.mjs.txt`, `roadhand.mts.txt`.

| level | upright | over 50 ms (4-3) | sideways | over 50 ms (4-3) | dearest stretch | walked on |
|---|---|---|---|---|---|---|
| 7-1 | 0.76 | 8 (102) | 0.69 | 7 (204) | 0.92 upright | b0eb17da9 |
| 7-2 | 1.14 | 130 (269) | 0.90 | 192 (421) | 1.25 upright, y 2,808 | f97770192 |
| 7-3 | 0.75 | 18 (105) | 0.59 | 27 (85) | 1.34 upright, x 2,780 y 1,240, ten seconds | 3d2d61f32 |
| 7-4 | 0.98 | 39 (155) | 0.82 | 262 (383) | the slide: 1.30 upright, 1.26 sideways | 569c7ea6e |
| 7-5 | 0.75 | 22 (156) | 0.78 | 28 (173) | 0.95 upright | b0eb17da9 |
| 7-6 | 0.92 | 78 (269) | 0.84 | 205 (421) | 1.12 upright | f97770192 |
| 7-7 | 0.64 | 4 (318) | 0.68 | 25 (380) | 0.87 sideways | df4ea5bce |
| 7-8 | 0.68 | 1 (102) | 0.43 | 0 (204) | 0.83 upright | b0eb17da9 |
| 7-9 | 1.09 (before its cure) | 5 (318) | **1.15** (1.41 before its cure) | **470 (174): NOT MET** | the great face, 1.33 sideways | df4ea5bce; e3522812b with the cure |
| 7-10 | 1.04 | 2 (122) | 0.60 | 4 (194) | | f97770192 |

## 7-4 and 7-9 again, on the frozen tree bcaac3325 (6:20 PM ET). These count, not the two rows above
| level | upright | over 50 ms (4-3 3.8 %) | sideways | over 50 ms (4-3 7.6 %) | over 85 ms |
|---|---|---|---|---|---|
| 7-4 | 0.98 | 2.7 % | 0.77 | 8.6 % | three each way: 118 and 134 as the floor breaks (x 3,329), x 7,371 y 5,402, x 6,631 y 7,336 |
| its slide by itself | **1.37**, dearest 1.48 | **8.2 %, NOT MET** | **1.31** | **27 %, NOT MET** | |
| 7-9 | 0.93 (clean up to step 3,156 of 4,510: 0.94; then he left the recorded road, REFUSED) | 0.1 % | 1.04 | **19.6 %, NOT MET** | two upright, none sideways |
| its last stretch, the great face | 0.91 | 0.1 % | **1.37** | **33 %, NOT MET** | |

The machine runs unevenly from hour to hour: the middle numbers hold, the counts of frames near 50 ms do not (7-9 sideways 10.5 % at five o'clock, 19.6 % at six). Read them as a range.

**All ten are under 1.2 in the middle frame, both ways up. Two points of the bar are not met:** 7-9 sideways has frames over 50 ms 10.5 % of the time (4-3: 3.9 %), and so has 7-4's slide sideways taken by itself (12 % against 6 %; the level as a whole is under 4-3).

**Single long frames left (over 85 ms):** 7-2 upright 147 ms at x 2,511 y 8,990, sideways eleven at x 6,060 to 6,110 y 6,640 to 6,690; 7-6 sideways twelve in a row at x 1,220 y 1,000 as a carving opens; 7-7 one each way (107 at x 1,693, 108 at x 984); 7-9 seven sideways as a hall turns; 7-4 one of 85.1.

## What to know of these numbers
- They were walked on four trees of the same afternoon, not all on the frozen one. 7-4 was walked before its loose stones and before the last cure of its kept house, 7-9 upright before its cure.
- The tool marks 7-9 REFUSED, for its rule "no more than 3 places where the picture jumps". It has 7, one at each way through into the next hall; that is the level. The tool does not know those doors yet.
- 7-1 and 7-8 were walked without their last 105 and 9 frames. 7-10 ends where the fight is won: the winning scene moves him itself. From 7-7 on, the last 12 frames of a level were its first 12 (a fault of mine in the tool, cured for 7-10): 12 of 4,000 and more, too few to change a number here.
- A slowed or older phone was not tried; the lock, the seeds and the draw check were not run by me.

## What made them light
- **The whole world drawn lean** (`lean.ts`, `direct/world7.ts`): pictures through the plain filter, the ground painted anew only once the view is still, one square a frame.
- **The edge shade upright the right way round** (`scenery.ts`): clear where he stands, its middle not drawn: 3 to 3.5 ms (`edge-shade-old-left-new-right.jpg`).
- **7-4's house kept in squares** (`heldPicture.ts`): 6 to 19 ms; 1.27 to 0.98 upright.
- **No sky behind solid stone** (7-4's house by its own builders; 7-9's halls, `backdropOpen.ts solidBand`): 5 to 7 ms.
- **The ground painted again only near a floor that changed**: ENG-W6BASKET's.

## Waiting for the next release
**7-9's stones kept in squares: DONE, 1c085116b805922e5bd9a9c73382799fb922184c on World 7's shipping head 281897ead** (the lead's yes, 6:27 PM; pictures in `great-face/`). Walked before and after beside 4-3, 6:41 PM:

| 7-9 | before | after |
|---|---|---|
| sideways, whole | 1.12 | **0.86** |
| over 50 ms (4-3 7.6 %) | 20.6 % | **4.4 %: MET** |
| the great face | 1.35, 37 % over 50 ms | **0.84**, 0.7 % |
| over 85 ms | 11 | none |
| upright, whole (REFUSED after step 3,156 as above) | 0.88 | 0.73, one frame over 85 ms |

tsc 0; the 62 tests of touched.ts's list, all of 7-1 to 7-8, halls, brow, handMade; build; chunk check; generality: PASS. **Lock, seeds, draw check: NOT RUN** (this session may not run them).

## For the release after World 7 (12-24, evening)

Each level beside 4-3 on the same machine, two walks each way; "a to b" is the two walks. **Bar: the middle frame under 1.2 of 4-3's, and frames over 50 ms no more often than in 4-3.**

| what | commit | | middle frame, of 4-3's | frames over 50 ms | 4-3 in the same walks |
|---|---|---|---|---|---|
| 7-4's slide, by itself | cb1293589 | upright | 1.29 to 1.33, now **1.10 to 1.19** | 2.9 to 3.9 %, now **1.2 %** | 2.0 to 3.6 % |
| | | sideways | 1.21 to 1.32, now **1.01 to 1.10** | 12.4 to 23.8 %, now **2.3 to 5.1 %** | 2.8 to 6.1 % |
| 7-6, whole | 36b04bc1a | upright | 0.90, now **0.88 to 0.90** | 8, now **5 to 28** | 85 to 90 |
| | | sideways | 0.86, now **0.85 to 0.89** | 133, now **43 to 73** | 83 to 214 |
| 7-2, whole | 9eb0caf9a | upright | 1.09, now **1.06 to 1.09** | 81, now **42 to 83** | 84 to 90 |
| | | sideways | 0.91, now **0.88 to 0.92** | 117, now **19 to 68** | 83 to 163 |

7-6 and 7-2 "before" were walked once, in the same walk as the first "now"; in the second walk a test was running on one of the four cores. So upright, 7-6's 8 to 5 and 28 and 7-2's 81 to 42 and 83 prove no gain in the count; sideways both do.
Over 85 ms: 7-6 sideways 6, now none in both walks; 7-2 sideways 8, now none in both. The one of 95 ms in 7-2 upright (x 2,386 y 7,156) was 23 ms in the second walk: the machine, not the game.

- **The slide**: its dark scene at 75 % of the px while it rushes; whole at the start, under a pause and at the end.
- **7-6**: while the carving falls apart it covers the whole screen, and what lies under it is not painted. 0 px off in 16 frames.
- **7-2**: a square of the ground takes its own part of a bank's painted underside, not all of a wide one. At 22 places at most 5 px of 1.3 million off, by 1 of 255.
- **The stone sentries through the finest filter** (8ca3416c5): 0 to 0.5 ms a frame. All ten levels looked through for others, both ways: `finest-filter/worst-five.png`.

- **7-4's start** (116d7660e): the slide made its pictures ready eight times over, one every fourth frame, from the moment the title card opened: frames of 50 to 115 ms for 1.1 to 1.3 s at every start (two starts in the real page). Now under the title card: 8 of 8 ready as it opens, no frame over 60 ms among the first 45. The walks above never showed it, they begin with the level warm. **It is in 0.10.24 as it ships.** How much longer the card stays up: not timed.

**Lock, seeds, draw check: NOT RUN** (this session may not run them).

Tried and thrown out: 7-6's carving board through the plain filter (31.8 against 31.6 ms); the plain filter farther out (LEAN_FROM 0.8: the sentries turn grainy).

## 12-25: the frames that come back every time, and the first second

**The start of 7-4, again on a quiet machine.** Sideways, 8 starts each: before 116d7660e one or two frames of 51 to 63 ms in the first second at every start; after, none over 50 in 95 frames. (The 50 to 115 ms above was measured with walks running beside it.) Its title card stays up about a quarter of a second longer.
**The title card** (REL-52's find): processor slowed 4 times, the longest standstill under 7-4's card was 1.8 to 2.5 s before, 2.7 to 3.2 with 116d7660e, 1.9 to 2.7 with 781a2e4c7 (one picture at a time). What is left is the level being built, older than this work. Whether the leaf stands still meanwhile: not known, the screen recording stops there too.

**7-4 and 7-7, three walks each way.** Four frames came back in all three:

| where | before | now | |
|---|---|---|---|
| 7-7 sideways, x 1,136 | 85 to 98 ms | gone | 15f05f2fd: the hanging creeper's picture comes with the level; it was fetched and unpacked as he first saw it |
| 7-7 upright, x 1,761 | 82 to 84 ms | gone | the same |
| 7-4, the floor breaks, x 3,329 | upright 82 to 104 ms, sideways 47 to 77 | 30 to 44, 22 to 32 (three walks each way) | 4131a6749: the ground without that floor is painted while it cracks, one square a frame. 24 squares compared, 0 px off |
| 7-4 upright, x 6,737 | 79 to 109 ms | nothing to cure | the tool: see below |

**THE TOOL MISLED HERE.** The walk runs 12 frames in one go, and the browser puts canvas work off till such a go ends or somebody reads the picture. Work the game spreads over several frames (a backdrop strip cut in six turns) then falls due in one. `BLOCK=1` walks each frame by itself, as play does; that frame was then 28 ms at most, twice. **A long frame found in blocks is looked at with BLOCK=1 before anyone cures it.** The counts over 50 ms in the tables above were all walked in blocks of 12, 4-3 beside them too.

**The first second after the title card, in the real page:** all ten levels, sideways three starts and upright two, 95 frames each: no frame over 50 ms but two single ones (7-1 sideways 63 ms, not again in 4 fresh pages; 7-7 upright 58 ms, one start of two). Nothing to cure.

**Lock, seeds, draw check: NOT RUN** (this session may not run them).

---
Below: the first sheet, 12-23, on gray levels. **Its numbers are too low for a painted level: a gray one draws no edge shade.**

## World 7's price, early (ENG-LIGHT, 12-23, asked by the lead)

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
