# ENG-FALLFRAME: the falls' slow frames

FINAL HEAD (12-20): 903a777ac (code: bcbb493bb, c7038f59f, f3cb259a7, 5298df281, e348b275b; tool 903a777ac). The lead's ruling (A),
2:09 PM: the bodies at 'low' with no column cut; the uncut A/B at 4-5's fall foot 0 / 0.
NEXT STEP: ENGINE-QUEUE ITEM: 4-42's drawImageScreens is 7.46 of its 7.5 limit upright (three runs, the same each time): win the
margin back in 4-42's own draws, never by raising the limit. e348b275b does not lift onto release-0.10.16 (the cut it removes is not
there); release + the other five commits is already ruling (A) for the bodies (see the 12-20 section). Not run: spireprof's p95 frame bar.

Lane ENG-FALLFRAME (Opus 5.5 high), branch t-eng-fallframe, base t-eng-47draw 2ab0aaccd. Brief:
reference/handoffs/briefs-1219/eng-fallframe.txt (lead branch ccr-30301e37-pzupmq). GO on job (1) 7:42 PM (the lead).

## Job (1): the nets at the device's scale (LANDED: bcbb493bb, c7038f59f, f3cb259a7)
- `src/game/netArt.ts` drawNets: each net baked at k = the drawing transform's scale (dpr x zoom) in 512 px tiles, its box snapped to
  whole device pixels, each tile painted with setTransform(k, 0, 0, k, -tileX, -tileY) (tiles join exactly), from the 2x pictures with
  smoothing 'high'; stamped 1:1 (setTransform(1,0,0,1), drawImage(tile, x, y), whole pixels). Re-baked on the zoom's step as the strips'
  fits: while k moves the last whole bake is drawn scaled; once k holds, one tile a frame; a tile in view with nothing to draw it from is
  baked at once. Kept: the tiles in view and one ring once seen; a net more than a view off is let go. canvasLost on every tile.
  (The lead's GO said bands of 512 rows; tiles are bands cut across too, so a 960-wide net upright keeps only its columns in view.)
- `src/game/engine.ts` drawNets call: passes the view's y range.
- `src/game/netArtBake.test.ts` (new): 4 tests, RED on 2ab0aaccd (4 fail), GREEN on head; the memory test RED on bcbb493bb (the ring baked
  ahead), GREEN on c7038f59f.
- Each code commit lifts clean onto release-0.10.16 by itself (scratch tree, cherry-pick): bcbb493bb -> 3531c4427, then c7038f59f -> 4c1b32bb6, then f3cb259a7 -> c32a2b21a.
- `tools/perf/netsizes.ts`: every net's bake in bytes, world size and at a device scale.

## Job (1) proof so far (head as named; harness: run.mjs at 400x880 / 880x400, q0, k 1.82 / 1.48; software renderer in a container)
| bar | result | log |
|---|---|---|
| cost at 4-5's fall foot (PERF_COST, median of 15) | base 2ab0aaccd: frame `38.30` / `41.90` ms, nets `6.60` / `8.80` ms. Head bcbb493bb: frame `33.40` / `33.10`, nets `3.80` / `0.10` | logs/cost-base-2ab0aaccd-read.txt, logs/cost-head-bcbb493bb-read.txt |
| (a) memory, largest bake | base: one net whole at world size, largest 840x1710 = 5.48 MiB; head: one tile, 512x512 = 1 MiB (`"largest":1048576`) | logs/netsizes-base.txt, logs/memsweep-*.txt |
| (a) memory held at the fall foot | base: the two nets in view whole, 1000x1160 + 1000x1190 = 9.18 MiB (both shapes). Head c7038f59f: upright `"bytes":11848232` (11.3 MiB, 16 tiles), sideways `"bytes":8509460` (8.1 MiB, 12 tiles) | logs/zoomstep-probe-c7038f59f.txt |
| (a) memory along 4-5 and at its end (22 spots: the fall foot, each net, the exit) | base: every net drawn is held to the stage's end: 31.75 MiB by the end (computed from the nets' sizes; base netArt.ts never lets a bake go). Head f3cb259a7: upright most held 11.30 MiB (the fall foot), end 0.55 MiB; sideways most 9.65 MiB, end 3.33 MiB (bcbb493bb, tiles baked ahead: 29.66 MiB upright; c7038f59f, an out-of-view net's tiles kept: 19.04 MiB) | logs/netsizes-base.txt, logs/memsweep-f3cb259a7.txt, logs/memsweep-bcbb493bb-ringahead.txt, logs/memsweep-c7038f59f.txt |
| (b) a zoom step in play (framing 4% wider at the fall foot, 40 frames timed) | c7038f59f upright steady `26.6`, step frames max `40.6`, the frame baking every tile in view at once `36.7`; sideways steady ~`31`, step max `41`, all-at-once `40.6`. No frame over 50 ms | logs/zoomstep-probe-c7038f59f.txt |
| first sight (the lead, 7:49 PM): at each of 4-5's 20 nets, the fall foot and the exit, every tile in view baked in one frame (the worst case: a respawn or camera cut; walking in, a tile comes into view a column at a time), 3 reps, f3cb259a7 | upright max `46.7` (the fall foot, steady 32.1 there), sideways max `47.7` (x 5240, steady 34.4); `over 50: 0` both shapes, 44 spots | logs/firstsight-f3cb259a7.txt |
| (d) nothing moves off the nets: one frame drawn with and without the nets, same page and state, every 4-5 spot (21 along the stage + the fall foot), both shapes | `changedOutside 0`, `control 0` at all 44 spots; 37 of them with net pixels drawn | logs/netfootprint-c7038f59f.txt |

## Job (2): the fall bodies at smoothing 'low' (LANDED: 5298df281, the lead's ruling 8:31 PM: (b), not (a))
- `src/game/w4FallsArt.ts` drawFallBodies: `ctx.imageSmoothingQuality = 'low'` inside its save/restore (the bodies only).
- `src/game/fallsQuality.test.ts` (new): every body draw under 'low', the context's own 'high' given back: RED on f3cb259a7
  (`+ 'high' - 'low'`), GREEN on 5298df281.
- Lifts onto the frozen release afe3ef320: 5298df281 alone -> 836a2b8aa clean; all four code commits in order -> 130c186e9, b6f49d149,
  fbf06eb67, d065348d7, clean.

### FINAL BAR (head 5298df281; base 2ab0aaccd run in the same minutes for 4-5; 4-9 in the scratch merge, its base run 25 min earlier)
| bar | result | log |
|---|---|---|
| tsc | `npx tsc --noEmit -p .` no output, 5298df281 | (run in the tree) |
| touched tests, each its own process | netArtBake `# pass 4 # fail 0`, netArt `3/0`, fallsQuality `1/0`, fallsCrop `2/0`, w4FallsSeam `5/0`, fallsToy `5/0`, waterfalls `5/0`, all `EXIT 0` | logs/tests/*.txt |
| every test file importing engine.ts or netArt.ts directly (43), each its own process, on 5298df281 | 43 files `EXIT 0`; summed `# pass 206` `# fail 0` (918 test files reach engine.ts through other files; not run: the engine change is the drawNets call in render, which headless tests never call) | logs/tests/src_*.txt |
| PERF_COST 4-5 fall foot, base 2ab0aaccd -> head | upright frame `39.30` -> `22.50` ms (bodies 9.90 -> 1.70, nets 8.40 -> ~0); sideways `40.40` -> `26.30` (bodies 8.90 -> 1.60, nets 10.80 -> ~0) | logs/final-cost-4-5-{base,head}-read.txt |
| PERF_COST 4-9 foot (1100:2400) | upright `27.60` -> `18.30` (bodies 7.40 -> 3.30); sideways `14.10` -> `12.20` (3.10 -> 1.90) | logs/cost-4-9-head-read.txt (base), logs/final-cost-4-9-head-5298df281-read.txt |
| PERF_COST 4-9 far face (7500:1860) | upright `29.60` -> `22.60` (bodies 6.80 -> 2.60); sideways `13.60` -> `11.40` (3.20 -> 1.50) | same |
| memory sweep along 4-5, final head (22 spots, the exit last) | upright most `11.30 MiB` (the fall foot), end `0.55 MiB`; sideways most `9.65 MiB`, end `3.33 MiB`; largest bake `1048576` (one tile). Base: 5.48 MiB largest, 9.18 MiB at the fall foot, 31.75 MiB by the end | logs/memsweep-final-5298df281.txt |
| stage start, 4-5 (firstframes.cjs, rAF gaps after live, 2 runs) | largest gap upright base 50 / head 50, sideways base 50 / head 67; over 100: 0 every run (bar 120) | logs/stagestart-firstframes.txt (head tree switched f3cb259a7 -> 5298df281 during it) |
| stills, base beside head | stills/final/4-5-fallfoot-{port,land}-base-2ab0aaccd-vs-head-5298df281.png, stills/final/4-9-foot-{port,land}-base-vs-head-5298df281.png | |
| drawcheck FULL gate (24 scenarios + 4-5-falls, both shapes), 5298df281, with stills (PERF_SHOT_SPOTS) | `played 50 of 50 asked (scenario x orientation)`, `PASS (1095 s; raw results in /tmp/drawcheck-usHPWa)`, EXIT 0 | logs/gate-full-5298df281.txt |
| the within-run uncut A/B over the gate's spots | `spots 194 over-1: 2 control!=0: 0`: the two are 4-5-falls land 0 `largest 3` and port 0 `largest 2` (the finding below); every other spot 0 or 1 | logs/gate-full-5298df281.txt |
| ENG-47DRAW's within-run uncut A/B at 4-5's fall foot | base `largest 1` both shapes; head `largest 2` upright, `largest 3` sideways (1479 / 1117 channel values). FOUND: under smoothing 'low' the fall bodies' column cut (ENG-FALLDRAW fadedCols) no longer draws exactly as the whole picture at the cut edge; more clear columns kept (2: `largest 1` sideways, `2` upright) only move the edge. Invisible; OVER the A/B's bar of 1: the lead's ruling | logs/final-cost-4-5-head.txt, logs/try-fadedcols-2.txt (2 kept: 1 / 2), logs/try-fadedcols-3.txt (3 kept: 3 / 2) |

### The measurements behind the ruling
Both variants are patches in logs/ (job2a-prescaled.patch.txt, job2b-low.patch.txt). 4-9 measured in a SCRATCH merge of t-direct-49
373b213d0 onto bcbb493bb (17 conflicts resolved by keeping both sides; never pushed). Bodies = w4FallsArt.ts's body site left out, PERF_COST.
| spot | now (bodies / frame, ms) | (a) pre-scaled once a size, stamped 1:1 | (b) smoothing 'low' for the bodies |
|---|---|---|---|
| 4-5 fall foot upright | 10.9 / 38.3 (base); 14.3 / 33.4 (head, new nets) | 2.9 / 21.0 (on head) | 4.7 / 29.5 (on base, old nets) |
| 4-5 fall foot sideways | 9.6 / 41.9 (base); 9.6 / 33.1 (head) | 6.1 / 28.6 | 4.0 / 31.2 |
| 4-9 foot upright / sideways | 7.4 / 27.6; 3.1 / 14.1 | 3.4 / 24.3; 2.6 / 16.0 | 4.5 / 21.6; 2.5 / 13.3 |
| 4-9 far face (7500:1860) upright / sideways | 6.8 / 29.6; 3.2 / 13.6 | 1.3 / 17.4; 1.4 / 12.0 | 1.7 / 21.3; 2.1 / 12.7 |
(a)'s pictures held at the fall foot: `"bytes":9817072,"pictures":8` upright, `6516144` sideways. Look: largest difference to now 16/255
(4-5 foot) and 29/255 (4-9 sideways, the water's scroll phase rounded to whole pixels); (b) 15/255 and 8/255. Stills: stills/bodies-*,
stills/4-9/, stills/4-9-foot-port-falls-crop-head-a-b.png.

## 12-20: the bodies' column cut under 'low' (GO 1:49 PM; the lead's ruling (A) 2:09 PM: 'low' with no column cut)
- Tried first (test-first, fallsWholeCols.test.ts RED on 5298df281 "198 cut draws", GREEN on 9e93c94aa): each faded body's visible
  columns copied 1:1 into their own canvas and drawn whole across (not the clip in the GO: drawcheck counts each drawImage's whole
  destination rect, instrument.js:55, and caps clips at 19, so whole pictures under per-body clips would add clips and put 4-42 back over
  7.5). It did not bring the A/B back. Reverted (d3d2ce0ca) by the ruling.
- LANDED e348b275b (code) + 903a777ac (tool): faded bodies drawn whole (the picture's full width onto the body's whole rect); fadedCols
  deleted; uncut.js's body put-back deleted (nothing cuts them). fallsCrop.test.ts's second test holds the ruled rule: RED on 5298df281
  (`drawn from columns 25..143 of 168`), GREEN on e348b275b.
- 4-42's drawImageScreens margin (7.46 of 7.5 in the first run): an ENGINE-QUEUE ITEM: win it back in 4-42's own draws, never by
  raising the limit.

| uncut A/B at 4-5's fall foot (bar 1), upright / sideways | result | log |
|---|---|---|
| 5298df281, the source cut at the clear columns | `largest 2` / `largest 3` | logs/final-cost-4-5-head.txt |
| copies drawn whole (9e93c94aa) | `largest 2` / `largest 3` | logs/1220/ab-copies-9e93c94aa.txt |
| copies, sides snapped to whole device px | `largest 3` / `largest 2` | logs/1220/ab-copies-snapped.txt |
| the cut, clear columns made exactly clear (the fade gradient is dithered) | `largest 2` / `largest 3` | logs/1220/ab-cut-exactclear.txt |
| (A) no column cut | `largest 0` / `largest 0` | logs/1220/ab-nocut-4-5-4-42.txt |
The differences were single device-pixel columns at fixed screen spots (x 7 and 792 upright), ±1-3 either way (signed mean about
-0.1): rounding in the renderer where a draw is cut, not anything the cut columns held.

PERF_COST at 4-5's fall foot, all four in the same minutes (bodies left out / frame, ms). THE MACHINE IS NOISIER TODAY than on 12-19
(5298df281's bodies read 1.7 / 1.6 then, 5.5 / 4.9 today):
| build | upright | sideways | log |
|---|---|---|---|
| base 2ab0aaccd ('high', cut) | 11.9 / 40.9 | 9.4 / 37.2 | logs/1220/cost-sameminutes-base-read.txt |
| 5298df281 ('low', cut) | 5.5 / 26.1 | 4.9 / 30.7 | logs/1220/cost-sameminutes-old-read.txt |
| 9e93c94aa ('low', copies) | 4.6 / 22.7 | 5.7 / 31.3 | logs/1220/cost-sameminutes-head-read.txt |
| (A) 'low', no cut (the code of e348b275b) | 7.6 / 29.2 | 6.9 / 35.6 | logs/1220/cost-sameminutes-nocut-read.txt |

FINAL BAR on 903a777ac (12-20):
| bar | result | log |
|---|---|---|
| tsc | `tsc EXIT 0` | logs/1220/tests/tsc.txt |
| touched tests and every test importing w4FallsArt.ts, each its own process | fallsCrop `# pass 2 # fail 0`, fallsQuality `1/0`, w4FallsSeam `5/0`, fallsToy `5/0`, waterfalls `5/0`, diveRow `25/0`, netArtBake `4/0`, netArt `3/0`; all `EXIT 0` | logs/1220/tests/ |
| uncut A/B at 4-5's fall foot, final head | `largest 0` both shapes, control 0 | logs/1220/cost-4-5-A-903a777ac.txt |
| uncut A/B at 4-9's foot and far face, (A) | `largest 0` at all four (5298df281: one `largest 1`) | logs/1220/cost-4-9-new.txt, cost-4-9-old.txt |
| PERF_COST 4-5 fall foot, final head (bodies / frame) | upright 7.6 / 24.7, sideways 5.6 / 25.3 (base in the same session: 11.9 / 40.9, 9.4 / 37.2) | logs/1220/cost-4-5-A-903a777ac-read.txt |
| PERF_COST 4-9, 5298df281 beside (A), same minutes (bodies / frame) | foot upright 4.4 / 24.6 -> 6.0 / 23.0; sideways 2.4 / 15.1 -> 2.2 / 16.7. Far face upright 1.6 / 19.3 -> 2.9 / 18.2; sideways 2.2 / 13.3 -> 2.8 / 13.3 | logs/1220/cost-4-9-{old,new}-read.txt |
| drawcheck FULL gate with stills, 903a777ac | `played 50 of 50 asked (scenario x orientation)`, `PASS (1008 s; raw results in /tmp/drawcheck-DCyaXF)`, EXIT 0 | logs/1220/gate-full-903a777ac.txt |
| the uncut A/B over the gate's spots | `spots 194 over-1: 0 control!=0: 0` (12-19 on 5298df281: over-1: 2, both at 4-5's fall foot) | same |
| 4-42 drawcheck, 3 runs | upright `drawImageScreens 7.46 (limit 7.5)` all three, sideways `7.22` all three, `EXIT 0` each: it does not move | logs/1220/drawcheck-4-42-run{1,2,3}.txt |
| the lock, release 7f1839c39 vs release + bcbb493bb..5298df281 + 903a777ac (b13d3b82b) | record `lock: wrote 3264 builds of 102 stages`; check `lock: 102/102 stages unchanged`, EXIT 0 | logs/1220/lock-*.txt |
| castBots 4-5, seeds 1-12, both settings | base 2ab0aaccd = head 903a777ac (identical summaries); every row `PASS 12/12` (9 rows) | logs/1220/cast4-5-*.txt |
| stills, base beside head | stills/1220/4-5-fallfoot-{port,land}-base-2ab0aaccd-vs-head-903a777ac.png, stills/1220/4-9-foot-{port,land}-base-vs-head-903a777ac.png (4-9's base: the scratch merge before the falls change) | |

Lifts onto release-0.10.16 (7f1839c39, scratch cherry-picks): bcbb493bb -> b64f0c936, c7038f59f -> 4b88c3822, f3cb259a7 -> 1aa32e1cd,
5298df281 -> da0321126, 903a777ac -> 1e8b4c419, all clean. e348b275b does NOT lift: release has neither the column cut it removes
(ab7a4f958, ENG-FALLDRAW) nor fallsCrop.test.ts (0a555ae47, ENG-47B). On release the faded bodies are already drawn whole, so release +
the five commits above is ruling (A) for the bodies already. 9e93c94aa (reverted) conflicts on release and is not needed.

## Found, not mine
- release-0.10.16 froze at afe3ef320 without this work (the lead, 8:31 PM).
- Cross-run stills are not comparable pixel for pixel here even off any change (the fronds sway, the backdrop): use within-run A/Bs.
- t-direct-49 merged onto t-eng-47draw: 17 small conflicts (both lines added levels), and the merge drops w4Nests.ts / w4LongDrop.ts
  (a rename seen as delete): anyone merging these lines must restore both.

## Learned
- Bake at the device's scale in tiles, never whole: a whole net at k 1.8 was 18 MiB; the ring baked ahead looked cheap and held 29.7 MiB.
  Sweep the memory along the whole stage, not at one spot: both leaks showed only away from the spot.
- Read the message queue before every long run: the lead's 7:49 PM ask sat unread for 36 minutes.

## Hours and cost
Session created 7:33 PM ET; stopped 9:01 PM ET (about 1 h 28 min). 12-20: GO 1:49 PM, stopped 2:48 PM (about 1 h). Model Opus 5.5, effort high (get_session). Cost: not shown by get_session.
