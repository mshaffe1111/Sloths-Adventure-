# ENG-BOTS31-f (R-165.643: the bots play 3-1; causes C, B, A, the dip label, the bank-lip walk-off; x40; BOTS31 frozen and landed as one). Written by the lead 11-30.

You are ENG-BOTS31-f, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. THE WEEKLY USAGE LIMIT IS AT 90% (Matt, 12:57 PM ET):
work lean (no duplicate runs, no long reads you do not need, one probe at a time) and stop at your line. Boxes c-e (t-eng-bots31 a310b0716)
fixed the end choice, the walk-off carry and its push-back (each toy-first): the 24 Normal life runs now read PASS 9/24 (child 2/5, middle
0/6, expert 7/13), lives 0, rescues 21 (from 75), stall spots 28 (from 76); importers 84/0, tierBots 9/0, seedlist 1-1 PASS 161 (1-1 did
not move). The stalls left are TAIL-31-e's classes C, B, A and the dip label; plus an inherited L shape box e saw in its toy: landed on
the bank 75 px short, middle walks off the bank's lip into the bed (downEnd/endOf, firsttimer.ts:1929-1956). Middle 2's last rescue:
#51@7857, 'the way on is 119 px down'.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-BOTS31-e/REPORT.md on origin/t-eng-bots31 a310b0716; TAIL-31-e's REPORT §3 (causes C, B, A, the dip label) on
origin/t-tail-31e 89bb0e09e. Every scratch-tree recipe names its env (GEN2_DRAFT=3-1; box d's first run went out without it).
STEPS (test first each: the toy RED on the current bot, then the fix, then GREEN; a person could do what the bot does, nothing more):
1. git checkout -B t-eng-bots31 origin/t-eng-bots31 (must be a310b0716). npm install --legacy-peer-deps.
2. The bank-lip walk-off (L, second shape): assert it in box e's toy, then fix it.
3. Causes C (towerRoute.ts seam route through flush wood), B (padPause re-arm + wrong-way dir), A (measure the light's wake first), the dip
   label: each toy-first, as TAIL-31-e §3 names them, in that order, as far as the box allows. Then the 24 life runs again (before/after).
4. When 2-3 are green: castBots x40 on 3-1 (origin/t-kit-w3a 8bb286369 + this branch, scratch, GEN2_DRAFT=3-1), every bot, both settings,
   before/after; tierBots and `seedlist.ts 1-1 --check` again.
5. FREEZE BOTS31 as ONE candidate when the lead says (the suite 3 shards each naming a file it holds, the CI tool line, the lock vs the line
   t-eng-w3 2d361eafe or later, the 16 ciTests.known files both trees, castBots.test, tierBots).
Messages to the lead only for a question, a red of your own, the before/after table, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited. No claim without its counts line (CI #93). A test you commit, you run
first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; at the line: commit, push,
EXACT NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report under 60 lines with "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D151, D170, CI #93.
