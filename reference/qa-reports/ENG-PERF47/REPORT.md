# ENG-PERF47: 4-7's first-second stall, and 4-42's draw margin

STATE (in progress): job 1 traced (the stall is the page bot's own start, not the game); job 2 landed (code head 7b1a3779d). The bar is
running: drawcheck FULL gate, lock, castBots 4-7 / 4-5, inkverify sideways, then the head start traces beside a fresh base series.
NEXT STEP: finish the bar rows below; then the lead's word on job 1 (harness fix only).

Lane ENG-PERF47 (Opus 5.5 high), branch t-eng-perf47. Base: t-direct-47 edbc43824 + `git merge --no-ff 903a777ac` = 85ca11c9b, merged
clean. Start 2:51 PM ET. Brief: reference/handoffs/briefs-1220/eng-perf47.txt (lead branch ccr-30301e37-pzupmq).

## Job 1: 4-7's start gap (CAUSE: the measuring bot's own start; no engine change)
- Trace (trace/start47.mjs = DIRECT-47B's pagebot47.mjs + a CPU profile from the stage going live + the bot start's own timings),
  merged base, 4-7 adult Normal upright: FirstTimerRun's constructor took 406 ms, starting at page t 14372; the gap, 400 ms, ends at
  14773 (g 0.77, x 200). The CPU profile inside the gap: 320.6 ms under `FirstTimerRun` (tools/inspect/firsttimer.ts:2847) ->
  findRoute -> validateStage -> levelCheck walk / mossOutcomes (245 ms), and generateStage (54 ms); its root is the harness's `start`
  in its update hook (runs/base-prof-aNu/gapprof.txt). The bot builds its whole-stage route plan in the frame its first input is due;
  4-7's moss rows make that plan long (4-6's: 92 ms, gap 133: runs/base-4-6-aNu.txt).
- The same page with NO bot: largest gap 50 ms, none over 50 in the first 5 s (runs/base-nobot-aNu).
- Harness fix (trace/start47.mjs PB_PREBUILD): the bot's plan built while the stage loads (page t 3652, 404 ms, before the stage goes
  live at ~7400), so the frame log measures the game. Base series, 3 runs per shape, bot and no bot (runs/base/SUMMARY.txt): 4-7's
  largest first-second gap 50-67 ms in all 12 runs (<= 120, PERFORMANCE-RULES §1). Machine: 4 cores, software renderer (headless
  Chromium, no GPU), load ~1 at the time; frame numbers are this machine's, not a phone's.

## Job 2: 4-42's drawImageScreens (LANDED)
- What it drew that it need not: at 4-42's worst spot (the basin, x 2350, upright) the painted ground squares
  (protoArt.ts drawGroundChunks) were stamped whole: 15 squares, 1.000 screen a frame, of which leaving them out changed 0.310
  (covered.mjs, logs/covered-4-42-port-base.txt): the squares over the open basin, left of the cliff, held no paint at all, and the
  squares at the cliff and the floor were mostly air.
- `src/game/inkBox.ts` (new): `inkContext(g)` wraps a 2D context; every call that can paint widens a box (each shape's box under its
  transform, a stroke's width and miter, a shadow, cut to the clip's box and to the canvas; text or a filter: the whole canvas). No pixel
  is read back (PERFORMANCE-RULES §2.9).
- `src/game/protoArt.ts` paintTile: each square is painted through inkContext and keeps its ink box (`squareInk`, margin 4 px).
  drawGroundChunks: a square whose paint reached nothing is not stamped; one it reached is stamped cut on its RIGHT and FOOT to its box,
  from the whole square's own corner (same source corner, scale and place); a square painted at another scale (the zoom moving) is drawn
  whole as before. `groundSquaresInk()` exposes the squares for the pixel check.
  - Why right and foot only: a top/left cut moved the source rect's corner and the GPU sampled the square differently, up to 6 of 255
    inside the soil (uncut A/B, logs/dc-4-42-head3-cover.txt port spot 1: 10191 values, largest 5; head4: land spot 1 19140, largest 6).
    That variant reached 6.81 upright; I dropped it for the exact one.
- Toy `src/game/groundInk.test.ts` (2 tests): RED on 85ca11c9b ("the square holding the bank's end ... is stamped 256.0 wide, not
  whole", logs/toy-groundInk-only2-base-85ca11c9b.txt; the whole file fails on the missing inkBox.ts, logs/toy-groundInk-base-...),
  GREEN on head (logs/toy-groundInk-head.txt).

## The bar (filled as the runs finish)
| bar | result | log |
|---|---|---|
| (a) toy | groundInk.test.ts RED on 85ca11c9b, GREEN on head (`# pass 2`, `# fail 0`). Job 1: no engine change; only a trace holds it | logs/toy-groundInk-*.txt |
| drawcheck 4-42 (first run, head 6342eccb1 code) | upright `drawImageScreens 6.94 (limit 7.5)` (base 7.46), sideways `6.92` (base 7.22); `PASS`, EXIT 0 | logs/dc-4-42-head5-corner.txt, logs/dc-4-42-base-cover.txt |
| uncut A/B (the cut squares put back whole, same page and state) | 4-42 head: port spot 0 `25 channel values differ (largest 1)` (the base's own: 25, largest 1), spots 1-3 `0`; land spot 0 `5 ... (largest 1)`, spots 1-3 `0` | logs/dc-4-42-head5-corner.txt |
| skipped / cut parts hold no paint (inkverify.cjs: every square read from a copy at 10 places a stage) | upright: 4-42 486 squares (110 null boxes, 50 cut), 4-7 354, 4-5 698, 4-6 453, 1-1 626, 1-4 453, 2-6 456, 3-3 439, 4-1 1052: `paint outside its box 0`, `paint left undrawn 0` each | logs/inkverify-upright.txt |
| 4-7 start, drawcheck at x 203 | base upright 6.09 / sideways 6.69; head 6.09 / 6.43 | logs/dc-4-7-start-*.txt |
| generality, tsc (head 7b1a3779d) | `PASS` (26 literals, 26 known), tsc EXIT 0 | logs/generality-7b1a3779d.txt, logs/tsc-7b1a3779d.txt |

## Found, not mine
- 4-7's first bank (x ~0-1200, both shapes, base and head alike): straight horizontal lines across the soil face at square rows
  (stills/4-7-start-sideways-spot0.jpg, rows ~520 and ~775 of the top half). Not caused by this change (the base shows them).
- One game gap of 67-83 ms at 4-7 x ~1500 g ~5 (the moss ride's start), outside the first second (runs/base/SUMMARY.txt).
