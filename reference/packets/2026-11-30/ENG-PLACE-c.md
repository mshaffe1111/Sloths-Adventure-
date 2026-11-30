# ENG-PLACE-c (the pipeline's placement rules, box c: fault 1's cadence, the 1-1 proven list rebuilt, every gate once, FREEZE and land). Written by the lead 11-30.

You are ENG-PLACE-c, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Boxes a and b fixed three of the four placement
faults for every level, each with a plant (t-eng-place 919790fd7, the line b3c361eee merged): R-165.640's Easy cut (easyAsk) and
sectionSeconds 'could fill' (fightCount base 1/4 -> head 4/4; 3-3's chance-0 shelves still 0), R-165.638 topUpFoes (topUpTeach base 0/2
-> head 2/2; 3-2's w3Teach32 2/2 on 16 rolls). Fault 1 (R-165.616, growPlan spreads growth by share, never doubles the signature) is
right for 3-2 (S laid once 16/16) but breaks a hard node's CADENCE: graph.test.ts:184 'a hard node climbs, then its last section
cools' reads 3.45 vs 3.42 (needs a 0.5 gap). 3-2 is blocked only by this box and its own data.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/gates.md (last sections), reference/qa-reports/R-165.59/BOTS.md (the 1-1 calibration), the rows R-165.616, .638, .640
in reference/ROADMAP.md, then ONLY the top EXACT NEXT STEP of reference/qa-reports/ENG-PLACE-a/REPORT.md on origin/t-eng-place 919790fd7
(box b's), and t-eng-place-late (box b's lock).
THE LEAD'S RULING on the cadence: the growth must not flatten a hard node's climb-then-cool. Grown slots go to working nodes WITHOUT that
cadence first (by share, as now); a hard node grows only when no other working node can take the slot, and then its grown slot is the
NEW PEAK placed before the cool-down, with the cool-down re-picked so the 0.5 gap holds (graph.test :184 and :90 both green, unloosened).
If that cannot hold on some stage, send '@parent' the stage and numbers before you change anything else.
STEPS:
1. git checkout -B t-eng-place origin/t-eng-place (must be 919790fd7). npm install --legacy-peer-deps. Read box b's lock counts.
2. The cadence per the ruling, test first (a toy: a stage that grows with one hard node and one plain node; red: the hard node flattens;
   green: the plain node takes the growth, the cadence holds). graph.test, growSpread.test, yield.test (re-pinned by box b: 1/1), on
   both trees where they exist.
3. REBUILD the 1-1 proven list (tools/engine/seedlist.ts; release.md step 6's widened pin grep, D151): the before/after diff in your
   REPORT (seeds kept, dropped, added, why each dropped seed no longer replays); `seedlist.ts 1-1 --check` green; seedList.test:49 green;
   tierBots green (any 1-1 PLAY change: re-run the calibration and recommit calibration-main.jsonl per BOTS.md).
4. 3-2's real row on a scratch merge of origin/t-kit-w3b (its latest head; never pushed there): R1 (16, full counts); S laid once; the
   only family left should be 3-2's own quiet line in w3-root-teach (KIT-W3b's job): say so with the counts.
5. EVERY GATE ONCE on the final head: suite 3 shards (each naming a file it holds), the CI tool line, tipwalk, registrycheck, tierBots,
   the lock vs the line (every moved stage named and judged by castBots head vs base; 1-9 was judged OK), the 16 ciTests.known files on
   both trees, drawcheck. FREEZE -> '@parent' with every totals file; land on 'your turn' (merge each landed hash by hash first).
Your REPORT stays under 60 lines (box b's was 73): the EXACT NEXT STEP first, counts in files.
Messages to the lead only for a question, a red of your own, the 1-1 list diff, the 3-2 R1 line, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new; the one landing push may follow green gates. At the line: commit, push, EXACT
NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D92, D151, D153, D168, D170, CI #93.
