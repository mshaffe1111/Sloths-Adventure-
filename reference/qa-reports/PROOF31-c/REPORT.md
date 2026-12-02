# PROOF31-c: the lock vs main, tierBots, every registry seed list on the frozen W3 landing 5245d8535

DONE (12/2 3:54 PM ET). No runs left: the chain PID 719 was stopped after 2-2, before it started 2-3 (the lead's split: PROOF31-d runs 2-3..2-9
on t-proof31-d; it had started 2-3 when this lane was free, so this lane took none of them). Nothing left running in this container.

## EXPECTED (the last freeze, ENG-LINE31 REPORT.md on t-eng-line31)
- lock: 'lock: 89/102 stages unchanged', EXIT 0; moved 1-4, 2-6, 1-8, 2-7, 2-9, 3-1..3-9 but 3-4.
- tierBots: '# tests 9 # pass 9 # fail 0'.
- 17 lists, each 'refuse 0', PASS, EXIT 0: 1-1 161, 1-5 150, the rest 100; 2-8 has none.

## RESULTS
- (1a) main's lock, worktree d64312fb2: 'lock: wrote 3264 builds of 102 stages', EXIT 0 (102 x 16 layouts x 2 settings = 3264).
- (1b) lock check on 5245d8535's tree: 'lock: 89/102 stages unchanged', EXIT 0. Moved (all intended): 1-4 (platforms, collectibles, vines,
  gen2), 2-6 (platforms, collectibles, proto.dress, vines, gen2, proto.decor), 1-8 / 2-7 / 2-9 (gen2 only), 3-1 / 3-2 (zones, proto.hints),
  3-3 / 3-5..3-9 (zones); 3-4 unchanged. SAME 89 and SAME moved set as the last freeze. No other stage moved: no STOP.
- Tree note: each log's HEAD line names a log commit on t-proof31-c; `git diff --stat 5245d8535 HEAD` = only reference/qa-reports/PROOF31-c/.
- (2) tierBots: '# tests 9 # pass 9 # fail 0' (# skipped 0 # todo 0), EXIT 0. Expected 9/9: MATCH.
- (3) registrycheck --lists: 17 lists, EXIT 0: 1-1..1-9, 2-1..2-7, 2-9 (no 2-8): MATCH.
- (3) 1-1: 'the verdicts refuse 0 of 161 listed seeds ' 'PASS (161 seeds, each clean on both settings)', EXIT 0.
- (3) 1-2: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-3: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-4: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-5: 'the verdicts refuse 0 of 150 listed seeds ' 'PASS (150 seeds, each clean on both settings)', EXIT 0.
- (3) 1-6: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-7: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-8: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 1-9: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 2-1: 'the verdicts refuse 0 of 100 listed seeds ' 'PASS (100 seeds, each clean on both settings)', EXIT 0.
- (3) 2-2: 'the verdicts refuse 0 of 100 listed seeds' 'PASS (100 seeds, each clean on both settings)', EXIT 0 (ended as below).

## TOTALS (this lane, on 5245d8535's tree)
- Lock: 89/102 unchanged, EXIT 0, the same moved set as the last freeze. No STOP.
- tierBots: 9/9, EXIT 0.
- Seed lists, this lane's 10 of the 17: 1-1 (161), 1-2..1-4 (100 each), 1-5 (150), 1-6..1-9 (100 each), 2-1, 2-2 (100 each): each
  'refuse 0', PASS, EXIT 0. All MATCH the last freeze. 2-3, 2-4, 2-5, 2-6, 2-7, 2-9 are PROOF31-d's (t-proof31-d).
- No red anywhere in this lane: nothing to classify against 76570794e.

## How 2-2 was ended (so its EXIT line can be trusted)
The chain ran each list as `npx tsx seedlist.ts <s> --check >> log; echo "EXIT $?" >> log`. To stop it before 2-3 without losing 2-2's
exit code, the chain's bash (PID 719) was paused (SIGSTOP) while 2-2 ran as its child 24878. When 2-2 ended, its exit status was read
from the zombie's /proc/24878/stat (wait status 0 -> EXIT 0; the method was first tested on a dummy 'exit 3', which read 768 = 3<<8), the
'EXIT 0' line was written, and PID 719 was killed (SIGKILL). The PASS line above it was printed by seedlist itself. My watcher script
read the process state from the wrong field (the process name '(npm exec tsx to)' holds spaces), so it waited on a zombie; the last step
was done by hand, by PID, with the same reads. No 2-3 log exists on this branch.

## Polish check
No screen or art changed in this lane (runs only, no code, no test). Checked instead: every log ends 'EXIT n'; every counts line was checked
against its expected number (gates.md 'Every total...'); the lock's moved fields were read, not only its count; the tree under test is
5245d8535's (`git diff --stat 5245d8535 HEAD` = only reference/qa-reports/PROOF31-c/).

## Learned
- `*.log` is in .gitignore: logs under reference/qa-reports/ need `git add -f`, or a 'pushed' log is not on the branch (my first log push
  committed nothing; caught by `git ls-files`). Check `git ls-files` after every log push.
- A long chain split mid-run: pause the chain's shell under its last wanted child and read the child's exit code from /proc/<pid>/stat
  (the fields AFTER the last ')', since the command name holds spaces). That stops it cleanly before the next item.
- The lock's 3264-build main lock took about 10 minutes, the check about 9, tierBots about 4, and the 10 seed lists 1 to 27 minutes each
  (1-6 about 16 and 2-2 about 27 were the longest); 17 lists in one lane would not fit one box.
- Lessons applied: D153 (the lock with --out/--check files), D159 (lock base named by hash d64312fb2), D122/D123 (runs in the background
  with no tool time limit, one at a time), D115 (no edits to anything a run reads; only qa-report files changed), CI #93 (counts lines only).
