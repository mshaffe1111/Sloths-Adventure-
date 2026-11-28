# ENG-DARKW (R-165.601 + R-165.597, landed as ONE head onto R-165.603's landing): box 8 (ENG-DARKW-h), branch t-eng-dark597-land

## EXACT NEXT STEP (stamped STAMP_NEXT by `TZ=America/New_York date`; box 8)
NEXT_STEP_TEXT

## Done-items (box 8)
- Step 1: `git ls-remote origin t-eng-w3` = 9c01b3ccdee09b9f72f49bb06982badb0133882c before the merge. t-eng-dark597-land from a6767906;
  `git merge --no-ff 9c01b3cc...` BY HASH (no rebase) = **4c7712a9d645412f1efd024a5d2e82dc6592b7a8**. Merge base 329b1672. One
  conflict: this REPORT.md only (kept box 7's; t-eng-w3's box 3 text stays in d899db60). firsttimer.ts auto-merged: `git diff 9c01b3cc
  4c7712a9 -- src tools` = exactly our side's 4 files (dark.ts, dark.test.ts, darkBots.test.ts, firsttimer.ts: 214 insertions, 7 deletions).
- Frozen worktree of 4c7712a9 (npm ci EXIT 0; chattr -R +i src tools; chattr -i src/game/gen2/proven; `touch src/x` refused): tsc
  EXIT 0 (box8/tsc.txt); generalitycheck PASS 68 files, 26 literals, 26 known (box8/gen.txt). FREEZE 4c7712a9 sent to '@parent' 5:57 PM ET.
- D168 set (box8/changed.txt: 23 src/tools files changed either side since 329b1672; box8/d168.cjs, resolved imports): 195 test files
  that are or DIRECTLY import one (box8/d168direct.txt; ENG-CATCH-f's reading, "test importers by resolved import"); run = 171
  (box8/d168run.txt: the 195 minus the 24 the CI tool line and tierBots run on the same tree). D168_RESULT
- CI tool line (gates.yml :157, rolled; CI=1 FORCE_COLOR=1, pipefail; 39 files; 5:58 to 6:09 PM ET): `# tests 355 # pass 354 # fail 0
  # cancelled 0 # skipped 0 # todo 1` EXIT 0 (box8/ci-totals.txt, ci.log.gz). The todo is the standing chaseBots OPEN item (not ok 170,
  "# TODO measured 1 of 3 (ENG-B4)"), not a fail; the same 354 pass LANDER-d had on 9c01b3cc.
- tierBots (tools/inspect/tierBots.test.ts; CI=1 FORCE_COLOR=1, pipefail; 5:58 to 6:03 PM ET): `# tests 9 # pass 9 # fail 0 #
  cancelled 0 # skipped 0 # todo 0` EXIT 0 (box8/tier-totals.txt, tier.log.gz): all 200 calibration runs replay as committed.
- Step 3 (land): LAND_RESULT

## Learned (box 8)
- The D168 set read transitively (box 7's text) is 614 of 698 test files here, because engine.ts and types.ts changed on t-eng-w3's
  side: that is the suite, which the lead's 6 tails already run on the same hash. The direct-importer set (195) is the precedent
  (ENG-CATCH-f 148 for types.ts + pipeline.ts) and the one that stays inside a box; state the reading and its count in the report.
- Files the CI tool line runs are left out of the D168 run on the same tree (named, 24), so no test runs twice for nothing.
- Lessons applied: D59 (every gate a tracked background task, waited for), D168 (the set built from both sides since the merge base),
  CI #93 (every claim with its counts line), D36/rule 7 (frozen detached worktree; `git status -sb` names the branch before a commit).

## Box 7 and box 6 (full text at a6767906 on t-eng-dark597b-wip and 535f304d on t-eng-dark597)
- Box 7, R-165.597: toy darkBots.test.ts:785 RED on 535f304d (:845), fix firsttimer.ts:4634 -> :3780 jumpOver (the planned flight after
  every draw), plant noJumpFlight; dark set 82/82; castBots 3-1 x40 360/360 rows identical to the 601 head.
- Box 6, R-165.601: both halves RED on 329b1672, GREEN, planted (dark.ts:199-229, glowWait in firsttimer.ts); lock 102/102; dark set
  80/80; castBots x40 358/360 identical, the 2 moved the base give-ups (child Easy 23, 24); gaveUp 2 -> 0.
