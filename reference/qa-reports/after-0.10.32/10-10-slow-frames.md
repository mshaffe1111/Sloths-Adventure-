# 10-10: the "slow frames" are not slow (W8-PITCH-2, 12-31)

**There is nothing to cure, and nothing was changed.** I had reported slow frames in the General's wind-up. Two mistakes: they are in his RECOVERY (he stands open,
the gold weak ring shines), and I had timed only the game's own code in a frame, not the drawing the browser does after it.

When the ring is drawn, the browser does its saved-up drawing early, inside our code (one `restore` of 50 to 55 ms), instead of after it. The cost moves; it does not grow.

Whole frames, one fight each way, slowed six times, on e450cdf1fd; the ring by turns from the big sheet, from its own cut, or left out (median ms, about 30 frames each):

| | own code | whole frame |
|---|---|---|
| sideways, sheet (as it is) | 61.3 | 92.3 |
| sideways, own cut | 15.1 | 92.3 |
| sideways, no ring | 14.5 | 90.3 |
| upright, sheet (as it is) | 53.8 | 88.0 |
| upright, own cut | 15.6 | 88.1 |
| upright, no ring | 17.6 | 87.6 |

His other moments: 92 to 96 sideways, 85 to 86 upright. This is a computer without a graphics chip, slowed; no phone was measured.

**A cut would also change the picture.** 27 pieces at 6 sizes, against the sheet: a cut in a canvas differs in 151 of 162 draws (up to 154 of 255), a cut kept as a picture
with a margin in 81 (up to 9), a full-height strip in 57 (up to 8). The fight draws the ring at 0.21 to 0.41 of its size, where the canvas copies differ.

**The same draw elsewhere:** the warning signs (`warnRing`, `warnArrow`, `warnDown`), bolts, waves and silk of the old fights, and gusts, vents and scorch marks in ordinary levels
come from the same sheet. The other guardians were not timed; there is no reason left to change this draw.

**The light of round three (f153c7baa5) by the same whole-frame measure:** the frame of the turn took 145, 125, 188 ms before and 139, 115, 125 after (three runs each, sideways;
before = bcf4e4e5cc). The gradients made in that frame went from 26 to 33 down to 2, the picture is the same, but a gain in time is NOT proven.

**For the next one who measures:** time the whole frame (`ProxyMain::BeginMainFrame` in a trace), not `performance.now()` round the game's code. `whole-frame.mjs` and `whole-frame.py` do it.
