# ENG-SKY31: the 3-1 sky's draw cost under the phone limit (engine line)

Base origin/t-w3 ec50ae374. Branch t-eng-sky, code head 1f4ad055 (every number below is from that head unless it says base).
Clock: on 4:36 PM ET, budget 1 h 30, all runs done 6:21 PM (1 h 45), report pushed before the 2 h hard stop. Every line is CHECKED by ENG-SKY31 (run or opened by me) unless marked REPORTED.

## EXACT NEXT STEP (lead)
1. **Rule on the look, sideways** (pictures: `stills/compare-3-1-sky-844x390-spot3.png`, `...-spot0.png`): the change is NOT pixel-identical
   sideways. About 91% of pixels move 1-2 levels of 255, 0.4-0.5% move 3-5, nothing more beyond base-vs-base noise. I see no difference.
   Yes: merge t-eng-sky. No: stop; there is no zero-change cut that reaches 7.2 (see "What did not work").
2. **Listed layout 9 (seed 43) upright FAILS the draw check on gradients, 3.00 > 2, INHERITED** (same on base, log below): `w3CapsArt.ts:114`
   drawTrunkTop makes one radial gradient per trunk top per frame. Fix (about 20 min, not started, the clock): bake the hollow's glow once as
   two small pictures (weakest, strongest) and add them at (1-k) and k; added light sums, so the glow is the same with no gradient a frame.
3. **Upright has thin room and this job did not widen it**: 3-1-sky upright is 6.85 to 7.30 over 11 listed layouts (limit 7.5; worst list
   index 4, seed 18). Upright draws exactly as on base (see "Why upright is untouched").

**Bar 4 CLOSED (REPORTED by the lead, 6:28 PM ET):** the lead shot 8-4 sideways himself (3 dark spots, base ec50ae374 vs 1f4ad055: 66-76% of
pixels move 1-2 levels, over 12 only in the hanging strings; same picture). Look ACCEPTED on 3-1 and World 8; REL-W3 merges 1f4ad055 into t-w3.
Next steps 1 and the 8-4 strings question are settled by that; step 2 (the trunk-top gradient) goes to the next engine lane.

## What changed
- `src/game/scenery.ts:2365-2389` VIG, vignetteAlpha, liftable, edgeVignette, liftUnderVignette; `:2393-2429` vignettePic, takeVignette;
  `:2492` renderOverlay leaves a taken vignette out; `:2622` the glow motes are lifted under a taken vignette.
- `src/game/zoneArt.ts:699, 755-770` drawDarkness `under`: the veil is brought to its strength in its own half-size canvas
  (destination-in), the picture laid under it (destination-over), and the screen gets ONE full-screen picture.
