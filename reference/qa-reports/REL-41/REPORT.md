# REL-41: the 0.10.12 candidate (4-1 "Out of the Gorge", World 4's first level on the new maker)

## STOPPED 12:45 AM ET 12-15 (Matt, 12:07 AM: "let's call it a night at 12:45"; the lead's stop order). The 5 h clock paused at 12:45.
**THE EXACT FIRST STEP TO RESUME:** on `release-0.10.12` at the freeze `7b9eff36f` (nothing to merge or rebuild first):
1. Read CI **49468104602** whole (`tools/` has REL-1213's cifetch.sh: `reference/qa-reports/REL-1213/tools/cifetch.sh 49468104602
   reference/qa-reports/REL-41/ci-49468104602`): head_sha, every job's result, each shard's `# tests / # pass / # fail`; then the name
   diff `tools/names.sh` + `tools/namediff.py` against `logs/names-rel1213-e0b7ba89a.txt` (5,574), every added/removed name located.
   **Its `seedlists` jobs run 3-1's list in 4 parts: that is the 3-1 --check killed here.** Green there = 3-1's list is current. Red there
   = rebuild 3-1 ONCE and freeze again, on the lead's word only (his rule tonight: no rebuild or refreeze without it).
2. Then, one at a time in a worktree at 7b9eff36f: `tools/batch-final41.sh <worktree>` then `tools/batch-page41.sh <worktree> 5399`.
   **First change the `DL=` line in both (it is tonight's 12:45 AM stop) to the new day's hard stop.** They skip any step already logged.
   Before them: `seedlist 4-1 --check` and `4-6 --check` (log CANNOT RUN: no list, the lead's ruling) and playerText.test (chain1.sh's tail).
3. PR-BODY.md (REL-1213's shape; first line: 0.10.11 merges first, or this carries 3-9), this report's table, the stills; send the lead.
The clock: M1 11:21 PM, stop 12:45 AM = 1 h 24 min of the 5 h used; 3 h 36 min left.

**Done (each CHECKED, its log in `logs/`):**
- Branch cut from freeze 3 `d0d425734`; M1 (squash de0212a0e) `2ac88b9aa`; M1b (57 files over 1 MiB left out) `7c02ac6b0`; M2 (the
  lead's ruling A) `2372c48dd`, tree == 3083bc201; What's New (the lead's words) = **the freeze `7b9eff36f`, pushed 12:05 AM, CI 49468104602**.
- tsc EXIT 0 after M1, M2 and on the freeze; registrycheck PASS (9 hand-made sheets with 4-1).
- Lock vs e0b7ba89a's own record: **98/102 unchanged, only 1-1, 3-1, 4-6 and 4-1 moved, 3-9 identical**, EXIT 0.
- Quick sight on M2's code: 61 tests, 60 pass, **0 fail**, 1 todo (known); whatsNew.test 4/4.
- seedlist 1-1 --check: **PASS (161 seeds, each clean on both settings)**, no rebuild.
- CI 49468104602 at 12:45 (left alone, the lead's word; `logs/ci-49468104602-at-1245.tsv`): **5 jobs success** (gates/gates, test (3),
  rolledplan, seedplan, slotcheck), 6 running (test 1, 2, 4, 5, 6; drawcheck), 20 queued (the shared runners). No red so far.

**Stopped, and where:**
- **seedlist 3-1 --check**, KILLED at 12:45 after 57 min (started 11:48 PM). Its finish-probe line had printed: "0 of 102 listed seeds
  refused ('no way to the exit'), 720 s"; it had not printed PASS or FAIL: **NOT a pass** (`logs/seedlist-3-1-7b9eff36f-KILLED.txt`).
  CI's seedlists jobs run the same list (step 1 of the resume).

**Not started tonight (would not end by 12:45; the lead's rule):** seedlist 4-1 / 4-6 (CANNOT RUN: no list), playerText.test; castBots 4-1
s1-40 and 1-1, 3-1, 4-6, 3-9 s1-12; validate + world1; sayspage 4-1 (+ all); drawcheck alone; the deploy build + chunkcheck; build:store;
clipcheck; the test page build + smoke; the five page plays; the CI name diff; PR-BODY.md. Each is queued in `tools/` in the brief's order.

## The head
**FROZEN HEAD: `7b9eff36fca7834287baa631a401d35973ad620c`** on `release-0.10.12`, pushed 12:05:00 AM ET 12-15 (from `date`), no [skip ci]
(0 skip words in its message). Every commit after it is report-only, [skip ci]. Its candidate run: **49468104602** (head_sha 7b9eff36f,
CHECKED via the runs API). Main is `db2b3351a` (0.10.10); 0.10.11 (`release-0.10.11` freeze 3 `d0d425734`) is NOT merged, so **0.10.11
merges first, or this release carries 3-9**.

## What is in it (never rebased; each step by hash; `git log d0d425734..7b9eff36f`)
release-0.10.11 FREEZE 3 `d0d425734` (cut 11:20 PM 12-14) ->
- **M1** `2ac88b9aa`: `git merge --squash de0212a0e` (t-direct-41's final code head: 4-1, the World 4 base ae51d398c, ENG-FALL, ENG-CAM39
  12-14 and 14b, ENG-W4 job 1). One parent; clean (engine.ts auto-merged). The brief's diff check `git diff --name-only de0212a0e HEAD --
  . ':!reference'` = EXACTLY job 16's six files (edgeMarker.ts, engine.ts, pangolinArt.ts, puzzlePlay.ts, w39Art.ts, wantThing.test.ts),
  nothing else; five byte-equal to 97199bd24's, engine.ts the same +/- lines (`logs/m1-log.txt`). t-direct-41's tip 2e9d28ded (one 21 KB
  petals-map.png, report only) is NOT in it.
- **M1b** `7c02ac6b0`: 57 files over 1 MiB that M1's tree brought back outside public/ are left out, each named with size and source
  commit in its folder's `STILLS-OFF-MAIN.md`: the 30 ENG-39A/B stills REL-1213 already left out (its notes name exactly these 30), and 27
  new: ENG-41A pics 9, pics-claw 12, logs 2 (lock JSONs); ENG-42A logs 1 (lock JSON); ENG-FALL logs/1212 1 (touched txt); ENG-W4 logs 2
  (lock JSONs). Identity: the candidate == de0212a0e's tree outside job 16, freeze 3's own reports and the 57 + notes: `git diff --quiet`
  EXIT 0; size scan: no file over 1 MiB ADDED outside public/ (`logs/m1b-identity.txt`).
- **M2** `2372c48dd`: t-eng-frond41's own change over its real base, `git diff --binary ae51d398c 243d75e68 | git apply --index --3way`
  (the lead's ruling A, 11:28 PM). `git merge --no-ff 243d75e68` CONFLICTED in 10 files after M1's squash (git's merge base e0b7ba89a, not
  ae51d398c; aborted, `logs/m2-noff-attempt-conflicts.txt`) and would have brought 292 commits carrying 266 MiB of files over 1 MiB. Its
  tree == `git merge-tree --write-tree --merge-base ae51d398c <pre-M2 head> 243d75e68` = `3083bc201` (CHECKED); 13 files, 5754+/77-
  (`logs/m2-delta.txt`).
- **What's New** = the freeze `7b9eff36f`: package.json 0.10.12; the top entry (the lead's words, 11:32 PM): "Out of the gorge":
  'New stage: Out of the Gorge. I climb out of the mist with Dot hanging on my claw.' / "Where a low ledge meets a higher one, I step up.
  I don't slip under it and fall." / 'When I learn a new skill, its sign sits on a carved log and is easy to read.'

## The check table (on the freeze `7b9eff36f` unless named; every log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
| tsc after M1, M2, the freeze | M1 2ac88b9aa, M2 2372c48dd, 7b9eff36f | EXIT 0 each |
| registrycheck (7c02ac6b0 = M1 + M1b) | "PASS (18 stages ...; 9 hand-made levels' sheets: 3-2 ... 3-9, 4-1; 18 lists checked in CI; 172 s)" | EXIT 0 |
| lock vs e0b7ba89a's own record (built here, 3264 builds, EXIT 0) --intended 4-1,1-1,3-1,4-6 | "lock: 98/102 stages unchanged"; 1-1 8 builds (platforms, collectibles, proto.dress); 3-1 19 (platforms, zones, gen2, proto.gen2, vines); 4-6 18 (platforms, proto.catches); 4-1 32 (the new level); 3-9 IDENTICAL; nothing else | EXIT 0 |
| quick sight (252e97067 = M2's code): w4Runtime, stageQuality, climbTime, stageTimeLaid, directLevel41 | "# tests 61 # pass 60 # fail 0 # todo 1" (the todo: the known boulder wall-check); DIRECT-41's three reds (the frond, stageQuality x2) GREEN | EXIT 0 |
| whatsNew.test | "# tests 4 # pass 4 # fail 0" | EXIT 0 |
| seedlist 1-1 --check | "the verdicts refuse 0 of 161 listed seeds"; "PASS (161 seeds, each clean on both settings)" | EXIT 0 |
| seedlist 3-1 --check | finish probe "0 of 102 listed seeds refused"; no verdict line | **KILLED at 12:45 (CUT), not a pass** |
| seedlist 4-1, 4-6 --check | (not run tonight) | CANNOT RUN (no list): the lead's ruling, to log tomorrow |
| CI candidate 49468104602 | at 12:45: 5 success, 6 running, 20 queued | **RUNNING** (left alone) |
| everything in step 6 and 8 | | **NOT RUN** (stopped at 12:45) |

## Owned
- The brief said M2 `--no-ff` by hash; after M1's squash that cannot work (conflicts, and the pictures' history). Caught on the first try,
  aborted, sent to the lead before anything moved; the lead ruled A in 2 minutes.
- My first `bash -c` page-batch launch ran an `rm -rf` of a scratch out folder; the safety check stopped it (nothing removed). The batch
  now writes a new out folder per attempt.
- I froze before 3-1's local seed-list check ended (CI's own 3-1 takes 4 parts of 7-15 min), told the lead at once: candidate.yml cancels
  a run on a new push, so a stale list would only cost a refreeze.
Read: RULES.md, cards/release.md, methods/release.md (steps 0-6b), methods/gates.md, STAGE-RULES.md:84, REL-1213's REPORT.md and PR-BODY.md
(all from the brief's FETCH_HEAD / origin/release-0.10.11).
