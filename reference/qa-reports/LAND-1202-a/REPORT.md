# LAND-1202-a: the 12-02 6 PM batch onto the World 3 line (R-165.669 camera + R-165.677 head room)

Stamped 5:52 PM ET Wed 12-02 (the 28-minute box line; the gate run started in this container is still running and finishes here). Base t-eng-w3 c8a6ee28d15b. Batch branch t-batch-1202, head e93f25a1a (the merge); later commits add only
files under reference/qa-reports/LAND-1202-a/. No code changed in this box.

## EXACT NEXT STEP

THE GATE RUN IS STILL RUNNING in this container (`run/all.sh.txt`, one background run, timeout 2 h); it finishes here. Then:
1. Every row below that reads RUNNING gets its counts line and verdict from its log's last lines (each ends 'EXIT n'); drawcheck runs
   ALONE after the pool and lane A end (pgrep empty first). Then `node tools/timecheck.mjs` once more on the final head (this box's own
   commits add REPORT stamps).
2. If EVERY step is green except roadmapcheck (the lead's ruling (A): the one named base red, proof `logs/g08d-roadmapcheck-root-cause.txt`)
   and `TZ=America/New_York date` reads the brief's landing hour (six in the evening, ET) or later: `git fetch origin t-eng-w3`; if it is still c8a6ee28d15b,
   `git push origin t-batch-1202:t-eng-w3` (a fast-forward, never force) and message the lead the new t-eng-w3 hash.
3. Any other RED: run that step alone on c8a6ee28d (a worktree), name base or batch, message the lead, and do NOT land.
NOT done yet at the line: the lock + cmp, the 5 seed-list shards, the 6 unit shards, the CI tool line, paintcheck 0/3-2/3, graph.test,
kbdcheck, tipwalk, storyTipScan, teachFirstScan, registrycheck (and its shard plan), tierBots, buildcheck, drawcheck.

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

| step (command text) | result on e93f25a1a | expected (base file) |
|---|---|---|
| `npx tsc --noEmit` (g01) | no output, EXIT 0 | EXIT 0 |
| `node tools/perf/artcheck.mjs` (g02) | PASS, EXIT 0 | PASS |
| `BASE_PATH=/Sloths-Adventure-/ npx vite build` (g03) | EXIT 0 | EXIT 0 |
| `CHUNKCHECK_BASE=/Sloths-Adventure-/ node tools/perf/chunkcheck.mjs` (g04) | chunkcheck: PASS, EXIT 0 | PASS |
| `node tools/perf/knowncheck.mjs` (g05) | PASS, EXIT 0 | PASS |
| `npx tsx tools/engine/generalitycheck.ts` (g06) | PASS (74 engine files, 26 literals, 26 known), EXIT 0 | PASS |
| `npx tsx tools/difficulty/coveragecheck.ts` (g07) | coveragecheck: PASS (18 built stages, 31 pieces, 5 known gaps), EXIT 0 | PASS |
| `node tools/roadmapcheck.mjs` (g08: shallow clone, couldn't run, EXIT 2; g08b on full history) | **FAIL (38), EXIT 1**: every line 'PR #N has no merge commit' (24 PRs, #27..#70). On c8a6ee28d alone (worktree, g08c): the SAME 38 lines, FAIL (38), EXIT 1: a **BASE red** | the lead's ruling (A): the one named base red; root cause g08d (below) |
| `node tools/timecheck.mjs` (g09: shallow, couldn't run, EXIT 2; g09b on full history) | PASS (854 commits, 63 files, 166 stamps), EXIT 0 | PASS |
| `node tools/perf/clipcheck.mjs \| tee` (g10, CLIPCHECK_OUT in the scratchpad) | PASS (83 known), EXIT 0 (824 s, under load) | PASS |
| D168 text-readers, each file alone, hurtFloor FIRST at src/game/gen2/, then gates.md's grep (14), then cameraWall; every path checked with `git cat-file -e` first (p03) | TOTAL tests 224, pass 224, fail 0; every file EXIT 0 | 224 = 16 + 205 + 3 (ENG-CAM31-b/d168-text-readers.txt on edc94e244: same 16 files, same per-file counts, by `diff`) |
| `npx tsx --test src/game/gen2/towerBedEnds.test.ts` alone (p04) | tests 13, pass 13, fail 0, EXIT 0 | 13 (ENG-HEAD31-a/named-tests.txt) |
| `npx tsx --test src/game/cameraWall.test.ts` alone (p05) | tests 3, pass 3, fail 0, EXIT 0 | 3 (ENG-CAM31-b REPORT, job 3) |
| THE LOCK: `npx tsx tools/engine/lockall.ts --layouts 16 --out lock-e93f25a1a.json`, then `cmp` with ENG-CAM31-b/lock-c8a6ee28d.json (p02) | RUNNING | IDENTICAL, 3264 builds of 102 stages |
| seed lists, gates.yml:127 by its text, shards 1/5..5/5 (plan g12) (p01, p08, p11, p13, p15) | RUNNING | every list --check PASS |
| unit suite, deploy.yml:38 `--test-shard=k/6`, plain bash, 707 files (706 on c8a6ee28d + cameraWall) (p06, p07, p10, p12, p14, p16) | RUNNING | every shard fail 0 |
| the CI tool line, gates.yml:157 by its text (49 files) (p09) | RUNNING | 466/465/0 todo 1 (ENG-CAM31-b/ci-tool-line.txt) |
| `npx tsx tools/engine/paintcheck.ts --part i/3`, i = 0, 1, 2 (CI's 0-based parts) (p17-p19) | RUNNING | PASS each |
| `npx tsx --test src/game/gen2/graph.test.ts` alone (p20) | RUNNING | 14/14 (ENG-CAM31-b/graph-a97f181a7.txt) |
| kbdcheck, tipwalk --layouts 4, storyTipScan --check, teachFirstScan --check --seeds 20, registrycheck, tierBots, buildcheck (g11-g18) | RUNNING (lane A, in order) | PASS each; tierBots 9/9 (ENG-MERGE31-a, c8a6ee28d) |
| `node tools/perf/drawcheck.mjs` ALONE (z) | NOT STARTED (runs last, alone) | PASS (ENG-CAM31-b/drawcheck.txt, 899 s alone) |

**roadmapcheck's base red, root cause (measured, `logs/g08d-roadmapcheck-root-cause.txt`):** tools/roadmapcheck.mjs:30 runs
`git log --format=%s HEAD` through execFileSync with Node's default maxBuffer (1,048,576 B). The World 3 line's subjects are 1,095,468 B at
c8a6ee28d (9025 commits) and 1,098,955 B at e93f25a1a; execFileSync throws ENOBUFS, :31 tryGit swallows it, so :184's merged-PR set is
EMPTY and every cited PR reads 'never merged'. The merges are there (79 'Merge pull request' subjects on c8a6ee28d; #60 = a8b1f2447).
origin/main is 955,443 B (no throw), so main passes today and meets the same wall in roughly 750 more commits. The lead ruled (A) and
started a separate tools lane for the root fix; nothing was changed or loosened here.

## Polish check

No screen change in this box: no code changed and no stills are owed. The batch is two reviewed fixes, each lock-identical to c8a6ee28d on its own (ENG-CAM31-b lock-compare.txt; ENG-HEAD31-a lock-cmp.txt);
the batch's own lock (`--layouts 16` + `cmp` against ENG-CAM31-b/lock-c8a6ee28d.json) is the row above: when it reads IDENTICAL, no
layout of any of the 102 stages moved, so no still is owed. The camera's look was judged by the lead on ENG-CAM31-a's stills.

## Learned

- A gate that reads the whole git log through execFileSync has a size limit nobody set: roadmapcheck passed on main (955 KB of subjects)
  and fails on the World 3 line (1.09 MB) with a false 'never merged' for every PR, because tryGit turns ENOBUFS into 'nothing'. The same
  shape (a swallowed error read as an empty answer) is worth a grep over tools/ (`tryGit`, `catch { return null`), each with a plant
  that makes the call fail. Proposed for the tools lane: the fix plus a plant (a log over 1 MiB must still find a known merge).
- This container's clone was shallow (136 shallow roots at start): roadmapcheck and timecheck refuse to run there (EXIT 2), as they
  should. A landing box fetches `--unshallow` FIRST, before its gate run, since CI checks out with fetch-depth 0.
- Hashes in a brief are checked with `git rev-parse <hash>^{commit}` before use: two 13-character hashes in this brief had a wrong last
  character (the lead's `cut` miss, CI #125); git refused them loudly, and the branch heads matched by their 12-character prefixes.
- Running the unit shards 3 at a time beside the lock, a seed shard and clipcheck put the load at ~18 on 4 CPUs (node --test runs files in
  parallel inside each shard); clipcheck took 824 s but passed. A batch box sizes its wall time from that.

## Method used

reference/methods/gates.md (the lead branch's copy): 'Cite a CI line by its command' (each step run from gates.yml / deploy.yml's own
text, the suite glob in plain bash with its file count first), D168's text-reader set with its `git cat-file -e` guard and hurtFloor
first, 'Every total is checked against the expected count' (each row names its base file), 'A pushed log is a .txt' (checked with
`git ls-files`), 'An expected count names its base file' (the lock `cmp` against ENG-CAM31-b/lock-c8a6ee28d.json).

## Lessons applied

D59/D122/D123 (one background run with the 2-hour timeout; nothing cut by a time limit), D57/D87 (ReadNotifications at every push and
step), D93 (each gate line carries its verdict word), D94 (the red's base is the integration base c8a6ee28d, run in a worktree), D106/D109
(no clock times in messages to the lead), D30/D158 (the stamp is pasted from `date` in the same command), D153 (the lock compares two
real files; a result without its counts line is NOT RUN), D167 (`git cat-file -e` before a 'same' claim), D168 (text-readers),
law 22 (the roadmapcheck red is reported, not loosened or re-pinned).

## Method update (proposed; the lead decides)

- gates.md, a new line under 'THE FULL SET': a landing container first runs `git rev-parse --is-shallow-repository` and, if true,
  `git fetch --unshallow`, before any gate (roadmapcheck and timecheck refuse a shallow clone; CI uses fetch-depth 0). Proof: g08/g09
  EXIT 2 here, then g09b PASS after the unshallow.
- gates.md: the tool gates that read git output through execFileSync need a size plant (roadmapcheck's ENOBUFS, g08d); the tools lane
  the lead started owns it.
