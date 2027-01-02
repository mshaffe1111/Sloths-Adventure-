# How a start looks: 0.10.35 beside 0.10.34 (ENG-W9HEAT, Fri 1-1, for ENG-W6MUD)

New 72eb865c0eeaad9f7fafcee35c624e021da205ef, old main a2c8b5552796431290641facf03cdfe481b24135. Both as they ship (vite build with the live base), walked as a player does: title, map, level, Play.
Filmed: every frame the page showed, from the tap to 6.5 s after the level goes live. 390x844 and 844x390. One take of each.
Levels 1-1, 2-4, 3-1, 4-4, 6-2, 8-3; 1-1 again with the processor four times slower from the tap, and on a slow line (1600 kbit/s, 300 ms) from the first byte.

**The same, in all sixteen pairs.** No raw forest, no empty ground, nothing that jumps in. Forest, ground and Pokey are there from the first frame in which the title card opens.

## The sheets
- `<level>-<way up>.webp`: every 100 ms from the tap to 4 s after live (slow line: from 6 s before), old over new. 0.0 is the moment the level goes live; the card opens about 0.5 to 0.8 s later.
- `open-*.webp`: the opening itself, every frame shown.

## By numbers
- From 1.0 to 4.1 s after live, the most that changes between two frames in a row is alike in old and new. Planted into a film, one frame without the forest and a 40 px thing that jumps in are both seen.
- The settled pictures differ in two pairs, 3-1 sideways (the ground a few px further on: that play's layout) and 1-1 upright at x4 (the squirrel further on his walk). Neither is a fault.
- Tap to live, s, old / new: 1-1 0.79/0.80 and 0.89/0.87; 2-4 1.01/1.00, 0.98/0.77; 3-1 1.05/0.86, 0.84/0.89; 4-4 0.73/0.69, 0.65/0.64; 6-2 2.75/2.97, 2.61/2.69; 8-3 0.87/0.71, 0.79/0.69. Processor x4: 3.07/2.97, 2.88/2.87. Slow line: 24.4/24.5, 24.3/24.4.
  Cut 2's commit names 0.7 to 1.3 s saved on a phone four times slower. Here it is 0.1 s and less. One take each, filmed, and 3 s on the map before the tap: not a measurement against it, but worth one by ENG-W6A.

## Old faults, in both
1. 3-1 upright: the level's board covers Pokey for its whole time, about 4 s, and the rest of the picture is black. `3-1-upright-the-board-over-him.webp`
2. After the tap on Play, 50 to 67 ms of black with scraps of the heart bar on it, before the title card.

## Not looked at
A real phone; Easy; a start from the cleared card (Next) or from Continue; the fights; a first visit with nothing saved; the title page, whose sheets cut 2 loads another way.
Looked at by eye: every opening, and the whole sheet of 1-1 sideways at x4 and on the slow line, 2-4, 4-4 and 8-3 upright, 6-2 sideways. The rest of the time after the opening rests on the numbers.
