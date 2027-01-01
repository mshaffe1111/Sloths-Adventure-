# The level's board never stands over Pokey at the start (for 0.10.36)

ENG-W9HEAT, Fri 1/1/2027. In the engine and the board, for every level; no level id in the code. Sheet: `before-after.webp`.

## Worst first
- **While he runs, the board can still brush him for a moment.** A player who runs the instant a level starts: 5-1 upright 5 pictures, 6-4 upright 10, 3-1 sideways 6, as the board steps aside (before: 204, 217 and 140). Standing: 0.
- **6-10 upright: the small board covers the corner of the "3" on the lives counter** for its four seconds. The large board already covered that plaque's lower edge. Not cured.
- **5-1 and 6-4: the board comes about 3.2 to 3.5 s after the start** for a player who stands still: after Pokey has glided in (5-1), after the view has looked along the way (6-4). One who runs has it at once.
- On small upright pages the board is often the small one (200 px wide): the goal, without the level's name, which the title has just shown.

## The count (the real page, 99 levels with a board, the board's whole time)
| phone | before (0.10.35, e7d5b56912) | of these the whole time | after |
|---|---|---|---|
| 360 x 640 | 78 | 42 | 0 |
| 390 x 844 | 25 | 1 | 0 |
| 844 x 390 | 18 | 3 | 0 |

Which levels: `before-*.txt`, `after-*.txt`. "Whole time": over him in at least 95 of 100 looks. His box has about 15 px of air over his head. Measured on the page without the title, so "part of the time" includes first pictures the title usually hides.

## The three answers
- **(a) Long enough to read: yes.** 4.0 s in full view (guardian 2-10: 4.5 s), before 3.8 to 4.0 s (4.4 to 4.5 s). The time starts when the board is seen.
- **(b) One who runs at once sees it at once and loses nothing: yes, but for the brush above.** It comes 0.14 to 0.21 s after the start in all ten cases, stays as long, he has gone 0 to 28 px, and keeps 5 hearts.
- **(c) No check's waiting limit was changed** (nothing in `tools/` is changed). What did change: in 5-1 and 6-4 the board goes about 3 s later for one who stands, and in a level held still at its first picture 1.5 s later. The full clip check passes inside its own limits.

## How
The engine says where Pokey is on the page (every way of drawing, 4-9's spire too), and whether he is still arriving or the view is looking along the way. The board waits unseen until he has stood for a quarter of a second, takes its own place if that is free, else the small board there, else the nearest free place. Later, if he comes toward it, it steps aside; he who stands is let be.
Cured with it: doubled letters on boards without a picture (6-10, before).

## CHECKED
- Every level, six phone sizes, full board and retry board, headless (`goalPlace.test.ts`): red before the cure (201 of 1,188), green now; red again with the old way put back.
- The real page: 297 starts, 0 over him. Types, generality, 93 test files that touch this code, full clip check (30 known, none new), the shipping build and the chunk check.
- All but the 93 test files ran on top of main 85371ac5ba; the test files ran just before that merge, which brought two lines of CSS.

## NOT CHECKED
A real phone. Easy on the real page. The retry board on the real page (headless only). Running at once in other than 1-1, 2-10, 3-1, 5-1, 6-4. Phone sizes beyond the six. The draw check (this adds no drawing to the canvas).

## Learned
- Look at every level on the real page after the LAST edit: 3-9 showed the board passing through him only there, one px from a limit, and the headless test did not see it.
- A margin for a moving Pokey is wrong for a standing one; let it grow with his speed.
