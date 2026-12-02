# ENG-LINE31-a (the merged World 3 line: SHIPPED stages exactly as on main, then ONE freeze; the gate for 3-1 on Matt's real test link tonight). Written by the lead 12-02.

You are ENG-LINE31-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Matt (12-02): "real progress today... lean".
TODAY: 3-1 on Matt's REAL test link tonight, on the current game. Two lanes stopped at their context lines, NOT frozen:
- ENG-MAIN31-a merged main (release 0.10.5, d64312fb2) into the World 3 line: t-eng-main31 ecf6a3fdb (code 401f4fca2 + a lockpart probe
  86c1a327b). Its REPORT (EXACT NEXT STEP on top) holds: lock vs main 89/102 unchanged: SHIPPED stages moved: 2-6 (32/32, NOT traced),
  1-4 (25/32: W3's tower rules, no wood laid twice, climbX moved a turn vine 1036 -> 1010; the W3 line had moved 1-4 by itself 19/32 vs
  cdffdc627), 1-8/2-7/2-9 (W3's R-165.541 typed graph node, pipeline.ts:808, metadata only); 3-x zones (not shipped). 12 suite reds so far,
  run alone only for moonBots: tower.test.ts :61 :199 :300 :556 :580 :1008 :1076 :1088 :1174 (they point at ITS merge hunks in tower.ts
  :442-467, :840-856, :893-922: openEnds / rule 2 / rule 4), w3.test.ts:129, dark.test.ts:359, moonBots.test.ts:80. Seed lists 1-1..1-9 PASS;
  2-1..2-9, tierBots, the CI tool line, ciTests.known both trees, castBots 1-4/2-6 vs main NOT run.
- ENG-W3DARK-b put R-165.648 + R-165.659 (proven) on top: t-eng-w3dark-b 5557440e3 (code 6be7e0aa0; lock vs 401f4fca2: 0 of 3264 builds
  differ). darkBots: 5 inherited reds from the merge: :602 re-pinned and proven; :849 (ENG-BOTS31-b's hunk on e8784c668), #14/#15 (roll 15
  noLipEnd), #18 (roll 26 noLandAhead) NOT re-pinned.
A second engine lane, ENG-LINE31-b, takes the WORLD 3 reds (moonBots:80, w3.test:129, dark.test:359, darkBots :849/#14/#15/#18) on its own
branch; you take the SHIPPED side and the freeze, and merge its tip by hash before the freeze.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -20), reference/methods/gates.md, the two
REPORTs' EXACT NEXT STEPs (t-eng-main31 ecf6a3fdb, t-eng-w3dark-b 5557440e3), engine-core.md §0zt-MAIN31.
STEPS:
1. git checkout -B t-eng-line31 origin/t-eng-w3dark-b (must be 5557440e3); merge origin/t-eng-main31 ecf6a3fdb by hash (reports + probe).
2. THE 8 tower.test.ts REDS FIRST (the merge's own hunks): run each alone here, on main d64312fb2 and on 0cf2f2622; fix each hunk by
   INTENT so main's tower behaviour holds for shipped stages and the W3 line's for World 3; never edit a test to pass (law 22).
3. 2-6 MOVED 32/32: trace it (lockpart.mts: which part differs first, and which hunk or W3 change does it); a shipped stage must build
   exactly as on main unless the lead rules otherwise: fix it at the root. 1-4 (25/32): castBots 1-4 vs main (D170); report the bots side
   by side and the visible change (stills, built page, upright + sideways); the lead rules keep or restore. 1-8/2-7/2-9: prove the change
   is metadata only (no piece, berry or vine moves).
4. When ENG-LINE31-b sends its hash: merge it by hash.
5. THE FREEZE, once, on the final head: tsc; generality; every listed stage's seedlist --check (1-1..2-9, both settings, count line per
   stage); the lock vs main (every shipped stage unchanged, or each move ruled by the lead); tierBots; the 3 shards (gates.md: each names
   a file it holds, totals vs expected); the CI tool line; ciTests.known (16 files) on this head and on main, red sets compared;
   paintcheck all listed; drawcheck. Push, message '@parent' the hash + every count line + the totals files' paths. 'your turn' from the
   lead, then fast-forward t-eng-w3 to it (one push, ls-remote after).
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A test
you commit, you run first. Never change a rule or a test to get past a defect (law 22). Nothing to main. THE BOX: 28 minutes or 320k
context (the time line is lifted for this job; the context line stands: at 300k write the EXACT NEXT STEP and stop). At the line:
commit, push, EXACT NEXT STEP at the top of reference/qa-reports/ENG-LINE31/REPORT.md (stamped by `TZ=America/New_York date`), report
with "Polish check" and "Learned". Lessons: D15, D151, D168, D170, D171, D174.
