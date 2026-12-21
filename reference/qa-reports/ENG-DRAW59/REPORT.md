# ENG-DRAW59 report

**STATE: DONE at f984986d1 (code). Every bar item below has its counts line. NEXT STEP (the lead's): rule on the cocoon's named change (5-5, below), and brief ENG-LAIRDRAW from the list at the end.**
Branch `t-eng-draw59`, base `t-eng-w4mid` 2b2428a60 (code 2ea813937). All times are ET.

## What changed
- `src/game/w5Look.ts`
  - World 5's light (`drawW5Light`, ~:1500): the gradients are made once per mood on a unit span at the origin (`w5LightFor`), then laid over the view at fill time by the transform (`fillView`: translate, turn, scale evenly). Before, they were remade whenever the view size changed, and the camera's zoom eases, so 3 a frame. The beam is turned and scaled per beam.
  - The shrine's lanterns (:1439), door glow (:1450), a reached pennant (:1490), the thread glint (:834): each glow is built once at the origin (`cachedRadialGradient`) and filled translated, its breathing alpha set by `globalAlpha` (`fillGlow`, :1624).
  - Cake halo (:370): one gradient per cake size, breathing by a scale about its middle.
  - Cocoon halo (:1071): `drawHaloed` (:1586) bakes the piece with its shadowBlur halo into a canvas once, at the screen's scale rounded up to a 1/16-doubling step (as envKit's plant pictures do), then draws it with one drawImage. No shadowBlur on a frame.
- `src/game/gradCache.ts:38`: `cachedRadialGradient`, the radial partner of the existing `cachedLinearGradient` (per context, capped).
- `src/game/flora.ts:674-725` `fernFrond`: when the two leaflet colours are opaque and the draw is at full alpha with source-over (`opaqueMerge`), all leaflets of a side go in one path. That is 2 fills a frond, not about 18. The dice are rolled in the same order, so every frond keeps its shape. Otherwise it fills one leaflet at a time, as before.
- `src/game/envPlants.ts:656-672` ohia: the pompom's 16 threads keep their own order, and each run of one colour is one stroke: 11 strokes a tip, not 16. (A first try with 2 strokes a tip changed the pompom centres; see below.)
- `src/game/artKit.ts:74` `opaqueMerge`: the guard. A see-through colour, a faded draw or a blended draw keeps one shape per fill, because overlaps there were darker.
- `tools/perf/limits.json`: scenarios + `5-5`, `6-5`, `9-6`, `10-9`. The limits did not move.
- `src/game/drawCounts59.test.ts`: 6 tests. Red on base for 4 of them (`test-red-on-base.txt`: World 5 light 90 gradients over 30 frames; fern 18 fills; ohia 51 strokes; cake and glint). The other 2 pass on base: the gradCache helper (added with the test), and the see-through guard (base already filled one leaflet at a time).

## How the four stages were picked
I measured all 40 stages of worlds 5, 6, 9 and 10 on base (`base-survey-w5-6-9-10.txt`, table `survey-table-base.txt`): `FAIL: 25 breach(es) (1989 s)`. Per the lead's ruling (B), the boss lairs are left out (separate job, list below). I then re-measured the top candidates of each world on head (`head-candidates.txt`, `PASS (772 s)`). The pick is the most draw calls a frame (fills + strokes + drawImage) at the worst spot, in either orientation:
- World 5: **5-5** sideways, 919 (next 5-2, 841).
- World 6: **6-5** sideways, 531.13 (next 6-4, 498.75).
- World 9: **9-6** sideways, 1,097.67 (next 9-3, 986.13).
- World 10: **10-9** sideways, 524.5 (10-1 has 513, within 2%, and the most drawImage calls, 296 of 400).

Stages left off the candidate list were lighter on base, and this job only removes calls, so the pick holds.

