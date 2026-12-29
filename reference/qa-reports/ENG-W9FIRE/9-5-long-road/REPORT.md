# ENG-W9FIRE on 9-5's long road, for ENG-W5H (Tue 12-29)

A sloppy thumb that is not the level's own (`tools/testlink/road95hand.mjs`): lands up to 40 px off, slips up to 40 px, lies 0.2 to 0.35 s for a jump, forgets to lift now and then, jumps too soon or too late, sees plates, lizard and lump 0.2 s late, rests. Stands are those of `tower95().paths[2]`: 0 where he is set down, 9 to 11 the turn, 19 the lift.
In a tree that has 9-5: `npx tsx tools/testlink/road95count.mjs plays=100 w=844` (engine, the real recogniser, the real camera); `node tools/testlink/road95play.mjs <out> ways=sideways plays=10 [easy]` (built page, real touches). Read the numbers against each other: this hand is worse than most people's.

## Four states of t-eng-w5h, 100 plays each, sideways / upright
| | cf6ab24b1 | 08961bd35b | f99d5f4941 | 67085b7dd9 |
|---|---|---|---|---|
| Normal, home | 92 / 92 | 85 / 77 (*) | 100 / 100 | 99 / 100 |
| Normal, the middle one (s) | 51 / 47 | 72 / 60 | 38 / 41 | 50 / 46 |
| Normal, hearts a play | 6.3 / 5.9 | 6.1 / 5.7 | 4.0 / 3.8 | 4.0 / 3.3 |
| Normal, a life or more lost | 47 / 40 | 64 / 55 | 27 / 27 | 34 / 23 |
| Easy, home; the middle one (s) | 100; 29 / 28 | 100; 29 / 29 | 100; 30 / 29 | 100; 29 / 29 |
| short cuts, Normal | 12 / 10 | 0 / 0 | 0 / 0 | 0 / 0 |
| short cuts, Easy | 30 / 28 | 0 / 2 | 1 / 4 | 0 / 0 |
| Normal, leap 16 to 17, missed of 100 | 62 / 57 | 27 / 24 | 37 / 40 | 26 / 22 |

(*) 59 / 59 for a hand that always waits for the lizard, as the road teaches: a life lost set him down at the turn, the lizard sat at the road's beginning. Mended in f99d5f4941.

## Found
1. **The short cut** up from the way out to the way back. Left on Easy: from the upper plate x 4,879 y 3,572 to x 5,049 y 3,370, 202 px: he jumps again as he lands, rises 189, and is taken. 220 would be enough, I think; not tried.
2. **The leap 16 to 17** (x 4,464 to 4,205) is the hardest of the road.
3. **The net has a hole under it:** the stone hangs in the middle of the gap, who only just misses falls past it at x 4,180 to 4,260.
4. **The lump** never has him unseen: at least 1.8 s in the picture before each of its catches. Its leap takes 0.33 s.

**On 67085b7dd9 the first three are mended** (the way back 222 px over that plate; gaps 140 and 150; the stones 6 px off the next plate: 0 to 3 in the lava per gap on the way back). What costs the most now is the leap from stand 8 up onto the turn's rock: missed 26 / 25 of 100 on Normal, always the lava.

**A wrong count of mine, corrected:** "16 to 17 missed 2 to 4 of 100" on 08961bd35b left out everyone who came down on a plate below. The table has the right numbers.
**Not checked:** how the lump's look reads before it leaps; a real phone.
