# ENG-LAND31-a REPORT (t-eng-land31): the World 3 line's landing, frozen line + every fix tip, by hash

EXACT NEXT STEP (DRAFT, filled at the box line)

## (1) The landing: DONE, FROZEN at 5245d8535f7629e6a8d6a108f04741c5d051cae6
- `git checkout -B t-eng-land31 origin/t-eng-line31` = 76570794e (checked). Deps as CI: `npm install --no-audit --no-fund
  --legacy-peer-deps`, EXIT 0; package-lock.json restored after.
- --no-ff, by hash, in order: 4cbbcd182 (n) -> b0e36210d; 5b771a4db (m) -> e79ee640a; c6eb5c730 (d) -> fd197ad37; a87e263c9 (i) ->
  5245d8535. 0 conflicts. All five hashes `git merge-base --is-ancestor` of the tip. Pushed; the lead told the hash.
- origin/t-eng-line31-m had moved one commit past 5b771a4db (f7a735c60, a log commit: darkBots whole on dbcffc6f2 '# tests 40 # pass 39
  # fail 1', #27 :756). Merged by the brief's hash only; f7a735c60 is NOT in the landing (log only, no code).

## (2) tsc + the changed files, each ALONE on 5245d8535 (logs/tip-*.txt; expected N = `grep -c '^test('` unless noted)
- tsc: `npx tsc --noEmit -p .` EXIT 0.
- Runner: scratchpad runeach.sh, `npx tsx --test <file>`, one process per file, two at a time (gates.md), file list guarded (21 given).
  Expected N = `grep -c '^test('`; where a file loops tests, the chain's own last log (towerMend 14 = n's logs/towerMend-fix.txt;
  lureBots 6 = f's logs/lureBots-head.txt).
  | file | counts line | expected N |
  |---|---|---|
  | tools/inspect/castBots.test.ts | # tests 28 # pass 28 # fail 0 | 28 |
  | src/game/gen2/lureBots.test.ts | # tests 6 # pass 3 # fail 3 (:104 :118 :171, the EXPECTED reds, ENG-LINE31-o's; not touched) | 6 |
  | src/game/gen2/rootBots.test.ts | # tests 3 # pass 3 # fail 0 (freeze red :78 :83 now green) | 3 |
  | src/game/gen2/towerBots.test.ts | # tests 9 # pass 9 # fail 0 | 9 |
  | src/game/gen2/moonBots.test.ts | # tests 1 # pass 1 # fail 0 | 1 |
  | src/game/gen2/sporeBots.test.ts | # tests 7 # pass 7 # fail 0 | 7 |
  | src/game/gen2/legsHome.test.ts | # tests 7 # pass 7 # fail 0 | 7 |
  | src/game/castNoise.test.ts | # tests 8 # pass 8 # fail 0 | 8 |
  | src/game/gen2/worlds/w3.test.ts | # tests 10 # pass 10 # fail 0 | 10 |
  | src/game/gen2/worlds/w3Level.test.ts | # tests 7 # pass 7 # fail 0 | 7 |
  | src/game/gen2/worlds/w3Lure.test.ts | # tests 7 # pass 7 # fail 0 | 7 |
  | src/game/gen2/worlds/w3Thorns.test.ts | # tests 7 # pass 7 # fail 0 (freeze red :57 :123 now green) | 7 |
  | src/game/gen2/worlds/w3HurtLine.test.ts | # tests 1 # pass 1 # fail 0 | 1 |
  | src/game/gen2/worlds/w3Noise.test.ts | # tests 12 # pass 12 # fail 0 | 12 |
  | src/game/gen2/worlds/w3LevelBricks.test.ts | # tests 4 # pass 4 # fail 0 | 4 |
  | src/game/gen2/worlds/w3Shelves.test.ts | # tests 2 # pass 2 # fail 0 | 2 |
  | src/game/gen2/tower.test.ts | # tests 60 # pass 60 # fail 0 | 60 |
  | src/game/gen2/towerMend.test.ts | # tests 14 # pass 14 # fail 0 (freeze red :69 :105 now green) | 14 |
  | src/game/gen2/towerBeds.test.ts | # tests 2 # pass 2 # fail 0 | 2 |
  | src/game/gen2/towerBedEnds.test.ts | # tests 10 # pass 10 # fail 0 | 10 |
  | src/game/gen2/worlds/w3HurtShelf.test.ts | W3HURTSHELF | 3 |
- darkBots.test.ts whole: NOT RUN here (the brief: its own lane).
- Verdict: no red but the three expected lureBots reds; no interaction between the chains found in these files; nothing re-pinned.
