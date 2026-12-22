# ENG-W5F: 5-5's pieces: the golden orchid post, the wilted post, teapot steam, the basket row

## For the level builder (read first)
Rows on a `DirectLayout` beat; rules and numbers in `src/game/w5Dare.ts`. The maker THROWS, in words, on every "never" below. The five toys
(`src/game/direct/dareHarness.ts`) are working rows to copy.
- **Golden post** `posts: [{ x: 620, floor: 900 }]`. Saves him like a flag. Standing at it, a crouch held 0.9 s picks its orchid; the post greys and the
  rest before it is his again. Easy: a bud saves him once more. Never: under 70 px of hard bark each side; within 130 px of a stump, fern or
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
- **Lines** may wait on `on:` 'orchid:taken', 'orchid:taken2', 'orchid:kept' (walked on from a golden post, none picked), 'orchid:planted', and 'orchid:carried'
  (only while he carries one: s55end). In code: `carriesOrchid(stats)`.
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
- Rules, faults, laying: `src/game/w5Dare.ts` (POST :48, stepPost :77, postFaults :124, STEAM :167, steamOf :176, steamFaults :236, BASKET :273, basketFaults :330,
  layDare :376). Look: `src/game/w5DareLook.ts`. Runtime: `src/game/pieces/darePiece.ts` (posts, steam `lifts`, `restartRoom`, `held`/`restore`).
- Marked [ENG-W5F] in shared files: `engine.ts` :943 (tip, moment, savePlace, passTip for a piece), :3578 (a closed post saves nobody), :7248 `savePlace`, :7307
  (the app's kept run); `lay.ts` :336 (rows), :836 (moments), :1431 (layDare); `realReach.ts` :204, `stageTime.ts` :428 (rides); `stageBest.ts` :71, `flagResume.ts`,
  `StageCleared.tsx` :185, `App.tsx` :1061 (save field `orchids`, end-card chip); `sfx.ts` `kettle`, `audio.ts` `playPot`; `w5Lines.ts`, `dotTips.ts`; `ropeArt.ts`.
- Bots: `tools/inspect/dareBot.ts` DARE_SKILL (`take` none | all | seed; `plant` on even seeds; `ride`), two hook lines in `firsttimer.ts`.
- Tools: `tools/engine/w5fbar.ts` (the bar), `tools/engine/w5fshoot.mjs` (the stills).
- The line id is `w5.warmSteam`: `w5.steam` is the old sleepy pots' line, still played by shipped levels.

## The proof
@@PROOF@@

## Faults found on the way, and fixed
1. A pot's thinning was about 1.1 s too short in the real engine: a late rider could be let go short of `top`. Found by the sweep test.
2. Flown over on both jumps, a basket left him about 50 px short of the next (kid, seed 6, three falls). Now the maker refuses such a row.
3. Sideways, Dot's card lay across the rattling lid. It now keeps off the pot.

## Found, not mine
- The dev page reloads once while its server first builds a toy; `w5fshoot.mjs` tries again (the log says "again").

## Learned
- Sweep a timed piece against the real engine's ride: the sum on paper (height over speed) was short by the leaf's slow start.
- When a bot falls "just short", check what a child would do there before calling it the bot.

## Hours
@@HOURS@@
