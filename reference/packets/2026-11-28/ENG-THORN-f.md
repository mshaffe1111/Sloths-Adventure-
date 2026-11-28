# ENG-THORN-f (E2, R-165.604 box 6: freeze + land (a) with the hurt-line fix; then (b) the hurt shelf). Written by the lead 11-28.

You are ENG-THORN-f, an Engine member (Opus 5.5 xhigh) on Sloths Rainforest Adventures, box 6 of World 3's thorn beds (R-165.604).
3-1 (World 3's first level) is READY tonight; its kit lays thorns in beat 4's gaps on your piece. Messages to the lead go to session_id
'@parent' (send_message), never to a name in a file; they carry no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md rules 22, 26, 29, reference/methods/release.md 4c, then your turnover: `git fetch origin t-eng-thorn-wip &&
git show origin/t-eng-thorn-wip:reference/qa-reports/ENG-THORN/REPORT.md` (e81d5ce7e: box 5's EXACT NEXT STEP; src 3b1e4146a).

BOX 5 (accepted by the lead): src 3b1e4146a = b8b8c4256 (the comment-only hurtFloor.test:334 fix) + the hurt-line fix: engine.ts
HURT_LINE_DEPTH = ceil(maxFall x SIM_DTS[0]) = 32 px, the line fires only that far under the bed's top; w3HurtLine.test.ts (real engine,
toy seeds 1-3 x both): the storey under the bed = no hurt; dropped onto the bed: Normal 1 heart, Easy moss sets him back with no heart;
planted RED on e94009cec ([hp 1, lost 15] vs [5, 0]); every shipped 1-1..1-9 build x seeds 1-3 x both (54 builds, 267 hurt zones): 0 with
ground under them. tsc 0, generality PASS. RUNNING on its frozen tree from 5:16 PM: 3 suite shards, the CI tool line + tierBots, the
full lock (47b7953e recorded, then the head checked).

STEPS:
1. Read box 5's runs (its scratch, or its REPORT if it wrote them; if gone, re-run them on a frozen worktree of 3b1e4146a): every shard
   0 fail (R-165.576's mixer/support.test.ts:27 is the one named inherited red if it shows), the CI tool line 0 fail (the chase todo
   named), tierBots 9/9, the full lock every shipped stage byte-identical. Any other red: trace it (yours or inherited, run alone on
   47b7953e) before anything else.
2. All green: FREEZE (a) = that head (one hash) and send it to '@parent'. The lead starts the tails. If t-eng-w3 has moved (R-165.603
   lands soon), the lead sends the landed hash: merge it by hash first, re-run the D168 set vs it, then freeze.
3. Land (a) on the lead's relay: merge the then-tip by hash, re-check, fast-forward t-eng-w3, ls-remote equal, hash to '@parent'.
4. (b) THE HURT SHELF on a NEW branch from the frozen (a) head (3-1.md :30: thorns on 2 of 7 shaft shelves, Easy moss; the design:
   `git fetch origin t-design-31-32 && git show origin/t-design-31-32:reference/design/3-1.md`). THE LEAD APPROVES the PlaceRule field in
   types.ts that box 5 planned (Architect-level): OPTIONAL, every existing caller and stage unchanged (the lock proves it), its meaning
   in one comment line; box 4's base shape carries the bed. Red toy first, planted; the verdicts (a shelf a must-take descent lands on
   is never a hurt shelf); the lock; stills at phone size, upright and sideways, Normal and Easy, judged by you first (STAGE-RULES §5b).
   Freeze (b) as its own head; the lead starts its tails.

THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93).
Never change a test or a rule to get past a red (law 22). Done means polished (law 1). THE BOX: 28 minutes or 320k context; gates
started inside may finish past the line; at the line write the EXACT NEXT STEP at the top of the ENG-THORN REPORT (stamped by
`TZ=America/New_York date`), push, report with "Polish check" and "Learned". Lessons: D40, D59, D168, D170, rule 22, rule 29.
