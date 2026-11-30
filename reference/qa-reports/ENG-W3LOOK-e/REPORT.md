# ENG-W3LOOK-e REPORT (t-eng-w3look-c; R-165.634 item 5, the glowworm sky: 1x shots, drawcheck, gates). NO FREEZE: a red of my own.

**EXACT NEXT STEP** (stamped Mon 11/30 12:45 PM ET by `TZ=America/New_York date`): the sky FAILS the draw limits UPRIGHT while its
zoom moves. Next box, on t-eng-w3look-c at this head:
1. Root cause (read in code, not yet planted): src/game/protoArt.ts:1645 `drawGroundChunks` keys its ground tiles on `scale.toFixed(4)`.
   The sky's eased zoom changes scale every frame it moves, so every tile is thrown away; CHUNK_BUDGET (3, :1591) repaints 3 a frame
   ("missing"), and the ground falls back to the code painter (groundPaint.ts depthBand: 34 gradients/frame) for as long as the zoom
   moves (the pull in, about 2 s, and the ease home).
2. Fix in the sky's lane (recommended, sent to the lead): the camera's sky zoom moves in a few held steps, not a per-frame ease, OR
   holds the last scale until the ground's tiles for the new one are painted. Planted test first (glowSky.test.ts): during a wake,
   the count of distinct zoom values across the frames stays small (red on the current ease). Then re-run
   `npx tsx reference/qa-reports/ENG-W3LOOK-e/skydraw.mjs <out>` (vite of a scratch tree: this head + kit a406a4462, on :5199) and
   `DRAWCHECK_RESULTS=<out> node tools/perf/drawcheck.mjs`, with NOSKY=1 as the baseline. Alternative (lead-owned file, §8.3):
   drawGroundChunks keeps drawing the old tiles, scaled, while it repaints.
3. Then the freeze as briefed, plus the lead's two additions: buildcheck ALONE on the line (b3c361eee) AND the head (both p95s), and
   clipcheck ALONE (an exit 2 is not a pass).

## Merge of the line (the lead asked for it named)
c99b800e5 = 0abe207e6 + t-eng-w3 b3c361eee. One conflict: engine.ts, the stage-reset block. Ours (0abe207e6 :1126-1129) clears the sky
(skyWoke, skyZ, skyLookPull, skyLookAt); theirs (b3c361eee :1119-1120) sets the moon steps (`moonSteps = moonFlowers(...)`,
`stepMoon()`). Kept both, sky first (merged :1129-1134); tsc exit 0, generality PASS. Unit counts on c99b800e5: moon.test.ts
`# tests 13 # pass 13 # fail 0`; gen2/moonLay.test.ts `# tests 1 # pass 1 # fail 0`; glowSky.test.ts `# tests 9 # pass 9 # fail 0`;
gen2/darkSky.test.ts `# tests 4 # pass 4 # fail 0`. None of these drive GameEngine. Real engine: moonBots.test.ts (realPlay, the moon
stair with its RED plant) on c99b800e5: `# tests 1 # pass 1 # fail 0`. For the sky, the live page on the merged tree woke it (skydraw:
awake true at both spots, skyKeep 30 upright) and drew it (stills1x).

## The 1x shots (stills1x/, seed 16847 Normal, DSF=1; sky.mjs now takes DSF, default 2)
d-held upright: 601 lights, 83.5% top third, 0 under the HUD; f-shelf1 upright 162; d-held sideways 985 (546 behind the HUD band,
ruling b); f-shelf1 sideways 161. Numbers equal box d's 2x.

## HUD over the sky (ruling b; zorder.mjs, zorder.json, zorder-plant.json)
The HUD (.vh, z-index 35) is DOM over the game canvas. Hit-testing turned on for it: 42/42 HUD pieces in the top band are topmost
upright, 45/45 sideways. Plant (PLANT=1, HUD at z-index -1): 0/42 and 0/45. PASS both ways.

## Draw check, sky awake (skydraw/, nosky/: judge.txt, port/land.json.gz; drawcheck's own judge and limits, unchanged)
| 3-1, worst spot (10 frames after a 12-frame settle) | gradients | drawImageScreens | drawImageCalls | clips | shrunk>2.5x |
|---|---|---|---|---|---|
| sky, upright (held, spot 0) | **23.8** (2) | **48.7** (7.5) | **676** (400) | **50.9** (19) | **222.8** (32) |
| no sky, upright | 0 | 6.19 | 224 | 2 | **45.6** |
| sky, sideways | 0 | 7.40 | 221 | 1 | **76.2** (shelf 1) |
| no sky, sideways | 0 | 6.41 | 212 | 2 | **78.0** |
Upright spot 0 per frame: frames 1-3 clean (276 drawImage, shrunk 107), frames 4-10 heavy (34 gradients, 3 new canvases, about 850
drawImage). The sky's own draws are 1 drawImage (glowSkyArt drawGlowSky) + drawDarkness's 1 drawImage per frame, no gradient.
RED, mine: upright, the zoom (above). Also mine: shrunk 107 in the clean upright frames vs 45.6 without the sky (zoom 0.655 shrinks
the art). INHERITED: shrunk 76-78 sideways, with or without the sky (3-1 is not in limits.json's scenarios; not run alone on the
base). A first run counted zeros (S.main unset: every call read as offscreen): thrown out, fixed in the probe.

## Gates (c99b800e5)
RUNNING at the line, counts to t-eng-w3look-c-late: suite 3 shards (files: 653, guarded; no `not ok` at 12:44 PM).
NOT RUN: the CI tool line, tierBots, lock vs the line, clipcheck, buildcheck (base + head), the 16 ciTests.known files, the stock
drawcheck. No claim made for any (CI #93). tsc 0 and generalitycheck PASS on the merge.

## Polish check (1x, stills1x/)
- d-held upright: roof of stars across the top, faded in, no line; dark even; every shelf readable; Pokey lit. PASS.
- f-shelf1 upright: sparse field over him, even, no blotch. PASS. d-held/f-shelf1 sideways: even dark, no edge; stars behind the HUD (ruled fine).
- NOT polished: the upright pull costs frames (above). On a mid-range phone that is a hitch at the moment the sky is shown off.

## Learned
- A probe on drawcheck's recorder must set `__perf.main` to the game canvas, or it counts everything as offscreen and passes on zeros.
- Count after a settle with real time in it: the first frames after a jump bake and decode, and read as a breach.
- Any eased camera zoom stales the ground's tile cache every frame: a zoom feature needs a sky-awake draw count, not only stills.

Lessons applied: CI #93, D153 (zero counts thrown out), D168 (D168 set = the suite: all 13 source-reading tests and every glowSky/zoneArt
importer are in its file list), gates.md (guarded lists, shards name their files). Turnover note: NOT rewritten (no landing).
