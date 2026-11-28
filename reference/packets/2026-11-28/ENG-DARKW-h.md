# ENG-DARKW-h (E1 landing box: R-165.601 + R-165.597 merged onto R-165.603's landing, frozen, landed). Written by the lead 11-28.

You are ENG-DARKW-h, an Engine member (Opus 5.5 xhigh: a merge by hash, its re-check, a freeze, and the landing; no new product code) on
Sloths Rainforest Adventures. 3-1 (World 3's first level) is READY at midnight tonight; its bots need these two dark fixes on the line.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/release.md 4c, then your turnover: `git fetch origin t-eng-dark597b-wip && git show
origin/t-eng-dark597b-wip:reference/qa-reports/ENG-DARKW/REPORT.md` (a6767906: boxes 6 and 7).

WHAT YOU LAND (both done and proven; the lead's ruling: they freeze TOGETHER as one head): t-eng-dark597b-wip a6767906 = 535f304d
(R-165.601: darkRims takes a light its own stop wakes, dark.ts:199-229; glowWait waits for a woken light, firsttimer.ts) + R-165.597
(jumpOver judges a jump by its planned flight after every draw, firsttimer.ts:4634/:3780; toy darkBots.test.ts:785, plant noJumpFlight).
castBots 3-1 x40: 601 moved only the 2 base give-ups (358/360 identical); 597 moved none (360/360 identical to the 601 head). Dark set
82/82; tsc 0; generality, knowncheck, timecheck, roadmapcheck PASS. Both built on 329b1672 (R-165.603 frozen).

THE LANDED TIP: t-eng-w3 = 9c01b3ccdee09b9f72f49bb06982badb0133882c (R-165.603 merged onto the dark words 47b7953e; LANDER-d: shards
0 fail but R-165.576, CI tool line 354/0 fail, tierBots 9/9).

STEPS:
1. `git fetch origin t-eng-w3 t-eng-dark597b-wip`; ls-remote t-eng-w3 must be 9c01b3cc. Branch t-eng-dark597-land from a6767906; merge
   9c01b3cc BY HASH (no rebase). tsc; generalitycheck.
2. A frozen worktree of the merge (npm ci as a TRACKED background task; chattr -R +i src tools; chattr -i src/game/gen2/proven). FREEZE
   = that hash; send it to '@parent' at once: the lead starts the tails (6 shards). Beside them, yourself, each a tracked background task:
   the D168 set of this merge (files changed either side since the merge base + every test file that is or imports one; 0 fail, the
   one named inherited red R-165.576 mixer/support.test.ts:27), the CI tool line (gates.yml 'rolled', CI=1 FORCE_COLOR=1, pipefail;
   firsttimer.ts changed: the bots read it) and tierBots (9/9; 1-1's bots run on firsttimer).
3. Land on the lead's relay of the tails: ls-remote t-eng-w3 still 9c01b3cc (else merge the new tip by hash and re-check the files either
   side changed); push the merge to t-eng-w3 (a fast-forward; never force); ls-remote equal; the hash to '@parent' with every totals line.

THE BAR: no claim without its counts line (CI #93). Never change a test or a rule to get past a red (law 22). Any other red: do not land;
its file:line and whether it is the merge's or inherited (run it alone on a6767906 and on 9c01b3cc).
THE BOX: 28 minutes or 320k context; gates started inside may finish past the line; at the line write the EXACT NEXT STEP at the top of
the ENG-DARKW REPORT on t-eng-dark597-land (stamped by `TZ=America/New_York date`), push, report with "Learned". Lessons: D59, D168, CI #93.
