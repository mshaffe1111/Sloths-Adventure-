# PROOF31-b REPORT (t-proof31-b on the FROZEN landing tip 5245d8535): suite shard 3/3, the CI tool line, ciTests.known

EXACT NEXT STEP (Wed Dec 2 3:11 PM ET): ALL THREE RUNS DONE, logs pushed. Nothing left for this lane. The lead adds shard 3/3's counts to
PROOF31-a's shards 1-2 for the 3-shard total.

## Verdict
No UNEXPECTED red in any of my three runs on the frozen tip 5245d8535. The only reds are on the expected list: darkBots.test.ts:756 #27
(ENG-LAND31-a), wheelStepOff.test.ts:70 (ENG-LINE31-o), and the 14 ciTests.known reds, identical by name and file:line to main d64312fb2.

## Counts
- (1) suite --test-shard=3/3, the CI glob (no globstar, as CI), 706 files listed, this shard 235 files (node's rule: 0-based index % 3
  == 2; list in logs/run1-shard3-files.txt). Holds src/game/gen2/darkBots.test.ts (index 227) and moonBots.test.ts, and of the two new
  files towerBeds.test.ts (towerBedEnds.test.ts falls in another shard). '# tests 1436 # pass 1434 # fail 1 # todo 1', EXIT 1,
  duration 2485 s (41 min), logs/run1-suite-shard3.log. 1434 + 1 + 1 = 1436, cancelled 0, skipped 0: nothing was cut short.
  Red: src/game/gen2/darkBots.test.ts:756 (#27 'every ledge over him read as a step up (noLevelRead, the plant)...'), EXPECTED
  (ENG-LAND31-a). Todo: the boulder wall-check todo (ok 1353, an open TODO, not a red).
  Against the freeze: per-shard counts do not match one-to-one (the freeze's 3/3 held 1510 tests with w4RealReach; two new files moved
  the tail so w4RealReach, lureBots, hurtFloor, rootBots, towerMend, w1Arc19, w3Thorns are all in shards 1-2 now, PROOF31-a's). Of the
  freeze's red files, this shard holds darkBots (now only :756, expected; the freeze's :382 :391 :434 :496 and #18 :484 / #22 :546 are
  green here) and moonBots (green; the freeze's :80 was superseded by e0fd4249a). Expected-list reds lureBots :104 :118 :171 and
  hurtFloor :334 are not in this shard.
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

## Polish check
- No screens: this lane runs, counts and classifies; no code or test changed (git diff 5245d8535 -- src tools: empty).
- Every counts line has its expected total beside it: (1) 1436 = pass + fail + todo, cancelled 0; (2) 466 = freeze 465 + the one
  new castBots test (passes); (3) 114 = freeze 114, on both trees.
- Every log ends in 'EXIT n' and is pushed.

## Learned
- The brief's 'gates.yml line 100' was wrong on the frozen tip: the tool line is :157 (100 is actions/checkout). Copy a CI line by
  grepping for its command ('tsx --test tools/'), never by a line number carried in a brief; numbers drift with every CI edit.
- A shell with globstar on expands the suite glob to 727 files, not CI's 706 (src/components/**/ matches deeper folders and drops
  the duplicate components entries). Run the CI glob in plain bash (no shopt) and check the 'files:' count against the expected count
  before trusting a shard.
- The node --test parent's command line ends with the LAST listed file (art/inventory.test.ts), so a ps grep for the file name finds
  the parent, not a hung child: tell them apart by CPU time and parent PID before calling a hang.
- Shard membership is computable before a run: 1-based line % 3 == 0 of the `ls $SUITE` list is shard 3/3. Putting that list in the
  log lets a reader see which freeze reds a shard can even show.

## Method update (proposed for gates.md, the lead decides)
- 'A shard's totals name a file it holds': add 'and the shard's file list (ls $SUITE | awk NR%n==i), so a red set is compared only
  against the files the shard holds'.
- Briefs cite a CI line by its command text, not a line number.

## Lessons applied
D30 (times from `date`), D55 (context % in every message), D57 (ReadNotifications at every push), gates.md 'a file list is guarded'
(the ciTests.known list guarded, file count printed), 'every total checked against its expected count', 'a run longer than the box'.
