# ENG-PERF47: 4-7's first-second stall, and 4-42's draw margin

STATE: DONE; the full unit set partial (below). Job 1: the 4-7 start gap is the measuring bot's own start (no engine fault; 4-7's first second 33-50 ms
both shapes with the bot's plan built during load). Job 2 LANDED, exact: 4-42 drawImageScreens upright 7.46 -> 6.94, sideways 7.22 ->
6.92; full gate PASS 50/50, A/B largest 0 at all 194 spots; lock 102/102; castBots 4-7 / 4-5 base = head.
RULED (the lead, 5:04 PM): job 1 harness-only, job 2 accepted. Done at 5:04 PM: trace/start47.mjs builds the bot's plan at load BY
DEFAULT (PB_PREBUILD=0 for the old way; checked: `"ctorMs":0 ... "preMs":435`, largest gap 33); reference/methods/gates.md
"Pitfalls" carries the two lines.
NEXT STEP: merge t-eng-perf47's code (inkBox.ts, protoArt.ts, groundInk.test.ts) for 0.10.17; the release's full set covers the gen2
test files I did not run.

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
| (a) toy, job 2 | `src/game/groundInk.test.ts` (2 tests). RED on 85ca11c9b, the toy alone: `the square no paint of the bank reaches is not stamped` (the square at 10496 stamped whole), `# fail 1`; the whole file fails there on the missing inkBox.ts. GREEN on b9b8e3103: `# pass 2`, `# fail 0`. Job 1: no engine change, so only a trace holds it | logs/toy-groundInk-only2-base-85ca11c9b.txt, logs/toy-groundInk-base-85ca11c9b.txt, logs/toy-groundInk-head.txt |
| (b) 4-7 start trace, 3 runs per shape, base beside head, the same minutes (4:00-4:06 PM, quiet machine) | largest gap in 4-7's first game second: base2 `33` ms in all 6 bot runs and 5 of 6 no-bot runs (one `50`), x 200; head `33` in all 6 bot runs and 5 of 6 no-bot (one `50`), x 200. First 5 s: no gap over 50 in any of the 24 runs (largest `50`: x 203 g 1.1-1.4 as the bot starts, or x 1497-1514 g ~4.9, the moss ride). Bot plan prebuilt (PB_PREBUILD); the 400-550 ms gap seen before is the bot's own start (job 1) | runs/base2/FRAMES5S.txt, runs/head/FRAMES5S.txt, runs/*/SUMMARY.txt |
| (b) other stages' starts (job 2 changes what every stage's ground draws) | 4-6 upright / sideways, 4-5 upright / sideways: first-second largest `33` base and head; 5 s largest 4-6 upright `50` both (x 752) | same files |
| (c) drawcheck FULL gate with stills, b9b8e3103 | `played 50 of 50 asked (scenario x orientation)`, `PASS (1301 s; ...)`, EXIT 0; uncut A/B at all 194 spots `largest 0`; worst drawImageScreens 6.72 (4-5-falls upright), re-judged verbose | logs/gate-full-b9b8e3103.txt, logs/gate-full-b9b8e3103-rejudged-verbose.txt |
| (c) 4-42, 3 runs, b9b8e3103 | upright `drawImageScreens 6.94 (limit 7.5)` all three (base 7.46), sideways `6.92` all three (base 7.22); EXIT 0 each; A/B port spot 0 23-34 values `largest 1` (the base's own backdrop-stop put-back: 25, largest 1), the rest 0 | logs/dc-4-42-b9b8e3103-run{1,2,3}.txt, logs/dc-4-42-base-cover.txt |
| (d) stills, base 85ca11c9b beside head b9b8e3103 | 4-7's start (x 203) and 4-42's spots 0, 1 (the basin) and 3, upright and sideways: the same picture (the falls' and fronds' animation phase differs run to run) | stills/*.jpg |
| look: a skipped square holds no paint (inkverify.cjs: every square read back from a COPY, never the square, at 10 places a stage) | b9b8e3103, 12 stages (4-42, 4-7, 4-5, 4-6, 1-1, 1-4, 2-6, 3-3, 3-1, 4-1, 7-3, 8-4): upright `TOTAL upright: squares read 6631, null boxes 1828, cut 0, paint outside a box or left undrawn 0`, EXIT 0; sideways `squares read 10135, null boxes 2647, ... 0`, EXIT 0 | logs/inkverify-b9b8e3103-{upright,sideways}.txt |
| (e) lock vs merged base | record 85ca11c9b `lock: wrote 3264 builds of 102 stages`; check b9b8e3103 `lock: 102/102 stages unchanged`, EXIT 0 | logs/lock-base-85ca11c9b.txt, logs/lock-check-head-b9b8e3103.txt |
| (e) castBots 4-7 every tier, seeds 1-40, both settings, fake and touch (as DIRECT-47B) | base = head, the files byte-identical: fake every row PASS 40/40 (9 rows), touch every row PASS 40/40; EXIT 0 | logs/castbots-4-7-{fake,touch}-*.txt |
| (e) castBots 4-5 seeds 1-12 both settings | base = head, byte-identical, every row PASS 12/12, EXIT 0 | logs/castbots-4-5-s1-12-*.txt |
| (e) tsc, generality | tsc EXIT 0; generality `PASS` (26 literals, 26 known) (7b1a3779d; b9b8e3103 only removes code) | logs/tsc-7b1a3779d.txt, logs/generality-7b1a3779d.txt |
| (f) 4-7's first 5 s frame log, base vs head | per run: ~290-299 rAF frames, median 17 ms, p95 17 ms, over 50: 0, base and head alike (headless rAF runs at 60; the game's 30 fps lock is inside it) | runs/base2/FRAMES5S.txt, runs/head/FRAMES5S.txt |
| noise | the loaded first series (load ~9: gate, castBots and lock beside it) read 50-67 first-second, 67-83 at the moss ride; the quiet series 33-50. Software renderer, 4 cores | runs/base-1st/ |
| (e) unit tests, the CLAUDE.md set, b9b8e3103 | PARTIAL, not finished by my hard stop: src/audio, src/game/*.test.ts and src/components ran whole: `2030` top-level ok, `1` not ok, the one red artUse.test.ts (inherited: the same on 85ca11c9b alone, `# fail 1`). Stopped in src/game/gen2 (darkBots and the files after it, ~160 files, not run by me). Every other test file that imports protoArt.ts or inkBox.ts, run alone: `# tests 51`, `# pass 51`, `# fail 0`, EXIT 0 | logs/unit-head-b9b8e3103.txt, logs/unit-importers-b9b8e3103.txt, logs/artUse-base-85ca11c9b-alone.txt |

## Found, not mine
- artUse.test.ts fails on the merged base alone the same way: `src/game/w4PropsData.ts#ledgeA` is drawn now and should come off
  src/game/artUse.allow.json (`# fail 1`, logs/artUse-base-85ca11c9b-alone.txt). Inherited; a level-data/allow-list edit, not mine.
- 4-7's first bank, both shapes, base and head alike: straight horizontal lines across the soil face at square rows
  (stills/4-7-start-sideways.jpg, rows ~520 and ~775 of each half).
- A game gap of 67-83 ms at 4-7 x ~1500, g ~5 (the moss ride's start) on the loaded first series (runs/base-1st/SUMMARY.txt, a loaded machine); 50 ms or
  under on the quiet series. Outside the first second.

## Learned
- A drawImage cut to a sub-rect is not pixel-identical to the whole draw on Chrome's canvas, even with the same mapping and a clear
  margin: the source rect's corner and size change how it samples (up to 6/255). Skip a draw whole, or prove the cut with the uncut A/B.
- Before blaming the game for a start stall, time the harness: pagebot's bot plans the whole stage in the frame its first input is due.

Hours and cost: 2:51 PM to ~4:55 PM ET, about 2 h 05 m (session created 2:50 PM, get_session); cost not shown by get_session.
Lessons applied (the card's): test first (RED on base, GREEN on head), prove nothing moved (lock, castBots), look at it (stills),
a red I did not cause run alone on the base (artUse).
