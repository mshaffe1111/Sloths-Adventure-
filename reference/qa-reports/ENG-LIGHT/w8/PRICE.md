# World 8's price (ENG-LIGHT, 12-25, asked by the lead)

Each level whole, by its builder's own hand on the engine (`road8.mts.txt`), beside 4-3 on the same machine, two walks each way (`walk7.mjs.txt`). "a to b" is the two walks. **Bar: the middle frame under 1.2 of 4-3's, and frames over 50 ms no more often than in 4-3.** Nobody lost a heart or fell on these roads.

| level | commit | upright | sideways | frames over 50 ms (4-3 in the same walks) |
|---|---|---|---|---|
| **8-4** as it is | DIRECT-68 43a267944 | **1.22 to 1.28, OVER** (an earlier pair: 1.14 to 1.26) | 1.14 to 1.16 | upright 8 to 12 (7 to 14), sideways 2 to 5 (1 to 37) |
| **8-4** with `lean` | the same, one word more, in the measuring tree only | **0.82 to 0.86** | **0.72 to 0.74** | none |
| **8-2** as it was | DIRECT-65 aaa6f381d | **1.32 to 1.43, OVER** | 1.13 to 1.23 | upright 53 to 239 (1 to 18), sideways 25 to 120 (1 to 40) |
| **8-2** now, `lean` and `ownLight` in it | DIRECT-65 0b150f679 | **0.71 to 0.75** | **0.61 to 0.62** | upright 0 to 3 (7 to 14), sideways 1 to 4 (1 to 37) |

Dearest places now: 8-4 in the great tree, upright 1.15 to 1.23 (1.85 to 2.18 without lean); 8-2 nowhere over 0.92.

## Where it went
- **The dearest filter on big soft pictures**: a dream's sky and clouds, a tree as high as the screen, the dark. It is what a level gets that does not say `lean`. 8-4 in the tree 40 to 22 ms a frame, 8-2 in the dream about 60 to 35.
- **8-2: the engine painted World 8's backdrop under its own sky**, where nobody sees it: 4 to 8 ms, 0 px different without it. `ownLight` keeps it out.
- **8-4's dark is not the cost**: half size, and laid only where a light falls.

## The picture
Lean against not, in play: 8-4 at most 0.07 % of the picture off by more than 8 of 255, 33 at most; 8-2 at most 0.1 %, all of it on the hanging flower's fine outline, which DIRECT-65 now draws through the finest filter, the tapir too. Small pictures drawn much reduced are the ones to look at.

## For the other seven
A level of World 8 without `lean` starts about a third dearer than it needs to be. World 7 has it for all ten in one place (`direct/world7.ts`). The same line for World 8, once its nine are joined, and a look at each one's small figures.

Not measured: 8-1, 8-3, 8-5 to 8-9. Lock, seeds, draw check: NOT RUN (this session may not run them).
