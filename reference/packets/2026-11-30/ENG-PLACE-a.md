# ENG-PLACE-a (the pipeline's PLACEMENT rules, fixed for every level: growPlan, topUpFoes, Easy's count cut, sectionSeconds; R-165.616/.638/.640). Written by the lead 11-30.

You are ENG-PLACE-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Today's World 3 kits traced four placement faults
in pipeline.ts, each to file:line, each found on one level but true for every level. 3-2 is now blocked ONLY by these (its R1 lays every
asked beat 16/16; the quiet line and a top-up in a teach window are the two families left). Fix them once, for the whole game.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (rule 6: a teach line 800+ px before its thing, nothing that hurts between), reference/methods/gates.md (last
sections), reference/methods/dispatch-packet.md (last sections), and the rows R-165.616, R-165.638, R-165.640 in reference/ROADMAP.md.
THE FOUR (traces: origin/t-kit-w3b 4be3af20b reference/qa-reports/KIT-W3b/ (box7/grow32.txt; box 8's REPORT: the TOPUP trace);
origin/t-kit-w3-shared reference/qa-reports/KIT-W3-SHARED-a/ and -b/ (probe/purge33.mts; probe/cut-s3e.txt)):
1. R-165.616 growPlan (pipeline.ts:5334; the grow at :5202-5209): the length top-up hands every grown section to the LAST working node,
   so a stage that grows lays its SIGNATURE twice (3-2: S twice on every roll; the copy empty on Normal: 11-16 s with nothing to do).
   Fix: spread growth by each working node's share; the signature is never doubled.
2. R-165.638 topUpFoes (:4162-4197; every piece counts as main by default at :1739): top-ups prefer t=0.5 on every main piece, so a 289 px
   entry bank beats a 3,000 px floor, and the top-up never sees the teach hints (3-2: an ocelot 116 px after the glow line, 8/16 rolls).
   Fix: a top-up never stands inside [hint.x, hint.x + its teach reach], and never on a section's entry/exit piece while it has another
   main piece.
3. R-165.640 Easy's count cut (:3930-3938, 'the first stays, then 60% of the rest', in stage order) takes animals a node ASKS for, and the
   ask's top-up (:3961-3973) re-stands them off their sockets: parity-dependent (w3Level.test.ts:142, 3-2 seed 3 Easy). Fix: the cut
   passes by an animal on a socket its node asks for (as it already passes 'stay').
4. (in R-165.640) sectionSeconds (:2155) counts a fight for an UNFILLED socket, so a node lays fewer sections (3-3: 1 not 2, the stage
   1,700 px short). Fix: count only filled sockets.
STEPS: branch t-eng-place from t-eng-w3 (its tip by hash at your start); for EACH fault: a planted failing test first (a toy stage
showing it), the fix, green; never a stage id or seed in engine code (generalitycheck). Then the lock vs the base: every shipped stage
the fixes MOVE is named (expected: 1-9 and 2-5 on Easy for fault 3; any shipped stage that grows for fault 1) and judged with castBots vs
main (D170); unmoved stages byte-identical. EVERY GATE ONCE on the final head (suite 3 shards, the CI tool line, tierBots, the 16
ciTests.known files on both trees, drawcheck). FREEZE -> '@parent'; land on 'your turn'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
