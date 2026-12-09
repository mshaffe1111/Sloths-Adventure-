# ENG-34M: 3-4's first two pieces on the live code (main 0.10.7 + ENG-34B the hum thread + ENG-34A the beat)

**NEXT STEP:** PENDING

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

Branch t-eng-34 from main bdd0b772 (0.10.7, live). Head: PENDING. Every commit [skip ci]. Logs: `reference/qa-reports/ENG-34M/logs/`.
CHECKED = I ran it here (clean worktree at the head named; main's runs in a clean worktree at bdd0b772). REPORTED = someone else did.

## The two merges (no --ff, one merge commit each, by hash, in the brief's order)
1. **d8b1107e7 = merge t-eng-34b 8d8937cea** (the hum thread; it already held 34A's 0855d93a1). ONE conflict:
   - `tools/engine/rolled.units.json`: main added `gaitLearn.test.ts` and `gaitBare.test.ts`, the line added `barBots.test.ts`, at the
     same spot. Ruled: all three kept (a list of test units; each side added its own line, nothing to choose). JSON parses; ciTests and
     rolledplan.test (the file's own readers) green, below.
   - Auto-merged with no conflict, then read by me: `direct/lay.ts` (main's `Say.warn` beside the line's rows/tempo/setting),
     `engine.ts` (main's `say` host line beside `bar`), `stagePiece.types.ts` (main's `PieceHost.say?` beside `bar`), `firsttimer.ts`
     (main's gait skills beside BAR_SKILL/HUM_SKILL). Nothing from 0.10.7 dropped or changed.
2. **fc3980127 = merge t-eng-34a b4a3ae168** (d37517744 splashToLedge, c25492ded inStep on bar pads only, the toy re-laid, the report
   and stills). NO conflicts: 34B already held 0855d93a1, and 34A's later commits touch lines nobody else touched (engine.ts
   `splashToLedge` and its two calls, firsttimer.ts `inStep`'s one condition, barHarness, barRows.test, barBots, barshoot).
Nothing new written beyond the one conflict line. No design choice needed.

## Proof (each bar item, its counts line, its log)
| bar item | counts line | log |
|---|---|---|
| 1 tsc (head fc3980127, clean worktree) | `EXIT 0` (CHECKED; also after each merge in the working tree) | logs/tsc-head.txt |
| 1 generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` (CHECKED) | logs/gen.txt |
| 2 test files: both lines' touched tests + every test file importing a source either line changed (192 files) | PENDING | logs/tests.txt |
| 2 rolled.units.json's readers | rolledplan.test `# tests 6 # pass 6 # fail 0` EXIT 0 (CHECKED); ciTests in the 192 | logs/rolledplan.txt |
| 3 0.10.7's own checks (gaitBots, gaitBare, gaitLearn, every gait*.test.ts, directLevel33, giantBoss) | PENDING (in the 192) | logs/tests.txt |
| 4 the lock, main bdd0b772 vs head, 16 layouts x both settings | PENDING | logs/lock.txt |
| 5 drawcheck, alone | PENDING | logs/drawcheck.txt |
| 5 timecheck | PENDING | logs/time.txt |

## Found, not mine
PENDING

## Learned
PENDING

## Hours and cost
Started 8:14 PM ET (Tue 12-08). PENDING. get_session shows no dollar cost for this session; cost is not known to me.
