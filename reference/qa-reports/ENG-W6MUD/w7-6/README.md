# 7-6 "Falling Floors" and 7-3 "The Hollow Crowns" in paint (ENG-W6MUD, 2026-12-24)

Everything is carved with ART-W6's maker or cut from the world's own soil. No Hugging Face, $0.

What is where
- The carving he digs in: `src/game/pictures/digPaint.ts`, `src/assets/w7/dig.webp`, made by `reference/art/w7-carve/dig.py`. Dot's bow lies in the same sheet (`src/game/bowArt.ts`).
- The fallen halls, the roofs, the fallen lintels, the post: `src/game/dugPaint.ts`, `ceilingArt.ts`, `src/assets/w7/hall76.webp`, made by `hall.py`.
- The old building and its columns: `src/game/oldHouse.ts`, named by a beat as `houses`. Looks only, no box.
- To make a sheet again: `ONLY=hall bash make.sh` in `reference/art/w7-carve` (ART-W6's `w7-paint` and `w7-court` beside it).

What this level taught (each has its test or check)
1. **A gate that goes red is right until the screen says otherwise.** paintcheck named the fallen lintels; I took it for blindness and was wrong: a flat code pillar was drawn under each. Hide your own piece and look before you touch a gate. (`courtKind.ts`, `tools/engine/paintFall.test.ts`)
2. **A piece that paints behind him says so** (`paintsOver`), or it lies over the flags: three of seven were hidden sideways, and only `thingsee.mjs` saw it. Run it before the last hash, not after.
3. **Nothing of stone hangs in the air** (Matt). Draw check and paintcheck passed a whole house that did. `dugPaint.test.ts` holds it for 7-6; it wants to be a check over every level.
4. **A hole must read as a hole.** The wall behind an open shaft ended in battlements, bright in the middle: it was a tower. It ends uneven under the brim now, in even light.
5. **World 7's soil lies like bricks**, each row half a tile on. Stacked straight it shows a level cut.
6. **A dev server here does not notice edits** (the container is out of file watchers): it served old files to a film and a play. Restart it on every change (one play of 7-6 was thrown away for this).
7. **One heavy job at a time.** Tests beside a play made the hand late and once killed the browser.

Stills: `upright-3.jpg`, `sideways-3.jpg`, `last-touches.jpg` (the older ones show the way there).
