# PROOF31-b REPORT (t-proof31-b on the FROZEN landing tip 5245d8535): suite shard 3/3, the CI tool line, ciTests.known

EXACT NEXT STEP (Wed Dec 2 2:30 PM ET): runs in progress. (1) suite shard 3/3, PID 1647,
logs/run1-suite-shard3.log; (2) then (3) in one second process, PID 2076: logs/run2-ci-tool-line.log, logs/run3-ciTests-known.log.
Then (3) again on a worktree of main d64312fb2 (logs/run3-ciTests-known-MAIN-d64312fb2.log), and the red sets compared by test name.

## Notes
- 4 CPUs (nproc), so (2)+(3) run in a second process beside (1), as the brief allows.
- The suite glob is expanded WITHOUT globstar (as CI's shell does): 706 files (the freeze had 704). A first start with globstar on
  expanded 727 files; it was killed by PID within a minute and restarted; no counts came from it.
- The CI tool line is on gates.yml:157 of the frozen tip, not :100 (line 100 is 'uses: actions/checkout@v4'); copied from :157.
