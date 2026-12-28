# ENG-W5G, turnover note (Sun 12-27)

**Where it stands (Sun 9:52 PM):** gray is through, the first paint is laid under it, ART-W6 paints it whole. The lead said stop for tonight. **Read `reference/qa-reports/ENG-W92/OPEN.md` first:** the table, what was cured, what is open, in order. ART-W6 starts on 9-2 the next day, on this branch's newest hash, and then has `riseArt.ts`, `risePaint.ts` and `risePaintData.ts` until theirs; their unfinished ocelot: t-art-w6 f35803e25.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`; tests `src/game/riseHeat.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|slow|child|never [--paint] [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Not run on this branch:** the full suite, the lock, the draw check. No ear, child or phone has been at it.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
