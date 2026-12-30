# ENG-W9FIRE on 9-5's long road, for ENG-W5H (Tue 12-29), t-eng-w5h cf6ab24b1

A sloppy thumb that is not the level's own (`tools/testlink/road95hand.mjs`): lands up to 40 px off, slips up to 40 px, lies 0.2 to 0.35 s for a jump, forgets to lift now and then, jumps too soon or too late, sees plates, lizard and lump 0.2 s late, rests. Stands are those of `tower95().paths[2]`: 0 where he is set down, 9 to 11 the turn, 19 the lift.
In a tree that has 9-5: `npx tsx tools/testlink/road95count.mjs plays=100 w=844` (engine, through the real recogniser); `node tools/testlink/road95play.mjs <out> ways=sideways plays=10 [easy]` (built page, real touches).

## To mend
1. **A short cut, both settings.** From an upper plate on the way out his two jumps bring him up onto the way back, past the turn: Normal from x 4,295 y 3,602 to x 4,454 y 3,420, and from about x 5,037 to 5,291 onto x 5,266 y 3,430; Easy from x 4,220 y 3,602 to x 4,368 y 3,420, and two more. By accident in 10 to 12 of 100 plays on Normal, 28 to 30 on Easy; fastest home in 9.7 s.
2. **Normal, stand 16 to 17 (x 4,454 to 4,165): 195 px.** One jump clears it from the last 5 px of the plate only: it needs two. Missed 39 to 44 of 100. 14 to 15 is as wide, but is missed 3 of 100 (the lump throws him there; my guess, not proven).

## On the engine, 100 plays each
| | Normal, sideways | Normal, upright | Easy, sideways | Easy, upright |
|---|---|---|---|---|
| home | 92 | 92 | 100 | 100 |
| the middle one (s) | 50.6 | 47.2 | 28.6 | 27.6 |
| hearts a play | 6.3 | 5.9 | 0 | 0 |
| a life or more lost | 47 | 40 | 0 | 0 |
| in the lava, on the net, by the lump (a play) | 6.1, 3.1, 0.2 | 5.7, 3.3, 0.3 | 1.4, 1.1, 0.2 | 1.2, 1.1, 0.3 |

A miss costs 2.0 s (lava), 1.3 s (net), 5 to 8.5 s (lump), where no life is lost with it. Off a stone of the net in 0.8 s, worst 7.2 s. A life lost there means the whole road again. No place where he could not get on.
