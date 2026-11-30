# ENG-THORN-g (R-165.604 (b): the HURT SHELF, a shaft shelf carrying a thorn bed, for every world; landed today). Written by the lead 11-30.

You are ENG-THORN-g, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1's design thorns 2 of 7 shaft shelves
(reference/design/3-1.md beat 8, on origin/t-kit-w3a); every World 3+ tower with a hurt floor needs the same. (a), the thorn beds in
hollows, LANDED on t-eng-w3 0060fbd26. (b) is the shelf version: a fall or landing onto a thorned shelf costs a heart on Normal; on Easy
the same shelf is moss and soft.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/STAGE-RULES.md (hurt floors; what kills must look like it kills), reference/methods/gates.md (last sections),
reference/methods/dispatch-packet.md (last sections), then reference/qa-reports/ENG-THORN/REPORT.md on origin/t-eng-thorn-b 8e50cc6d2 (box
4: (b)'s base shape, 'the hurt shelf = a shaft shelf carrying a bed'; the shelves laid as the world's own shelf; drawHurtBeds after the
shelves) and the lead's ENG-THORN rulings in reference/STATE.md (grep 'ENG-THORN').
STEPS:
1. git checkout -B t-eng-thorn-shelf from t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 (LANDED 11-29: thorn beds (a), the flag fallback R-165.617, the clock R-165.615) BY HASH (read 8e50cc6d2 for the shape; (a) is already on the line). tsc; push.
2. TEST FIRST, each with its plant: (i) a toy shaft whose shelf carries a bed: landing on it costs a heart on Normal and is soft on Easy
   (moss); (ii) the verdicts: no route ever REQUIRES landing on a hurt shelf (every drop keeps a safe landing), and the must-take and
   hurt-floor verdicts read it by name; (iii) the bots read it as a hurt landing (they avoid it on purpose, not by luck). Then the piece:
   a section field the kits set (no stage id, world number or seed in engine code: generalitycheck), the bed drawn on the shelf top with
   the thorn beds' existing painted art (stills shot, cropped, judged by you first; the lead judges them before the freeze).
3. Shipped stages untouched: the lock vs 0060fbd26 byte-identical (World 1's pits included).
4. EVERY GATE ONCE on the exact head (as ENG-MOON-c: suite 3 shards, the CI tool line, tierBots, the lock, the 16 ciTests.known.json
   files on BOTH trees, inherited reds named). FREEZE -> '@parent'. LAND only on the lead's 'your turn' (landing queue with ENG-MOON-c).
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D40, D59, D92, D151, D168, D170, CI #93.