## Proof table
| Bar | Result | Log |
|---|---|---|
| (a) full draw check, the gate's whole list + 4, timed alone | `played 58 of 58 asked (scenario x orientation)`, `PASS (1159 s)`, `real 19m18.948s`, head f984986d1, alone (nothing else of mine running; the other engine lane is in its own container) | head-FULL-drawcheck.txt |
| (a) 5-1, 9-1 alone, both shapes | final head f984986d1: `PASS (117 s)`. 5-1 gradients 4.13→0.13 upright, 3.00→0.00 sideways; 9-1 fillStroke 1,819.63→836 sideways, 1,188→456 upright. Base: `FAIL: 3 breach(es) (115 s)` | head-final-5-1-9-1.txt, base-5-1-9-1.txt |
| (a) breached-on-base stages | 5-4, 5-7, 9-8 (2,062.75→724.75) clear at da6d16ec3; 5-2 and 5-5 clear at cc1c894e0 (`PASS (772 s)`) | head-survey-breached.txt, head-candidates.txt |
| (b) same look | see "Same look" below | ab-same-page-*.txt, stills/ |
| (c) memory | see "Memory and load" below | — |
| (d) tsc | clean | — |
| (d) test files importing a changed file, one process each | placement 8/0, gradCache 3/0, w5QA5 10/0, envW2 3/0, w5Stage55 14/0, drawCounts59 6/0 (`# pass n` / `# fail 0` each), head f984986d1; registrycheck `PASS` | tests-head.txt |
| (d) drawcheck.test.mjs | `# pass 4` `# fail 0` | drawcheck-test-head.txt |
| (d) lock vs 2ea813937 | `lock: 102/102 stages unchanged` at da6d16ec3 and again at the final head f984986d1 (base record at 2b2428a60, whose code is 2ea813937: `lock: wrote 3264 builds of 102 stages`) | lock-check-head.txt, lock-check-head-final.txt, lock-record-base.txt |
| (d) generalitycheck | `PASS` | generality-head.txt |

## Same look
Comparing stills from two separate runs is useless here. The bird and the hanging vines land in different places run to run, so 1.36M of 1.41M pixels differ whatever the code. So each still is drawn twice in **one page, one frame**: a scratch copy of the head draws the old code on a flag (`ab-patch-not-shipped.diff`, **not shipped**), and the harness's still pass draws each spot both ways.
- **5-1**, all 8 spots: the largest difference is 1 of 255, in 16 to 3,931 channel values a still.
- **9-1** after the ohia fix: the largest difference is 37. About 95% of differing pixels are under 8 levels, and under 100 pixels a frame are over 8, all of them edge smoothing.
- **Lava fern up close** (`stills/9-1-land-1-lavafern-x4.png`): 647 pixels differ in a 90×90 crop, the largest 26 at 2 isolated pixels. No light/mid colour flip: leaflets of opposite sides only meet under the stem's stroke.
- **Ohia, first try**: drawing all light threads last made each pompom centre lighter and more orange (largest 68). Fixed in da6d16ec3: the threads keep their order. `stills/9-1-land-1-ohia-x4.png` shows it now matches.
- **Named change**: the cake halo's inner edge now breathes with the halo, by 5% of a fifth of the cake (it was held still).
- Pictures: `stills/*-base-vs-head.jpg` (full frames at 2x, upright and sideways, at the breach spots) and `stills/*-x4.png` (crops with the difference ×4).

**World 5 sites and the four added stages** (same-page A/B, `ab-same-page-w5-and-added.txt`, final code):
- 5-2 (cake halo, glint): largest difference 2. 5-7 (glint, shrine): largest 1. 10-9: 0 at every spot.
- 6-5: largest 34 at spot 2 sideways. 9-6: largest 45 at spot 0 sideways. In both, nearly every differing pixel is under 8 levels (6-5 spot 2: 1,829 of 1,852; 9-6 spot 0: 4,811 of 4,858): fern leaflet edges.
- **5-5, the cocoon (named change)**: largest 66 sideways, 31 upright, all inside the cocoon's painted wrap lines (`stills/5-5-land-3-cocoon-x2.png`, `5-5-port-3-cocoon-x2.png`). The halo itself matches. The piece is now resampled twice (sheet → baked copy at the screen's scale rounded up by at most 4% → screen), so its fine lines are a hair softer. 6,021 of 6,870 differing pixels are under 8 levels; to the eye the pair is the same. If the lead wants it exact, the fix is to bake at the exact screen scale and re-bake when the zoom changes.

