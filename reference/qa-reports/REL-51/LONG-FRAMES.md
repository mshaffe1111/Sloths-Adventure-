# The long frames of 5-1 and 5-2 (REL-51, the night of 12-22, off b55860112, branch t-eng-longframes)

**Asked:** the single frames of 95 to 206 ms that come back every walk (5-1 upright x 24,500, 1,720, 2,100; sideways 1,355, 1,754, 31,670; 5-2 2,152 and 1,753).

## What they were
Not bank ends. In each a big picture was UNPACKED in the frame that draws it (Chrome's own trace): Flicker's sheet at x 24,526 (132 of 179 ms),
props-atlas at 2,144 and 19,928, w5-props at 1,745 and 1,352; in 5-2 props-atlas at 2,152 and 15,015 (`longframes/three-pages-*.txt`).

**They were made by the measurement.** pairwalk.mjs opened its three pages in one browser, and one browser shares one store of unpacked
pictures: three games overfill it. The same walks with one page open have no frame over 85 ms in any of the four; the worst were 69.5, 52.7,
69.4 and 62.1 ms (`longframes/one-page-*.txt`). And on the REAL clock, one page, both levels walked whole upright, none of the named places
is a stall over 60 ms (`longframes/real-*-before.txt`). A phone plays one page. NOT KNOWN: whether a phone ever drops a sheet; none is here to ask.

## Cured
1. **pairwalk.mjs: each side in its own browser** (e3d276853, for release A). The table for 0.10.20, read again on 4f2bc1710:
   `longframes/table-4f2bc1710.txt`. "5-1 and 5-2 run smoother" holds: p95 0.62x to 0.80x of live, level with 4-3 (0.97x to 1.03x).
2. **World 5's change of light** (c3918fa2f, for release B, on live too): the next light's four strips were unpacked and read row by row in one
   block BETWEEN two frames, where no frame timer looks: the longest stall of each level. On the real clock, one page, longest gap between two
   screen frames: 5-1 upright (x 22,000) 200 to 300 ms, now 100 to 117; 5-1 sideways (x 19,930) 267, now 100 (one run); 5-2 upright
   (x 14,340) 200 to 267, now 100 to 117. Each strip has its own turn, and its first painted row is data (`tools/perf/stripink.mjs`,
   `src/game/stripInkData.ts`, 9 KB). Memory held: the same pictures, and 9 KB of data.

## Proof of 2
| Check | Result |
|---|---|
| the one number that reaches the drawing (inkTop), old code against new, every strip | 196 strips, 0 differ (`longframes/inksame.mjs`) |
| stripInk.test.ts, three plants (a row missing, a changed picture, all in one block) | 1 red each; clean 0 |
| lock against b55860112, 3,264 builds | 102 of 102 stages unchanged |
| drawcheck 5-1, 5-2, 4-3, both shapes | PASS each |
| 21 test files on what it touches | 173 pass, 0 fail |
| tsc, artcheck, knowncheck, generality | EXIT 0 each |
| the whole suite, CI | NOT RUN |
| stills, 0 px | NOT SHOWN: two runs of the SAME build already differ in half their px (leaves, light, clock). The row above stands for it |

## Left
- The near strip (3,520 x 1,736) still takes about 75 ms to unpack, by itself, in the middle of play: that is most of the 100 ms left. Only a
  smaller picture or a held copy (below) takes it away.
- 5-2 sideways and 5-3 to 5-4's own changes of light: the same code, not run on the clock.
- Other tasks of 60 to 100 ms, about ten a level on this box, before and after: ground squares and their ends, mostly; the places move run to run.
- 5-4 upright: its usual frame is 1.42x of 4-3 (bar 1.2x), as on live. Its slow frames pass (1.15x).
- Holding sheets unpacked (PERFORMANCE-RULES 2.12) was NOT done: no fault to show for it, and in this renderer an ImageBitmap does not draw the
  <img>'s own px (up to 53 of 255 apart on shrunk edges, `longframes/bmpeq.mjs`; heldSheet.ts's note says they are the same).

## Proposed (the lead's call)
- PERFORMANCE-RULES §6: a side is measured in a browser of its own; and the gaps BETWEEN frames are measured too (long tasks, `longframes/turn.mjs`).

## Tried and taken out
A bough's top is measured by reading its picture back the first time it is drawn; at 5-2 x 14,996 that cost 70 ms. Measuring it under the title
card did not help (the next draw of the same sheet unpacked it instead), and in a whole walk of 5-2 the stall is not there: my test had set him
down just before it, the sheet not drawn since the start. No change kept.

## Learned
- A test that sets him down in the middle of a level meets sheets nobody has drawn for a while: walk the level whole before believing a stall.
- Before curing what a tool shows, take away the tool's own setting (here: the other two pages) and see if it is still there.
- A timer round update and render cannot see what blocks the page between them.
