# TAIL-DARKSLOW late counts (past the box line; on t-darkslow-late)
Kit head 3af4c9866, each test ALONE (`--test-name-pattern`), 300 s cap:
| test | kit head | engine tip (bots-eng.log) |
|---|---|---|
| darkBots test 1 "the dark's skill: he stands at a dark rim..." (toy roll 1) | killed at 300 s, exit 124, no test line printed | 10.2 s pass |
| darkBots "going down... the SHAPE hand-built (a 97 px dip...)" (NOT wrapped in onDarkToy) | killed at 300 s, exit 124, no test line printed | 10.5 s pass |
The hand-built SHAPE test hangs too, and it never builds the toy. So the toy's graph is not the only stall. Likely (UNTRACED): the
file's load builds the REAL 3-1 row (darkBots.test.ts header: "realPlay.ts builds the levels at load"; firsttimer.ts imported after
readyDraft), and the real row's roll 1 Normal also did not build in 200 s (logs/probe-kit-real.log). So two things to look at:
(1) the frozen toy keeps 3-1's graph over the frozen pool (REPORT.md, proven by graphs-dropped 7.6 s);
(2) the REAL 3-1 draft row on the kit head does not build in 200 s; any test or bot (castBots) that loads it stalls.