## Memory and load
- 9-1: nothing is baked. The fern and ohia fix only merges paths, so 0 MB is added and nothing is done at load.
- World 5: the kept gradients are a handful of objects (under 1 KB).
- The cocoon halo bake adds one canvas per cocoon piece and scale step, made the first time a cocoon is drawn (not at load, and off the main canvas). A 46-wide piece is about (46k + 40)×(~120k + 40) px. At k = 2 that is about 0.13 MB per piece, and the map is capped at 24 entries. That is far under §2.13's ~300 MB.
- First-second frames: not measured on a phone in this job. Nothing new runs at load. The one-time cocoon bake is one shadowed drawImage of one piece: the same work the old code did on every frame, now done once.
- What the real game gains (lead's item 3): the gate's frames are exactly the first-meeting frames, before the idle bake lands. On 9-1 sideways at x 10323 they drop from 1,819.63 to 836 fills and strokes. On 9-8 they drop from 2,062.75 to 724.75, and on 6-5 sideways from 1,435 to 427. The ohia saves 5 of 16 strokes a tip in every frame, because it is never baked.

## Harness fact (lead's item 4: not changed in this job)
Under the perf harness's fake clock, envKit's idle queue never drains. A debug probe on 9-1 found 7,029 stamp misses over 4 spots and 0 pictures used. So the gate always sees decor plants drawn as paths, i.e. the first-meeting frames, never the baked steady state. The ohia is never baked even in real play, because its glow uses 'lighter', which the bake refuses.

## Found, not mine: the boss lairs (starting list for ENG-LAIRDRAW)
Base 2b2428a60, from `base-survey-w5-6-9-10.txt`. On head (`head-survey-breached.txt`) they are unchanged, except that 9-10's fills and strokes fell 3,161→2,302 from the fern fix.
- **5-10**: gradients 9.25 sideways / 9.00 upright; shadowOrFilter 0.13–0.25.
  - Gradients: lairQueenObjects.ts:165 drawSilkBranch 2/frame, :47/:51/:78 drawLoamFloor 1 each, :242 drawSilkSling, :287 drawTrunk 1.76.
  - shadowBlur: bossEntrance.ts:125 (24).
- **6-10**: gradients 40.25 sideways / 26.25 upright; shadowBlur bossEntrance.ts:125.
  - lairReaverObjects.ts:73 drawDock 26.25/frame, :153 drawLogRaft 4, :293 drawTotem 1.5, :39 drawDock peat.
  - lairReaver.ts:79/:127 drawReaverBack.
- **9-10**: gradients 252 sideways / 250 upright; shadowOrFilter 1 at lairArt.ts:223 (shadowBlur 10); fillStroke 2,302 sideways on head.
  - Gradients: artKit.ts:253 drawFrond 117/frame; lairArt.ts:259 drawLairWorld 5, :155/:121/:144 drawLairBack.
  - Fills and strokes: artKit.ts:176 disc 347, terrain.ts:1179 piece 275, artKit.ts:261 drawFrond 117.
- **10-10**: gradients 60 sideways / 42 upright; shadowOrFilter 0.25.
  - lairWarcampObjects.ts:62 drawDeck 18.5/frame, :305 drawWarPost 8, :82 drawDeck 5.75, :146 drawScaffold 3.
  - lairWarcamp.ts:75 palisade 6.25.

The other per-frame gradient sites left in w5Look.ts that no stage breached on: :710 (petal ledge glow), :910/:925 (silk sheet light), :1383 (pink bell), drawSleepyOnPokey.

## Learned
- A same-page A/B (old code on a flag, the harness's still pass drawing both) is the only clean "same look" proof on stages with moving creatures. Cross-run diffs are noise.
- Merging paths is only the same look where the paint is opaque and the stacking order is kept. Check both, and keep runs in order rather than grouping by colour.

## Hours and cost
Started 7:00 PM ET (GO / branch pushed 7:01 PM); report 8:47 PM ET: 1 h 47 min, inside the 2 h budget. The session tool shows no dollar cost, so the cost is not reported here.
