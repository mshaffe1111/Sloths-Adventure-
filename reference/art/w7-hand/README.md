# The Golem's hand: one hand for 7-6, 7-7, 7-9 and 7-10 (ART-W6)

**Look first:** `master.jpg` (the great face's warm stone: the lead's yes, 9:06 PM) and `waddle.jpg` (how he walks). `master-cooler.jpg`: the same hand in blue gray, not chosen. `one-hand.jpg`, `sideways.jpg`: in the gray toys 7-96 and 7-87.

**Heavy and kind, never bony** (the lead, 9:06 PM): thick blocks, each sitting on the next; under the palm two thick fingers; he waddles on two stout ones.
**What makes it the same hand everywhere:** fitted blocks with black seams; his broken ring on the back and the wrist; the pointing finger's tip rubbed pale; moss in the knuckles; prints on the fingertips.

Made by `../w7-paint/hand.py` (no painter, nothing spent): `PARTS=<dir> python3 hand.py`, then `python3 atlas.py <dir> hand-buried <parts>` and `python3 atlas.py <dir> hand-awake <parts>` (the parts are the rows marked B and A). Two pictures, so that 7-6 fetches only the buried hand and 7-10 only the waking one. `COOL=1` before it: the cooler stone.
`golemHandArt.ts` draws it, with the same arguments as the stand-ins it replaces. It says `false` till the picture is in, so a stand-in may stay behind it.

| Part | For | (0, 0) |
|---|---|---|
| B: `tip`, `joint1` to `joint3`, `print0` to `print3` | the finger he lands on, 104 wide; a joint every 110, the third over and over; its print in four glowing lines | the tip's upper left |
| B: `tip1` to `tip4`, `under` | four fingertips ahead of the palm, 46, 52, 50, 42 wide; `under` every 84 | the middle of the top |
| B: `fold0`, `fold1` | the fingers from standing to lying, in place of `palm`. They stand up to 94 (`fold0`) and 70 (`fold1`) over the line he stands on: show them only while the palm is still well under him | as `palm` |
| B: `palm`, `crease0`, `crease1`, `wrist`, `arm` | the palm that carries him, 244 wide, flat on top; its joints glow in two steps; `arm` every 176 from 180 down | the top's left end |
| A: `open`, `openS` | the open hand, palm to us, 236 and 118 high | the middle of the wrist |
| A: `lies` | palm up on the floor, 7-10's start | the hand's x, the floor |
| A: `back`, `fistR`, `fistL`, `up`, `thumb`, `segA`, `segB`, `segW`, `legA`, `legB`, `legW` | 7-10: the back, the fists, the one finger up, the thumb, a finger in two pieces (`segW`: the worn tip), and the two stout ones he walks on (`leg...`) | see `hand.py` |
| A: `fore`, `upper`, `elbow` | 7-10: his arm, drawn out to where it must reach | wrist; elbow; its middle |

**Sizes differ, on purpose not hidden:** 7-6's hand is twice as big as 7-10's, as both toys have it today.
**Not done:** on a phone, `drawcheck`, inventory rows, the fold in the toy (nobody calls it yet), 7-9 (I found no gray hand of its own to try it in).

**Cost here (headless, not a phone):** at most 7 stamps a frame, 0.05 to 0.08 ms. In one tall picture together the waking hand took 3 ms a frame; that is why there are two.