- `src/game/engine.ts:8217-8234, 8295-8296` the one call site: taken only when the veil draws and no bloom, World 5 light or drowsy veil lies between.
- So: on a WIDE view, in a glow-mote world (3, 6, 8), a dark frame draws vignette + veil as one full-screen stretch, not two: -1.00 screen.
- `tools/perf/run.mjs`, `drawcheck.mjs`, new `byspot.mjs`: `PERF_LAYOUT=n` (a listed stage's n-th proven layout, list fetched first),
  `PERF_BY_SPOT=1` (call sites per spot). Both off by default; the gate's play is untouched (it plays list index 1, see Found).
- Test `src/game/veilVignette.test.ts` (6 tests): RED on base (`logs/test-red-on-base.txt`: pass 0, fail 2 of its first two), GREEN after.

## Proof (the brief's bar)
| # | Bar | Result | Log |
|---|-----|--------|-----|
| 1 | drawcheck 3-1 + 3-1-sky, both ways | PASS, from the full run (`PASS (1118 s)`, EXIT 0). drawImage screens base -> now: **3-1-sky sideways 7.74 -> 6.74** (bar: at most 7.2), 3-1 sideways 6.68 -> 5.67, 3-1-sky upright 7.09 -> 7.09, 3-1 upright 6.17 -> 6.19 (upright is the same code path as base: noise). 3-1-sky sideways gradients 2.00 of 2 (unchanged, at the limit) | `logs/drawcheck-full-1f4ad055.txt` |
| 2 | 3-1-sky on 10 other listed layouts | 11 layouts (list index 0-10; 1 is the gate's). drawImage screens upright / sideways: 0: 7.04/6.57, 1: 7.09/6.75, 2: 6.96/6.59, 3: 6.92/6.55, 4: **7.30/6.78 (worst)**, 5: 6.85/6.64, 6: 6.92/6.57, 7: 6.97/6.58, 8: 7.07/6.57, 9: 7.23/6.68, 10: 7.20/6.58. All under 7.5. Ten PASS; index 9 FAILS on gradients 3.00 upright (inherited: base at the same layout: gradients 3.00 upright AND drawImage 7.69 sideways, 2 breaches) | `logs/layouts-1f4ad055/`, `logs/base-ec50ae374-3-1-sky-layout9.txt` |
| 3 | full drawcheck vs base | 48 scenarios, `PASS (1118 s)`, EXIT 0 (base: FAIL, 1 breach). Better: 3-3 sideways 6.61 -> 5.74, 8-4 sideways 6.59 -> 5.59, 3-1 and 3-1-sky sideways -1.00. drawImage screens worse anywhere: +0.02 at most (2-7 upright, 3-1 upright, 2-4 sideways +0.01), all on frames my path cannot run on (Worlds 1-2 have no veil; upright never takes it). Largest unrelated movement, the run-to-run noise: 1-4 sideways drawImageCalls 290.00 -> 308.38 (World 1), 2-9 sideways shrunk 11.00 -> 13.50. Every moved cell listed in `logs/drawcheck-full-base-vs-1f4ad055.txt`. Worst after: 7.09 (3-1-sky upright) | `logs/drawcheck-full-1f4ad055.txt`, `logs/drawcheck-full-base-ec50ae374.txt` (base: FAIL 1 breach, 1323 s) |
| 4 | the look, 390x844 and 844x390, before/after | UPRIGHT identical (spot 2: 100.00% same, max 0; spots 0, 1, 3 differ only where base differs from itself, the swaying bead strings at the top). SIDEWAYS: 7.3-11.6% same, 87.7-91.3% off by 1-2, 0.41-0.55% by 3-5, over 12 only the noise (spot 3: 20,204 px vs 20,076 base-vs-base). Opened by me: both spot-3 sheets | `stills/`, `logs/pixdiff-base-vs-1f4ad055.txt` |
| 4b | the other dark stage (lead, 5:53 PM): 8-4, World 8, sideways, 4 spots | Under the top 100 px: max difference 4-5 levels, nothing over 5 at any spot (middle third max 2, edge sixths max 3-4); 66-74% of pixels move 1-2. OPEN, not explained in the clock: the hanging strings in the top 100 px differ (max 125-171) although base-vs-base was 100.00% identical on this stage; on 3-1 the same strings differed base-vs-base. Sheets `stills/compare-8-4-844x390-spot0..3.png`, opened by me: spot 2 | `logs/pixdiff-8-4-base-vs-1f4ad055.txt` |
| 5 | lock, every stage, 4 layouts, both settings | `lock: wrote 816 builds of 102 stages` on base, then on 1f4ad055 `lock: 102/102 stages unchanged`, EXIT 0 = CHANGED 0 | `logs/lock-check-1f4ad055-vs-ec50ae374.txt` |
| 6 | tsc; tests | `npx tsc --noEmit -p .` clean. 32 test files that import scenery/zoneArt/engine + the new one: `# tests 131 # pass 131 # fail 0`, EXIT 0. generalitycheck PASS (26 literals, 26 known) | `logs/tests-1f4ad055.txt` |

## The trace (base, `logs/trace-byspot-3-1-sky-land-base.txt`)
3-1-sky sideways: spots 7.23 / 7.32 / 7.36 / **7.75**. Every spot carries the same fixed stack, about 6.9 screens: backdrop strips 2.17 +
their feet 0.34, ground squares 1.00, vignette 1.00, dark veil 1.00, sky layer 0.91-0.97, light pool 0.43. Spot 3 is the tower's floor: the
exit door's art and glows add about 0.5.

## What did not work (so nobody tries it again)
- Drawing only the sky layer's inked boxes: the lights' boxes overlap so much that joining them gives one box over 84% of the layer.
- Dropping the clear ground squares (ENGINE-LINE ITEM, about 0.3-0.5 screen in a tower: `protoArt.ts:2241` paintTile makes a square under any bank's
  300 px reach, `:2235` stamps it every frame; 7 to 14 of 15-24 on screen are 100% clear): the walls' 300 px reach keeps them, and finding a square
  empty needs a pixel read-back, which the perf rules forbid in a frame.

## Why upright is untouched
Upright the vignette's rings cross (inner 0.55 x height is larger than outer 0.78 x width): it is at its full 0.3 over the MIDDLE of the
screen and clears toward the corners. Under it a mote must be lifted by 1/0.7, and a bright mote's core cannot be (added light stops at
white): my first build dimmed upright spore motes by up to 30% (166 to 118 of 255). So only a wide view hands the vignette over.

## Found, not mine
- **The draw check plays list index 1 (seed 7), not `?layout=1`'s seed**: `window.__play(id)` never reads `?layout=` (App.tsx:711), the
  layout number stays unset and `playSeedFor(id, 1)` picks index 1. The run's sky box (lip 358..514, y 9821) is seed 7's.
- **Upright, the "edge" vignette darkens the middle of the screen by 30%** in every world (scenery.ts vignettePic: the radii are by height
  and width, not by the short and long side). A look question for Matt, not changed here.
- The seed list's 3 s wait runs on the page's fake clock in the harness, so a slow list load can play the stand-in (same seed today).
- Run-to-run stills differ unless the stage is started twice and drawn at a fixed game time (`stills.mjs` does both now).
- engine.ts:8264 has an inner `bloom` (the sky's) inside the block where my outer `bloom` (the polish bloom, :8217) is in scope: legal, worth a rename.

- The lead's and REL-W3's messages of 4:39 to 5:53 PM reached this session only at 6:21 PM (11 queued at once): I worked from the brief
  and my own notes to the lead, and did the 5:53 asks (the World 8 sheet) after the report.

## Learned
- The draw check's call sites are run averages; the judged number is one spot's. `PERF_BY_SPOT=1` + `tools/perf/byspot.mjs` names a spot's own.
- Two "over" layers fold into one exactly, but anything drawn between them with added light must be lifted, and a lift stops at white.

## Hours and cost
1 h 45 min of clock (4:36 to 6:21 PM ET), one session, no helpers. Cost: get_session gives no figure (REPORTED: none shown).
