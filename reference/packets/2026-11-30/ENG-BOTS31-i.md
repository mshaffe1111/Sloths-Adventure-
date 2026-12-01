# ENG-BOTS31-i (R-165.643: the bots play 3-1; #62 cause C (the route), #35 the bounce, causes B, A; x40; freeze). Written by the lead Tue 12-01.

You are ENG-BOTS31-i, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Work lean: one probe at a time, no duplicate runs. Boxes c-h (t-eng-bots31 95bbc038b,
code 84d35c21b) fixed the end choice, the walk-off carry, its push-back, the bank-lip jump, the tier edge over a thorn bed, the dip label
and padPause's flick into a bed (each toy-first; importers 86/86/0; tierBots 9/0; seedlist 1-1 PASS 161). The 24 Normal life runs read PASS
10/24, lives 0, rescues 20, stall spots 33. Box h TRACED, not fixed: #62 = cause C (from #59 the route drops onto #62 (865, 9535) and runs
left through a 25 px gap under #60's block; he hops onto #60 and steps back into the pocket every 1.6 s: towerRoute.ts); #35 (he runs off
#34's left end onto the right edge of a bounce mushroom on #35 and bounces 9 s with no steer, because the route's next point is straight
under him through the mushroom; toy35-draft.ts.txt does not reproduce it yet). 3-1's line moved: the sky and the thorn shelves are in
t-eng-w3 0cf2f2622 (merge it by hash before any x40).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-BOTS31-h/REPORT.md on origin/t-eng-bots31 95bbc038b; TAIL-31-e's REPORT §3 (causes C, B, A, the dip label) on
origin/t-tail-31e 89bb0e09e. Every scratch-tree recipe names its env (GEN2_DRAFT=3-1; box d's first run went out without it).
STEPS (test first each: the toy RED on the current bot, then the fix, then GREEN; a person could do what the bot does, nothing more):
1. git checkout -B t-eng-bots31 origin/t-eng-bots31 (must be 95bbc038b). npm install --legacy-peer-deps. Merge t-eng-w3 0cf2f2622 by hash.
2. Cause C (#62): the route reader never routes through a gap a person cannot fit (25 px under #60's block); toy first (a storey with a
   too-low gap and the real way on), then the fix in towerRoute.ts.
3. #35: make the draft toy reproduce it (a bounce mushroom under a walk-off with the route through it), RED, then the steer fix.
4. Causes B (padPause re-arm + wrong-way dir) and A (the light's wake first), as far as the box allows. The 24 life runs again (before/after).
5. When 2-4 are green: castBots x40 on 3-1 (origin/t-kit-w3a's latest head + this branch, scratch, GEN2_DRAFT=3-1), every bot, both
   settings, before/after; tierBots and `seedlist.ts 1-1 --check`. FREEZE BOTS31 as ONE candidate only when the lead says.
Messages to the lead only for a question, a red of your own, the before/after table, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited. No claim without its counts line (CI #93). A test you commit, you run
first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; at the line: commit, push,
EXACT NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report under 60 lines with "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D151, D170, CI #93.
