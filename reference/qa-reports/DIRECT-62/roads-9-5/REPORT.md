# 9-5's open roads again, with the mended hand: DOES 9-5 STAND: YES

DIRECT-62, Wed 12-30, 8:38 to 10:05 PM ET. Build: the frozen 0.10.31, f0f7c66c3fc2e5a3fc9520f8bba84c5425e1c4d8. Normal, upright (390 x 844) and sideways (844 x 390).

**No flag ever cost more than 20.4 s.** 384 roads played, all finished. One rare thing costs longer than a flag, 26 to 30 s and a heart: see "The one long way round".

![The second road's start; the lump has him on the way back (the net stones lie a step under it); the third road; the end](roads.jpg)

## Per road

Falls and hearts are the average of one crossing, times the middle one; "most" and "longest" are the worst single one. Ordinary and child, 12 crossings each per way of holding the phone, 30 on the second road.

| Road | Thumb | Upright: falls (most) | Upright: hearts | Upright: time (longest) | Sideways: falls (most) | Sideways: hearts | Sideways: time (longest) |
|---|---|---|---|---|---|---|---|
| Opening | ordinary | 0.4 (2) | 0, it is free | 16 s (21) | 1.0 (4) | 0, it is free | 18 s (26) |
| Opening | child | 1.2 (3) | 0, it is free | 19 s (27) | 0.8 (3) | 0, it is free | 18 s (22) |
| First long road | ordinary | 0.2 (1) | 0.2 | 18 s (22) | 0.5 (1) | 0.5 | 18 s (24) |
| First long road | child | 1.2 (4) | 1.2 | 20 s (31) | 1.3 (3) | 1.3 | 23 s (32) |
| Second, lizard and lump | ordinary | 1.2 (4) | 1.2 | 38 s (58) | 0.8 (4) | 0.8 | 35 s (72) |
| Second, lizard and lump | child | 1.0 (4) | 1.0 | 38 s (73) | 0.9 (4) | 0.9 | 36 s (46) |
| Third | both | 0 | 0 | 14 to 16 s (18) | 0 | 0 | 14 to 15 s (23) |

- "Falls" on the second road count the lump catching him too: 54 of the 117 hearts there were the lump's.
- No life was lost in these 120 second roads. (72 more, played with a hand that did not know what to do on a net stone, gave 0.7 to 1.1 hearts and one life, child sideways; the lead's message of 9:58 PM carries those.)
- The first long road's child falls are nearly all at two leaps, plate 1 to 2 and plate 2 to 3 (29 of 31). Each puts him back on the plate he left, 1 to 3 s and a heart.
- I added a **dawdling child**, up to 2.5 s of thinking before each leap (a red plate holds 2.2 s): 48 roads, all finished, about 1 heart on the first road and 1 to 2 on the second, one life. His longest second road: 118 s.

## What a flag costs

I took a life on purpose on the last plate before each stretch's end, four hands each, and timed till he stood on that plate again:

| Life lost at | Back at the flag | Cost |
|---|---|---|
| First road, last plate home | the road's start | 14 to 17 s |
| Second road, last plate out | the road's start | 15 to 20 s |
| Second road, last plate home | the turn's flag | 17 to 20 s |
| Third road, last plate home | the road's start | 11 to 17 s |
| Last wall | the same wall's first step | 0.8 s, and the wall again |
| All three lives gone (first road, sideways) | "Continue from checkpoint": the road's flag, 5 hearts, 3 lives | as above |

The other walls begin again at their own first step too; I read that in the code and saw it on the last wall only.

## The one long way round (rare; for later)

Too short a leap from the second road's LAST plate home (plate at 4000, 3382) can skim the edge of a plate of the outward row below (3817, 3704) before the lava has him. That plate then counts as the last that held him, so he is put back down THERE: a heart, out to the turn and home again. Twice in 204 crossings by itself, and once in 8 when I stepped him off that plate on purpose: 26, 28 and 30 s, longer than losing a life there (17 to 20 s). `plateRoad.ts` sets `last` on any grounded step, however short. If it is ever touched: a plate of the outward row should not become his last one while he is on the way back.

The net stones do their work: 7 of the 8 steps off on purpose came down on the stone, hopped on and were on the lift 3 to 4 s later, no heart lost.

(Once more in the 204 he came down on that lower plate and stood: no heart, the same way round, not timed.)

## A stumble at the teaching wall

At its foot one push left lets him off, and then the wall takes him again only after he has been 150 px away. Walking right he runs straight through under the slabs; turning back it takes him. A few seconds, once.

## The whole level in one go, nothing set by hand

Roads by the model thumb, walls by pushes at random, as a child with no plan. To the last wall: sideways 6 min 12 s, 1 heart lost; upright 7 min 32 s, 5 hearts lost, no life. The last wall ends with a push straight up, which my random pushes lacked; with it, played alone from the third road's end, four times: 25 to 41 s, no heart, and the look back came each time. (Without it one hand lost a life there after 94 s.)

## How far to trust this

- Real touches in the real game, one thumb steering and one flicking; the lift now names the finger that leaves. The habits are those of tools/difficulty/hand.ts (ordinary up to 0.35 s late, child up to 0.6 s): **guesses, nobody's measured thumbs**. The hand reads positions from the running game.
- In the single-road plays each road was entered the way a cut-off run goes on (the game's own `restored`), with full hearts. My first 20 roads were void: I had only set him down there by hand, so lava, lizard and lump were asleep. They are not counted. My second batch of the second road is not in the table either: the hand walked itself off the net stones, back to the plate it had left, and so made long ways round that no person makes (21 to 33 s). Two of the first batch's crossings in the table have that fault too, so their times are too long, not too short. In cold-9-5-fair I had set him by hand too, onto the island behind the second road; there it said so, and nothing is built on it.
- Withdrawn before, and now replaced by this: all my road falls in cold-9-5, cold-9-5-normal and cold-9-5-fair.
- Not played: a real phone, sound, Easy, a person's own thumbs. No suite and no gate run. I am not cold on this level. No game file changed.

Tools: `tools/road.mjs` (roads), `whole.mjs` and `last.mjs` (the level in one go, the last wall), `wall.mjs`, `out.mjs`, `foot.mjs`.
