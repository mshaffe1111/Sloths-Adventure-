# ENG-W5F: 5-5's pieces: the golden orchid post, the wilted post, teapot steam, the basket row

**DRAFT, 11:24 AM: the bar on 93992048d is still running; STATE, proof and hours are filled in when it ends.**

## For the level builder (read first)
Rows on a `DirectLayout` beat; rules and numbers in `src/game/w5Dare.ts`. The maker THROWS, in words, on every "never" below. The five toys
(`src/game/direct/dareHarness.ts`) are working rows to copy.
- **Golden post** `posts: [{ x: 620, floor: 900 }]`. Saves him like a flag. Standing at it, a crouch held 0.9 s picks its orchid; the post greys and droops,
  the orchid peeps out of his satchel, and the rest before it is his again. Easy: a bud saves him once more. Never: under 70 px of hard bark each side; within 130 px of a stump, fern or
  find; within 260 px of another rest; a third in a row with no plain flag between.
- **Wilted post** `posts: [{ x: 4760, floor: 1010, wilted: true }]`. Saves nobody until he plants an orchid picked in this level (the same crouch); then it is
  a rest and that orchid leaves his satchel. Never: without a real rest within 1500 px before it (a plain flag; a golden post counts only for
  the level's FIRST wilted post).
- **Steady steam** `steam: [{ x: 1250, floor: 1080, top: 470 }]`. `x` is the COLUMN's middle; the pot stands to its left (`flip: true`: right). 200 wide,
  Easy 250. `floor` is the pot's own hard bark, under the whole width: a miss there rides again.
- **Breathing steam** `steam: [{ x: 1140, floor: 1070, top: 730, high: 570, breath: { rest: 1.6, offset: 3 } }]`. Every pour carries to `top`; `high` (optional, 80 px
  over it or more) only in the pour's first part: early for the high road, late for the low. `offset` puts two pots out of step. You never write
  the pour's times: they are worked out so whoever is in before it thins is carried to `top` with a whole leaf. A cycle is about 8 s (12.8 s with
  a `high`), about 4 s of it closed. Never: `rest` under 1; a solid in the column; two columns sharing air; no ledge in leaf reach of `top`.
- **Basket row** `basketRows: [{ from: { x: 1000, floor: 900 }, baskets: [{ x: 1200, y: 880 }, { x: 1560, y: 960 }, { x: 1800, y: 930 }], to: { x: 2080, floor: 1010 } }]`. `from` and `to`
  are the two lips; `y` is a basket's rim. 120 wide, Easy 150. Petals are strung for you (`petals: false` for none). Never: a hop past the leaf on
  one jump; a basket flown over on both jumps that leaves him short of the next; two neighbours at one height.
