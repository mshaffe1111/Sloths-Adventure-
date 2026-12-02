# PROOF31-a REPORT (t-proof31-a): the CI suite, shards 1 and 2 of 3, on the FROZEN landing tip 5245d8535

EXACT NEXT STEP (Wed Dec 2 3:17 PM ET): NONE for this member: both runs exited and are pushed. The lead adds shard 3 (another
lane) to check the three-shard total: expected about 4582, so shard 3 about 1436 if the static +15 holds (no test made in a loop).

## Totals (the CI glob, 706 files, node 22 --test-shard i/3, each run alone, one after the other)
- shard 1/3 (holds gen2/rootBots.test.ts): '# tests 1572 # pass 1571 # fail 0 # cancelled 0 # todo 1', EXIT 0, 2:21-2:49 PM ET.
  todo = w1Arc19.test.ts:191 (R-165.312). ZERO reds. GONE vs the freeze: rootBots :78 :83 (chain m); towerMend :69 :105 and
  w3Thorns :57 :123 (in the freeze's shard 2, rotated into shard 1; chain n). Log: logs/shard1.txt.
- shard 2/3 (holds gen2/lureBots.test.ts): '# tests 1574 # pass 1569 # fail 4 # cancelled 0 # todo 1', EXIT 1, 2:49-3:16 PM ET.
  todo = w4RealReach.test.ts:26. Reds, ALL EXPECTED:
  - lureBots.test.ts :104 (#572) :118 (#573) :171 (#574): as at the freeze; owned by ENG-LINE31-o.
  - hurtFloor.test.ts:332 (#538, test #16 'general by data: no engine line says what the floor IS'; its assert at :334: expected 0,
    actual 1): the comment at pipeline.ts:3124 ('into the thorns is in view'), brought by chain n; 0 such lines on 76570794e. Owned by
    ENG-LAND31-a, fixed past the frozen hash (the lead's message). Log: logs/shard2.txt.
- UNEXPECTED reds: NONE in either shard.
- Shards 1+2 = 3146 tests (freeze shards 1+2: 3057). Per shard the numbers are NOT one-to-one with the freeze (the rotation below);
  only the three-shard total is a check.
- darkBots.test.ts is in SHARD 3 (sorted index 227): not run in this lane.
- Tree: shard 1 ran on 5245d8535; shard 2's log head reads 9a4795a8f, which is 5245d8535 + this REPORT.md only (git diff --stat);
  no suite file reads reference/qa-reports generically or this folder (grep for readdirSync/glob on qa-reports: none), so both runs
  are the frozen tip's suite.

## Set-up
- Tip: 5245d8535 (git rev-parse HEAD at the head of each log). Deps: npm install --no-audit --no-fund --legacy-peer-deps;
  package-lock.json restored after. Suite glob (bash, no globstar) = 706 files (last freeze 704).
- New files: src/game/gen2/towerBedEnds.test.ts (10 tests) and towerBeds.test.ts (2), both from chain n (4cbbcd182).
  Changed: castNoise.test.ts 7 -> 8 tests (m), darkBots.test.ts 39 -> 40 (m), towerMend.test.ts 11 -> 12 (n). moonBots.test.ts changed
  4b12008e8 -> 76570794e (1 test, unchanged count). Static '+15' across all three shards, if no test is generated in a loop.

## Which shard holds what (node 22 --test-shard: sorted list, index % 3)
- The two new files sit at sorted index 331 (towerBedEnds, shard 2) and 332 (towerBeds, shard 3). Every file after them moves up two
  places, so files from index 333 on ROTATE: new shard 1 <- old shard 2, new 2 <- old 3, new 3 <- old 1. Per-shard counts are therefore
  NOT comparable one-to-one with the freeze's; only the three-shard total is (freeze 4567 -> expected about 4582).
- Checked against the freeze: this model puts rootBots (309) in 1, lureBots (274) in 2, darkBots (227) in 3, towerMend/w3Thorns in 2,
  w4RealReach in 3 on the 704-file tree, which is exactly how the freeze's reds split (2 / 7 / 5).
- On the frozen tip: shard 1 holds rootBots, towerMend (336), castNoise (108), w1Arc19 (372, todo), w3Thorns (396);
  shard 2 holds lureBots (274), towerBedEnds (331), w4RealReach (667, todo), rollGuard (556);
  **darkBots.test.ts (227) is in shard 3: NOT in this lane** (also moonBots 278, towerBeds 332).

## Polish check
- No screen or art changed (a proof lane: no code, no test touched). The items checked instead: each counts line copied from its own
  log (tail), each red's file:line from the log's 'location:' line, the 'thorn' line read in pipeline.ts on both trees, the shard model
  replayed against the freeze's known red split before trusting it.

## Learned
- *.log is gitignored (.gitignore:6): a lane told to push 'logs' writes them as .txt (the freeze's logs are .txt too). Proposed
  gates.md line: 'run logs are named .txt; *.log never reaches the branch'.
- Adding test files shifts --test-shard (sorted index % 3): every file after the new ones moves shard, so a freeze-to-freeze compare
  per shard is wrong; compare the three-shard total and name a held file per shard (gates.md 'A shard's totals name a file it holds').
  Proposed gates.md addition: the brief's expected counts are given as a three-shard total plus the per-file deltas, not per shard.
- Committing a report mid-run changes HEAD under a later run; the log's 'tip' line then names the report commit. Write the REPORT
  commit after the runs, or print the tree diff vs the frozen hash in the log head.
- Lessons applied: D57 (queue read at every push), gates.md 'every total checked against its expected count', 'a shard names a file it
  holds', 'a run longer than the box' (background, tracked, 2 h timeout), D30 (times from date).
