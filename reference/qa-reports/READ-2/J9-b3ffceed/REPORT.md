# READ-2: the release candidate b3ffceed, 5-5 to 5-9 (12-23, written 12:48 PM ET)

**In one line: do not ship b3ffceed as it is. In 5-7 and 5-6 a change of light never comes. Everything else read here is good to go.**

Read on the real page: each level once upright and once sideways, to the door (ten plays, stills every half second). 29 more plays without pictures.

## Finds, worst first

**1. The sky sticks (5-7 and 5-6). Holds the release.**
- 5-7: the evening never comes. The sky stays dusk to about y 800, then it is night in about a second (sideways, Normal, x 1,794 to 1,917, 164.7 to 165.6 s). Seen in both plays. 6c4083996 darkens step by step.
- 5-6: the last stretch never gets its late dusk. At x 23,227 the light asked for is late; the light drawn is still the clearing.
- A child would think: nothing changes as I climb, then somebody switched the light off.
- Cause, tested by switching it off and on: a new fit waits for its painting's unpacked copy (scenery.ts makeFit, `asideIn`), and the light he is leaving throws that copy away every frame (`letSetGo` in `plan`). It happens only where two neighbouring lights share one painting: w5high1 in 5-7, w5tea in 5-6.
- To repeat it he must stop part way between two lights. Set down straight at the far end, the light comes.
- Stills: `5-7-stuck-on-dusk.jpg` (left as it is, right as it should be), `5-7-dusk-to-night-in-a-second.jpg`. Script: `../tools/light.cjs`.

**2. Sawn limbs behind 5-7's storeys. Does not hold the release.**
- Pale slanted limbs end in a flat cut in mid-air: x about 1,340 (32 s), 2,320 (61 s), 1,004 (85 s), upright, Easy. Fainter on Normal.
- A child would think: a plank leaning on nothing.
- It was there at 6c4083996 and I missed it. Still: `5-7-sawn-limbs.jpg`.

## Weighed, not finds
- 5-5, x 11,256, upright: at a run the first swinging vine is off the screen when he leaps, and he falls (one heart in the filmed play, 2 of 6 plays without pictures). Stopped at the edge he sees it plainly. Fair, but it is the level's commonest fall with the one at x 12,983.
- 5-7, x 1,705 to 1,875, y 1,945: a flat, stiff mossy strip on a boxy stump in front of the great trunk. It looks unlike the other floors, but it is a real floor, so nobody falls through a painting.
- 5-7 is still easier than 5-6.

## Clear
- 5-5's second leap of the pair: one fall in 6 plays, 3 in 6 before the breaking bough was mended.
- 5-6: my five earlier finds did not show in either play. The forest fades into banks of mist and reads as mist.
- 5-7: both flags DIRECT-57 asked about (x 1,280 and x 1,770) stand where his feet go. No crate seen.
- 5-8: no find. The flower's opening and closing teaches itself.
- 5-9: no find. The last scene reads in both shapes.
- 5-5's three lights come on time in both shapes, the same as in a build from before the fault (30a662cb).

## Hearts lost, plays without pictures (counted from his hearts, `plays/hearts.txt`)
| level | child, Normal | kid, Normal | child, Easy |
|---|---|---|---|
| 5-5 | 3, 1, 3 | 1, 2, 0 | not run |
| 5-6 | 2, 2, 4 | 2, 1, 1 | not run |
| 5-7 | 0, 0 | 0, 0 | not run |
| 5-8 | 0, 0, 1 | 2, 0, 0 | 0, 0 |
| 5-9 | 0, 0 | 0, 0, 0 | not run |

No life lost and no lift by Dot in any of the 29.

## How far to trust it
- One filmed play a shape a level: a fault off the bot's own road would not be seen.
- The films ran slowly, with no graphics card, so nothing here says how smooth it is on a phone.
- The stuck sky was also proved by ENG-W5JOIN at 55 frames a second, so it is not my slow machine.
- I first called 5-6 clean on this build and was wrong. A change that does NOT happen is easy to miss in stills, so I now read the light asked for beside the light drawn.

## After the report (1:02 PM ET)
- **The stuck sky is in 5-6 and 5-7 only.** 5-1, 5-2, 5-4 and 5-5 were walked at 8 or 9 places each, both shapes: every change of light comes on time. 5-3, 5-8 and 5-9 have one light.
- **The sawn limbs are cured** at de8d3d15 (t-direct-57): two whole plays of 5-7, child Easy upright and kid Normal sideways, to the shrine, no heart lost, no cut end seen. Still: `5-7-limbs-cured-de8d3d15.jpg`. That branch does not have the stuck sky, so its plays also show dusk, evening and night coming in turn.
- Still open: the sky's cure, to be read on the next candidate.

## Put right, 1:54 PM ET
The plays without pictures (the hearts table, "2 of 6" at 5-5's first vine, "one fall in 6 plays, 3 in 6" at 5-5's second leap) had left out the game's real touch input, so their numbers are wrong. Run again with it on the head that ships: `../J9-852382d7/REPORT.md`. 5-5 is easier than the table says (child 1, 0, 0; kid 0, 0, 0), and in those six plays nobody fell at the first vine or the second leap. The filmed plays on the real page always had the touch input on: the heart lost at the first vine there is real, and so are the finds.
