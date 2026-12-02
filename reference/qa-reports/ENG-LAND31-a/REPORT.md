# ENG-LAND31-a REPORT (t-eng-land31): the World 3 line's landing, frozen line + every fix tip, by hash

EXACT NEXT STEP (Wed Dec 2 2:35 PM ET, `TZ=America/New_York date`; the successor, read this first):
0. Job (1) DONE: the landing 5245d8535 (FROZEN; proof lanes run on it). Job (2): 20 of 21 files counted (only lureBots' three expected
   reds) + the D168 set: ONE real red (hurtFloor.test.ts:334, a 'thorns' comment at pipeline.ts:3124 from n's 415faf631), FIXED by
   the lead's ruling (a) at de3419702 (comment only; 16/15/1 -> 16/16/0; tsc 0).
1. RUNNING at the stamp (both started on src = 5245d8535; the comment fix landed while they ran and cannot move a run):
   - src/game/gen2/worlds/w3HurtShelf.test.ts alone (job 2's last file; 3 tests, its 2nd 'on every built roll'); log
     scratchpad/logs/tip-w3HurtShelf.txt (its header names e5529b911: a reference/-only commit past 5245d8535). Expected 3/3/0.
   - JOB (3) darkBots.test.ts #27 (:756) alone: `npx tsx --test --test-name-pattern='at the first child Normal dip, by its shape'
     src/game/gen2/darkBots.test.ts`; log scratchpad/logs/tip-darkBots27.txt. On m's dbcffc6f2 it was RED in 784 s ('no child Normal
     toy roll 1-40 has the shape'). If the container is gone: re-run both alone on de3419702 (`git worktree add <dir> de3419702; ln -s
     <repo>/node_modules <dir>/`).
2. If #27 is RED on the tip: search rolls 41-100 with the test's OWN watcher, copied unchanged:
   `npx tsx reference/qa-reports/ENG-LAND31-a/lipSearch.mts 41 100` (prints every roll's verdict; ~20 s a roll, ~20 min; run it
   alone or beside one other long run). A HIT at roll R: re-pin BY SHAPE = the test's search range covers R (assertions unchanged),
   RED first = the tip's own #27 log, red, committed before the re-pin; then GREEN after it. NO HIT in 1-100: bisect m's chain c/e/g/k (suspects: g's
   rootTake hold in tools/inspect/firsttimer.ts, k's seam join in tools/inspect/towerRoute.ts) and message '@parent' with what #28
   (the hand-built shape, GREEN) proves, for a ruling. Do not widen or loosen any assertion.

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
  | src/game/gen2/worlds/w3HurtShelf.test.ts | # tests 3 # pass 3 # fail 0 (536 s) | 3 |
- darkBots.test.ts whole: NOT RUN here (the brief: its own lane).
- THE D168 TEXT-READERS (gates.md 11-28: every engine landing adds them; pipeline.ts and tower.ts changed), each alone on the tip,
  one at a time (logs/d168-*.txt): 14 of 15 GREEN (sfxGame 5/5/0, bossTells 12/12/0, bounceAura 3/3/0, chasePiece 19/19/0, dotTips
  14/14/0, judgedTable 6/6/0, seedListChunk 2/2/0, verdicts 35/35/0, movesJournal 5/5/0, pacerBehindBanks 5/5/0, pieceHook 8/8/0,
  playerText 77/77/0, w5QA5 10/10/0, weatherDrift 4/4/0).
  **RED, a real defect (not an interaction): src/game/gen2/hurtFloor.test.ts:334** (#16 'general by data: no engine line says what the
  floor IS') '# tests 16 # pass 15 # fail 1' (1 !== 0 'thorn' lines in pipeline.ts). The line: **src/game/gen2/pipeline.ts:3124**, a doc
  comment from n's chain, 415faf631 (R-165.670 part 1): '// into the thorns is in view (D46: no blind fall)'. Same red alone on n's tip
  4cbbcd182 ('# tests 16 # pass 15 # fail 1'); GREEN on the frozen base 76570794e ('# tests 16 # pass 16 # fail 0', 0 thorn lines).
  The trap gates.md already names. THE LEAD RULED (a); FIXED at **de3419702** (past the frozen hash; the proof lanes stay on 5245d8535,
  the lead tells them this red is known): the comment only, the test not touched. tsc EXIT 0. hurtFloor.test.ts alone: RED on
  5245d8535 '# tests 16 # pass 15 # fail 1' (logs/d168-hurtFloor.txt) -> GREEN on de3419702 '# tests 16 # pass 16 # fail 0'
  (logs/fix-hurtFloor.txt). `git diff 5245d8535 de3419702 -- src` (and everything outside reference/) is that one line only:
  `-          // into the thorns is in view (D46: no blind fall). Laid at the row's depth under the lower lip it lay 348 px under it on 3-1`
  `+          // into the hurt bed is in view (D46: no blind fall). Laid at the row's depth under the lower lip it lay 348 px under it on 3-1`
- Verdict: no red but the three expected lureBots reds; no interaction between the chains found in these files; nothing re-pinned.

## (3) darkBots.test.ts #27 (:756, the noLevelRead plant, R-165.637), alone on the tip: see EXACT NEXT STEP (running at the stamp)
- Tool ready: reference/qa-reports/ENG-LAND31-a/lipSearch.mts, the test's lipRun and lipShape body copied unchanged (cap 240,
  dotSetting, the 2/40 px read window, the 4/60 px stand window, onDarkToy's frozen toy row); unlike the test it prints every roll.

## Polish check
- No screen, draw or look changed: the only src change is one doc comment (pipeline.ts:3124); nothing to shoot upright or sideways.
  The landing's look is the proof lanes' and the kit lane's (3-1's 110 moved builds, n's REPORT).

## Learned (for the next landing)
- The brief's file list (files the chains changed) missed the one real red: hurtFloor.test.ts reads pipeline.ts as TEXT, and n's
  chain added a comment with the banned word. gates.md's D168 text-reader set (15 files, all seconds) found it. Every landing runs
  that set with its changed files, not only the files the chains touched; the lead's brief should name it.
- A per-file runner that prints each file's counts line as it ends (xargs -P 2 over a guarded list) let the lead get counts while
  the long files ran.
- The bots' wall clock on this container: w3.test 419 s, w3Noise 307 s, w3HurtShelf 500+ s, w3Thorns 142 s; the rest under 2 min.

## Method update (gates.md, proposed; the lead decides)
- "A landing's pre-freeze runs the D168 text-reader set" is in gates.md (11-28); proposed: dispatch-packet.md's landing brief template
  names it by command (`git grep -l -E "readFileSync[(][^)]*(gen2|engine[.]ts|verdicts|pipeline|tower[.]ts|floor)" -- 'src/**/*.test.ts'`
  plus hurtFloor.test.ts), so a landing brief cannot leave it out. Proof: this landing's only real red was in that set.

## Lessons applied (reference/LESSONS.md)
- D151 (re-pin by property, never by seed): job (3)'s search is by the test's own shape. D153 (no gate without its counts line):
  every result above has its counts line. D167 (silence is not a pass): each count checked against the file's expected N. D168 and
  gates.md 11-28 (text-readers): found the red. 'A file list is guarded' (11-30): the runner refuses an empty list and prints its
  count. D159 (lock base by hash): every base above is named by hash. Kill by PID only; no force-push; nothing to main or t-eng-w3.
