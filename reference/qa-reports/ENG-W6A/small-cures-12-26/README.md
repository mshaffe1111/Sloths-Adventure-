# The small cures for the release after 0.10.26 (ENG-W6A, Sat 12-26, on main b1670be5f)
| What | From |
|---|---|
| The menu's backdrop stops coming at his tap on Play; the puzzle sheet (547 KB) only where a World 3 or 4 level draws from it: three of eighteen | DIRECT-63 b0e616bf2, ff6ccf4da, 47ab0320e |
| Help for who has just failed is seen; at a rope he hears how to creep along it | ENG-BOTS2 3e03ef2d2 and 72e5aac17, unseen-help patches 1 and 2 |
| 1-8's rolling nuts are easier on Easy than on Normal | ENG-BOTS2 3e03ef2d2, rolling-nuts patch 1 |
| A carved part is never cut out of a picture that is not in yet | DIRECT-68's guard, with a test that is red without it |
| The picture lists hold what ANY layout of a level can ask for | `tools/perf/anyLayout.ts`, held by `src/game/anyLayout.test.ts`; the recorder calls it |

**Does the live game show the blank stone parts? No.** In a copy of the live game that counts them, the stone pictures (asks, hall75, post, far71) were held back 70 s, longer than the title card waits. Eleven levels that use them,
7-1, 7-2, 7-3, 7-5, 7-6, 7-8, 7-9, 7-10, 3-9, 4-4 and 4-8: not one part asked for too early. Every place that draws them asks first whether they are in. He sees plain grey stand-ins, then the real stones
(`stones-held-back-7-1-7-8.jpg`: 7-1 and 7-8, left before, right after). Only looked at where he starts, sideways.

**The lists.** All 57 rolled levels, 40 layouts each, both settings: three lacked something, each the mushroom's picture: 10-9, 10-7 and the old 8-5. The first two are on their lists; 8-5 follows with the join of 0.10.27, unless its new level is in by then. It is fetched after what the level needs to open. A picture chosen without a sheet's name of
its own is not seen by the tool: 1-5's leaf sign (up or down by the roll) still stands on its list by hand.
