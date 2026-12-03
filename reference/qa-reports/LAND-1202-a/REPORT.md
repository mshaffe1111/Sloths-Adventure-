# LAND-1202-a: the 12-02 6 PM batch onto the World 3 line (R-165.669 camera + R-165.677 head room)

Stamped 8:07 PM ET Wed 12-02 (the gate run is finished: every step green but the ruled base red; landing next). Base t-eng-w3 c8a6ee28d15b. Batch branch t-batch-1202, head e93f25a1a (the merge); later commits add only
files under reference/qa-reports/LAND-1202-a/. No code changed in this box.

## EXACT NEXT STEP

LAND (job 3), then a final short update. Every step of the full gate run is green on e93f25a1a except roadmapcheck, the one base red the
lead ruled (A), proof `logs/g08d-roadmapcheck-root-cause.txt`; the tools lane the lead started owns its fix. Steps:
`git fetch origin t-eng-w3`; if it is still c8a6ee28d15b, `git push origin t-batch-1202:t-eng-w3` (a fast-forward, never force); message
the lead the new t-eng-w3 hash with every count line; then add the landed hash at the foot of this REPORT and stop.
Two container restarts cut three runs on the way (unit 5/6 and 6/6, then drawcheck); each cut log is marked CUT and NOT a result, and each
step was re-run whole (r14, r16, x). Two lanes were added beside the pool so the run fitted the tool's 2-hour limit (run/laneB.sh.txt,
run/laneC.sh.txt); every moved job's pool log is a MOVED stub, NOT a result.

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
| THE LOCK: `npx tsx tools/engine/lockall.ts --layouts 16 --out lock-e93f25a1a.json`, then `cmp` with ENG-CAM31-b/lock-c8a6ee28d.json (p02) | `lock: wrote 3264 builds of 102 stages`, EXIT 0; `cmp: IDENTICAL` (both sha256 54b9510130557814..., 1,790,896 B); lock-e93f25a1a.json pushed | IDENTICAL, 3264 builds of 102 stages |
| seed lists, gates.yml:127 by its text, shards 1/5..5/5 (plan g12) (p01, p08, p11; c13, c15 in lane C) | all 17 lists PASS, each EXIT 0: 1/5 1-1 (161 seeds, 0 refused), 2-1, 2-6; 2/5 1-5 (150), 1-9, 2-5; 3/5 1-2, 1-6, 2-2, 2-7; 4/5 1-3, 1-7, 2-3, 2-9; 5/5 1-4, 1-8, 2-4 (100 seeds each unless named; 'each clean on both settings') | every list --check PASS |
| unit suite, deploy.yml:38 `--test-shard=k/6`, plain bash, 707 files (706 on c8a6ee28d + cameraWall) (p06, p07, p10, p12; r14, r16 re-run whole after the restart) | 1/6 738/738/0 (holds src/audio/acts.test.ts); 2/6 810/809/0 todo 1 (src/audio/adaptive.test.ts); 3/6 741/740/0 todo 1 (src/audio/assetFetch.test.ts); 4/6 706/705/0 todo 1 (src/audio/composer.test.ts); 5/6 751/751/0 (src/audio/drum.test.ts); 6/6 843/843/0 (src/audio/drumBus.test.ts); every shard cancelled 0, EXIT 0. **TOTAL tests 4589, pass 4586, fail 0, todo 3** (R-165.312's flag placer; 4-3's wall check; the wall check under a boulder) | every shard fail 0 |
| the CI tool line, gates.yml:157 by its text (49 files, each `git cat-file -e` present) (p09) | tests 466, pass 465, fail 0, cancelled 0, skipped 0, todo 1. The job file also held gates.yml:177 (tierBots), because the grep matched both lines; that ran tierBots a second time (9/9/0) and its EXIT 0 is the job's exit, so :157's verdict is its counts | 466/465/0 todo 1 (ENG-CAM31-b/ci-tool-line.txt): equal |
| `npx tsx tools/engine/paintcheck.ts --part i/3`, i = 0, 1, 2 (CI's 0-based parts; lane B: b17-b19) | 0/3 PASS (2218 builds of 34 stages); 1/3 PASS (2196 builds of 34); 2/3 PASS (1928 builds of 34); each EXIT 0 | PASS each |
| `npx tsx --test src/game/gen2/graph.test.ts` alone (lane B: b20) | tests 14, pass 14, fail 0, EXIT 0 | 14/14 (ENG-CAM31-b/graph-a97f181a7.txt) |
| kbdcheck (g11), seed-shard plan (g12), tipwalk --layouts 4 (g13), storyTipScan --check (g14), teachFirstScan --check --seeds 20 (g15), registrycheck (g16), tierBots (g17), buildcheck (g18, then y1-y4 alone) | kbdcheck PASS; plan 5 shards; tipwalk PASS; storyTipScan 0 dropped over 17 listed stages (158 lines); teachFirstScan 0 misses over 680 rolls of 17 stages; registrycheck PASS (17 stages, 17 lists); tierBots 9/9/0; each EXIT 0. buildcheck under load (g18): FAIL, normal p95 177 ms > 150 (load ~8 on 4 CPUs: not a reading of the code). ALONE (pgrep empty): batch normal p50 56 / p95 117 / max 122 ms, easy 39 / 59 / 63 (y1); base c8a6ee28d normal 54 / 122 / 123, easy 47 / 66 / 89 (y2: 2 processes at its start, y1's vite closing); clean pair 2: batch normal 47 / 92 / 118, easy 45 / 61 / 62 (y3); base normal 56 / 127 / 129, easy 49 / 71 / 72 (y4); all PASS, EXIT 0 | PASS each; tierBots 9/9 (commit a8e8b8bdc, ENG-MERGE31-a on the base line) |
| `node tools/perf/drawcheck.mjs` ALONE (x; pgrep 0 at start; x0 was cut by the second restart, NOT a result) | PASS, 44 of 44 scenario lines (22 scenarios x upright and sideways), 0 breaches, EXIT 0 (836 s); 1-4 worst note shrunkOver2_5x 4.00 upright, 9.00 sideways (fails over 32) | PASS (ENG-CAM31-b/drawcheck.txt: 44/44, 1-4 4.00 / 9.22) |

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

- gates.md's `grep -n 'tsx --test tools/' .github/workflows/gates.yml` now matches TWO lines (:157, the CI tool line, and :177,
  tierBots), so a job built from the grep runs both and its EXIT is the last one's. Take the line with the file list (49 files) and
  check it by `sed -n <N>p` before the run. (Proposed: gates.md names the grep as `grep -n 'tsx --test tools/engine/library'`.)
- The container restarted twice in one evening (no warning; disk kept, processes lost). One long chain of steps loses whatever is
  mid-run; the logs on disk and the per-step EXIT lines made the re-run exact (only the cut steps, each whole). A landing box keeps every
  step its own log with an EXIT line and pushes after each step, so a restart costs one step, not the run.
- The run's 2-hour tool limit is a real budget for a full gate set on 4 CPUs: unit shards took 10-77 minutes each under load; moving
  queue tails to side lanes (and drawcheck to its own task) kept every run inside it.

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

## Landed

8:08 PM ET Wed 12-02: t-eng-w3 = 1451a3bfa9ccecaabf4ffdb9db677588fe796d73, a fast-forward from c8a6ee28d (origin/t-eng-w3 re-fetched as c8a6ee28d15b just before; `git push origin t-batch-1202:t-eng-w3`, no force; `git ls-remote` shows both t-eng-w3 and t-batch-1202 at 1451a3bfa). The lead has the landing message with every count line. This commit (the landed hash, on t-batch-1202 only) is the last of this box. Scratch worktree removed after.
