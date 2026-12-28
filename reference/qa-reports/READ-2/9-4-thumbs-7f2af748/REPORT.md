# READ-2 on 9-4: how quick do hop and duck feel with imperfect thumbs

Version 7f2af748e3 (t-eng-w9fire, toy w94p), Normal. Monday 12/28, 2:20 PM ET.

**The hop is quick. The duck is not: many honest pulls down do nothing at all, and he is hit though the thumb moved in time.**

## How it was measured
- Real touches on the built page, at the first two lamps. He was set down there by script. A helper of mine started the thumb a fixed time before the coal would touch him, from 0.7 s down to 0, and noted when he answered and whether he was hit. About 270 tries.
- The first two lamps only bump, so no heart is lost there; the thumbs are read the same way everywhere.
- Lengths are in the page's own px. 40 px is roughly 6 to 7 mm on a phone.
- This is a machine drawing straight, even strokes. It says what the game answers, not how it feels in a hand.

## Hop (thumb up)
| Thumb | Answer after | Latest start that still saved him |
|---|---|---|
| Clean flick, 64 px in 0.05 s | 0.03 to 0.07 s | 0.05 s before the touch |
| 40 px in about 0.12 s, either thumb | about 0.1 s | 0.1 s |
| Second thumb 40 px while the first steers | about 0.12 s | 0.1 s |
| 26 to 38 px in 0.12 s | about 0.15 s | 0.2 s |
| 40 px in 0.2 s | 0.14 to 0.24 s | 0.2 s |
| 60 px in 0.3 s | 0.24 s | 0.25 s |
| **60 px in 0.5 s (slow swipe)** | **never** | **none** |
| **24 px in 0.12 s (short)** | **never** | **none** |

## Duck (thumb down)
"Left" is a thumb on the left half of the glass, "right" one on the right half, alone.

| Thumb | Answer after | Latest start that still saved him |
|---|---|---|
| Left, 60 px in 0.12 s, lifted at once or held | about 0.1 s | 0.1 s |
| Left, 46 px in 0.12 s, lifted at once | about 0.14 s | 2 of 3 tries worked |
| **Left, 40 px, quick or held 0.2 s** | **never** | **none** |
| Right, 64 px in 0.05 s, held 0.4 s | 0.07 s | 0.1 s |
| **Right, 60 px in 0.12 s, held 0.15 to 0.2 s** | **about 0.25 s** | **0.3 s** |
| **Right, the same, held 0.05 to 0.1 s** | **mostly never** | 3 of 9 tries worked |
| **Right, 42 to 60 px in 0.12 s, lifted at once** | **never** | **none** |
| **Right, 24 or 40 px, quick or held up to 0.4 s** | **never** | **none** |
| **Second thumb 60 px while the first steers, held up to 0.5 s** | **never** | **none** |
| Second thumb 90 px while the first steers, held 0.5 s | about 0.1 s | 0.3 s (not tried later) |
| **Second thumb 90 px, lifted after 0.02 to 0.2 s, first steers** | about 0.1 s, but he is up again too soon | 1 of 5 tries worked |
| Right, 60 px in 0.3 s | about 0.24 s | 0.25 s |
| Right, 60 px in 0.5 s | about 0.38 s | 0.4 s |

Sideways the same, as far as I tried it: left 60 px works lifted at once; right 60 px lifted at once never, held 0.2 s after about 0.25 s; 40 px never; second thumb 60 px never.

## Where a press was made in time and he was still hit
Up to half a second before the touch, and still a hit (still 01; high coal, second lamp):
1. **A quick pull on the right half that lifts at once**, 42 to 60 px. The same stroke upward there makes him hop, and on the left half it ducks him. So one hand finds the duck and the other does not.
2. **A 40 px pull**, with either thumb, however long it is held. Up, 26 px is enough.
3. **A second thumb pulling while the first is still steering.** On the run between the lanterns that is the usual hand. 60 px does nothing; 90 px ducks him, but he comes up again too soon unless the thumb stays down.
4. **A slow swipe up**, 60 px in half a second: no hop.

What I read in the code afterwards, only to understand it: a duck needs 42 px, and 61 px while a thumb steers.

## What I would ask for
That down is as easy as up: a quick pull of about 26 to 40 px, lifted at once, ducks him, on either half of the glass and while the other thumb steers; and once down he stays down until the coal is over him. Points 1 and 2 matter most.

I did not try 9-3 with these thumbs. There over and under is a tap, not a pull.

The whole table is in plays/.

## A thumb that reacts 0.35 s late (worked out, not played)
Worked out from the level's numbers and the tables above: on Normal the dark glows 0.6 s, then the coal comes at 280 px/s.
- **Who reacts to the glow** has at least about 0.6 s left, even standing right at the light's end, where the coal reaches him soonest (about 0.95 s after the first glow). That is enough for every thumb in the tables that gets an answer at all.
- **Who reacts only to the coal itself** has nothing left at the light's end (about 0.35 s of flight there), and about 0.4 s in the middle of the light. In the middle that is enough for every hop that is answered and for most ducks that are answered; not for a duck pulled slowly over 0.5 s.

So being late is forgiven, as long as he looks at the glow. What is not forgiven is the kind of pull (points 1 to 3 above).
