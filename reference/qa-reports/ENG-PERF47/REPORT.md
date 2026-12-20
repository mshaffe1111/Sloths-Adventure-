# ENG-PERF47: 4-7's first-second stall, and 4-42's draw margin

STATE: PENDING_STATE
NEXT STEP: PENDING_NEXT

Lane ENG-PERF47 (Opus 5.5 high), branch t-eng-perf47. Base: t-direct-47 edbc43824 + `git merge --no-ff 903a777ac` = 85ca11c9b, merged
clean. Start 2:51 PM ET. Code head b9b8e3103. Brief: reference/handoffs/briefs-1220/eng-perf47.txt (lead branch ccr-30301e37-pzupmq).
Machine: 4 cores, 16 GB, headless Chromium with a SOFTWARE renderer (no GPU): every frame number here is this container's, not a phone's.

## Job 1: 4-7's start gap. CAUSE: the measuring bot's own start, not the game. No engine change.
- Trace (trace/start47.mjs = DIRECT-47B's pagebot47.mjs + a CPU profile from the stage going live + the bot start's own timings), merged
  base, 4-7 adult Normal upright: FirstTimerRun's constructor took `406` ms from page t 14372; the gap, `400` ms, ends at 14773 (g 0.77,
  x 200). CPU profile inside the gap: `320.6ms FirstTimerRun inspect/firsttimer.ts:2847` -> findRoute -> validateStage -> levelCheck
  walk / mossOutcomes (`245.0ms walk game/levelCheck.ts:883`), and generateStage (`54.1ms`); root `start :12`, the harness's own start()
  in its update hook (runs/base-prof-aNu/gapprof.txt). The bot builds its whole-stage route plan inside the frame its first input is
  due; 4-7's moss rows make the plan long. 4-6 on the same harness: constructor `92` ms, gap `133` (runs/base-4-6-aNu.txt).
- The same page with NO bot: 310 frames, largest gap `50` ms, none over 50 in the first 5 s (runs/base-nobot-aNu).
- Harness change only (trace/start47.mjs PB_PREBUILD=1): the bot's plan is built while the stage loads (404 ms, page t 3652, before the
  stage goes live at ~7400), so the frame log measures the game. Every other stage's start: unchanged (no engine change for job 1).

## Job 2: 4-42's drawImageScreens. LANDED (b9b8e3103)
- What 4-42 drew that it need not: at its worst spot (the basin, x 2350, upright) the painted ground squares (protoArt.ts
  drawGroundChunks) were 15 stamps, `1.000 screens drawn  0.310 changed` (covered.mjs, logs/covered-4-42-port-base.txt). 6 of the 15 lay
  over the open basin left of the cliff: painted (inside the 300 a bank's end may reach, paintTile's coarse test), stamped whole every
  frame, and wholly clear (read back from a copy: alpha 0 everywhere).
- `src/game/inkBox.ts` (new, 140 lines): `inkContext(g)` wraps a 2D context; every call that can paint widens a box, in the canvas's
  pixels: each shape's box under its transform, a stroke by its width and miter, a shadow's blur and offset, cut to the clip's box
  (save/restore/reset kept) and to the canvas; text, a Path2D or a filter take the whole canvas. No pixel is read back (§2.9).
- `src/game/protoArt.ts` paintTile (~2529): each square is painted through inkContext and keeps its box (`squareInk`).
  drawGroundChunks (~2502): a square whose box is null (its paint reached nothing) is not stamped; every other square is stamped exactly
  as before. `groundSquaresInk()` (TEST, tools) lists the squares for the pixel check. The wall squares (~1515) are untouched.
- Tried and dropped (logs kept): cutting a square to its box. A top/left cut moved the GPU's sampling of the whole square, up to 6 of
  255 inside the soil (logs/dc-4-42-head3-cover.txt, head4-phase.txt); a right/foot-only cut still moved it on 1-8 (full gate on
  7b1a3779d, `1-8 port spot 3 ... 13246 channel values differ (largest 3)`, logs/gate-full-7b1a3779d.txt, logs/dc-1-8-head.txt). At
  4-42 the cut bought nothing over the skip (`6.94` / `6.92` either way, logs/dc-skiponly-4-42-1-8.txt), so only the exact skip landed.

## The bar
| bar | result | log |
|---|---|---|
PENDING_ROWS

## Found, not mine
- artUse.test.ts fails on the merged base alone the same way: `src/game/w4PropsData.ts#ledgeA` is drawn now and should come off
  src/game/artUse.allow.json (`# fail 1`, logs/artUse-base-85ca11c9b-alone.txt). Inherited; a level-data/allow-list edit, not mine.
- 4-7's first bank, both shapes, base and head alike: straight horizontal lines across the soil face at square rows
  (stills/4-7-start-sideways.jpg, rows ~520 and ~775 of each half).
- A game gap of 67-83 ms at 4-7 x ~1500, g ~5 (the moss ride's start) on the loaded first series (runs/base-1st/SUMMARY.txt); 50 ms or
  under on the quiet series. Outside the first second.

## Learned
- A drawImage cut to a sub-rect is not pixel-identical to the whole draw on Chrome's canvas, even with the same mapping and a clear
  margin: the source rect's corner and size change how it samples (up to 6/255). Skip a draw whole, or prove the cut with the uncut A/B.
- Before blaming the game for a start stall, time the harness: pagebot's bot plans the whole stage in the frame its first input is due.

Hours and cost: PENDING_COST
