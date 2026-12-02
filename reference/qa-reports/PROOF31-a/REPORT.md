# PROOF31-a REPORT (t-proof31-a): the CI suite, shards 1 and 2 of 3, on the FROZEN landing tip 5245d8535

EXACT NEXT STEP (Wed Dec 2 2:50 PM ET, at the box line): shard 1 is DONE (below). Shard 2 is running alone: driver PID 702,
npm exec PID 6047, log reference/qa-reports/PROOF31-a/logs/shard2.log (gitignored *.log; copy to shard2.txt to push). Wait for its
'EXIT n' (no new work), check its counts and reds against the expectations below, push shard2.txt, message '@parent', write the totals
section. Kill by PID only.

## Totals
- shard 1/3 (holds gen2/rootBots.test.ts): '# tests 1572 # pass 1571 # fail 0 # cancelled 0 # todo 1', EXIT 0, 2:21-2:49 PM ET.
  todo = w1Arc19.test.ts:191 (R-165.312). Zero reds. GONE vs the freeze: rootBots :78 :83 (chain m); towerMend :69 :105 and
  w3Thorns :57 :123 (were in freeze shard 2, rotated into shard 1; chain n). Freeze shard 1 was 1579: -7, not comparable one-to-one
  (the rotation below). Log: logs/shard1.txt.
- shard 2/3: running. Expected reds: lureBots.test.ts :104 :118 :171 (ENG-LINE31-o) and hurtFloor.test.ts:334 #16 (pipeline.ts:3124
  comment, chain n; ENG-LAND31-a; the lead's message); todo w4RealReach:26.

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
