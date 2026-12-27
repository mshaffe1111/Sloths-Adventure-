# ENG-W5G, turnover note (Sun 12-27)

**PAUSED by the lead (Sat 12-26, 3:53 PM): no new work until the lead writes "go on".** Matt wants the week's allowance kept for World 8's releases.

**Where it stands:** the whole of 9-2 Rising Heat stands in one piece, gray, to the door, on `t-eng-w5g`. The game code is commit 9be0c6b15c6c953a6b33b16f79e135a80416bd37; after it only this note. No pull request, nothing uncommitted, nothing running. The branch holds main's release 0.10.26 (b1670be5f); the page builder refuses a branch without main's newest release, so merge that first if there is a newer one.

**The cold read is in (READ-2, Sun 12-27, on 9be0c6b15): NOT YET, but close.** "The cat as a cork is the best moment I have had in World 9." Report, stills, logs: t-read-2 ab3afd256d, reference/qa-reports/READ-2/9-2-9be0c6b1/. REPORTED by READ-2, not yet checked by me.

**The next step, on "go on":** ask the lead which of these to do, then in this order:
1. **A, he copies me:** whoever runs after the light gets no help (8 tries, 47 s, Easy). `short` in risePiece.ts grows only on a lift under the roof or a hole that healed; he breaks one crust and walks on, so it stays 0. Count tries there, too.
2. **B, who first:** `kindly()` gives up while he stands in the column it wants to open, and that is where he keeps trying (about 60 s under the chick, Easy). And after the chick is home he bobs between two floors for 34 s (Normal): every hop sets `alone` back to 0. Let hops on the spot count as waiting.
3. **The rest, upright:** up the stairs to the left he walks out of the picture (x 379, y 3495). Sideways it is fine. My "out of the picture" count missed it: it looks at up and down only, never at the sides.
4. Small: the blue lamp looks as if it does something; the teeth on the right are drawn over the side wall; in the toy held sideways the menu runs off the bottom, and Easy can't be reached.

**Open, for the lead:** the length (sure thumb about 1:35; child 2:36 to 3:13, before a real child has to find the answers). READ-2 also says nothing is at stake, so it is not harder than World 8; the lead ruled "no hearts" on 12-26 and decides.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`; tests `src/game/riseHeat.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|late|child|never [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; no hearts; the line is what feels best; help after three short lifts. Never more than two floors down.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Not run on this branch:** the full suite, the lock, the draw check. No ear, child or phone has been at it.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
