# PROOF31-b REPORT (t-proof31-b on the FROZEN landing tip 5245d8535): suite shard 3/3, the CI tool line, ciTests.known

EXACT NEXT STEP (Wed Dec 2 2:54 PM ET, the box line): (2) and (3) are DONE (counts below). (1) suite shard 3/3 is still running:
runner PID 1647 (bash) / 1677 (node --test, the parent), the only live child darkBots.test.ts PID 3467 (started about 2:31 PM ET,
18.6 CPU-min at the line); log logs/run1-suite-shard3.log (432 results printed, 0 'not ok' so far; output prints in file order, so
it waits on darkBots). Next: wait on PID 1647 until its 'EXIT n' line, then read '# tests/pass/fail/todo', list every red by
file:line, check it against the expected list (darkBots :756 #27, hurtFloor :334 #16, lureBots :104 :118 :171 if in this shard),
name one file the shard holds, push the log and message '@parent'. No new work in the meantime.

## Counts
- (2) CI tool line (gates.yml:157 @ 5245d8535, identical to :157 @ 76570794e): '# tests 466 # pass 464 # fail 1 # todo 1', EXIT 1
  (logs/run2-ci-tool-line.log). Expected 465 (freeze: 463 pass + 1 fail + 1 todo); the +1 is chain m's castBots.test.ts seam test
  (f467a8e0b, 'a way down: wood split by a seam narrower than his body is one run'), ok 180 = pass, so 465 + 1 = 466 checks.
  Red: tools/inspect/wheelStepOff.test.ts:70 ('stepOff PLANTED OFF, way +1 (2-6 adult Easy seed 39)'), EXPECTED (ENG-LINE31-o).
  Todo: chase bots child-reaches-fork (OPEN, ENG-B4). No unexpected red.
- (3) ciTests.known (16 files; the json's list identical on tip and main): TIP 5245d8535 '# tests 114 # pass 100 # fail 14 # todo 0',
  EXIT 1 (logs/run3-ciTests-known.log); MAIN d64312fb2 (worktree, same command) '# tests 114 # pass 100 # fail 14 # todo 0', EXIT 1
  (logs/run3-ciTests-known-MAIN-d64312fb2.log). Expected 114 (freeze) = 114 both. Red sets IDENTICAL by test name and by file:line
  (logs/run3-reds-TIP.txt, logs/run3-reds-MAIN-d64312fb2.txt; diff empty): stumps:40, support:27, validate :216 :537 :547 :555 :568,
  world1 :20 :27 :31 :37 :42 :49 :54. No red on the tip that is not on main: no unexpected red.

## Notes
- 4 CPUs (nproc), so (2)+(3) run in a second process beside (1), as the brief allows.
- The suite glob is expanded WITHOUT globstar (as CI's shell does): 706 files (the freeze had 704). A first start with globstar on
  expanded 727 files; it was killed by PID within a minute and restarted; no counts came from it.
- The CI tool line is on gates.yml:157 of the frozen tip, not :100 (line 100 is 'uses: actions/checkout@v4'); copied from :157.
