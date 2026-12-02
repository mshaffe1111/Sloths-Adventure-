# ENG-W3DARK-b (R-165.648 + R-165.659 on the MERGED head: 3-1's dark judge and its buried ground, for Matt's real test link tonight). Written by the lead 12-02.

You are ENG-W3DARK-b, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Matt (12-02): "real progress today... lean".
TODAY: 3-1 on Matt's REAL test link tonight on the current game. ENG-MAIN31-a merged main into the World 3 line (t-eng-main31 401f4fca2,
WIP until its freeze; it may gain commits: merge its tip by hash before your own freeze). On that head 3-1's R1 is 15/16; the red (Easy 2,
'dark: a sleeping light no stop wakes: the rim at x 24') is R-165.648, which ENG-W3DARK-a already fixed test-first on the OLD line
(t-eng-w3dark, code 1507d8531: dark.ts `held` shared by darkRims/rimEnds; toys darkWalls.test.ts :30/:41/:48/:57; plus R-165.636's cap
light capLight/DARK_CAP_PROP, toys darkCaps.test.ts). Main's running walk-off rule (ENG-26g, tower.ts openEnds walkOff) now moves every
3-1 roll (13-38 more catches each): expected, kept (law 22).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -20), reference/methods/gates.md (last 4
sections), ENG-W3DARK-a's REPORT on origin/t-eng-w3dark fc9ef4bc2, the R-165.648 and R-165.659 rows in reference/ROADMAP.md.
STEPS:
1. git checkout -B t-eng-w3dark-b origin/t-eng-main31; merge origin/t-eng-w3dark BY HASH (fc9ef4bc2). The toys darkWalls 4/4 and
   darkCaps 3/3 green here; darkBots.test.ts:602 ('stuck at the dip's lip', a plant pinned to Normal roll 2 of the dark toy row) was red
   on the old late run: re-pin by PROPERTY as ENG-BOTS31-b did (origin/t-eng-bots31 a605804ff), never loosened.
2. 3-1's R1 on THIS head with the kit's row (r1n.mts on a scratch of origin/t-kit-w3a 47310da7f with this head's engine; as ENG-W3DARK-a
   and ENG-MAIN31-a did): 16/16 clean and every asked beat laid. Print the counts line.
3. R-165.659, the REAL fix for every stage (the preview's gated stopgap on t-testlink-31 22cb1364c is evidence only, never taken): in a
   stacked (down or up) tower, each bank's soil stops at the top of the nearest bank below it that overlaps it in x (protoArt.ts
   drawBankArt runs soil to the ground square's bottom, :957/:1502; drawGround vis() is x-only, :1427; paints lowest first, :1449), and
   the ground line reads only banks within a view of the square in y (groundLine :1403-1418). Test first: a toy each way (a stacked tower:
   the deep bank and the lip DRAWN, read by a draw spy; a horizontal stage: unchanged). Prove every shipped stage unchanged: paintcheck on
   every listed stage, the stage lock vs t-eng-main31, and a pixel check of 1-1 and two World 2 stages upright (0 px differ in the ground band).
4. FREEZE: push, message '@parent' the hash with every count line: toys, R1, tsc, generality, the 3 shards (gates.md: each shard names a
   file, totals vs expected), tierBots, the lock vs t-eng-main31, paintcheck all listed, drawcheck, ciTests.known on both trees. The lead
   reads the totals and says 'your turn' before any push to t-eng-w3.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A test
you commit, you run first. Never change a rule or a test to get past a defect (law 22). Nothing to main. THE BOX: 28 minutes or 320k
context (the lead lifts the time line for this job; the context line stands); at the line: commit, push, EXACT NEXT STEP at the top of
reference/qa-reports/ENG-W3DARK-b/REPORT.md (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned".
Lessons: D15, D151, D168, D170, D173 (proof stills from the built page), D174.
