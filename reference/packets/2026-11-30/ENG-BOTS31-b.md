# ENG-BOTS31-b (R-165.637: re-pin the two plants the better bots moved, by property; the late counts; FREEZE and land). Written by the lead 11-30.

You are ENG-BOTS31-b, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. ENG-BOTS31-a fixed the bots on DOWN towers for
every tower (t-eng-bots31 42e0ee81e, code cef58fe2e): (1) the turn vine (firsttimer.ts downEnd's seam rule read the wall-band vine as
'under his own run'; a climb vine down now returns its direction first; plant castBots.test 'turn vine in the wall band' RED 21/21 on
0060fbd26, GREEN after); (2) the lives: the bot's tower route dropped INTO a thorn bed (towerRoute.ts dropTo took the bed as wood); a
thorn bed is no landing now (plant RED then GREEN; castBots.test 18/18). tierBots 9/9 (no recommit).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/qa-reports/R-165.59/BOTS.md, reference/methods/gates.md (last sections), then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-BOTS31-a/REPORT.md on origin/t-eng-bots31 42e0ee81e, and its late counts on t-eng-bots31-late when pushed.
THE LEAD'S RULINGS: (a) darkBots.test.ts:602 (noLevelRead plant, roll 2 lip) and :849 (noWokeWait plant, roll 23 rim) are YOURS (green
alone on 0060fbd26; the better bots reach those places differently): re-pin each BY PROPERTY (D151: the test finds the roll/place whose
shape it needs, never a roll number), its intent unchanged, its plant proven RED with the fault and GREEN without on both trees. NOTE:
3-1's kit froze the dark toy as data (src/game/gen2/darkToyPool.json on t-kit-w3a; landing via KIT-W3-SHARED-b): if it has landed when you
start, merge t-eng-w3 by hash first and re-pin against the frozen toy. (b) Thorn beds and lives: no rule change: a bed costs one heart
on Normal and a life only when the hearts run out, like any hurt; the bot fix (a bed is never a landing) stands. (c) The falls list's
'soft' for a thorn bed (pipeline.ts:4370) and the last heart booked 'pit' (engine.ts:8769) are filed (R-165.641), not yours.
STEPS: 1. checkout t-eng-bots31 (42e0ee81e). 2. Ruling (a). 3. Read the late counts (castBots x40 AFTER on 3-1's b64e8804: pass rates
per bot and setting, rescues, lives by cause, against BEFORE: child N 3/40, every other 0/40), the 3 shards, the CI tool line, the
lock (src diff empty), the 16 dark files on both trees; re-run anything missing. 4. FREEZE -> '@parent' with every totals line and the
castBots before/after table; land on 'your turn'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
