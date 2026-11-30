# TAIL-31-b: 3-1's bots on the first clean real head b64e880403e53e113d0cccb08dd5770f9929e800

Gates only; no game code or data changed. Whole files, tracked background tasks (90-min timeouts), at most 2 long runs at once.
Inherited check: the same whole file on t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 (an ancestor of b64e88040), full tree.

## Step 1: darkBots.test and dark.test (counts lines)

| file | b64e88040 (3-1's head) | 0060fbd26 (t-eng-w3) | reds |
|---|---|---|---|
| dark.test.ts | `# tests 25 # pass 22 # fail 3` (EXIT 1) | `# tests 25 # pass 25 # fail 0` (EXIT 0) | 3, all 3-1's head only |
| darkBots.test.ts | `# tests 38 # pass 33 # fail 5` (EXIT 1) | `# tests 38 # pass 38 # fail 0` (EXIT 0) | 5, all 3-1's head only |

Reds on b64e88040 (none on 0060fbd26):
- dark.test.ts:44 (not ok 2: the brick on a real World 3 row, every roll 1-40 both settings): 'seed 1 normal: the drops lie in the dark (1 stretches)'
- dark.test.ts:150 (not ok 6: darkFlags plant): 'no flag named'
- dark.test.ts:300 (not ok 13: the cave mouth is lit, adult Easy roll 30, x 1015): 'nothing named'
- darkBots.test.ts:198 (not ok 8: run off a lit edge, adult Normal roll 1, x 556): 'he stopped at it'
- darkBots.test.ts:391 (not ok 15: noLipEnd plant, expert Normal roll 15 at 367's lip): 'to and fro at the lip (1.6 s there)'
- darkBots.test.ts:427 (not ok 17: landed ahead, middle Normal roll 26): 'no climb back up and fall again (["fell back down from here 8 times"])'
- darkBots.test.ts:602 (not ok 26: noLevelRead plant, child Normal roll 2's dip): "stuck at the dip's lip ([])"
- darkBots.test.ts:849 (not ok 36: noWokeWait plant, child Easy toy roll 23, x 876 y 5509): '[]'

Read (not proven): every red names a roll by seed and a place by x on 3-1; the 3-1 row moved between the two heads (w3.ts +400,
stageTable.ts, listed.ts, darkHarness.ts), so these look like tests pinned to the old row's rolls (D151: find the roll BY PROPERTY).
Whether any is a real bot or dark defect on the new row is the kit's call; each red's file:line is above.

Logs: dark-whole-b64e88040.txt, darkBots-whole-b64e88040.txt, dark-whole-0060fbd26.txt, darkBots-whole-0060fbd26.txt.

## Step 2: castBots x40 on 3-1 (child, middle, expert; both settings)
`GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds 1-40 --bots child,middle,expert --setting both --par 2 --rows castbots-3-1-b64e88040.jsonl`
Counts (castbots-3-1-b64e88040.txt; rows: castbots-3-1-b64e88040.jsonl, 200 rows, 0 errors, EXIT 0). The tool's floor is 100 s:
3-1 is a climb, so STAGE-RULES.md:77's 2 minutes less 20 s.

| bot setting | finished (pass) | runs rescued / rescues | lives lost (cause) | hits | time p10/p50/p90 s (all runs) | passes under floor |
|---|---|---|---|---|---|---|
| child Normal | 3/40 | 37 / 163 | 55 (pit) | 0 | 300/382/669 | 0 |
| child Easy | 0/40 | 40 / 218 | 0 | 0 | 256/350/468 | 0 |
| middle Normal | 0/40 | 40 / 253 | 33 (pit) | 0 | 246/294/434 | 0 |
| middle Easy | 0/40 | 40 / 268 | 0 | 0 | 219/316/418 | 0 |
| expert Normal | 0/40 | 40 / 258 | 32 (pit) | 0 | 228/283/414 | 0 |

Every fail is 'shrine rescued'. The stuck reason that leads for every bot is 'the way on is about 93-95 px down', then 'in a dip
120-420 px deep'. The rows carry x only, no y, so places are by x (binned 200 px; castbots-3-1-b64e88040-tables.md): the top bin is
x 1000-1199 for the Normal child and middle and x 0-199 for the Easy bots and the expert (on a climb, y would place them better; the tool
does not write it). The comparison point is ENG-SLIDE's draft fix 9ba461fc5 (castbots-3-1-draft-fix-9ba461fc5.txt): child Normal 16/40,
middle Normal 9/40. On this head both are far lower: 3/40 and 0/40.
Not judged here: whether the ~94 px step-down is a bot misread or a lay shape. That is the kit's and the lead's call, from the rows.

## Lessons applied
D153 / CI #93: no claim without its counts line; every line above is pasted from its log. D168: the long files ran as tracked
background tasks with 90-minute timeouts, two at a time at most, on full trees. D151: the reds are read as roll-pinned, not proven.
D135: each red's inherited-or-not status was checked on 0060fbd26, not assumed.

## The line (stamped Mon Nov 30 10:54:53 EST 2026)
All runs finished and pushed. EXACT NEXT STEP: the kit (or the lead) takes the 8 reds on b64e88040 (dark.test.ts:44, :150, :300;
darkBots.test.ts:198, :391, :427, :602, :849; all green on 0060fbd26) and castBots' 3/200: trace the '~94 px down' stuck in
castbots-3-1-b64e88040.jsonl (seed 12, child Normal, is the first row with 5 rescues) before any re-run. Nothing is running here.
