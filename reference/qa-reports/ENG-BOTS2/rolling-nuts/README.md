# Rolling nuts: is Easy harder than Normal?

ENG-BOTS2, 12-25, for the lead (after ENG-W9FIRE's find that a slower rolling thing is longer under him). CHECKED in the engine
(9cb9895ccb57ebea320607f19efc3b72e9c5fdcc). The table first, then the cure the lead ruled on it.

## Yes, by a little at a run, and by half when he hops on the spot

**Where:** of all levels (layout 1) only 1-8 lays rolling nuts, and on its layouts 1 to 12 every nut is the same one: 140 px/s, and 112 px/s on Easy.
There are 11 nuts on Normal and 7 on Easy (layout 1). (The big bouncing fruits are not hopped and are not counted here.)

The number of steps (1/30 s) in which a press clears the nut, the mean over 8 distances:

| how he meets it | the press | Normal | Easy |
|---|---|---|---|
| standing still, hop on the spot | flick, 0.1 or 0.25 s | 5.1 | **2.3** |
| | controller button or key, 0.1 s | 0 | 0 |
| | controller button or key, 0.25 s | 5.1 | **2.3** |
| walking towards it (about 140 px/s) | flick, 0.1 or 0.25 s | 14.6 | **12.9** |
| | controller button or key, 0.1 s | 7.1 | **5.9** |
| | controller button or key, 0.25 s | 14.6 | **12.9** |
| at a full run | any | 5.4 | **5.0** |

- **On a touch screen 0.1 s and 0.25 s are the same jump:** the game holds every flick for at least 0.22 s. Only a button or a key can hop shorter.
- **What it costs:** on Easy a nut never takes a heart; it bumps him back. On Normal it takes one after the first crack.
- **How much it matters:** 1-8 is a chase, so most children meet a nut at a run, where the two are nearly the same. The gap is for the child who
  stops and hops, and that is the child Easy is for.

## Why

On Easy the nut runs at 0.8 of its pace, so it is under him longer, while his hop lasts as long as ever. The slower pace gives him more time to see
it, and takes room away from the jump itself.

## The cure: `1-easy-is-easier.patch`

By the lead's ruling, for the release after 0.10.26: on Easy the nut keeps Normal's pace, and he has a smaller body for it to touch, 8 px less a side instead of
4. A touch is still only a bump. The big fruit is as it was. Steps to be right in, the mean over 8 distances:

| | the press | Normal | Easy before | Easy now |
|---|---|---|---|---|
| on the spot | flick | 5.1 | 2.3 | **7.3** |
| | button, 0.1 s | 0 | 0 | **2.0** |
| walking | flick | 14.6 | 12.9 | **18.1** |
| | button, 0.1 s | 7.1 | 5.9 | **9.5** |
| at a full run | any | 5.4 | 5.0 | **6.0** |

With 6 px the run was only as wide as on Normal; with 8 every row is wider. No layout of 1-8 moves, on Normal or on Easy (20 each compared), so its lock
stays as it is. rolling.test.ts has the table as a test, red with the old pace and red with the old body. Green: rolling 13 of 13, the lay and chase tests 30 of 30,
chaseBots 20 of 20, tsc. Made on 0949a72e1c; it applies on d19f04f2c too. The full suite has not been run with it, and 1-8 has not been played on the page.

## Not checked

A real touch on the page; a second hop in the air; the nuts on 1-8's slopes (this is flat ground). ENG-W9FIRE's "4 steps of 30" was their own
rolling thing, not these nuts.

`nut.mts` measures the table (about 7 minutes).
