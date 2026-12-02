# LAND-1202-a: the 12-02 6 PM batch onto the World 3 line (R-165.669 camera + R-165.677 head room)

Stamped @@STAMP@@. Base t-eng-w3 c8a6ee28d15b. Batch branch t-batch-1202, head e93f25a1a (the merge); later commits add only
files under reference/qa-reports/LAND-1202-a/. No code changed in this box.

## EXACT NEXT STEP

@@NEXT@@

## Job 1: the batch (done, pushed)

- `git fetch origin t-eng-w3 t-eng-cam31-b t-eng-head31`: origin/t-eng-w3 = c8a6ee28d15b7d29 (the base, as the brief says).
- `git diff --stat a97f181a7 edc94e2449975 -- src tools`: EMPTY (exit 0), so edc94e244 adds only reference/qa-reports/ENG-CAM31-b/.
- `git diff --stat 9fd4a515c 45fbff157cf09 -- src tools`: tower.ts, 2 insertions, 1 deletion: the doc comment only (read: lines 597-598,
  'HEAD ROOM, either flow (R-165.677)').
- `git checkout -B t-batch-1202 c8a6ee28d15b && git merge --ff-only edc94e2449975 && git merge --no-ff 45fbff157cf09` -> e93f25a1a,
  0 conflicts. `git diff --stat c8a6ee28d15b e93f25a1a -- src tools`: 6 files (cameraFollow.ts, cameraWall.test.ts, engine.ts,
  gen2/tower.ts, gen2/towerBedEnds.test.ts, tools/engine/runs/camwall.mjs), 290 insertions, 4 deletions: the two fixes' files, no overlap.
- **The brief's 13-character hashes are wrong in their LAST character**: edc94e244997d (real edc94e2449975929...) and 45fbff157cf08 (real
  45fbff157cf09945...). git refused both ('not something we can merge'). The 12-character prefixes equal the two branch heads exactly
  (`git rev-parse origin/t-eng-cam31-b origin/t-eng-head31`), so the branch heads were merged by full hash.
- Suite glob in plain bash (no globstar), counted from `git ls-tree`: 706 files on c8a6ee28d, 707 on the batch (+ cameraWall.test.ts;
  towerBedEnds.test.ts already existed on the base and gained 3 tests).

## Job 2: ONE full gate run on e93f25a1a (each step by its command text; logs in logs/, each ending 'EXIT n')

How it ran: `run/all.sh.txt` (one background run, timeout 7200000 ms): lane A runs gates.yml's 'gates' job steps in CI order plus the
'tools' job's single steps (`run/laneA.sh.txt`), beside a 3-worker pool (`run/jobs/*.sh.txt`: the 6 unit shards, so never more than 3 at
a time, the 5 seed-list shards, paintcheck 0/3..2/3, the lock + cmp, the CI tool line, D168 and the named tests); then drawcheck ALONE
after `pgrep` shows no tsx/vite/chromium/tool process. Install as CI: `npm install --no-audit --no-fund --legacy-peer-deps` (EXIT 0);
package-lock.json restored after. Adapted, named: (a) gates.yml's playwright install step was NOT run: the container's pre-installed
Chromium and Playwright are used (installing another copy breaks it); (b) deploy.yml:37's art-branch fetch ran without --depth=1
(this clone is already shallow; same two refs).

@@TABLE@@

## Polish check

No screen change in this box: no code changed and no stills are owed. @@POLISH@@

## Learned

@@LEARNED@@
