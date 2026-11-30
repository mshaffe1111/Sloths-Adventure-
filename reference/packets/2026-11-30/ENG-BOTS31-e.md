# ENG-BOTS31-e (R-165.643: the bots play 3-1; box d's own red, then causes C, B, A, the dip label; x40; BOTS31 frozen and landed as one). Written by the lead 11-30.

You are ENG-BOTS31-e, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. THE WEEKLY USAGE LIMIT IS AT 90% (Matt, 12:57 PM ET):
work lean (no duplicate runs, no long reads you do not need, one probe at a time) and stop at your line. Box d (t-eng-bots31 e14ea4997,
from 7e0620c3b) fixed the WALK-OFF CARRY (castBots.test.ts:564 toy RED 15/21 -> GREEN 21/21; carryToLip firsttimer.ts:1959 + steerToLand,
a steer back, not a let-go; importers 83/0): the 24 Normal life runs went lives 27 -> 0, rescues 75 -> 61, PASS still 2/24 (the stalls:
causes C, B, A). Its OWN RED: middle seed 27 stood on the catch at x 476 y 2452 (5 px past its 471 end) until rescued: carryToLip pushes
back while he is still level with the wood he left. Not traced: child 1 (+1 rescue, #43@6641), middle 2 (+1, #134@6594).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-BOTS31-d/REPORT.md on origin/t-eng-bots31 e14ea4997; TAIL-31-e's REPORT §3 (causes C, B, A, the dip label) on
origin/t-tail-31e 89bb0e09e. Every scratch-tree recipe names its env (GEN2_DRAFT=3-1; box d's first run went out without it).
STEPS (test first each: the toy RED on the current bot, then the fix, then GREEN; a person could do what the bot does, nothing more):
1. git checkout -B t-eng-bots31 origin/t-eng-bots31 (must be e14ea4997). npm install --legacy-peer-deps.
2. Box d's own red: no push back until he is clear of the wood he left (toy from middle seed 27). Trace child 1 and middle 2's new rescues.
3. Causes C (towerRoute.ts seam route through flush wood), B (padPause re-arm + wrong-way dir), A (measure the light's wake first), the dip
   label: each toy-first, as TAIL-31-e §3 names them, in that order, as far as the box allows. Then the 24 life runs again (before/after).
4. Only when 2-3 are green: castBots x40 on 3-1 (origin/t-kit-w3a 8bb286369 + this branch, scratch, GEN2_DRAFT=3-1), every bot, both
   settings, before/after. tierBots and `seedlist.ts 1-1 --check` (w1Pits lays hurt floors in World 1: the carry fix may move 1-1).
5. FREEZE BOTS31 as ONE candidate when the lead says (the suite 3 shards each naming a file it holds: a-'s shard 3 never finished, the
   CI tool line, the lock vs the line t-eng-w3 2d361eafe or later, the 16 ciTests.known files both trees, castBots.test, tierBots).
Messages to the lead only for a question, a red of your own, the before/after table, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited. No claim without its counts line (CI #93). A test you commit, you run
first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; at the line: commit, push,
EXACT NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report under 60 lines with "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D151, D170, CI #93.
