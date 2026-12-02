# ENG-LAND31-a REPORT (t-eng-land31): the World 3 line's landing, frozen line + every fix tip, by hash

EXACT NEXT STEP (Wed Dec 2 2:40 PM ET, `TZ=America/New_York date`; AT THE BOX LINE; the successor, read this first):
0. DONE: job (1) the landing 5245d8535 (FROZEN; proof lanes on it). Job (2): all 21 files counted alone (only lureBots :104 :118 :171,
   the expected reds) + the D168 set: ONE real red, hurtFloor.test.ts:334 ('thorns' comment at pipeline.ts:3124, n's 415faf631),
   FIXED by the lead's ruling (a) at de3419702 (comment only; 16/15/1 -> 16/16/0; tsc 0).
   Job (3): darkBots #27 (:757 now) RED alone on src 5245d8535 '# tests 1 # pass 0 # fail 1' (787 s; logs/darkBots27-RED-5245d8535.txt,
   committed 00811c8a4 BEFORE the re-pin). The test's own watcher (lipSearch.mts) finds the shape at child Normal ROLL 42 (1088,4919):
   planted 'double' + 'in a dip 188 px deep', unplanted 'single', no stand. RE-PINNED BY SHAPE at eea9d0356: the search range 1-40 ->
   1-100 (the lead's 1-100), its message and doc comment say so; assertions UNCHANGED; tsc 0.
1. RUNNING at the stamp, alone beside one other run (two long runs at most):
   - THE GREEN: #27 alone on eea9d0356: `npx tsx --test --test-name-pattern='at the first child Normal dip, by its shape'
     src/game/gen2/darkBots.test.ts`; log scratchpad/logs/darkBots27-GREEN-eea9d0356.txt; expected '# tests 1 # pass 1 # fail 0',
     about 14 min (rolls 1-42). NOT CLAIMED until its counts line. Then copy the log to logs/ and commit.
   - lipSearch 41-70 (robustness: how many rolls carry the shape), scratchpad/logs/lipSearch-41-70.txt; at the stamp 42 HIT, 43-46 no.
     The 71-100 half was stopped by PID (not needed: the test stops at its first hit).
2. FOR THE LEAD: the darkBots-whole proof lane on 5245d8535 runs the OLD #27 (1-40): it will show #27 red there; eea9d0356 is its fix.
   If the GREEN fails: the search and the test disagree on roll 42 (the test caches lipFound across its file; alone it starts clean):
   compare the two logs' roll-42 lines before anything else.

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

## (3) darkBots.test.ts #27 (:756, now :757; the noLevelRead plant, R-165.637): RED on the tip, re-pinned BY SHAPE, GREEN running
- RED alone on src 5245d8535: '# tests 1 # pass 0 # fail 1' (787 s): 'a dip on the toy, child Normal rolls 1-40, where the planted
  child reads a double and stands, and the unplanted reads a single and does not' (the same as on m's dbcffc6f2, 784 s).
- The shape search (lipSearch.mts, below) over 41-70: roll 41 no dip stand; **roll 42 HIT** at (1088,4919): planted read 'double',
  stand ["in a dip 188 px deep"], unplanted read 'single', no stand within 60 px; roll 43 kept (686,9611) but planted read 'single' (no);
  44, 46 no dip stand; 45 its dip stand read 'double' unplanted with a stand (not kept). The whole 41-70 (logs/lipSearch-41-70.txt):
  'DONE rolls 41-70: 4 roll(s) with the shape': 42 (188 px dip), 51 (93 px), 54 (178 px), 61 (93 px), each planted 'double' + a dip
  stand, unplanted 'single' and no stand. The shape is common past 40, not a single roll. (71-100: stopped by PID, not needed.)
- Not a defect: #28 (the SHAPE hand-built, the bough 188 px over a 97 px dip) is green and roll 42's dip is 188 px deep: the plant
  still bites the shape; a chain's moved rolls only carried it past roll 40. (Correction, the lead: #27 was already red on m's tree
  dbcffc6f2, before n merged, so the shape left 1-40 in m's chain (c/e/g/k, the bots), not n's.)
- Re-pin (eea9d0356): `for (let roll = 1; roll <= 40` -> `<= 100`; the assert's message '1-40' -> '1-100'; the doc comment says why.
  `git diff 00811c8a4 eea9d0356 -- src` = those 3 lines (4 with the rewrapped comment). Every assertion unchanged.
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
