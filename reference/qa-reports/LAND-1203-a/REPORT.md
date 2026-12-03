# LAND-1203-a: the 12-03 6 PM batch (R-165.680 roadmapcheck/knowncheck + R-165.678 HUD reading floor) onto t-eng-w3

Base t-eng-w3 = 1451a3bfa9ccecaabf4ffdb9db677588fe796d73. Batch branch t-batch-1203, head d9042f542 (the code); later commits add only
files under reference/qa-reports/LAND-1203-a/.

## EXACT NEXT STEP

(stamped 2:37 PM ET Thu 12-03, the box line)

NOT LANDED. The full gate run is RUNNING detached in this container (`run/all.sh.txt`, started 2:20:24 PM ET Thu 12-03; progress in the
scratchpad's run/progress.txt, each step's log in logs/ ending 'EXIT n'). Phase 1 is finished: tsc EXIT 0, deploy build EXIT 0, drawcheck
ALONE PASS 44/44, buildcheck base 1451a3bfa ALONE PASS, but **buildcheck on the batch (y1) FAIL, normal p95 161 ms > 150**. That y1 was NOT
alone: my own `git commit` + `git push` of the drawcheck log ran during its 8 s (commit f68946059, the log's tree line), with the load
average at 2.44 just after drawcheck. So y1 is NOT a result in either direction; the batch changes no build-path file (hud.css, seeThrough.ts,
tools only). `run/ypair.sh.txt` (launched, detached) waits for ALL DONE and the stills, then for no tool process AND a 1-minute load
under 0.5, and runs two clean pairs: y3 batch, y4 base, y5 batch, y6 base. While `ALONE-NOW` exists in the scratchpad run/ folder, NO git
command runs. Phase 2 (lane A beside the 3-worker pool) and the R-165.678 stills (`run/stills.sh.txt`, `hudPin.mjs`) started at 2:36:30 PM.

Next box, in order: (1) read progress.txt; each log as it ends against the expected column below; push logs between runs (never while
ALONE-NOW exists). (2) The stills: open each in stills/ upright and sideways, read its dump (logs/h-*.txt): Pokey over the target, the
target piece carries vh-see and computed opacity 0.62 (not 0.3); a still whose dump disagrees is thrown out. (3) y3-y6: the batch PASSes
alone on both clean pairs, or the red goes to the lead with both trees' numbers. (4) LAND only if every row is green: `git fetch origin
t-eng-w3`; if it is still 1451a3bfa, `git push origin t-batch-1203:t-eng-w3` (fast-forward, never force); message '@parent' the landed hash
with every count line. A run a restart cuts is marked CUT, NOT a result, and re-run whole.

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
| drawcheck ALONE (x) | PASS 44/44 (LAND-1202-a/logs/x-drawcheck-alone.txt); the batch draws nothing new on the canvas | **PASS, 44 of 44 lines (22 scenarios x upright and sideways), 0 breaches, EXIT 0 (923 s)**; pgrep 0 at start; 1-4 note shrunkOver2_5x 4.00 upright, 9.13 sideways (base 4.00 / 9.00; fails over 32) |
| buildcheck ALONE, batch (y1) then base 1451a3bfa (y2) | PASS each (LAND-1202-a y1-y4: batch normal p95 117 / 92, base 122 / 127 ms) | y1 batch **FAIL** normal p50 53 / p95 161 / max 163 ms, easy 55 / 91 / 108, EXIT 1: **NOT ALONE** (my git commit+push ran beside it; load 2.44 at start): not a result. y2 base PASS normal 66 / 124 / 141, easy 42 / 56 / 59, EXIT 0 (load 1.72). Two clean pairs y3-y6 queued (ypair.sh) |
| artcheck, chunkcheck, knowncheck, generality (74 files, 26 literals), coverage (18 stages, 31 pieces, 5 gaps) | PASS each (g02-g07) | **PASS each, EXIT 0**: artcheck PASS; chunkcheck PASS; knowncheck PASS; generality 74 engine files, 26 literals, 26 known; coverage 18 built stages, 31 pieces, 5 known gaps (270 s) |
| roadmapcheck (g08) | **PASS** now (the base's 38 false lines are what item 1 fixes; g08c on c8a6ee28d) | **PASS, EXIT 0** (15 s) on full history (shallow: false): read whole, 0 'no merge commit' lines, 'roadmap: 507 open, 62 done', no read failure printed |
| timecheck (g09) | PASS (stamp count grows by the batch's own commits) | **PASS, EXIT 0**: 923 commits, 66 files, 170 stamps (base g09b: 854, 63, 166). 923 = `git rev-list --count d64312fb2..e93f25a1a` 852 + 71 since (LAND-1202-a's own commits, rmchk 7, hud31 5, 2 merges, this box's); +3 files = the ENG-RMCHK-a, ENG-HUD31-a and LAND-1203-a REPORTs |
| clipcheck (g10) | PASS, 83 known (g10; ENG-HUD31-a's own clipcheck on the fix: PASS 83 known) | **PASS (83 known), EXIT 0** (747 s under load); its 6 planted never-opening screens FAILED as they must (the base log has the same 6) |
| kbdcheck, seed plan, tipwalk, storyTipScan, teachFirstScan, registrycheck, tierBots | as g11-g17 (tierBots 9/9/0) | kbdcheck **PASS**, EXIT 0 (156 s; it rewrote no tracked file: `git status` clean outside LAND-1203-a); seed plan 5 shards, the same 17 stages per shard as g12 (`diff`-equal by eye: 3/3/4/4/3), EXIT 0; tipwalk **PASS**, EXIT 0, its output IDENTICAL to g13's (`diff` empty); storyTipScan **PASS** (0 dropped over 17 stages, 158 lines), EXIT 0, output IDENTICAL to g14; teachFirstScan **PASS** (0 misses over 680 rolls of 17 stages), EXIT 0, output IDENTICAL to g15; registrycheck **PASS** (17 stages, 17 lists), EXIT 0, output equal to g16 but for its seconds (54 vs 107); tierBots **9/9/0, EXIT 0** (= g17) |
| the lock + cmp (p01) | 3264 builds of 102 stages; IDENTICAL to origin/t-batch-1202:reference/qa-reports/LAND-1202-a/lock-e93f25a1a.json | **`lock: wrote 3264 builds of 102 stages`, EXIT 0; `cmp: IDENTICAL`** (both 1,790,896 B, sha256 54b9510130557814...); lock-d9042f542.json pushed (1627 s under load) |
| unit suite, 6 shards | 707 files (no new suite file); 4589 + 1 (seeThrough 3 -> 4) = **4590 tests, 4587 pass, 0 fail, todo 3**; per shard as LAND-1202-a p06,p07,p10,p12,r14,r16 (one shard +1: the one holding seeThrough.test.ts) | 'suite files: 707' printed first. 2/6 (holds src/audio/adaptive.test.ts: its first test 'calm: every part of the piece plays...' is that file's): **810/809/0, todo 1, cancelled 0, EXIT 0** = base p07 810/809/0 todo 1 (1824 s). 3/6 (holds src/audio/assetFetch.test.ts by its first test, AND src/components/hud/seeThrough.test.ts: suite file 39, (39-1)%6+1 = 3): **742/741/0, todo 1, cancelled 0, EXIT 0** = base p10 741/740/0 todo 1 **+1**: the batch's new test 'ok 75 - the hearts and the lives badge never fade past reading ... (R-165.678)' (log line 451) (700 s). 4/6 (holds src/audio/composer.test.ts by its first test): **706/705/0, todo 1, cancelled 0, EXIT 0** = base p12 706/705/0 todo 1 (413 s). 1/6 (holds src/audio/acts.test.ts by its first test): **738/738/0, todo 0, cancelled 0, EXIT 0** = base p06 738/738/0 (3462 s). 5/6 (holds src/audio/drum.test.ts by its first test): **751/751/0, todo 0, cancelled 0, EXIT 0** = base r14 751/751/0 (1217 s). 6/6 (holds src/audio/drumBus.test.ts by its first test): **843/843/0, todo 0, cancelled 0, EXIT 0** = base r16 843/843/0 (1351 s). **TOTAL tests 4590, pass 4587, fail 0, todo 3** = the expected count exactly (base 4589 + the one R-165.678 test) |
| seed lists 1/5..5/5 | 17 lists PASS (LAND-1202-a p08, c15, p01, c13, p11) | 1/5 **PASS**, EXIT 0: 1-1 (161 seeds), 2-1 (100), 2-6 (100), each clean on both settings = base p08 (831 s); 2/5 **PASS**, EXIT 0: 1-5 (150), 1-9 (100), 2-5 (100) = base c15 (633 s); 4/5 **PASS**, EXIT 0: 1-3, 1-7, 2-3, 2-9 (100 each) = base c13 (398 s); 3/5 **PASS**, EXIT 0: 1-2, 1-6, 2-2, 2-7 (100 each) = base p01 (1421 s); 5/5 **PASS**, EXIT 0: 1-4, 1-8, 2-4 (100 each) = base p11 (939 s). **All 17 lists PASS** |
| paintcheck 0/3, 1/3, 2/3 | PASS: 2218, 2196, 1928 builds (LAND-1202-a b17-b19) | 0/3 **PASS** (2218 builds of 34 stages, 170 known ids), EXIT 0, output IDENTICAL to b17 (`diff` empty; 410 s); 1/3 **PASS** (2196 builds of 34 stages, 107 known ids), EXIT 0, output IDENTICAL to b18 (653 s); 2/3 **PASS** (1928 builds of 34 stages, 106 known ids), EXIT 0, output IDENTICAL to b19 (674 s) |
| the CI tool line (gates.yml:157 only) | 466 + 2 + 3 = **471 tests, 470 pass, 0 fail, todo 1** (LAND-1202-a p09: 466/465/0 todo 1) | **471 tests, 470 pass, 0 fail, cancelled 0, skipped 0, todo 1, EXIT 0** = expected exactly; 51 files, each `git cat-file -e` present; :157 checked to be the line that starts with library.test.ts (tierBots not run a second time) (594 s) |
| D168 text-readers | 224/224 (LAND-1202-a p03; the batch touches no gen2/engine file and adds no text-reader) | **TOTAL tests 224, pass 224, fail 0**, every file EXIT 0: the same 16 files (hurtFloor first, 14 by the grep, cameraWall) with the same per-file counts as p03 (`diff` after normalising the count format) |
| named: seeThrough.test | **4/4** (3 on the base) | **4/4/0, EXIT 0**: test 4 'the hearts and the lives badge never fade past reading ... (R-165.678)' ok |
| named: roadmapcheck.test, knowncheck.test alone | 2/2, 3/3 | **2/2/0 and 3/3/0, each EXIT 0**: (a) >1 MiB of subjects still finds its merged PR; (b) a failed git read FAILs by name; knowncheck control, new list, failed read |
| named: towerBedEnds, cameraWall, graph | 13, 3, 14 (LAND-1202-a p04, p05, b20) | towerBedEnds **13/13/0**, cameraWall **3/3/0**, each EXIT 0; graph running |

## R-165.678's owed stills (BUILT page, fresh loads)

Tool `hudPin.mjs` (built from ENG-HUD31-a/shots31hud.mjs): a development build of the batch (ENG-HUD31-a's recipe: `NODE_ENV=development
BASE_PATH=/Sloths-Adventure-/ npx vite build --mode development`, into the scratchpad; logs/h0-devbuild.txt EXIT 0), one fresh load per still,
Pokey pinned and steered from the live camera until his screen box overlaps the target (the hearts, then the lives badge), then ONE
evaluate dumps every `[data-hud-fade]` piece's class and computed opacity. Shots: 3-1 layout 3 and 1-1 layout 0, sideways and upright.

- (a) 3-1 layout 3, Normal, SIDEWAYS, under the hearts (stills/3-1-L3-side-heart.jpg, corner x3: stills/3-1-L3-side-heart-corner-x3.png;
  logs/h-3-1-L3-side-heart.txt): cam 0,0 (clamped at the stage's corner), Pokey's screen box 9,7-41,41 over hearts 1 and 2. Dump, same
  evaluate: hearts 1 and 2 `vh-hang vh-heart vh-see` **opacity 0.62**; hearts 3-5 `vh-heart` 1; badge `vh-medal-wrap` 1 (nothing under
  it); goal counter 1; menu 1; page errors 0. Pixels: the two faded hearts' red reads 128 and 124 against 207, 192 and 191 for the clear
  three.
- 3-1 SIDEWAYS under the badge (stills/3-1-L3-side-medal.jpg, corner x2 -medal-corner-x2.png; logs/h-3-1-L3-side-medal.txt): Pokey's box
  46,49-78,84 over the badge 26,47-98,86: `vh-hang vh-medal-wrap vh-see` **opacity 0.62**; every heart 1 (his box is under them).
- 3-1 UPRIGHT under the hearts (h-3-1-L3-up-heart): hearts 1, 2 and the badge `vh-see` **0.62** (his box overlaps all three). Under the
  badge (h-3-1-L3-up-medal, corner x2): heart 2 and the badge `vh-see` **0.62**. Page errors 0 in all four; each EXIT 0.
- (b) the other world, 1-1 layout 0 (roll 791759), Normal, SIDEWAYS under the hearts (stills/1-1-L0-side-heart.jpg, corner x2
  -corner-x2.png; logs/h-1-1-L0-side-heart.txt): cam 0,0, Pokey's box 9,7-41,41; hearts 1 and 2 `vh-see` **opacity 0.62**, the rest 1;
  page errors 0, EXIT 0. The 1-1 badge and upright shots were running at the box line (logs/h-1-1-*.txt).

## Polish check

- stills/3-1-L3-side-heart.jpg, looked at as Matt will see it on a phone held sideways: the two hearts over Pokey are dimmed but still read
  as hearts at a glance (the floor does its job); the three beside them are full. The rough spot, named plainly: this is a STAGED proof
  state. To get Pokey under the hearts, the pin puts him above the canopy at the stage's top-left corner, where the camera stops, so he
  shows only as a cut-off body behind the hearts. No player stands there; the still proves the fade path (needsUnder counts him) and the
  0.62 floor, not a moment of play.
- stills/3-1-L3-side-medal.jpg (corner x2), sideways: Pokey stands whole behind the badge; the badge is dimmed and its "x3" still reads at
  a glance. Named, NOT this batch's change: his painted head reaches above his body box, so the second heart covers his face at full
  opacity (the fade judges the box needsUnder is given, p.width x p.height; the sprite is taller). For the lead to rule whether it is a
  defect (R-number) or by design.
- stills/3-1-L3-up-medal-corner-x2.png, upright: the faded badge reads; Pokey behind it reads. Named: the badge's DOM box starts at x -10
  upright (the plank's left end at the screen's edge); the batch moves no layout (hud.css adds only the two opacity floors; clipcheck runs
  in lane A), so this is the base's upright layout, to be compared with a base still if the lead asks.
- stills/1-1-L0-side-heart-corner-x2.png, sideways on the bright jungle: the two faded hearts read clearly as hearts; the badge and the
  other hearts are full. Staged the same way as 3-1 (Pokey above the canopy at the corner, part of his body behind the hearts).
- The other four, one tile each (stills/four-corners-31upHeart-11sideMedal-11upHeart-11upMedal.png, the HUD corner of each full still):
  3-1 upright under the hearts: hearts 1-2 and the badge dimmed, all read; 1-1 sideways under the badge: the badge dimmed with Pokey whole
  behind it, its "x3" reads, the hearts full; 1-1 upright under the hearts (pink sky): hearts 1-2 and the badge dimmed and readable; 1-1
  upright under the badge: the badge dimmed, its "x3" reads on the pink sky at lower contrast but at a glance. Dumps: every piece over
  Pokey `vh-see` 0.62 (logs/h-1-1-*.txt, h-3-1-L3-up-heart.txt), page errors 0. The two named observations show again here (his painted
  face behind a full heart on 1-1; the upright badge's plank at the left edge); the lead has logged both as their own defects.
- The lead's look (message, before any y3-y6 result): R-165.678 PASSES on 3-1 L3 sideways heart, its x3 corner and the upright badge corner.

## Learned

- An ALONE run is alone only if the member's own commands stay off the machine too: I pushed the drawcheck log the second drawcheck ended,
  and git's commit and push (on a just-unshallowed 9000-commit history) ran inside buildcheck's 8-second window; y1 read p95 161 ms. A
  timing gate's script now writes a marker file while it runs (ypair.sh: ALONE-NOW) and waits for the 1-minute load under 0.5, not only
  for an empty pgrep; the member runs no git while the marker exists. (Proposed for gates.md, under 'buildcheck ALONE'.)
- `git fetch --unshallow origin` fetches every branch and tag (it ran about 6 minutes beside drawcheck's start); a landing box needs only the
  history: `git fetch --unshallow origin t-eng-w3` is lighter. It must still finish before roadmapcheck and timecheck (lane A waits on it).

## Method used

reference/methods/gates.md (the lead branch's copy): 'Cite a CI line by its command' (the CI tool line read from gates.yml:157 by its text,
checked to start with its first file before the run, its 51 files each `git cat-file -e`; the suite glob in plain bash), the D168 set with
hurtFloor first and its guard, 'Every total is checked against the expected count' (each row names its base file), 'A pushed log is a .txt',
'An expected count names its base file' (the lock `cmp` against LAND-1202-a's pushed lock-e93f25a1a.json), 'A proof still comes from the
built page' (a development build, fresh loads, the build's hash in each log's tree line). LAND-1202-a's run scripts were reused, with the
alone-runs moved FIRST as the brief asks.

## Lessons applied

D59/D122/D123 (the whole run detached, so no tool time limit can cut it), D57/D87 (ReadNotifications at each push), D93 (every row carries
its verdict word), D94 (the buildcheck base is the integration base 1451a3bfa, in a worktree), D106/D109 (no clock times in messages to the
lead), D30/D158 (the stamp pasted from `date`), D153/D167 (the lock compares two real files; paths checked with `git cat-file -e`), D168
(text-readers), CI #120 (stills from the built page), LAND-1202-a's Learned (`--unshallow` first; full hashes checked with `^{commit}`; the
CI tool line by its text so tierBots is not run twice), law 22 (the y1 red is reported and re-run clean, not loosened).

## Method update (proposed; the lead decides)

- gates.md, under buildcheck ALONE: a timing run is alone only if the member runs nothing beside it either (no git, no file copies): the
  run's script writes a marker file while it runs and waits for the 1-minute load under 0.5 as well as an empty pgrep (ypair.sh). Proof:
  y1 here, p95 161 ms with my push beside it; y2 a minute later, 124 ms.
