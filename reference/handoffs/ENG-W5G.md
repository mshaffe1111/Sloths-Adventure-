# ENG-W5G, turnover note (Mon 12-28)

**Where it stands:** 9-2 is in its real place on this branch, painted, with its words, its note and its own test (`src/game/directLevel92.test.ts`). **Read `reference/qa-reports/ENG-W92/OPEN.md` first.** REL-52 joins it to World 9's one tree (release-0.10.20); my World 9 lines have the shape of theirs (W9_MAP, FIRE_ROWS, OWN).

**Stopped for the night, 12-28 (the lead's word), NOT final.** The game code is that of 38ca086272; after it only the hand (risePilot.mjs) and notes changed.
- Ended green on it: riseHeat, riseRooms, directLevel92, petals, safeStart, easyMode, handMadePace, artUse, stageBackdrops, dressUse, nextFiles, zones, levels, wayside (3 files), ciTests; tsc; every hand without a page and by finger.
- NOT run on it: the lock and the draw check (both last passed on 6f9d9c12c4, before the cures of the evening), stageQuality (stopped half way), w8Says, castEngine, helpVoice, mapWord, the rest of the whole list, `--toy w92p`.
- **First step next time:** `npx tsx tools/engine/lockall.ts --layouts 4` against main 4b212821e6 (all stages but 9-2), then `PERF_BOOT=/tools/engine/riseBoot.ts PERF_SPOT_AT=$(npx tsx tools/engine/riseBoot.ts) DRAWCHECK_SCENARIOS=9-2 node tools/perf/drawcheck.mjs`, then the tests named above, then one final hash to the lead, who passes it on to REL-52.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`, the level `src/game/direct/level92.ts`; tests `src/game/riseHeat.test.ts`, `riseRooms.test.ts`, `directLevel92.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|slow|child|never [--paint] [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Learned on the last evening:** a hand that fails after 20 s without a new floor or hole (riseplay.mjs, riseHand.ts) found a second dead stop at once. The plays before it only had to finish, and help gets nearly everybody out in the end, so nobody saw it. Give every world's hand that alarm. And lay the state by hand (`lay` in riseRooms.test.ts), then ask it from every floor and column: a room is only as safe as the state nobody happened to play.
`riseplay` stops at 240 s of wall clock by itself: give child and slow `--cap 360`.

**Not run through here:** `w3Tower.test.ts` and `w3TowerDark.test.ts` (World 3's generator, longer than my 25 minutes a file; I touched nothing of it, and the lock shows its stages unchanged). No ear, child or phone has been at 9-2.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
