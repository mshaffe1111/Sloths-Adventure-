# ENG-BOTS31-c (R-165.643: the bots play 3-1's shape; TAIL-31-e's five traced causes fixed, castBots before/after; then BOTS31 a+b+c frozen and landed as one). Written by the lead 11-30.

You are ENG-BOTS31-c, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1 is READY only when the bots can play its shape
(two-hour-level.md R6), before Matt plays it on his test link Tue 6 PM ET. ENG-BOTS31-a fixed the turn vine (code cef58fe2e), BOTS31-b
re-pinned two plants by property (t-eng-bots31 a605804ff): castBots x40 on 3-1 went to 4-12 of 40 per bot. TAIL-31-e traced the rest
(t-tail-31e 1ba245d2d, REPORT §2-3): every stall and every life is the BOT, the lay is fair. Five causes, each with its toy.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/qa-reports/R-165.59/BOTS.md (the tier calibration: child, middle and expert must still match the testers on 1-1),
reference/methods/gates.md (last sections), the row R-165.643 in reference/ROADMAP.md, then TAIL-31-e's REPORT on origin/t-tail-31e
1ba245d2d (§2 the stall spots, §3 the fixes and toys, §4 its castBots table, late), ENG-BOTS31-b's REPORT on origin/t-eng-bots31 a605804ff,
and t-eng-bots31-late (a-'s late counts on cef58fe2e) + t-eng-bots31-b-late 80117ff8a.
ADDED (TAIL-31-e's late table, t-tail-31e 89bb0e09e, rows castbots-3-1-a406a4462.jsonl): on 3-1's CURRENT head (a406a4462 + a605804ff)
vs b64e88040: child N 7 -> 4/40, child E 12 -> 12, middle N 8 -> 7, middle E 8 -> 9, expert N 4 -> 6; LIVES on Normal ROSE 8 -> 31 (all
booked 'pit'): child seeds {1,2,17,25,35}, middle {2,11,25,27,32,38}, expert {1,4,5,9,12,15,17,20,24,25,26,27,34}. Only 6 are traced (all
the s5 thorn bed, cause L). FIRST STEP after the checkout: trace the other 25 by section and piece (castBots rows drop y and section,
castBots.ts:65: add them to the rows first, test + plant). Any life that is NOT the bot (a lay a person could not read) goes to '@parent' at
once as a level defect with its still; the kit fixes it, not you.
STEPS (test first each: the toy RED on the current bot, then the fix, then GREEN):
1. git checkout -B t-eng-bots31 origin/t-eng-bots31 (must be a605804ff). npm install --legacy-peer-deps.
2. L, the lives (firsttimer.ts downEnd/endOf :1929-1975): an end whose step-off lands on a hurt piece (pit 'hurt') or into a gap is not
   taken; the other end is, or he hops. Toy per TAIL-31-e §3.
3. C, the pool-drop route (towerRoute.ts towerCorners/dropTo): a leg entering at a seam of flush wood walks to the wood's real end and
   down each drop, never a slant through wood; name the idle return. Toy per §3.
4. B, the pad pause (firsttimer.ts:3124-3137): armed once per landing on a piece, never re-armed while standing; the wrong-way dir after
   downEnd named and fixed. Toy per §3.
5. A, the puff shelves: measure the light's wake time first (glowRimsOf's rim and its light), then fix only if the bot waits past it.
   The dip label (dipHere :1821): not a 'dip' under a tower storey.
6. castBots x40 on 3-1's CURRENT kit head (origin/t-kit-w3a, the lead names the hash) BEFORE (TAIL-31-e's late table) and AFTER, every
   bot, both settings: passes, rescues, lives by cause. tierBots must stay green (the 1-1 calibration: if any 1-1 bot result moves,
   re-run the calibration and recommit calibration-main.jsonl per BOTS.md). The other dark files on both trees.
7. FREEZE BOTS31 as ONE candidate (a+b+c, this branch): suite 3 shards (each naming a file it holds), the CI tool line, the lock vs the
   line (t-eng-w3 b3c361eee or later: merge it by hash), the 16 ciTests.known files on both trees, castBots.test, tierBots. FREEZE ->
   '@parent' with every totals file; land on 'your turn'.
Messages to the lead only for a question, a red of your own, the castBots before/after table, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22): the bot plays like a person would, never
by a rule a person could not see. THE BOX: 28 minutes or 320k context; a gate already running at the line finishes, nothing new; the one
landing push may follow green gates. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D151, D168, D170, CI #93.
