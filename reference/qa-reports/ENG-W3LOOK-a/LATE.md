# ENG-W3LOOK-a: late counts (gates started before the line, finished after; tree f2df5541, base 0060fbd26). Stamped Mon 11/30 12:36 PM ET by `TZ=America/New_York date`.

| Gate | Result | Counts line (pasted from its log) |
|---|---|---|
| suite, 3 shards | PASS | 1/3: tests 1399, pass 1398, fail 0, todo 1; 2/3: tests 1432, pass 1431, fail 0, todo 1; 3/3: tests 1427, pass 1426, fail 0, todo 1. Passes 4255 = base freeze 4252 + my 3 new tests |
| CI tool line | PASS | tests 355, pass 354, fail 0, todo 1 (base freeze: 354/0, 1 todo) |
| tierBots | PASS | tests 9, pass 9, fail 0 |
| lock vs 0060fbd26, --layouts 16 | PASS | "lock: 102/102 stages unchanged", exit 0 (3264 builds of 102 stages). Its "gen2 gained verdicts and drops (not hashed)" line lists every gen2 stage carrying verdicts on this tree (lockall.ts:29), not a change against base |
| drawcheck | PASS | "PASS (1839 s)", exit 0 |
| paintcheck (one go, part 0/1, 102 stages) | PASS | "paintcheck: PASS, no new painted style falls through to code terrain (383 known ids seen)", exit 0 |
| seedlist 1-1 --check | PASS | "PASS (161 seeds, each clean on both settings)", exit 0 |
| the 16 ciTests.known files | SAME AS BASE | head 100/14, base 100/14; the 14 not-ok lines are identical, diffed line by line (inherited: chase/route/beats/variety rows, the same 14 your base freeze named) |
| clipcheck | RED, NOT JUDGED | exit 2: "could not open: old up / old side: walk: page.goto: Timeout 30000ms exceeded" at load average ~40; no new breach ("82 known"). A harness timeout under load, not a clip breach, until a quiet rerun proves it. Rerun ALONE first thing in the next box |
| buildcheck | RED, NOT JUDGED | normal p95 710 ms, easy p95 450 ms (budget 150 ms at CPU x4) at load ~45. My diff does not touch building a stage. Rerun ALONE on base and head first thing in the next box |

Not rerun after the line (the box rule: a running gate finishes, nothing new starts). The lock check started late, after the line: the waiter I set before
the line was killed with the chain (my mistake: killing the chain's bash dropped the line that marked the base lock done). Named here.
