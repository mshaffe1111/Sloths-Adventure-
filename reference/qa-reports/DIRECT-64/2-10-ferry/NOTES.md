# 2-10 THE FERRY, round one in gray (DIRECT-64)

Written 3:18 PM ET, 12-26. `python3 tools/testlink/build.py --toy w210`. The rule: `src/game/ferry.ts`; carried and drawn by `src/game/pieces/ferryPiece.ts`; its test `src/game/ferry.test.ts` (6). Stands on 8-4's tree 6cb07219fed84f71f11bcb1151d0fd95dd357d01. Only the rule: no rounds, no hearts on the screen, no end; ENG-W6HERD's frame goes round it.

## The lead's questions
1. **Does he feel within ten seconds that running tips him?** The back answers at once: he steps on at about 2 s, and a second later his end is 9 to 10 degrees down and the teeth are up in the air. Nothing is asked of him before about 5 s. That a CHILD reads it so is my judgment; no child and no stranger has played it.
2. **Is it funny when the teeth snap on air?** To me, yes: the whole head goes up, the jaws clack three times, the eye goes wide and small in the pupil, the crown slips. It needs its sound; I heard nothing.
3. **Upright, how far must the picture pull back?** To 682 px of world (the usual is 440). Pokey is 42 to 47 px tall there, 45 in the middle. The teeth are in the picture through every tip. For that I made the back 430 px, not 600, and while he tips, his tail stands up behind Pokey like the back of a chair, so nobody runs out of the picture. On the bank, upright, the teeth are not in it: the picture goes over to them once and comes back, and any press ends that.

## How it plays
| Hand | Normal | Easy |
|---|---|---|
| runs up at each tip, 0.3 s late | 25 s, no heart | 26 s |
| the same, 0.7 s late | 27 s, no heart | 27 s |
| first runs the wrong way | 29 s, 1 heart | 30 s, none |
| only stands | bitten every 5 s | bitten, no heart |
| holds towards the teeth | nodded and bitten, again and again | the same, no heart |
| **holds towards the tail and never lets go** | **21 s, no heart** | 23 s |

Those are the model hands in the game without a picture. By touch on the page, in real time: upright Normal and sideways Easy, both to the end of the round.

## Worst first
1. **Holding the thumb to the tail wins round one.** The tail pushes him back to the middle each time, and he runs up again by himself. In round one that is the lesson. Round two must tip both ways, as the paper says, or nothing is asked of him.
2. **Who does nothing on Easy is bitten for ever** and loses nothing. "Run up! Away from the teeth!" comes after the second bite. If that is not enough, he could tip less each time.
3. **Is it a step harder than 1-10?** Not known. 1-10's new fight is not there to play.

## His painted pictures at half as big again (3-his-painted-pictures.jpg, $0)
**He holds, a little soft; the trouble is his shape.** The sheet is drawn at 1.89 times its px on an upright phone, against about 1.5 today.
- His back is a hump with tall plates, about 290 px of 600. This toy needs 430, nearly flat. For that he would be 900 px long and drawn at 2.8 times: too soft, and too big for the picture.
- His tail curls up; there is no ramp to run up on.
- His belly has holes where the old picture was cut out. The water can hide those.
- His jaws, crown and eye are good and would carry the joke.

My proposal: **one new long picture of him lying in the water** (back, tail as a ramp), with today's head on it as its own part, for it moves by itself. Not asked for and not made.

## Checked, not run
- CHECKED: tsc, generality check, its own 6 tests, and 58 neighbouring test files. Two lists went red because my piece was new to them (`setDowns`, `pieceSounds`); it is on them now and they are green.
- **RED ON 8-4's TREE WITHOUT ME** (run again on a clean 6cb07219f): `levels.test.ts` "a flag every 1500 px" (8-6: last flag too far from goal), and `safeStart.test.ts`, two tests, (8-1: "the ground ends at 495").
- NOT RUN: the whole suite, drawcheck, a phone, sound.
