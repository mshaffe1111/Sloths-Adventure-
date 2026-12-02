# ENG-CAM31-b: gates-only tail for R-165.669 (the camera at a tower wall)

Stamped 5:05 PM ET Wed 12-02. Candidate t-eng-cam31 a97f181a7 (the fix is 242afe7a6); base t-eng-w3 c8a6ee28d. Branch t-eng-cam31-b.
No code changed in this box.

## EXACT NEXT STEP

NOTHING LEFT FOR A TAIL. All four jobs are done on the frozen candidate a97f181a7 and every count is green against its expected N:
the lock is byte-identical to its base c8a6ee28d (cmp EXIT 0); graph.test 14/14; D168 text-readers 224/224 with hurtFloor first at its
real path (16/16; ENG-CAM31-a's 208 never ran it: job note 3); cameraWall 3/3; the CI tool line 466/465/0 todo 1 (= the base); drawcheck
PASS alone. For the lead: (a) land a97f181a7 on t-eng-w3 in the 6 PM batch as ruled; the full gate set still runs once on that
integration head before any link or PR (law 5); (b) rule on the two method edits proposed below (a per-file `git cat-file -e` guard on
every test list; hurtFloor's full path and count in gates.md's D168 section). drawcheck took 899 s alone here, not the ~6 min the
brief and gates list say: size its box from that. The two scratch worktrees were removed after the runs.

## Counts (each with its expected N; logs are .txt in this folder, each ending 'EXIT n')

| job | check | result | expected |
|---|---|---|---|
| 1 | THE LOCK: `npx tsx tools/engine/lockall.ts --layouts 16 --out <file>` in two worktrees (c8a6ee28d, a97f181a7), npm install in each as CI does, run side by side; then `cmp` (`lock-compare.txt`, `lock-c8a6ee28d.txt`, `lock-a97f181a7.txt`, both JSONs pushed and in ls-files) | each `lock: wrote 3264 builds of 102 stages` EXIT 0; `cmp` EXIT 0; both sha256 54b9510130557814dcac8626bc2fd84039ea4b8c8d56335dd466bfb10f9693b2, 1,790,896 bytes; 0 of 66,745 parts differ; 0 error builds | IDENTICAL (a camera change moves no piece); 3264 = 102 stages x 2 settings x 16 layouts |
| 2 | `npx tsx --test src/game/gen2/graph.test.ts` alone on a97f181a7 (`graph-a97f181a7.txt`) | tests 14, pass 14, fail 0, EXIT 0 (379 s) | 14 (the file holds 14 tests) |
| 3 | D168 text-readers on a97f181a7, each file alone: hurtFloor.test.ts FIRST, then the 14 by gates.md's grep, then cameraWall.test.ts (`d168-text-readers.txt`) | hurtFloor 16/16/0 EXIT 0; the 14: 205/205/0, every file EXIT 0; cameraWall 3/3/0 EXIT 0; TOTAL 224/224/0 | 224 by the file list (16 + 205 + 3). NOT the brief's 208: see job note 3 |
| 4a | The CI tool line, `gates.yml:157` on a97f181a7 (found by `grep -n 'tsx --test tools/'`; 49 files), run as written (`ci-tool-line.txt`) | tests 466, pass 465, fail 0, cancelled 0, skipped 0, todo 1, EXIT 0 (531 s) | 466/465/0 todo 1, the same as c8a6ee28d (ENG-MERGE31-a, its head commit); the todo is chasebots' open 'CHILD reaches the fork' line |
| 4b | `node tools/perf/drawcheck.mjs` ALONE (nothing else running: pgrep empty) on a97f181a7 (`drawcheck.txt`) | PASS, 44 of 44 scenario lines (22 scenarios x upright and sideways: ctest-mix14, 1-4, 2-6, 3-3, 4-1, 7-3, 8-4, 1-1..1-3, 1-5..1-9, 2-1..2-5, 2-7, 2-9), 0 breaches, EXIT 0 (899 s); 1-4, the shipped tower, passes both ways (worst note shrunkOver2_5x 4.00 port / 9.22 land, fails over 32) | PASS, EXIT 0 |

## Job notes

1. **The lock** (the lead's direct proof against the fix's own base, replacing ENG-CAM31-a's run against lockall-main-0.9.6.json):
   byte-identical. No stage's layout, size, spawn, goal, gen2 or proto part moved on any of 102 stages x both settings x 16 layouts.
   No re-pin, nothing to send as a FAIL. lockall.ts, stageGenerator.ts, package.json and package-lock.json are unchanged between the two
   commits (`git diff --stat c8a6ee28d a97f181a7` on them is empty); the fix's code diff is cameraFollow.ts, engine.ts (updateCamera's x
   clamp), cameraWall.test.ts and tools/engine/runs/camwall.mjs.
2. **graph.test** (stopped unfinished by ENG-CAM31-a): 14/14 alone. With ENG-CAM31-a's 19 files, all 20 camera/tower files are green on
   the fix.
3. **D168: ENG-CAM31-a's 208 never ran hurtFloor.test.** Its log's file line (ENG-CAM31-a/logs/d168-text-readers.txt:1) names
   `src/game/hurtFloor.test.ts`; that path is in no tree (a97f181a7, c8a6ee28d, b30810caf and the lead branch all hold
   `src/game/gen2/hurtFloor.test.ts`; `git ls-tree` on each). Its 208 is the 14 grep files' 205 + cameraWall's 3: hurtFloor's 16 tests
   were missing. The '205, first run of the same 15 files, b30810caf' it was checked against is exactly the 14 grep files' total here
   (205), so by its count it cannot hold hurtFloor's 16 either (inferred from the count; that run's log was not opened). Here hurtFloor ran
   FIRST at its real path, alone: 16/16. So the expected count for this set is 224, not 208.
