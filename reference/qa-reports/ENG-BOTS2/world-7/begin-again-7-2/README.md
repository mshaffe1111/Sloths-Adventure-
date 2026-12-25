# 7-2: a life lost on the second wall: can he begin it again? YES. The hand was wrong (ENG-BOTS2, 12-24). CHECKED on 281897ead

**By touch on the built page** (DIRECT-52's climbplay.mjs with `--dies`, `climbdies.diff.txt`; `build.py --toy climb`): on storey 10 with his last heart he falls the storey with the thumb down, the life is gone,
he is back at the flag (5,199, 6,806) with five hearts, lifts, walks to the second wall and climbs to the top.
Upright with an ordinary thumb: the top 86 s in, one miss. Sideways with a slow thumb (0.7 s before each move): 92 s, one miss. No page error. He was put on storey 10 for it, not climbed there.

**What was wrong:** the hand (climb72.ts climbOn) knew only the wall. Back at the flag it walked into the first heave of paving, 40 px high, which wants a hop, and waited there for a stone that is off his screen.

**The cure** (`1-the-child-begins-again.patch`): out of the shaft he lets go, looks, and walks in again over what stands in his way, as he did the first time. `again72.test.ts` (new) plays that very play: red with the old hand,
green with the new. The child's 40 plays on Normal: 40 of 40 out, 38 before, also with DIRECT-59's cure in (e22f1013d). The pace of the sure hand is as it was.
With these two plays now played to the end he has 2.17 hearts a play instead of 2.0, lives 4 in 40 instead of 3.

## The second patch: use this one, `2-the-child-begins-again-any-lay.patch` (made on fbc58b110; the hand is the same)
With storey 10's stone moved, seed 1's child loses no life any more, and the first patch's test had nothing to test (ENG-W6A's find). The new test takes the life itself, two storeys up, by the engine's
own loseLife, on Normal and Easy. On fbc58b110: 2 of 2; with the old hand both red, stuck at x 5,451 and 5,353. Also green on 281897ead.
ENG-W6A's four stuck plays on the moved stone (seeds 157, 219, 260, 264): all four out with the new hand.
