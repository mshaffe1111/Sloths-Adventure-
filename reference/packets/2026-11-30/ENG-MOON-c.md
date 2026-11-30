# ENG-MOON-c (R-165.503: the moonlight stair + the skill wait-for-light, from the 11-27 WIP, landed today). Written by the lead 11-30.

You are ENG-MOON-c, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-4 cannot be built without the moonlight stair
(R-165.503, Day 1); the piece has sat as WIP since 11-27. Finish it for the whole game and land it today.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/gates.md (last sections: D168, text-reading and harness tests, 90-min timeouts), reference/methods/dispatch-packet.md
(last sections: the landing queue; a landing bar names inherited reds from both trees), then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-MOON/REPORT.md on origin/t-eng-moon-wip 50b19683c (ENG-MOON-b, 11-27), and 3-4's design: reference/design/PICKS-33-35.md '## 3-4 The
Sinkhole' (the lead's branch) + its starting code in reference/qa-reports/AUDIT-W3/codes/codes-trim.txt on origin/t-audit-w3 0b8930e64.
STEPS:
1. git checkout -B t-eng-moon origin/t-eng-moon-wip (must be 50b19683c). MERGE t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 (LANDED 11-29: thorn beds (a), the flag fallback R-165.617, the clock R-165.615) BY HASH (the line moved far since 11-27: the
   tower, the clock, the lure, the dark words, thorn beds). tsc, generalitycheck; moon.test, the waitForLight toy and its plant re-run on
   the merge, each red named (yours, or inherited: run alone on 0060fbd26). Push; '@parent'.
2. The EXACT NEXT STEP's remaining items: finish the piece as 3-4's design asks of the stair and the skill (KIT RULE M1 in the report);
   each new rule with its planted failing test first.
3. EVERY GATE ONCE on the exact head (tracked background tasks, at most 2 long runs at once, output to files): the unit suite in 3
   shards on an unfrozen copy, the CI tool line (gates.yml, CI=1 FORCE_COLOR=1, set -o pipefail), tierBots, the lock vs 0060fbd26 (every
   shipped stage byte-identical; a moved shipped stage gets castBots vs main, D170), the 16 ciTests.known.json files on BOTH the head
   and 0060fbd26 (a red on both = inherited, named by file:line; a red only on yours holds the landing).
4. FREEZE -> '@parent' with every totals line. LAND only on the lead's 'your turn' (the thorn shelves may land today too): ls-remote
   t-eng-w3; if it moved, merge by hash and re-check the files changed on both sides; fast-forward; ls-remote equal; hash to '@parent'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
