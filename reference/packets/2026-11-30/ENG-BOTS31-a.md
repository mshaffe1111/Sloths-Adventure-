# ENG-BOTS31-a (the bots on DOWN towers: the turn vine they never reach; the lives 3-1 takes on a 'soft' gap; for every tower). Written by the lead 11-30.

You are ENG-BOTS31-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. castBots x40 on 3-1 (a DOWN tower) passes 3 of
200 runs; every fail is 'shrine rescued'. TAIL-31-c traced it (origin/t-tail-31c 2473ad6d3, reference/qa-reports/TAIL-31-c/REPORT.md, on
3-1's head t-kit-w3a b64e880403e53e113d0cccb08dd5770f9929e800): (1) the top stall, 'the way on is ~93-96 px down', is the tower TURN:
the down-turn vine stands in the 70 px wall band (x 44 / 1236), its top at his feet; the bot stops at x 100, 56 px off, outside
GRAB_REACH 54 (vinePair.ts:17), so firsttimer.ts:3170's 'down at the vine's top' never fires (it needs e.nearTreeVine): it dithers to a
rescue. Lit, plain floor, no drop: a person walks to the wall and presses down. (2) Normal loses LIVES at w3-31-shaft-drops s11 and
w3-31-thorn-gaps s5: seed 31's gap x 411-501 y 5757 is listed in gen2.falls as 'soft' (a 90x90 moss block 162 px down) yet he loses
lives there ('set down here 8 times'); why the engine calls it a pit is NOT named. The design: no fall in 3-1 costs a life.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/qa-reports/R-165.59/BOTS.md (the bots and the tier calibration: a bot change re-runs it), reference/methods/gates.md (last
sections), TAIL-31-c's REPORT, and TAIL-31-b's tables (origin/t-tail-31b, reference/qa-reports/TAIL-31-b/castbots-3-1-b64e88040-tables.md).
STEPS (branch t-eng-bots31 from t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 by hash; 3-1 seen through a SCRATCH merge of b64e8804):
1. THE TURN VINE, for every down tower, test first: a toy down-tower turn whose vine stands in the wall band: the bot must walk to the
   vine's x and press down (RED on the base by the same stall, then green); the fix in the bot's skill (firsttimer.ts / the reach it
   uses), not in any level's data, never by widening a reach for one stage. Ask, with evidence, whether the LAY should also keep the
   turn vine out of the wall band (pipeline.ts:2335 tipOf): only if a person could miss it too.
2. THE LIVES: FT_FRAMES at the life on seed 31 child Normal (and one more): name why the engine counts a 'soft' gap's fall as a pit
   (file:line); fix it where it belongs (a soft fall must cost nothing; a thorn gap one heart on Normal, never a life by itself); if it is
   the kit's hurt flags, say so with the line, and do not change 3-1's data.
3. castBots x40 on 3-1 (the scratch merge) BEFORE and AFTER, both settings, the three bots: pass rates, rescues, lives by cause. Then the
   tier calibration: tierBots.test (the child/middle/expert bots must still match the testers on 1-1: BOTS.md; if a bot change moves it,
   re-run the calibration and recommit it as BOTS.md says), the suite 3 shards, the CI tool line, the lock vs 0060fbd26 (shipped stages
   byte-identical), the 16 ciTests.known files on both trees. FREEZE -> '@parent'; land on 'your turn'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