4. **The CI tool line by its command**: the brief's 'line 100' is the lead branch's gates.yml numbering (21 files there); on the candidate
   the line is :157 (49 files), found by `grep -n 'tsx --test tools/' .github/workflows/gates.yml` as gates.md says. All 21 of the lead
   branch's files are in the candidate's line (checked file by file), and all 49 files exist on the tree (`git cat-file -e`). It ran
   beside the two lock runs (the brief's jobs 2-4 'while it runs'); drawcheck ran only after all of them ended.
5. Trees: jobs 2-4 ran in the main checkout on branch t-eng-cam31-b, whose code is a97f181a7's (the commits after it add only files under
   reference/qa-reports/ENG-CAM31-b; `git diff --stat a97f181a7 HEAD`). The D168 log names a97f181a7; the CI and drawcheck logs name the
   branch head at their start (1996c7bd7, 1acbe1c3b), the same code. package-lock.json was restored after each of the three installs.

## Polish check

No screen change in this box: it changed no code and shot no stills. The camera's look (64 px past a tower wall) was judged by the lead on
ENG-CAM31-a's 8 BEFORE/AFTER stills; drawcheck's verdict above is the only draw-side number this box adds.

## Learned

- An expected count is only as good as the run it came from: ENG-CAM31-a's '208 = 205 + 3' was checked against an earlier run with the
  same wrong path, so both agreed and both missed hurtFloor. A file list is checked with `git cat-file -e HEAD:<path>` for EVERY file
  before the run, not only guarded for emptiness; one missing path is a red, never a smaller total. (Proposed below.)
- A lock proof against the fix's own base needs no saved file and no --check: two --out runs side by side in two worktrees and a `cmp`
  took 10 minutes of wall time on 4 CPUs (both runs about 10 min together), and an identical file is a stronger answer than a per-stage
  diff list.
- The brief's 'gates.yml line 100' was the lead branch's numbering (gates.md's own PROOF31-b example); the candidate's line is :157.
  Citing by the command text found it at once.

## Method used

reference/methods/gates.md (the last seven sections, read from the lead branch ccr-44890de1-9ymp4v): the D168 set by its grep plus
hurtFloor, the CI line cited by its command (grep on the tree under test), file lists guarded and counted first, every total against its
expected N, logs as .txt checked with ls-files, a run over 20 minutes in the background with its log streaming.

## Lessons applied

D167 (a 'same' claim checked on both revs: `cmp` exit and both sha256 printed, both files present and the same size, the counts of
builds and parts compared, not silence); D159 (the lock base named by hash: c8a6ee28d, the head the fix sits on); D153 (no --check
against a missing file: two --out files and cmp); ENG-BOTS31-h (every total beside its expected N; the D168 mismatch was chased, not
passed); ENG-THORN-g (every list guarded and counted on the log's first line); PROOF31-b (CI line by command text); PROOF31-c/d (logs as
.txt, ls-files after each push); D122/D123 (no timeout on a run: background with long limits; never more than the brief's runs at once;
drawcheck alone); D115 (the worktrees were never edited while their runs read them); D57 (ReadNotifications at each push); D30 (times
from `TZ=America/New_York date` in the same command).

## Method update

- gates.md, 'A file list is guarded before a run': add, after the EMPTY LIST guard: `for f in $F; do git cat-file -e HEAD:$f || { echo
  "MISSING $f"; exit 1; }; done` (12-02, ENG-CAM31-b: a list naming src/game/hurtFloor.test.ts, a path in no tree, ran 14 of 15 files and
  its 208 became the 'expected' count). And in 'D168 sets miss tests...': write hurtFloor's path in full,
  `src/game/gen2/hurtFloor.test.ts`, and its count (16 on a97f181a7), so the set's total names it.
- For a camera-only or draw-only change, 'the lock vs its own base' is two `--out` runs in worktrees and a `cmp`; it could be the
  standard form in engine briefs when no saved base lock exists.
