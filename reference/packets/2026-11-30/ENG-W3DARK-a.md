# ENG-W3DARK-a (R-165.648: the dark judge shares a tower's wall line; then R-165.636's always-lit cap light; gates once, FREEZE and land). Written by the lead Tue 12-01.

You are ENG-W3DARK-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1 goes on Matt's test link Wednesday evening.
Two engine pieces stand between it and READY, both in the dark code:
(1) R-165.648: since the moonlight stair's landing wired World 3's verdicts into every roll (w3.ts:665), darkRims (dark.ts:209-235) reads a
    rim at every standable end in the dark box with NO read of a tower's sides: ends within TOWER.wall 70 (tower.ts:41) of the sides, which
    tower.ts:341 rule 1 runs on into the wall, are judged as rims landing 1205-1379 px down ('a sleeping light no stop wakes', dark.ts:385);
    plus an end 77 px under an overhanging ledge judged to land 1128 px down. 3-1's R1 is 15/16 on it (Easy 2). Repro: KIT-W3a-ag's
    probe/rimsec.mts and boxag/rimsec-e2.txt on origin/t-kit-w3a 8bb286369; 3-1's (b) side branch t-kit-w3a-af-beat5 09c9619be is the
    tower's own R-165.642 repro (a different defect: do NOT take it on here).
(2) R-165.636 (the light half): 3-1's beat 3 is glowing caps, always lit, cap to cap over dark water; World 3 has no always-lit light (all
    its lights sleep except the cave mouth's, dark.ts:7-9; the always-lit kind is the firefly, Worlds 6/8). A light kind a brick can name
    that is lit from the start and never sleeps, drawn within the budget.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/PERFORMANCE-RULES.md (§1, §3), reference/methods/gates.md (last sections: a shard names a file it holds; guard every file list;
check every total against its expected count), the rows R-165.648 and R-165.636 in reference/ROADMAP.md.
STEPS (test first each: a toy RED on the line, then the fix, then GREEN; no stage id, world number, seed or x in engine code):
1. git checkout -b t-eng-w3dark origin/t-eng-w3 (must be 0cf2f2622). npm install --legacy-peer-deps.
2. R-165.648: darkRims reads the tower's wall line (an end that runs on into the wall is no rim) and an overhang's real landing. A toy
   each way (a tower storey end by the wall: no rim; a real open end: still a rim, with its plant). Then 3-1's real row on a scratch merge of
   origin/t-kit-w3a (its latest head): R1 16/16 (full counts), never pushed there.
3. R-165.636 light: the always-lit kind (a brick names it; lit from the first frame; never sleeps; counted by the dark judges as a light
   that is on), a toy + plant; drawcheck-safe (no per-frame allocation; one batched draw).
4. EVERY GATE ONCE on the final head: suite 3 shards (each naming a file it holds, totals vs the expected count), the CI tool line,
   tierBots, the lock vs the line (shipped stages byte-identical), the 16 ciTests.known files on both trees, drawcheck. FREEZE -> '@parent'
   with every totals file; land on 'your turn' (merge the line by hash first if it moved).
Messages to the lead only for a question, a red of your own, 3-1's R1 line, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new; the one landing push may follow green gates. At the line: commit, push, EXACT
NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report under 60 lines with "Polish check" and "Learned"; late
counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
