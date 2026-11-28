# LANDER-d (land R-165.603 329b1672 on t-eng-w3 47b7953e: merge by hash, its D168 set + the CI tool line, fast-forward). Written by the lead 11-28.

You are LANDER-d, an Engine member (Opus 5.5 xhigh: one landing by hash, re-checked) on Sloths Rainforest Adventures. You land R-165.603
(touching glow-dark boxes merge into one zone) onto the World 3 engine line t-eng-w3 so 3-1 (World 3's first level) can be READY tonight.
You write no product code. Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; no clock times.

READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/release.md 4c, then the lander before you: `git fetch origin t-lander-c && git show
origin/t-lander-c:reference/qa-reports/LANDER-c/REPORT.md` (cfb3f065: landing 1 DONE and its EXACT NEXT STEP for landing 2) and the
dark line's evidence `git fetch origin t-eng-darkw-wip && git show origin/t-eng-darkw-wip:reference/qa-reports/ENG-DARKW/REPORT.md`
(box5/tr/importers603.mjs: how 603's set is sized; box5/tr/land.sh: the shard runner).

FACTS (the lead checked ls-remote): t-eng-w3 = 47b7953e4fddef91c9c3d488fe4febaf36d6df51 (the dark words, landed by LANDER-c).
R-165.603 is FROZEN at 329b1672 with every gate green: its D168 set 77/77, verd x40 0 red with 0 touching pairs, lock 102/102, and
all 6 shards (TAIL-603-a 680/703/642 + 3 known todos; TAIL-603-b 756/732/696; 0 fail). A dry merge onto 47b7953e was clean (spore.ts
auto-merges, 5 files).

STEPS:
1. `git fetch origin t-eng-w3`; ls-remote t-eng-w3 must be 47b7953e. A branch t-eng-dark603-land from 329b1672; merge 47b7953e BY HASH
   (no rebase). tsc; generalitycheck.
2. A frozen worktree of the merge (`npm ci --legacy-peer-deps` as a TRACKED background task; chattr -R +i src tools; chattr -i
   src/game/gen2/proven). Run, each a tracked background task, side by side:
   (a) the D168 set of THIS merge: files changed on either side since the merge base, and every test file that is or imports one
       (sized the way tr/importers603.mjs does), in shards; 0 fail. The one ruled inherited red if it shows: R-165.576
       mixer/support.test.ts:27 (red alone on 5 trees; known NOT_IN_CI debt). Todos named with file:line (the 4 LANDER-c saw).
   (b) the CI tool line (gates.yml's 'rolled' job exactly as CI runs it: CI=1 FORCE_COLOR=1, pipefail): 0 fail, the known chase-bot
       todo named. 603 changes dark.ts and the bot tools read it; nobody has run this line on 603 yet.
3. Both green: push the branch; ls-remote t-eng-w3 still 47b7953e; `git push origin <merge>:t-eng-w3` (a fast-forward, never force);
   ls-remote equal; send '@parent' the hash with every totals line. Any other red: do not push; send its file:line and whether it is the
   merge's or inherited (run it alone on 329b1672 and on 47b7953e).

THE BAR: no claim without its counts line (CI #93). Never change a test or a rule to get past a red (law 22).
THE BOX: 28 minutes or 320k context. Gates started inside the box may finish past the line; at the line write the EXACT NEXT STEP at the
top of reference/qa-reports/LANDER-d/REPORT.md on branch t-lander-d (stamped by `TZ=America/New_York date`), push, report with
"Learned". Lessons: D59 (nothing left running at hand-over), D168, CI #93.
