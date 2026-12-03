# LAND-1203-a: the 12-03 6 PM batch (R-165.680 roadmapcheck/knowncheck + R-165.678 HUD reading floor) onto t-eng-w3

Base t-eng-w3 = 1451a3bfa9ccecaabf4ffdb9db677588fe796d73. Batch branch t-batch-1203, head d9042f542 (the code); later commits add only
files under reference/qa-reports/LAND-1203-a/.

## EXACT NEXT STEP

(stamp: see the commit that carries this line; the run is in progress)

The full gate run is RUNNING detached in this container (`run/all.sh.txt`, started 2:20:24 PM ET Thu 12-03; progress in the scratchpad's
run/progress.txt, each step's log in logs/ ending 'EXIT n'). Phase 1 (tsc, the deploy build, drawcheck ALONE, buildcheck ALONE on the batch
then on the base 1451a3bfa in a worktree) runs first; then lane A (gates.yml's gates and tools single steps in CI order) beside a 3-worker
pool (`run/order.txt`: the lock + cmp, 6 unit shards, 5 seed shards, 3 paintcheck parts, the CI tool line, D168 readers, named tests). The
owed R-165.678 stills (`run/stills.sh.txt`, `hudPin.mjs`) start when phase 1 ends. Next: read each log as it ends against the expected
column below; push logs at each green step; when ALL DONE and stills done, judge the stills, fill the table, and LAND only if every row is
green: `git fetch origin t-eng-w3`; if it is still 1451a3bfa, `git push origin t-batch-1203:t-eng-w3` (fast-forward, never force); message
'@parent' the landed hash with every count line. A run a restart cuts is marked CUT, NOT a result, and re-run whole.

## Job 1: the batch (done, pushed)

- `git rev-parse <hash>^{commit}`: all three full hashes resolve (1451a3bfa..., 8a2e36ed6..., 755c656ef...).
- Merge bases: t-tool-rmchk was cut from c8a6ee28d (the base before last night's landing); t-eng-hud31 from e93f25a1a (last night's merge).
  Their own diffs from their merge base, `-- src tools .github package.json`: rmchk = gates.yml (1 line), knowncheck.mjs, knowncheck.test.mjs
  (new), roadmapcheck.mjs, roadmapcheck.test.mjs (new); hud31 = hud.css (+3), seeThrough.test.ts (+16), seeThrough.ts (+3). No overlap.
- `git checkout -B t-batch-1203 1451a3bfa && git merge --no-ff 8a2e36ed6... && git merge --no-ff 755c656ef...` -> c8598a8c2, d9042f542;
  0 conflicts. `git diff --stat 1451a3bfa d9042f542 -- src tools .github package.json package-lock.json`: 8 files, 302 insertions, 24
  deletions: exactly the two items' files.
- The CI tool line (gates.yml:157, by its text): 49 files on 1451a3bfa -> 51 on the batch; the diff of the two file lists is exactly
  `tools/roadmapcheck.test.mjs` and `tools/perf/knowncheck.test.mjs` (2 and 3 tests by `grep -c '^\s*test('`; their commits: 2/0, 3/0).
- The container's clone was shallow (LAND-1202-a's Learned): `git fetch --unshallow origin` started first; roadmapcheck and timecheck wait
  for it in lane A.
- Install as CI: `npm install --no-audit --no-fund --legacy-peer-deps` EXIT 0; package-lock.json restored after (`git checkout`).

## Job 2: ONE full gate run on d9042f542 (each step by its command text; logs in logs/, each ending 'EXIT n')

Expected counts, each from its base file (LAND-1202-a's logs on origin/t-batch-1202) plus what the batch adds:

| step | expected (base file + the batch) | result |
|---|---|---|
| tsc (g01) | EXIT 0 | EXIT 0 (5 s) |
| deploy build (g03) | EXIT 0 | EXIT 0 (6 s) |
| drawcheck ALONE (x) | PASS 44/44 (LAND-1202-a/logs/x-drawcheck-alone.txt); the batch draws nothing new on the canvas | running |
| buildcheck ALONE, batch (y1) then base 1451a3bfa (y2) | PASS each (LAND-1202-a y1-y4) | queued |
| artcheck, chunkcheck, knowncheck, generality (74 files, 26 literals), coverage (18 stages, 31 pieces, 5 gaps) | PASS each (g02-g07) | queued |
| roadmapcheck (g08) | **PASS** now (the base's 38 false lines are what item 1 fixes; g08c on c8a6ee28d) | queued |
| timecheck (g09) | PASS (stamp count grows by the batch's own commits) | queued |
| clipcheck (g10) | PASS, 83 known (g10; ENG-HUD31-a's own clipcheck on the fix: PASS 83 known) | queued |
| kbdcheck, seed plan, tipwalk, storyTipScan, teachFirstScan, registrycheck, tierBots | as g11-g17 (tierBots 9/9/0) | queued |
| the lock + cmp (p01) | 3264 builds of 102 stages; IDENTICAL to origin/t-batch-1202:reference/qa-reports/LAND-1202-a/lock-e93f25a1a.json | queued |
| unit suite, 6 shards | 707 files (no new suite file); 4589 + 1 (seeThrough 3 -> 4) = **4590 tests, 4587 pass, 0 fail, todo 3** | queued |
| seed lists 1/5..5/5 | 17 lists PASS | queued |
| paintcheck 0/3, 1/3, 2/3 | PASS: 2218, 2196, 1928 builds | queued |
| the CI tool line (gates.yml:157 only) | 466 + 2 + 3 = **471 tests, 470 pass, 0 fail, todo 1** (LAND-1202-a p09: 466/465/0 todo 1) | queued |
| D168 text-readers | 224/224 (LAND-1202-a p03; the batch touches no gen2/engine file and adds no text-reader) | queued |
| named: seeThrough.test | **4/4** (3 on the base) | queued |
| named: roadmapcheck.test, knowncheck.test alone | 2/2, 3/3 | queued |
| named: towerBedEnds, cameraWall, graph | 13, 3, 14 (LAND-1202-a p04, p05, b20) | queued |

## R-165.678's owed stills (BUILT page, fresh loads)

Tool `hudPin.mjs` (built from ENG-HUD31-a/shots31hud.mjs): a development build of the batch (ENG-HUD31-a's recipe), Pokey pinned and steered
from the live camera until his screen box overlaps the target piece (the hearts, then the lives badge), then ONE evaluate dumps every
`[data-hud-fade]` piece's class and computed opacity. Expected: the hearts and the badge at 0.62 when faded (not 0.3). Shots: 3-1 layout 3
and 1-1 layout 0, sideways and upright. Pending (they start when phase 1 ends, so the alone-runs stay alone).

## Polish check

Pending the stills.

## Learned

Pending.
