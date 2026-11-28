# KIT-W3a-m (3-1's kit, box m: the engine pieces in, the whole roll clean, 3-1 READY). Written by the lead 11-28 afternoon.

You are KIT-W3a-m, a Content member (Opus 5.5 xhigh: merges by hash + the READY roll) on Sloths Rainforest Adventures: World 3's
first level, 3-1 ("down the glowworm grotto"). 3-1 is READY tonight; this box carries it as far as it can and hands over AT the line.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file. They carry no clock times.

READ FIRST (lean, in order): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (the ranked Building rules), reference/methods/two-hour-level.md §3 (READY R1-R7), then your turnover:
the top "EXACT NEXT STEP (box l ...)" section of reference/qa-reports/KIT-W3a/REPORT.md on origin/t-kit-w3a 842bfa2f7 (A dark, B thorns,
C the merges). 3-1's design row lives on another branch: `git fetch origin t-design-31-32 && git show origin/t-design-31-32:reference/design/3-1.md`
(98a419dd9; :16-18 the whole grotto past the mouth dark, :26 thorns in beat 4's gaps, :30 thorns on 2 of 7 shaft shelves, Easy moss,
:32 the shrine by the glowing pool = a lit pocket).

START: `git fetch origin +refs/heads/t-kit-w3a:refs/remotes/origin/t-kit-w3a +refs/heads/t-eng-w3:refs/remotes/origin/t-eng-w3 &&
git checkout -B t-kit-w3a origin/t-kit-w3a` (must be 842bfa2f7). npm ci --legacy-peer-deps as a TRACKED background task
(run_in_background; never a shell '&'). Long runs (rolls, castBots) are tracked background tasks too; never leave one running at hand-over.

WHAT HAS LANDED on t-eng-w3 (the lead checked ls-remote): e55091bcabd61d56c01ef8371f34395bafd2c47f = R-165.580 (the dark stop),
R-165.594 (a) + (b) + (A) (the tower: COMPLETE, 0 refusals on your 48 rolls at freeze), the lure (3-3's call). STILL LANDING, each
sent to you BY HASH when it is on t-eng-w3: the dark words (ENG-DARKW-e), R-165.603 (touching dark boxes merge into one zone, 329b1672
frozen, tails running), R-165.604 (a) the thorn bed (hurtFloor w3-thorn, Easy w3-moss, verdict drop.hurt-must-take; ENG-THORN-c), then
R-165.604 (b) the hurt shelf. Merge ONLY landed hashes, each named (BUILD-28-h rule). Never a work branch.

STEPS (one per READY item, R1-R7, in the method's order; each with the tool that proves it and its counts line):
1. MERGE origin/t-eng-w3 e55091bca into t-kit-w3a now (no rebase). List every brick/section/socket id in w3.ts on both parents and the
   result (probe/w3ids.mts; nothing lost). tsc 0, generalitycheck PASS, w3 tests (name each file and its totals). Push.
2. R1 EARLY WARNING on the merged head (the tower is complete; the dark and thorns do not move the platforms): the WHOLE 3-1 node string
   through the real pipeline (buildGen2Stage, the seed search as it ships), 8 seeds x both settings, every beat PROVEN, 0 refusals.
   Box l saw Easy 3 refused (part b's blind drop, x 521-663, y 9285) before (b)+(A): say whether it is gone. ANY refusal: its file:line,
   the piece, and whether it is the kit's or the engine's (rule 22: one that any level would hit is engine) -> the lead at once.
3. R2 PIECES LANDED: for each piece 3-1's design names, the landing hash on t-eng-w3 (`git merge-base --is-ancestor <hash> HEAD`) and the
   piece that lays it (rule 23: a real stage row, never a fixture). A table.
4. THE DARK (box l's A; when R-165.603's landed hash arrives, merge it by hash): keep the per-brick darkEnds draft; re-run
   probe/darkboxes.mts and probe/darkcover.mts. BAR: one dark zone over the descent past the mouth, 100% but the lit shrine pocket
   (87 px, design :32); dark.test's loop GREEN; the Easy 6 case (box 24-697, y 7777-8357) in one zone. Put the bar in a kit test with
   its PLANT (the plant must go red). The 7 dark reds box l traced are on the dark toy in E1's freeze: confirm each is green on the merge.
5. THORNS (box l's B; when R-165.604 (a)'s landed hash arrives, merge it by hash): lay thorns in beat 4's gaps on the bricks that make
   them (a place's `hurt: true`, types.ts:303-305; the manifest's hurtFloor from (a)); Easy: moss. probe/thorns.mts: thorns where the
   design puts them on every roll, none on a landing Pokey must take, PLANT caught. The 2-of-7 shaft shelves wait for (b)'s landed hash:
   lay them the same way when it comes. If (b) has not landed when everything else is green, tell the lead (the lead rules).
6. R3 WORDS: every 3-1 line in the data and approved (the still/puff/sky words, the drop tip on 3-1's own T, the glowworm card):
   playerText + teachTips green (counts lines). A line changed since the story keeper approved it goes to the lead before you commit it.
7. R4 ART: every piece 3-1 uses (thorn and moss beds included) in the inventory with its scale against Pokey (89.1 px), the scale gate
   green; then the STAGE STILLS (rule 29): 3-1 at phone size, upright and sideways, Normal and Easy: the mouth, a dark stretch with a lit
   glowworm, a thorn gap, the moss (Easy), the shaft, the shrine pool. Look at each yourself first (STAGE-RULES §5b polish bar); the
   lead judges them. Rough = fix or name it.
8. R6 THE METER AND THE BOTS: coveragecheck PASS with 3-1 listed. castBots on 3-1, seeds 1-40, both settings, all five bots, on the head
   with the dark and the thorns in (bots x40 is not optional, D171). Trace every fail row to class (i) a real level fault or (ii) bot
   noise with its cause (rule 28); the lead rules.
9. R5 + R7: FREEZE one head (chattr -R +i src tools; record the hash). Write reference/qa-reports/KIT-W3a/READY-31.md: one row per R1-R7
   with its tool, its counts line and the hash it ran on, plus the targets (the meter slot, the bots' bar) and the stills list. Send the
   lead the frozen hash: the lead starts the tails (6 shards, the CI tool line, tierBots, the lock vs the landing base, seed lists).
10. LAND on the lead's relay of green tails: merge the then-tip of t-eng-w3 by hash, re-check (tsc, the files either side changed and
   their importers), fast-forward t-eng-w3, ls-remote equal, send the hash.

THE BAR: every red is named with its file:line and whether it is yours or inherited (proven by running it alone on the base). Before you
trace a red, read WHICH assert failed and its expected value (box l's lesson: a pinned name/count is a fixture). No claim without its
counts line (CI #93). Never change a rule or a test to get past a defect (law 22). Done means polished (law 1).

THE BOX: 28 minutes or 320k context, whichever first. At the line: commit, push, and write the EXACT NEXT STEP at the top of the REPORT
(stamped by `TZ=America/New_York date`), then report. A gate started inside the box may finish past the line; nothing else does.

REPORTING: first message by step 1's end (the merge hash + its counts lines), then one at step 2's verdict (R1 counts, any refusal), then
at the line. End with "Polish check" (each still and its verdict), "Learned" (what you would tell the next builder) and any proposed rule
change for level.md. Lessons to apply and name: D15, D19, D40, D59, D151, D153, D171, level.md rules 22-29.
