# ENG-34M: 3-4's first two pieces on the live code (main 0.10.7 + ENG-34B the hum thread + ENG-34A the beat)

**NEXT STEP:** the lead accepts this head. Then ENG-34C/D/E branch from the code head **fc3980127** (or this report's commit, which
adds only this folder). Nothing is open in this job.

**What the next three lanes touch first on this head** (the lead's ask, 8:50 PM; file names from a grep survey of t-eng-34, REPORTED,
not built):
- **ENG-34C note voices + band layers:** `src/game/thread.ts` (HumNote :83, onHum :175: today only hum.test listens),
  `src/game/pieces/threadPiece.ts` (where a note is played and judged), `src/game/engine.ts` (drumStep :675, game time to the audio
  clock), `src/audio/drum.ts` (DrumSchedule, the pattern to copy), `src/audio/adaptive.ts` (MusicState :26, the new field),
  `src/audio/conductor.ts`, `src/audio/loops.ts`, `src/game/audio.ts`; test `src/game/hum.test.ts`.
- **ENG-34D exit replay + per-phrase tally:** `src/game/pieces/threadPiece.ts` (the try's tally :78-81, told :225),
  `src/game/thread.ts` (HumPhraseEnd/HumGold events), `src/game/engine.ts` (the exit :3502, the stats it hands on),
  `src/components/StageCleared.tsx` (the card's rows :178), `src/components/StatusModals.tsx`.
- **ENG-34E the builder's phrase check:** `src/game/barRows.ts` (layBar :62), `src/game/phrase.ts` (LEDGE :35, ledgeFaults :180),
  `src/game/direct/lay.ts` (where the bar's faults throw), `src/game/thread.ts` (checkThreads), `reference/specs/sims/flight.ts` (reach at
  85 px/s, both settings), `tools/inspect/firsttimer.ts` + `tools/inspect/barBots.ts` (a bot over seeds), the toys
  `src/game/direct/barHarness.ts` and `src/game/threadFixtureStage.ts`.
- Overlaps to plan around: `threadPiece.ts` (C and D), `thread.ts` (C, D and E), `engine.ts` (C and D).

Branch t-eng-34 from main bdd0b772 (0.10.7, live). Every commit [skip ci]. Logs: `reference/qa-reports/ENG-34M/logs/`.
CHECKED = I ran it here (clean worktree at fc3980127; main's runs in a clean worktree at bdd0b772). REPORTED = someone else did.

## The two merges (no --ff, one merge commit each, by hash, in the brief's order)
1. **d8b1107e7 = merge t-eng-34b 8d8937cea** (the hum thread; it already held 34A's 0855d93a1). ONE conflict:
   - `tools/engine/rolled.units.json`: main added `gaitLearn.test.ts` and `gaitBare.test.ts`, the line added `barBots.test.ts`, at the
     same spot. Ruled: all three kept (a list of test units; each side added its own line, nothing to choose). The file's readers are
     green: rolledplan.test 6/6, ciTests 0 fail (below).
   - Auto-merged with no conflict, then read by me: `direct/lay.ts` (main's `Say.warn` beside the line's rows/tempo/setting),
     `engine.ts` (main's `say` host line beside `bar`), `stagePiece.types.ts` (main's `PieceHost.say?` beside `bar`), `firsttimer.ts`
     (main's gait skills beside BAR_SKILL/HUM_SKILL). The merge removed no line of main's: every line removed vs main is one the lines
     removed themselves (CHECKED, diff counts per file).
2. **fc3980127 = merge t-eng-34a b4a3ae168** (d37517744 splashToLedge, c25492ded inStep on bar pads only, the toy re-laid, the report
   and stills). NO conflicts: 34B already held 0855d93a1, and 34A's later commits touch lines nobody else touched.
Nothing new written beyond the one conflict line. No design choice needed.

## Proof (each bar item, its counts line, its log)
| bar item | counts line | log |
|---|---|---|
| 1 tsc (head fc3980127) | `EXIT 0` (CHECKED; also after each merge in the working tree) | logs/tsc-head.txt |
| 1 generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` (CHECKED) | logs/gen.txt |
| 2 192 test files in one run: both lines' touched tests + every test file that imports any source either line changed (incl. the 8 the brief names, + stageGenerator's 124 importers) | `# tests 1650 # pass 1647 # fail 2 # todo 1` (CHECKED, 8:18-9:11 PM). The 2 fails are INHERITED, below. The merge made no red | logs/tests-summary.txt, tests.txt.gz, testlist.txt |
| 2 per file, from that run's log (results placed on their file by test name; files report in argument order; 18 of 1650 results not placed, every `not ok` placed) | padRide 27/27, hum 11/11, thread 18/18, phrase 10/10, barRows 8/8, barBots 3/3, ride 9/9, tempo 6/6, breathAim 3/3, directLevel32 22/22, firsttimer.test 18/18, tierBots 9/9 (the 200 calibration runs replay) | logs/perfile.txt |
| 2 the 2 reds, alone on main bdd0b772 | `# tests 5 # pass 3 # fail 2` EXIT 1, the same two messages: stumps.test `no log on a stump was laid`, support.test `no seated island-earth stone in gen2 1-1 seeds 1-24`. Both files are on `src/game/ciTests.known.json` (not run by CI, "fail on main too"). INHERITED, not the merge's | logs/mixer-base.txt |
| 2 rolled.units.json's readers | rolledplan.test `# tests 6 # pass 6 # fail 0` EXIT 0; ciTests in the 192, 0 fail (CHECKED) | logs/rolledplan.txt |
| 3 0.10.7's own checks (in the 192) | gaitBots 12/12, gaitBare 5/5, gaitLearn 3/3, directLevel33 16/16, giantBoss 53/53, gait 30, gaitCamera 4, gaitDark 25, gaitDraw 14, gaitFlight 5, gaitFollowCam 4, gaitKeep 12, gaitNose 30, gaitRest 6, gaitRow 13, gaitTime 7: every one 0 fail (CHECKED) | logs/perfile.txt |
| 4 the lock, main bdd0b772 then head fc3980127, 16 layouts x both settings | `lock: wrote 3264 builds of 102 stages` EXIT 0; `lock: 102/102 stages unchanged` EXIT 0 (CHECKED) | logs/lock.txt |
| 5 drawcheck, alone (nothing else running), head fc3980127 | `played 48 of 48 asked (scenario x orientation)` `PASS (1159 s ...)` EXIT 0 (CHECKED, 9:11-9:30 PM). Its "fails over 32" lines are notes under the limit, `(reported; ...)` | logs/drawcheck.txt |
| 5 timecheck (range bdd0b772..this report's commit: both lines' commits and mine) | in the message to the lead with this report's hash (a stamp check of the commit that holds it) | logs/time.txt |

## Found, not mine
- The two mixer reds above: known debt, red on main, not run by CI.
- `src/game/gen2/darkBots.test.ts` took about 32 min in the 3-wide run and held the log's output back the whole time (node reports files
  in argument order), so the run looked stuck at 440 results for 25 min. It passed. I started it alone on main for a time to compare
  and stopped it by PID at 21 min, unfinished, once the head's run had passed it (logs/darkBots-base.txt). Not in rolled.units.json.

## Learned
- A merge conflict in a list of units is a union, then run the list's readers (ciTests, rolledplan.test), not only tsc.
- Read a node test log's count as "files in order": one slow file early in the list freezes the count while the rest still run.

## Hours and cost
Started 8:14 PM ET (Tue 12-08), report 9:31 PM ET: about 1.3 hours, inside the 1 h 30 min push mark. Most of it was the machine:
the 192-file run 53 min, the lock 25 min (beside it), drawcheck 19 min alone. get_session shows no dollar cost for this session; cost
is not known to me. Opus 5.5, xhigh.
