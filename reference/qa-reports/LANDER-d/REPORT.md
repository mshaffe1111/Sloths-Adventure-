# LANDER-d: land R-165.603 329b1672 on t-eng-w3 47b7953e (merge by hash, its D168 set + the CI 'rolled' line, fast-forward)

## UPDATE (stamped Sat 11-28 5:30 PM ET): t-eng-w3 NOT moved. Two things changed since the line below
- Shards 00 and 02 were STOPPED by my background-tool default limit (30 min; my miss: four lines on 4 cores, load ~14, and no long
  timeout set). Partial, 0 new reds: shard 00 294 tests reported, 0 fail; shard 02 256 reported, 1 fail = R-165.576 only
  (evidence/land-run-0{0,2}-killed30m.txt.gz). Both re-started 5:30 PM ET, two runners only, 2-hour limit.
- The rolled line ended: tierBots.test.ts "# tests 9 # pass 9 # fail 0 # cancelled 0 # todo 0" EXIT 0; npm install playwright@1.63.0
  EXIT 0; buildcheck FAIL under that load: "normal: p50 71 ms, p95 189 ms, max 208 ms (30 builds, CPU x4) OVER 150 ms" (easy p95 92 ms).
  A timing gate: re-run ALONE on 9c01b3cc once both shards end; red alone -> alone on /home/user/wt-329b and /home/user/wt-47b7, no push.
- R-165.576 alone: red on 329b1672 and on 47b7953e ("# tests 2 # pass 1 # fail 1", support.test.ts:42; evidence/support-alone-*.txt):
  inherited.

## EXACT NEXT STEP (stamped Sat 11-28 5:22 PM ET by `TZ=America/New_York date`; box line 5:25 PM ET)
1. Merge DONE: t-eng-dark603-land = 9c01b3ccdee09b9f72f49bb06982badb0133882c (parents 329b1672 + 47b7953e, `git merge --no-ff` by hash,
   clean; spore.ts auto-merged); safe-keep pushed, ls-remote equal. t-eng-w3 NOT moved (still 47b7953e at 5:00 PM ET).
2. Still running at the line, on the frozen worktree /home/user/wt-d603 (outputs /home/user/wt-d603-out): D168 shards 00 and 02, and
   the rolled line's tierBots.test.ts then playwright@1.63.0 + buildcheck. When each ends: totals from land-run-0{0,2}.txt and rolled.txt
   ("=== ROLLED ALL GREEN"). Green = 0 fail except R-165.576 support.test.ts:27 (shard 02, already seen). Then `git ls-remote origin
   t-eng-w3` must still be 47b7953e; `git push origin 9c01b3cc:refs/heads/t-eng-w3` (fast-forward, never force); ls-remote equal; every
   totals line to '@parent'. Any other red: run it alone on /home/user/wt-329b and /home/user/wt-47b7 (prepared, node_modules linked), no push.

## The merge
- Merge base f6c18672. 603 side: dark.ts, dark.test.ts, darkBots.test.ts, spore.ts, sporeBots.test.ts. 24 src/tools files changed on
  either side (evidence/land-changed.txt); 195 test files that are or import one (evidence/land-set.txt; sized the way LANDER-c's land.sh
  and ENG-DARKW tr/importers603.mjs do), split 67/63/65 (`split -n l/3`). Smaller than LANDER-c's 252 because the merge base is nearer.
- tsc --noEmit -p .: no output, EXIT 0. generalitycheck: "68 engine files (222 exempt under the engine folders), 26 literals, 26 known /
  PASS", EXIT 0.
- Frozen: `npm ci --legacy-peer-deps` EXIT 0; chattr -R +i src tools; chattr -R -i src/game/gen2/proven (a write to src/x refused).

## Totals so far
- Shard 01: "# tests 526 # pass 525 # fail 0 # cancelled 0 # todo 1", EXIT 0. Todo: src/game/gen2/worlds/w1Arc19.test.ts (R-165.312,
  the flag placer; LANDER-c's :191).
- Shard 02 (running): 1 fail so far = src/game/mixer/support.test.ts:27, assert :42 'no seated island-earth stone in gen2 1-1 seeds 1-24'
  (R-165.576, the lead's ruling). Alone on 329b1672 and 47b7953e: running (evidence/support-alone-*.txt).
- Rolled line (gates.yml:157 test line, 39 files, exact text from the yml): "# tests 355 # pass 354 # fail 0 # cancelled 0 # todo 1",
  EXIT 0; todo = tools/inspect/chaseBots.test.ts "the CHILD bot on Normal reaches the fork ... measured 1 of 3" (LANDER-c's :110).
  tipwalk --layouts 4 EXIT 0; registrycheck EXIT 0. tierBots.test.ts and buildcheck: running.
- One difference from CI, named: `npx playwright install --with-deps chromium` is not run (this container's browser is preinstalled for
  the same Playwright 1.63.0 at /opt/pw-browsers; the environment forbids a second install). `npm install --no-save playwright@1.63.0` runs.

## Polish check: none (no screen, no product code; a landing by hash).
## Pushback: none.
## Learned
- My first rolled run took the CI test line with grep `[^\n]*`, which in ERE means "not a backslash or n": it cut the line at
  "tools/e" and ran only library.test.ts (21 tests). Caught on the counts line (21 against an expected ~350), stopped, re-run from the
  start. Countermeasure in evidence/rolled.sh: it refuses to run unless the extracted line has the yml's 42 words (39 test files).
  For the method: a gate that copies a CI line by grep checks the file count it got against the yml's before it runs.
- Lessons applied: D59 (each gate a tracked background task, none left unwaited), D168 (the set re-derived on this merge's own base),
  CI #93 (every claim carries its counts line), LAWS 3/5/22 (no test or rule changed).
