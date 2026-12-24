# The thumbs for World 7's release (READ-1, 12-24, 4:02 PM ET)

Old = 0.10.23 (21f8efa6c, with 6-7's plank). The same finger movements through both.

- **aa0ab20bf: GO.**
- **607342368 (a sideways push counts from 18 px on anything he climbs): NO GO as it is.** It cures 7-6's claw wall (`claw-wall-cured.txt`: 60, 30 and 20 px, hall really dug, both ways up). It drops him off climbing trees.

## Where a resting thumb that rolls sideways and stays there lets him go (5-2 x 7,416 and 1-5 x 6,340, the same in both)
| | old holds to | old lets go from | 607342368 lets go from |
|---|---|---|---|
| touch, rolled in 0.25 s | 60 px | 80 px | 18 px |
| Pad, rolled in 0.25 s | 30 px | 40 px | 18 px |
| touch, crept in 1.2 s | 60 px (most tried) | not seen | 40 px |
| Pad, crept in 1.2 s | 26 px | 40 px | 18 px |

`python3 roll.py <control port> <level> <vine numbers> <name>`, on a page opened by `th.mjs` (release-0-10-23).

## aa0ab20bf
- 40,000 random orders (`tt.mts`): left dead 0 of 23,441; right dead 0 of 7,882 (21 on old); flicks that stay and do nothing 1,240 of 11,924 (4,879 on old).
- Ordinary moves (`ab.mts`, `ab2.mts`, `ab3.mts`): one loss. While the left thumb runs, a right thumb that slid down 50 to 100 px and comes up in 0.12 to 0.22 s jumps in about 1 of 4; never on old.
- Pad, side by side on the page (`abpad.py`): 508 steps, no difference.
- A thumb held still through a load (`thru.py`): nothing on old, runs now.
- Levels by touch: 1-2 three times and 7-1 four times to the door. 6-5 not finished by my walker (x 6,854 of 21,192).

## Not tried
A real hand. Dropping through a thin ledge by itself. Ropes, nets and the long claw root on the page.

# 1b0f0663c: GO (4:32 PM ET)
The short push only on a wall he dug. 5-2 x 7,416 and 1-5 x 6,340: a resting thumb lets go at the same distances as 0.10.23 (touch 80 px, Pad 40 px; creeping: touch never up to 60, Pad 40). Touch measured beside 0.10.23 again; the Pad against the earlier table.

# 376cf9239, e23be3af5, and "straight up never steers" (4:53 PM ET)
- **376cf9239: GO.** Up held from the floor goes round hall 3's dead-end corner and out on top; on 1b0f0663c he stops in it (`up-under-a-roof.txt`). On both: hanging from a dug roof, a fresh slow up is not heard, a quick one lets him fall.
- **e23be3af5: GO.** About 45 kinds of move, old (aa0ab20bf) against new: nothing lost. It wins one narrow case (`lazy-flick.txt`): 60 px in 0.12 s, stays, the other thumb down 0.04 s later. Still not heard, the same before it: a slower flick (0.2 s and more for 60 px) while the other thumb is already down.
- "A touch that starts straight up never steers": my first answer here, "not so", was WRONG for the middle and right half of the screen. See below.
- Recorded touches: not counted, I do not have them.

# Corrected: up, then over, with one finger (5:02 PM ET; W8-PITCH-1's moves)
Left half of the screen (starts left of the middle): steers at once, every speed tried.
Middle or right half, after a QUICK flick up (56 px in about 70 ms or less, 80 px in 85):
- 0.10.23: deaf to every sideways push until it lifts.
- aa0ab20bf and e23be3af5: heard only if the lean begins about 0.17 s after the flick or later. Sooner: that push is lost; on e23be3af5 a second push of 30 px or more wakes it, 20 does not.
- Pages (`up-and-over.txt`): W8-PITCH-1's A1 moves him 0 px on 0.10.23 and 0 px on e23be3af5.
Middle or right half, slightly slower (56 px in 96 ms) and over at once: he runs but the JUMP is lost in 7 of 20, on both. Left half: 0 of 30 (at 48 ms).

# Turning back in the air with one finger (5:03 PM ET; W8-PITCH-1's second report)
Pushes right, flicks up (56 px in 51 ms), slides back left, holds. Both halves of the screen, the same on 0.10.23, d372647be and e23be3af5 (`b2.mts`, `b3.mts`, `turn-back.txt`):
- A fast slide back (34 ms) begun within about 35 ms of the flick, 30 to 120 px: he RUNS ON right for as long as the finger holds (1 s tried), and a tremble of 0.5 to 2 px does not free it.
- The same slide in 120 ms: only 30 px begun at once runs on.
- Begun 85 ms or more after the flick: he stops, or turns from about 60 to 90 px.
Recogniser only; not seen on the page.
