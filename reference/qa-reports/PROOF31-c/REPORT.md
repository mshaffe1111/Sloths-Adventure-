# PROOF31-c: the lock vs main, tierBots, every registry seed list on the frozen W3 landing 5245d8535

EXACT NEXT STEP (12/2 2:46 PM ET, at the box line): (1) and (2) are DONE (below). The chain PID 719 is on (3): seedlist --check over the 17 lists
in logs/3-lists.txt, one at a time, each to logs/3-seedlist-<stage>.log ending 'EXIT n' (1-1 running now). Wait on PID 719 (no new work); as
each list exits, read its 'refuse' / PASS line, push the log, add its line under RESULTS and message the lead; a list that fails: name the
seed, the setting and the line, message the lead, do not fix it.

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
(filled as each run lands)
