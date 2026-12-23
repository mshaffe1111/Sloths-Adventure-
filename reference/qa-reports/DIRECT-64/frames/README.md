# 6-4: what a frame costs against 4-3 (12-23, about 4:20 PM, head c535239c7, a quiet machine)
Walked side by side by the shared pairwalk, a copy of it with 6-4's own two roads (`pair64.mjs.txt`): out dry, and home with the sea in. 2,112 frames each, drawn at 2x, both shapes. A software renderer: read the ratios, not the ms.

| Shape | Side | Middle ms | p95 ms | Against 4-3, middle / p95 | Over 50 ms | Over 85 ms |
|---|---|---|---|---|---|---|
| Upright | 4-3 | 19.6 | 32.7 | 1 / 1 | 2 | 0 |
| Upright | 6-4 dry | 22.7 | 35.3 | 1.16 / 1.08 | 10 | 0 |
| Upright | 6-4, the sea in | 28.1 | 41.5 | 1.43 / 1.27 | 39 | 1 (106 ms at x 9126) |
| Sideways | 4-3 | 23.9 | 34.3 | 1 / 1 | 3 | 0 |
| Sideways | 6-4 dry | 25.3 | 36.4 | 1.06 / 1.06 | 9 | 0 |
| Sideways | 6-4, the sea in | 32.2 | 48.1 | 1.35 / 1.40 | 71 | 0 |

It costs the same all along the swim, so it is the sea, not a place. Screens painted per frame (`sites64.mjs.txt`): dry 3.96 upright, 4.80 sideways; the sea in 6.13 and 7.33 (drawcheck's limit is 7.5, and it plays only the dry road).
The sea's own share, upright / sideways: openWaterArt.ts:1146 the tint 0.53 / 0.73; openWaterArt.ts:955 the light tiles 0.52 / 0.74; tideArt.ts:433 and 436 the deep 0.41 / 0.35; and the whole backdrop is still painted under it, scenery.ts:3188, 1.61 / 2.36.

## Again at 5:05 PM, head e88cee495, with ENG-W6A's saving in (no backdrop under solid water)
The machine was slower this time (4-3 itself 26.2 ms, not 19.6): only the ratios count.

| Shape | Side | Against 4-3, middle / p95 | Before |
|---|---|---|---|
| Upright | 6-4 dry | 1.13 / 1.01 | 1.16 / 1.08 |
| Upright | 6-4, the sea in | 1.18 / 1.10 | 1.43 / 1.27 |
| Sideways | 6-4 dry | 1.02 / 1.04 | 1.06 / 1.06 |
| Sideways | 6-4, the sea in | 1.09 / 1.18 | 1.35 / 1.40 |

Single slow frames on the swim (90 to 197 ms, always the first pass, x 9126 each time) were traced: the ground's pieces are painted the first time they are shown, and this reading jumps to the sea without walking out. Walked whole, out and then home, one such frame is left on the way home (x 1688, 118 ms).
