# ENG-W5G, turnover note (Sun 12-27)

**Where it stands (Sun 7:05 PM):** the lead said "go on" at 4:55 PM. READ-2's findings and the lead's rulings are built in gray: see `reference/qa-reports/ENG-W92/LEVEL.md`, "Where it stands". Next: READ-2 reads the new gray hash. Then the paint: ART-W6's 50f46e6a5ee7262d12b114d59952dc3fd5650023 on t-art-w6 (page w92p), laid on after the gray stands; it does not know crust that breathes, the fire, or the lamp being gone. Then the whole test lists, once.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`; tests `src/game/riseHeat.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|late|child|never [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Not run on this branch:** the full suite, the lock, the draw check. No ear, child or phone has been at it.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
