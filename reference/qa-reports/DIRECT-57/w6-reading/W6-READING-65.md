# 6-5 The Spear, read by a player who has just finished 6-1 to 6-3 (DIRECT-57, 12-23)

Read at `86d0e9ec4`. A child bot on Normal, watched by me upright, one still every 3 seconds, to x 12,850; from there to the door sideways (why: last section).
Then 12 plays without pictures (child 5, kid 4, adult 3). "f" is the frame (30 a second), "x" his place. Bored means nothing new was asked or shown.

- **Leaned forward, twice.** The first basket (f561 to f741, x 2,490 to 2,820): her cheeks puff pink, the lamp swings over them, "He thinks we are lunch." I understood it without being told. And the end (f6951 to f7131, x 16,380 to 17,470): she lands ahead as she always did, he hops past, and she does not fly on. Nobody says why. It is the best ending of the four levels.
- **Bored:** the first line of rafts (f3981 to f4701, x 10,230 to 10,960): twenty-four seconds for 730 px of creep, stop, creep, stop. The crux (f5511 to f6321, x 13,280 to 14,430) is the same picture again, the same otters on the same posts, for 27 seconds more.
- **ONE CHANGE:** make the first line three rafts, not five. Keep in it the one thing that is new there, the spear taking the front basket; in my stills of that line I saw its rings and never the spear. Then the crux is the first LONG line, not the second.

## Every play loses a heart at one spot, and it is the bots, not the level
**12 of 12 Normal plays (seeds 1 to 4, child, kid, adult), at x 12,481, y 1,530 to 1,630.** He leaps out of the second basket of "one breath", LANDS SAFELY on the second root (x 12,519), turns and runs back off its left edge into the gray.
Nothing pushes him: no otter has caught him, the look is "free". It is the bots' rule in `tools/inspect/basketSkill.ts` (the line that begins `if (near && !near.left`): with no basket on, go to the nearest one, up to 200 px BEHIND him too. The basket he has just left counts as "left" only until he is a little way off; then it is wanted again, 156 px back across the gap.
Control, in my scratch copy only (200 changed to 60, nothing kept): that heart is gone in all 12.

| Normal, seeds 1 to 4 | hearts lost, as it is | hearts lost, control |
|---|---|---|
| child | 2, 3, 2, 2 | 1, 1, 1, 0 |
| kid | 1, 1, 1, 1 | 0, 1, 1, 0 |
| adult | 1, 1, 1, 1 | 0, 0, 0, 0 |

So the level needs no change there, and its counts are about one heart too hard until the rule is mended. The mend is the basket engine line's to choose; mine was only a test.

## Do two of them feel the same?
No: the basket is this level's own. The four hops between (rings in the gap, stilts over gray) are 6-1's, but short, and a rest from the basket.

## Small
- The first card, "I'm saving a joke for halfway", stays up at least nine seconds, over four jumps (f111 to f381).
- The recorded plays part from the page **upright** at the crux (36 and 42 px, two plays, both near x 12,850; the flag is at 12,920), as in 6-1 near x 25,100 (its flag: 24,996). Both cruxes have a `lookAlong`: upright, the world is held while the picture goes along the stretch and back; sideways it is not. The recording knows no such hold, so its presses run out of step. That is how I read the code; I did not test it by taking the row out. Sideways both are exact. It is the recording's fault, not the level's, and it means I have not seen the end of 6-1 or 6-5 upright. **Later the same day:** a new 6-1, with its `lookAlong` still in, played upright to the door without parting. So this explanation is not proven.
