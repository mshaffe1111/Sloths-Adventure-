# 8-3's chain in paint: the films and the frame time (ENG-W5E, Fri 12-25, 1:05 PM ET)
Page: `python3 tools/testlink/build.py --toy w83p`. Films are the real page, played by real touches at 0.3 s.

| film | what | between two pictures |
|---|---|---|
| upright-joining.jpg | the third one joins and he swings back | 0.1 s |
| sideways-swing.jpg | all four, one swing | 0.1 s |
| upright-flight.jpg, sideways-flight.jpg | all four across the moon | 0.16 s |
| upright-still.jpg, sideways-still.jpg | one picture each | |

**Frame time, four in the chain** (update, draw, one pixel read back; 240 frames a run, 780x1688 and 1688x780, quality 0; 4-3 is roadwalk.mjs of 127bd15be, 600 frames a run, before and after, in turns on one machine)

| | the chain, middle / p95 ms, each run | 4-3, middle / p95 ms, each run |
|---|---|---|
| upright | 14.2/16.3, 21.0/23.6, 14.6/16.8 | 21.3/36.0, 22.3/38.7 |
| sideways | 22.2/24.8, 19.4/24.4 | 30.8/44.4, 30.0/43.0 |

- Left out: the first upright pair (30.0 and 4-3's 24.7): another run of mine was still going on the machine.
- Pictures a frame, the worst of 30 frames: 268 upright, 302 sideways (limit 400); 2.5 and 2.1 screens (limit 7.5). My own count, not drawcheck.
- Before the mend it was 22.0 upright and 34.2 sideways: World 8's own scenery was painted under our night. `hides` in troopPiece.ts leaves most of it out; a strip of its sky (0.7 of a screen upright) is still painted under ours.
- A software renderer on a noisy machine. No phone has measured it.

## Second round, 1:15 PM ET: who waits is there from the first
Films, 0.1 s apart: upright-wakes.jpg, sideways-wakes.jpg (asleep on her bough, wakes, tips over backwards), upright-theft.jpg (the pale one), upright-first.jpg (the first lets herself down by her tail for him). The films above are from before this round.
Frame time again, with all the sleepers on the screen, two runs each, 4-3 not walked again: upright 19.4/22.2 and 14.2/17.2, sideways 23.0/31.9 and 26.1/31.7 (middle / p95 ms). Pictures a frame: 317 upright, **366 sideways, of 400**. Screens 2.6 and 2.2.
