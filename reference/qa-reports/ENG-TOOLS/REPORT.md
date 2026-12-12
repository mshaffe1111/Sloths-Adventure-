# ENG-TOOLS job 1: tools/team/accept.ts, the lead's accept check for a lane's head

Base db2b3351a66747d12f98b99d6ea5dae50279aa42 (main). Branch t-eng-accept. Opus 5.5, high. Start 3:16 PM ET. Code head
(c11359dff2374529fd1335ac58b8d9a6dfee60bd), report 3:27 PM ET (date). Budget 40 min.

## What changed
- `tools/team/accept.ts` (new). `npx tsx tools/team/accept.ts <lane-branch> <hash> [--lane NAME] [--kind level|engine] [--base <hash>]`:
  fetches the branch, reads `reference/qa-reports/<LANE>/` at its tip (t-eng-fall -> ENG-FALL; ENG-* = engine, DIRECT-*/LEVEL-* = level),
  keeps only logs whose FIRST line names the code hash (any 7+ hex prefix of it), and exits 1 unless:
  - LEVEL: the newest `# unit <hash>` log lists (`# file` lines) EVERY file of deploy.yml's test step at that hash (its globs, expanded as
    CI's bash does: `**` is one folder) and ends green;
  - ENGINE: the newest `# touched <hash> base <base>` log lists every file touched.ts names for base..hash and ends green, AND a lock log
    naming the hash has its `lock: N/M stages unchanged` line;
  - always: the hash is on the branch tip, and nothing outside reference/ changed after it (else no log at that hash covers the tip).
  "Ends green" (`ending()`): every top-level `# fail N` is 0, the last within the last 12 lines, `# tests` > 0, no cancelled, `EXIT 0` if
  an EXIT line. Prints ONE line: PASS/FAIL, and per part the log it read with its counts (or the RED reason).
  `--list unit` / `--list touched <base>` print the exact file list a log must cover (so the lane runs what the check holds it to).
- `tools/team/touched.ts`: the logic moved into an exported `touchedTests(base, head, cwd)` that reads the HEAD COMMIT's tree and files
  (`git ls-tree` + `git cat-file --batch`), not the working tree; the header prints the resolved head hash, not the word HEAD. Same list as
  before: on 0a859a10..db2b3351 old and new print the same 406 files (only the header's `HEAD` -> hash differs).
- `tools/team/accept.test.ts` (new): a throwaway repo with a planted lane. GREEN: a whole-suite level log; an engine touched log + lock log;
  a short hash; the brief's base. Planted RED: a log ending `# fail 1` (both kinds), a log for another hash (unit, touched, lock), a missing
  log (unit, lock), a partial suite (the 12-11 miss: one suite file not listed), a touched log missing touched.ts's file, a base other than
  the brief's, code after the hash, a hash not on the branch; `ending()` on EXIT 1, `# tests 0`, an unfinished run, a second summary failing.
- `tools/engine/rolled.units.json`: accept.test.ts is a rolled unit (0.1 min), so CI runs it (ciTests.test.ts holds every test file to a workflow).
- `reference/methods/gates.md`: "Accepting a lane's head", three lines (what it checks, how to write the logs).

## Proof (logs in `reference/qa-reports/ENG-TOOLS/logs/`)
| bar item | counts line | log |
|---|---|---|
| accept.test.ts (GREEN + planted REDs), ciTests.test.ts, rolledplan.test.ts | `# tests 14 # pass 14 # fail 0` EXIT 0 | tests-c11359dff.txt |
| tsc | `npx tsc --noEmit -p .` exit 0 | inline |
| generalitycheck / knowncheck | `generality check: 97 engine files (309 exempt under the engine folders), 26 literals, 26 known` PASS; knowncheck PASS | inline |
| the touched set, written as the check asks (`--list touched db2b3351a`: 1 file) | `# tests 4 # pass 4 # fail 0` EXIT 0 | touched-c11359dff....txt |
| lock vs base db2b3351a, `--layouts 4`, both settings (a tools-only change) | `lock: 102/102 stages unchanged` EXIT 0 | lock4-c11359dff....txt, lock4-base-db2b3351a.txt |
| accept.ts on ITS OWN head, pushed (`t-eng-accept c11359dff --lane ENG-TOOLS --base db2b3351a`) | `accept: PASS ENG-TOOLS engine head c11359dff: touched logs/touched-c11359dff2374529fd1335ac58b8d9a6dfee60bd.txt (1 files, # tests 4 # pass 4 # fail 0); lock logs/lock4-c11359dff2374529fd1335ac58b8d9a6dfee60bd.txt (lock: 102/102 stages unchanged)` EXIT 0 | inline |
| accept.ts on t-eng-fall today (real lane, old-format logs) | `8ee4c43f5`: FAIL, "the branch tip changes code after 8ee4c43f5 ... tools/engine/fallValidate.ts, tools/engine/fallWalk.ts"; `80045379f`: FAIL, no touched log, no lock log naming it | inline |

## Found, not mine
- ENG-FALL's report calls 8ee4c43f5 its "final code head", but later commits change tools/engine/fallValidate.ts and fallWalk.ts (tools,
  not game code). accept.ts counts tools as code (a lane's tools are what its logs ran). Job 2's final head gets its own logs anyway.
- Existing lanes' logs do not yet name the hash on line 1 or list `# file` lines: every head written before today FAILS accept.ts until its
  lane writes logs the gates.md way. That is intended (the 12-11 miss was a log that did not say what it covered).

## Learned
- A TAP summary does not say which files ran; "whole suite" can only be checked if the log declares its file list, so the check gives the
  lane the list (`--list`) and holds the log to it.

Hours and cost: 3:16 PM to 3:27 PM ET (date), about 15 min against 40. Cost: get_session gives no cost field; the lead reads it from its view.

## Follow-up (the lead, 12-12 3:43 PM: find the lane folder without --lane)
- `accept.ts laneFor()`: the branch's own name when `reference/qa-reports/<NAME>/` exists at the tip; else the ONE qa-reports folder the
  branch's own commits (not on origin/main) wrote; else FAIL asking for `--lane`. A 5th test (branch-name folder wins; one folder found;
  two folders: no guess). gates.md line 1 says so. Code head 3dcdb028e00c393e7efb2d0f9d3771b3e166dff3.
- Proof: accept.test.ts `# tests 5 # pass 5 # fail 0`; tsc 0; touched log `touched-3dcdb028e...txt` (1 file, # fail 0, EXIT 0); lock
  `lock4-3dcdb028e...txt` `lock: 102/102 stages unchanged` EXIT 0; `npx tsx tools/team/accept.ts t-eng-accept 3dcdb028e...` with NO flag: `accept: PASS ENG-TOOLS engine head 3dcdb028e: touched logs/touched-3dcdb028e...txt (1 files, # tests 5 # pass 5 # fail 0); lock logs/lock4-3dcdb028e...txt (lock: 102/102 stages unchanged)` EXIT 0.
