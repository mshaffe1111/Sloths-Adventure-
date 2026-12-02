# PROOF31-c: the lock vs main, tierBots, every registry seed list on the frozen W3 landing 5245d8535

EXACT NEXT STEP (12/2 2:23 PM ET): one background chain, PID 719 (tmp chain.sh), runs each step alone, in order:
(1a) main's lock on a worktree of d64312fb2 -> logs/1a-lock-main-build.log; (1b) the lock check on 5245d8535 -> logs/1b-lock-check.log;
(2) tierBots -> logs/2-tierBots.log; (3) registrycheck --lists -> logs/3-lists.txt, then seedlist --check per list -> logs/3-seedlist-<s>.log.
Each log ends 'EXIT n'. Wait on PID 719; push each log as it lands; compare each counts line with EXPECTED below.

## EXPECTED (the last freeze, ENG-LINE31 REPORT.md on t-eng-line31)
- lock: 'lock: 89/102 stages unchanged', EXIT 0; moved 1-4, 2-6, 1-8, 2-7, 2-9, 3-1..3-9 but 3-4.
- tierBots: '# tests 9 # pass 9 # fail 0'.
- 17 lists, each 'refuse 0', PASS, EXIT 0: 1-1 161, 1-5 150, the rest 100; 2-8 has none.

## RESULTS
(filled as each run lands)
