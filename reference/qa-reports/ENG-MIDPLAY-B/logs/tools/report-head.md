# ENG-MIDPLAY-B: ruling B (the danger watch back to the base's read), proven; the stages nobody ran (REPORT)

**STATE (@@TIME@@ ET): @@STATE@@**

Base t-eng-midplay 91fe812a6 (code decb7bceb). Branch t-eng-midplay-b. Code head **16d9d4f9d** (every later commit: logs and this report only).
The lead (12-21): item 1 ACCEPTED (its reply to checkpoint 1, queued 2:26 PM); 5-9 and 6-5 ACCEPTED as REPORTED. Second lane ENG-MIDCAST-B runs item 3 from the back of the list on base 2b2428a60 vs 16d9d4f9d (its own REPORT).

**NEXT STEP:** @@NEXT@@

## What changed (file:line on 16d9d4f9d; `git diff decb7bceb 16d9d4f9d --stat -- src tools`: these 3 files, +54 -8)
| Where | Was (decb7bceb) | Now |
|---|---|---|
| `src/game/dotGuideWatch.ts:88-97` dangerFrom (new) | - | `export const dangerFrom = (v) => v.px + v.pw / 2;` with a comment: 22 px RIGHT of his middle on purpose, whichever way he faces (ruling B, 12-21); do not "fix" to viewMid until the reach is designed; names the toy and the gate |
| `src/game/dotGuideWatch.ts:104-105` inDanger | `const cx = viewMid(v);` | `const cx = dangerFrom(v);`: the base's `v.px + v.pw / 2` exactly. The one `cx` serves animals AND thrown things, as on base; DANGER is not moved |
| `src/game/midPlay.test.ts:94-108` | "from his MIDDLE: DANGER.foeDx either side of px" (2 asserts) | ruling B's toy (8 asserts): the same two points the other way (an animal 180 px left of his middle is NOT at hand, one 200 px right IS), 1 px inside / outside the reach both sides of px + 22, a thrown thing either side |
| `src/game/heroMidRead.test.ts:76-99` new test | the gate scanned engine.ts only, so it never saw this reader (it reads the page's GuideView px, pw) | scans every src/game page reader for `X.px + X.pw` (a point half his width right of his middle), comment lines skipped, heroPoint.ts (where viewRight is defined) skipped; known list of ONE: dangerFrom's line, by name, "ruling B, deliberate". Fails on a new such read AND when the listed one is gone (so the list says the truth both ways) |

Nothing else moved: engine.ts, dotBehind.ts and MIDPLAY's other readers are as decb7bceb has them.

## Proof (CHECKED by ENG-MIDPLAY-B; logs on this branch under `reference/qa-reports/ENG-MIDPLAY-B/logs/`)
| Bar | Counts line | Log |
|---|---|---|
| 1 toy + gate, RED on base 91fe812a6 (my two test files copied onto it) | `# pass 7 # fail 2` EXIT 1: not ok 4 (the gate: "a listed exception is gone from the code"), not ok 9 (the toy) | toy-red-base-91fe812a6.txt |
| 1 planted "fix" (dangerFrom => v.px, on my code) | `# pass 7 # fail 2` EXIT 1, the same two | toy-planted-fix-to-mid.txt |
| 1 toy + gate on the head | `# pass 9 # fail 0` EXIT 0 | toy-green-head-wip.txt |
| 2 three columns, 9 stages | see the table below | item2-all.txt, cast/, rows/, ref/ |
| (b) 1-1 calibration, `tierBots.ts --stage 1-1 --tiers child,middle,expert --seeds 1-40 --setting both --calibrate` on 16d9d4f9d vs the committed reference/qa-reports/R-165.59/calibration-main.jsonl | `cmp: byte-identical` (`cmp EXIT 0`); calcmp `runs moved: 0 of 200`. B does not change it; nothing to recommit | calibration-head-16d9d4f9d.jsonl, calcmp-committed-vs-head-16d9d4f9d.txt |
| (b) tierBots.test.ts whole on 16d9d4f9d | `# pass 9 # fail 0` EXIT 0 | tierBots-test-head-16d9d4f9d.txt |
| (c) lock: `lockall.ts --layouts 16` recorded on 2b2428a60, `--check` on 16d9d4f9d | `lock: 102/102 stages unchanged`, EXIT 0 (the "gen2 gained verdicts and drops (not hashed)" line is the known one, as in MIDPLAY's) | lockall-out-base-2b2428a60.txt, lockall-check-head-16d9d4f9d-vs-base-2b2428a60.txt |
| (c) generalitycheck on 16d9d4f9d | `26 literals, 26 known` PASS EXIT 0 | generality-head-16d9d4f9d.txt |
| (c) tsc on 16d9d4f9d | EXIT 0 | tsc-head-16d9d4f9d.txt |
| (d) every test file that reaches dotGuideWatch.ts, midPlay.test.ts or heroMidRead.test.ts by imports (98, `tools/closure.py`), plus chaseCamera; one process each, on a clean 16d9d4f9d tree; tierBots.test.ts run whole above. dotBehind.ts has no test of its own: midPlay.test.ts covers it | @@TESTS@@ | touched-tests-head-16d9d4f9d.txt, -part2.txt, -darkBots.txt |
