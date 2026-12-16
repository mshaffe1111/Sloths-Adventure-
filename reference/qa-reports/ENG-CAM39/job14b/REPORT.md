# ENG-CAM39 job 14b: 4-1's two left seams

Branch t-eng-cam41. Code head **575099f29**, accept vs base **7b1498038** (brief reference/handoffs/briefs-1214/eng-cam41-j14b.txt).
Started 8:56 PM ET, report finished 9:27 PM ET (budget 45 min, hard stop 1 h 15 = 10:11 PM).

## Item 1, the crop line under caps 2 and 3: fixed
A lip is cropped at its root end (gorgePiece draws the right W of the picture, keeping its break). Under the cap, the crop showed as a
straight vertical line where the lip's dark underside began; at a joint, two lips cut from different parts of the picture met there.
**gorgeArt.ts lipRootAlpha / LIP_ROOT_END**: in the underside's rows (from 56 world px down, phased in over 30), each row fades out over
its own run toward the root end (70 world px x 0.45..1, smooth down the lip): the 13b edge. The lip's face and top, under the cap's rock,
are as painted. **lipFaded(W)** now bakes each lip width's own crop with both fades (job 14's foot fade unchanged, its run along the
whole picture); gorgePiece draws that bake. Generic: every laid lip with a root end, no stage id.

## Item 2, the horizontal seam: STOPPED (the painted file), the lead's ruling
Not the gorge face (gorge-face.webp tiles cleanly top to bottom: 3.1 at the join against 2.2 between neighbouring rows). It is the soil's
600-unit tile row at world y 3600 (groundPaint.ts:93 soilCells, SOIL_TILE :24, drawSoil :150), from World 4's painted fills (w4.webp):
their top and bottom rows do not meet (6.6 against 0.6 inside a tile), and every world's sheet measures the same. The lead logged it as an
art job for all worlds' ground sheets. Still: stills/seam-circled-upright-band1-left-x6656.jpg.

## Counts
| check | result |
|---|---|
| real page RED -> GREEN (measures.txt): step across the root x, rows 3182..3218 (control 40 px off) | upright cap 2: 23.8 -> 4.1 (5.7); cap 3: 23.8 -> 7.0 (7.5); sideways cap 2: 34 -> 5.9 (6.7); sideways cap 3: 39.7 -> 14.3 (9.3), not clean (the HUD bar's edge there, the lip above the screen) |
| gorgeEdges.test.ts RED on 7b1498038's code | 3/4: the new test fails, EXIT 1 |
| plant: lipRootAlpha keeps everything | 3/4, EXIT 1 (reverted) |
| GREEN: gorgeEdges + mistEnds + gorgeArt + lipRootCap | 14/14, EXIT 0 |
| tsc / generalitycheck | 0 / PASS |
| touched vs 7b1498038, chunked (the 8:27 PM form) | 4 files, # tests 14 # pass 14 # fail 0, EXIT 0 (touched-575099f29.txt) |
| lock vs the record on 7b1498038 | lock: 102/102 stages unchanged, EXIT 0 (lock-575099f29.txt, lock-record-7b1498038.txt) |
| 4-1 alone with t-direct-41's data, before/after | 32/32 builds, parts moved: none (only pictures) |
| drawcheck 4-1 both ways (scratch) | PASS, EXIT 0: land 92 sites, port 72 |

## Stills (stills/): looked at
- before/after-*-root-cap2/3-*.jpg and sheet-root-cap2-upright-before-left.jpg: before, the dark underside starts at a straight vertical
  line under the cap's rock; after, it thins out toward the root end along an uneven edge, the rock face behind showing through.
- The 4 caps both shapes (before/after-*-under-cap*.jpg, sheet-caps-*-before-top.jpg, before = job 14's after): caps 2-3's underside
  now soft at both ends; caps 1 and 4 (single lips) the same at their root ends; nothing else changed.

## Rough, plainly
- At caps 2-3, where the faded underside thins out, the lighter rock face behind it shows as a soft pale patch under the cap's right foot.
  It reads as rock, with no edge, but it is lighter than the underside around it.
- The soil's tile-row seam (item 2) stays until the ground sheets are redone (the lead's art job).

## Lessons applied
Measure before calling it (the seam traced to the soil's tile row, not the face, by its world y and the sheet's edge match); stop where
the brief says stop (the painted file); chunked accept runs from the start; the logs name the head the lead accepts.
