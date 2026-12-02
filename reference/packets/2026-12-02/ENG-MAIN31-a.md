# ENG-MAIN31-a (R-165.660: the World 3 line takes main; the foundation for 3-1 on Matt's real test link TODAY). Written by the lead 12-02.

You are ENG-MAIN31-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Matt (12-02 9:30 AM ET): "start back up. I want
to see real progress today. I want it to be lean." TODAY's goal: 3-1 on Matt's REAL test link tonight, on the CURRENT game. It cannot
happen until the World 3 line holds main: t-eng-w3 (0cf2f2622) was cut from release 0.10.2 (11-22) and lacks 1091 commits of main
(d64312fb2 = release 0.10.5: 2-6, 2-7, 2-8, 2-9 and every fix of releases 3-6). Everything else waits on you; you are the critical path.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -20),
reference/methods/gates.md (whole), the R-165.660 row in reference/ROADMAP.md.
STEPS:
1. git fetch origin main t-eng-w3; git checkout -B t-eng-main31 origin/t-eng-w3 (must be 0cf2f2622); merge origin/main BY HASH
   (d64312fb2). The trial merge conflicts in 13 files: tower.ts (7 hunks, 290 lines), pipeline.ts (10/97), castBots.test.ts (308),
   firsttimer.ts (10/128), towerRoute.ts (4/40), tower.test.ts (86), stageTable.ts, listed.ts, engine.ts, protoArt.ts, verdicts.ts,
   reference/methods/level.md, reference/handoffs/engine-core.md. Resolve each by INTENT: main's shipped behaviour for shipped stages
   stays exactly as on main; the W3 line's work stays for World 3. Where both sides changed one rule, read both commits' messages and
   tests and keep both intents; name every such hunk in your REPORT with file:line and what you kept from each side. reference/ files:
   take main's version and re-apply the W3 line's additions on top. Push t-eng-main31 as WIP the moment it compiles (safe-keeping).
2. PROVE nothing shipped moved (law 22: never bend a test): tsc 0; every LISTED stage's seed list --check PASS (tools/engine/seedlist.ts
   <id> --check for every id in main's STAGE_TABLE, both settings) with the count line per stage; the stage lock --check vs MAIN
   unchanged (print 'N/N unchanged'); tierBots (tools/inspect/tierBots.test.ts) green; the suite in 3 shards per gates.md (each shard
   names a file it holds; totals checked against the expected count); the CI tool line; the 16 ciTests.known files on BOTH this tree and
   main, red sets compared. Any red: run it alone on main and on 0cf2f2622; say whose it is, with file:line.
3. PROVE World 3 survived: GEN2_DRAFT=3-1 R1 (16 rolls on the real row, full counts) unchanged vs 0cf2f2622; w3Teach31 and w3Sky31 green.
4. CI #121's countermeasure, a tool change, red first: tools/testlink/build.py prints the merge-base of HEAD with origin/main and REFUSES
   to build when HEAD lacks main's last release commit (a test in tools/testlink/build.test.ts, red on 0cf2f2622, green here).
5. FREEZE: push t-eng-main31, message '@parent' the hash with every count line and the totals files' paths. The lead reads the totals,
   then says 'your turn'; only then fast-forward t-eng-w3 to it (one push, ls-remote after).
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A test
you commit, you run first. Never change a rule or a test to get past a defect (law 22). Nothing to main. THE BOX: 28 minutes or 320k
context; the lead lifts the time line for this job (it is the critical path); the context line stands. At the line: commit, push,
EXACT NEXT STEP at the top of reference/qa-reports/ENG-MAIN31/REPORT.md (stamped by `TZ=America/New_York date`), report with "Polish
check" and "Learned". Lessons: D15, D151, D168, D170 (a change that moves a shipped stage runs castBots on it), D171, D174.
