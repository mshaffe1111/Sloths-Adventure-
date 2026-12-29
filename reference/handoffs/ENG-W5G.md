# ENG-W5G, turnover note (Mon 12-28)

**Where it stands:** 9-2 is in its real place on this branch, painted, with its words, its note and its own test (`src/game/directLevel92.test.ts`). **Read `reference/qa-reports/ENG-W92/OPEN.md` first.** REL-52 joins it to World 9's one tree (release-0.10.20); my World 9 lines have the shape of theirs (W9_MAP, FIRE_ROWS, OWN).

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`, the level `src/game/direct/level92.ts`; tests `src/game/riseHeat.test.ts`, `riseRooms.test.ts`, `directLevel92.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|slow|child|never [--paint] [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Run and not run:** see the lead's last message and OPEN.md; no ear, child or phone has been at it.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
