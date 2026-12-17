# ENG-HANG: the 4-3 page froze on Easy sideways at r7b's pad (base 0d7da4ea6, branch t-eng-hang)

## The find (CHECKED: I ran it and paused the page)
- Reproduced on 0d7da4ea6 with the LEAD-1209 pagebot (adult, Easy, sideways), plus a CDP probe (`tools/pagebot-hang.mjs`: when a
  page.evaluate does not come back in 8 s, Debugger.pause three times a second apart). Froze at wall 124 s, game 106.3 s, x 16,859.
- All three pauses, the same stack (vite's served lines): `sx w4Play.ts:787 / drawBank :843 / drawMistBank :648 / drawBack :598 /
  render engine.ts:9177 / GameEngine.loop engine.ts:1190`, top local `x=16879.399999999936` (trace/repro-base-hang-frames.txt).
- **It is the GAME (the render), not the bot or the harness.** A phone would freeze there too.
- Cause, `src/game/w4Play.ts:931-937` (base): the puff field's wrap loop
  `while (wx < x1) { u = ((wx - drift) % F.w + F.w) % F.w; end = min(x1, wx + (F.w - u)); ...; wx = end }`.
  When wx - drift lands a float step under a multiple of 680, F.w - u is about 1e-12, under half a float step at x ~16,000, so
  wx + (F.w - u) == wx and the loop never moves. It depends on the clock and x, so where the page first meets it is chance (a plain
  search finds it at many fractional x and drift values); Easy sideways met it at r7b, Normal did not.
- Brought in by ENG-MIST 6608c7bd2 (job 2, the baked puff field), merged in dfac770ad. Not on 2866a7fc3 or d76f6a15e (checked with
  merge-base --is-ancestor). Not the queue, not the molting line.

## What changed
- `src/game/w4Play.ts:932-935`: a piece left to the wrap that adds nothing at this x IS the wrap: `if (!(wx + (F.w - u) > wx)) u = 0;`,
  so every piece moves wx on by more than nothing (end > wx always while wx < x1). The pieces drawn are the same; no look changes.
- `src/game/mistWrap.test.ts` (new): drawBank over 901 times and x (the first the case the search found sticking), on a recording
  canvas whose transform `a` throws at 200,000 reads, so a stuck loop fails instead of hanging. Each row's pieces start at the bank's
  start, run end to end on whole pixels, end at its end, one per wrap. No stage id, world number, seed or x in engine code.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| red on 0d7da4ea6 (base w4Play.ts, the new test) | `# pass 0 / # fail 1`, `error: 'stuck: the transform read 200000 times in one bank'`, EXIT 1 | logs/red-base.txt |
| green on 59f42e01f | `# pass 1 / # fail 0`, EXIT 0 | logs/green.txt |
| plant (the fix line taken out) | `# pass 0 / # fail 1`, the same stuck error, EXIT 1 | logs/plant.txt |
| page, adult Easy SIDEWAYS, 59f42e01f | SHRINE at game 125.8 s, 0 lives, 0 hits, 0 rescues, 0 page / console errors; lines **BAR PASS** (5 lines, molting line x15,546) | trace/run-adult-easy-sideways.txt, trace/bar-adult-easy-sideways.txt |
| page, adult Normal SIDEWAYS, 59f42e01f | SHRINE at game 145.5 s, 0 lives, 0 hits, 0 rescues, 0 errors; lines **BAR PASS** | trace/run-adult-normal-sideways.txt, trace/bar-adult-normal-sideways.txt |
| tsc on 59f42e01f | EXIT 0 | logs/tsc.txt |
| touched 0d7da4ea6..HEAD (13 files, whole output) | `# tests 126 / # pass 126 / # fail 0`, EXIT 0 | logs/touched.txt |
| generality check | `103 engine files ... 26 literals, 26 known`, PASS | logs/generality.txt |
| lock (record on 0d7da4ea6, check on 59f42e01f) | `lock: 102/102 stages unchanged`, EXIT 0 (record: `lock: wrote 3264 builds of 102 stages`; the "gen2 gained verdicts and drops (not hashed)" line is the tool's own note, not a change) | logs/lock-record-base.txt, logs/lock-check-head.txt |

- The lines bar uses DIRECT-43's spots (trace-final/spots43.json, copied to tools/), as DIRECT-43 ran it; trace.py is LEAD-1209's.
- Pictures: the Easy still at wall 105 s (trace/fix-easy-s07.png) shows Pokey on r7b's pad by the tall cliff, the old freeze spot,
  playing on. The draw is unchanged, so no before/after pair.

## Found, not mine
- None. The lead asked (1:41 PM) for a grep for the same `wx + (w - u)` stepping shape: it is the only one. Every `while (a < b)` in
  src/game was read: w1Pits.ts:441, groundTiles.ts:81/548, passLines.ts:47, soil.ts:578/1023 step by fixed or random amounts far over a
  float step; riverArt.ts:258/337 (the only other modulo wraps) step by a fixed `L.w - 1`. Nothing else changed.

## Learned
- A frozen page: pause it over CDP (Debugger.pause, callFrames) before bisecting; three pauses named the loop in one run.
- A loop that steps by `end - wx` from a modulo must prove `end > wx`: at x in the tens of thousands a remainder under ~2e-12 adds nothing.

## Time
Start 1:33 PM ET; the find 1:40 PM; fix and page runs by 1:47 PM; lock record 1:51-2:00 PM, lock check 2:00-2:15 PM; this report 2:14 PM. About 45 min of the 1 h 15 budget.
