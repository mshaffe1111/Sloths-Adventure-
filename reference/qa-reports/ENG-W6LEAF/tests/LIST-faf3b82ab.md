# The whole test list on faf3b82ab (World 7's pictures), as far as it got (ENG-W6LEAF, Wed 12-23, stopped 11:53 PM ET on Matt's word)

**NOT COMPLETE: 26 of 1,166 test files did not run.** They are all slow level-generator files, listed below.

| run | what | passed | red |
|---|---|---|---|
| 1 | from the start of the list, stopped at its two-hour limit | 3,296 | 1 |
| 2 | the 602 ordinary files run 1 had not reached | 4,419 | 0 |
| 3 | 108 slow generator files, stopped at 11:53 PM | 589 | 0 |

- **The one red test**: "every packed piece and art file is drawn, or on the reasoned allow-list" (artUse): eight World 5 pieces nobody draws. It is on the base, not from these pictures. REL-52 knows.
- One more shows as `not ok` and is not a failure: "raw seed 1 keeps the roost boa on its roost" is marked TODO in the code (R-165.312).
- Six files give their tests no fixed names, so I could not match them one by one: nodeMix, refuseNotThrow, towerWallOn, w6SwingRoute, w7SwingRoute, w1Arc12Cadence. They stand before the point where run 3 was
  stopped, so they most likely ran.
- Lock (102 of 102) and draw check (58 of 58) on faf3b82ab: complete, both passed.

**Not run** (all in `src/game/gen2/`): `yield`, and in `worlds/`: w3Level, w3LevelBricks, w3Lure, w3Noise, w3Puff31, w3Root, w3Row31, w3Row32, w3ShaftDrops31, w3Shelves, w3Sig31, w3Sig31t, w3Sig31v, w3Sig31w,
w3Sky31, w3StartDecor, w3Teach31, w3Teach32, w3ThornGaps31, w3Thorns, w3Tower, w6, w7, w8, w8Fair.

**To finish it**: `npx tsx --test --test-concurrency=3` with those files, on that commit.

**For next time**: the list takes far more than two hours here. Give it in parts from the start, and count the files that ran, not the tests that passed: I had taken 2,699 passed tests for most of the list, and it was
under half of the files.