- **One door for several rooms** `sharedDoor: { post: { x: 420, floor: 900 }, rooms: ['10', '11', '12'] }` (5-9; ENG-W5H's rooms by their `id`). He picks that golden
  post's orchid: a miss in any of them sets him at the FIRST one's door, all started again. He leaves it: each keeps its own door. Easy: once picked,
  his own door is kept for one miss more. Never: under two rooms; rooms not one after the other; a room in two shared doors; the post wilted, inside a
  room, or past the first door. A pot in a room starts again with it.
- **Lines** may wait on `on:` 'orchid:taken', 'orchid:taken2', 'orchid:kept' (walked on from a golden post, none picked), 'orchid:planted', 'orchid:carried'
  (only while he carries one: s55end), and 'orchid:rested' (put back at a post that is still his rest, 0.7 s after he stands there; lay ONE row at a low x, it
  answers wherever he is; a laid line is said once a save by itself). In code: `carriesOrchid(stats)`.
- **A pot far under the way** is safe for the bots now: waiting on its bark is a wait, and in a hollow shut by a wall they walk to it.
- **Dot's cards:** on Tips at most 2 start in any 30 s. Lay no second card close behind the first post's.
- **The leaf:** the bots open it only after a line has said "leaf" or "glide". The steam's card does; put steam, or a leaf line, before the baskets.

## STATE
@@STATE@@

## OWED
**Art (ART-W5C; every frame goes through ONE lookup, `drawDare` in `src/game/w5DareLook.ts`; each stand-in is deleted as its frame lands):**
orchidPost, orchidPostLit, orchidPostBud, orchidPostWilt, orchidPostAsleep (96x128: today World 5's trunk and pink orchid turned gold or grey); goldBloom
(44x44); steamPot, steamPotLid (today the painted teapot, its lid cut off so it can rattle); the steam (today soft baked breaths and the painted
dust strip); orchidBasket (today the puzzle kit's basket with painted orchids on it) and its rope.
**Words:** none; all are the lead's, held once in `DARE_TEACH`.

## What changed
- Rules, faults, laying: `src/game/w5Dare.ts` (POST :49, stepPost :78, postFaults :125, STEAM :168, steamOf :177, lidHop :223, steamFaults :245, BASKET :282,
  basketFaults :339, layDare :385). Look: `src/game/w5DareLook.ts`. Runtime: `src/game/pieces/darePiece.ts` (posts, steam `lifts`, `rest`, `restartRoom`,
  `held`/`restore`).
- The shared door: `src/game/w5Rooms.ts` :85 (SharedDoorRow), :136 (its faults), :350 (`sentTo`), :358 (`sendBack`); `w5Play.ts` :91, :308.
- Marked [ENG-W5F] in shared files: `engine.ts` :945 (tip, moment, savePlace for a piece), :3580 (a closed post saves nobody; CHECKPOINT! over the bloom), :5425
  (pots join the rooms), :7231 `savePlace`, :7279 and :7312 (the app's kept run), :11761; `lay.ts` :340 and :350 (rows), :852 (moments), :1426 (layDare), :1439;
  `realReach.ts` :204, `stageTime.ts` :428 (rides); `stageBest.ts` :71, `flagResume.ts`, `StageCleared.tsx` :185, `App.tsx` :1061 (save field `orchids`, end-card
  chip); `sfx.ts` `kettle`, `audio.ts` `playPot`; `w5Lines.ts`, `dotTips.ts`; `ropeArt.ts`.
- Bots: `tools/inspect/dareBot.ts` DARE_SKILL (`take` none | all | seed; `plant` on even seeds; `ride`; BOT.hollow), hook lines in `firsttimer.ts` (`dareWait`: a wait is no fall back).
- Tools: `tools/engine/w5fbar.ts` (the bar), `tools/engine/w5fshoot.mjs` (the stills).
- The line id is `w5.warmSteam`: `w5.steam` is the old sleepy pots' line, still played by shipped levels.

## The proof
@@PROOF@@

## Faults found on the way, and fixed
1. A pot's thinning was about 1.1 s too short in the real engine: a late rider could be let go short of `top`. Found by the sweep test.
2. Flown over on both jumps, a basket left him about 50 px short of the next (kid, seed 6, three falls). Now the maker refuses such a row.
3. Sideways, Dot's card lay across the rattling lid. It now keeps off the pot.
4. The bots were helped on after 1.5 s while they waited on a pot's own bark far under the way (DIRECT-55 found it: 2 of 34 runs). Fixed at 896a85b90;
   DIRECT-55 REPORTED 18 of 18 clean after it.

## Found, not mine
- `petals.test.ts` and `zones.test.ts` (both 4-7) and `padRide.test.ts` (the breath toy) are red on my base 8b4c8a2d0 run alone, the same on my head, and green on
  live main db5991b36: my base lacks live's last commits (4-7's data 69ad4d9d2 is one). ENG-W5JOIN CHECKED petals green on J2; zones and padRide not yet.
- In ENG-W5H's rooms toy, kid Easy seed 4 is helped once in its room 4 (the climb). The same with the shared door taken out.
- The dev page reloads once while its server first builds a toy; `w5fshoot.mjs` tries again (the log says "again").

## Learned
- Sweep a timed piece against the real engine's ride: the sum on paper (height over speed) was short by the leaf's slow start.
- A test for a fix must be seen red without it: my first one for fault 4 was green both ways and proved nothing.
- When a bot falls "just short", check what a child would do there before calling it the bot.

## Hours
@@HOURS@@
