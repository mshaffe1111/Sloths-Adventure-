# ENG-W3LOOK-e REPORT (t-eng-w3look-c; R-165.634 item 5, the glowworm sky: 1x shots, drawcheck, gates). NO FREEZE: a red of my own.

**EXACT NEXT STEP** (stamped Mon 11/30 12:46 PM ET by `TZ=America/New_York date`): THE LEAD'S RULING, option (2); did not fit this
box. The sky's eased zoom STAYS. On t-eng-w3look-c at this head (protoArt.ts approved by the lead, §8.3):
1. Root cause (read in code): protoArt.ts:1645 `drawGroundChunks` keys its tiles on `scale.toFixed(4)`; a new scale releases every tile,
   CHUNK_BUDGET (3, :1591) repaints 3 a frame, `missing` returns false and :1763 falls back to the code painter (groundPaint depthBand,
   34 gradients/frame) while the zoom moves. SAME PATTERN in the walls: :1093 `drawWallChunks` key with scale, fallback at :1055.
2. Planted test FIRST (headlessDom.ts canvas): across a scale change, no frame paints a chunk with the code painter when an older tile
   of that chunk exists (ground AND wall). Red on this head.
3. Fix: on a scale change keep the old tiles and draw them scaled to the new scale while the new ones repaint within CHUNK_BUDGET;
   fall back to the code painter only for a chunk with no tile at all. Free the old set once the new one is whole.
4. Re-run skydraw.mjs (vite of a scratch tree: the fixed head + kit a406a4462 on :5199) with and without NOSKY=1, judged by
   `DRAWCHECK_RESULTS=<out> node tools/perf/drawcheck.mjs`: upright held moment, sky awake, gradients, drawImageScreens, drawImageCalls
   and clips each within limits.json. Then the stock drawcheck (the fix moves every zooming stage's frames).
5. Then the freeze as briefed, plus buildcheck ALONE on the line (b3c361eee) AND the head (both p95s) and clipcheck ALONE (exit 2 is
   not a pass). The suite shards running at this line prove the merge only; the fix re-runs them.

## Merge of the line (the lead asked for it named)
c99b800e5 = 0abe207e6 + t-eng-w3 b3c361eee. One conflict: engine.ts, the stage-reset block. Ours (0abe207e6 :1126-1129) clears the sky
(skyWoke, skyZ, skyLookPull, skyLookAt); theirs (b3c361eee :1119-1120) sets the moon steps (`moonSteps = moonFlowers(...)`,
`stepMoon()`). Kept both, sky first (merged :1129-1134); tsc exit 0, generality PASS. Unit counts on c99b800e5: moon.test.ts
`# tests 13 # pass 13 # fail 0`; gen2/moonLay.test.ts `# tests 1 # pass 1 # fail 0`; glowSky.test.ts `# tests 9 # pass 9 # fail 0`;
gen2/darkSky.test.ts `# tests 4 # pass 4 # fail 0`. None of these drive GameEngine. Real engine: moonBots.test.ts (realPlay, the moon
stair with its RED plant) on c99b800e5: `# tests 1 # pass 1 # fail 0`. For the sky, the live page on the merged tree woke it (skydraw:
awake true at both spots, skyKeep 30 upright) and drew it (stills1x).

## The 1x shots (stills1x/, 16847 Normal, DSF=1): d-held 601 lights upright (83.5% top third, 0 under HUD) / 985 sideways (546 behind
the HUD, ruling b); f-shelf1 162 / 161. Equal to box d's 2x. Judged in Polish check.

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
Upright spot 0: frames 1-3 clean (276 drawImage), 4-10 heavy (34 gradients, 3 new canvases, ~850 drawImage). The sky itself: 2 drawImage/frame.
RED, mine: upright, the ground tiles under the zoom (above). INHERITED, R-165.649 (the lead's ruling: 3-1's art sizes, to kit/art):
shrunk>2.5x 45.6 upright and 78.0 sideways WITHOUT the sky (76.2 with it sideways). Named for the lead: upright the zoom raises it to
107 in the clean frames. A first run counted zeros (S.main unset: every call read as offscreen): thrown out, fixed in the probe.

## Gates (c99b800e5)
RUNNING at the line, counts to t-eng-w3look-c-late: suite 3 shards (files: 653, guarded; no `not ok` at 12:44 PM).
NOT RUN: the CI tool line, tierBots, lock vs the line, clipcheck, buildcheck (base + head), the 16 ciTests.known files, the stock
drawcheck. No claim made for any (CI #93). tsc 0 and generalitycheck PASS on the merge.

## Polish check (1x, stills1x/)
- d-held upright: roof of stars across the top, faded in, no line; dark even; every shelf readable; Pokey lit. PASS.
- f-shelf1 upright, and both sideways: even, no edge, no blotch; sideways stars behind the HUD (ruled fine). PASS.
- NOT polished: the upright pull costs frames (above). On a mid-range phone that is a hitch at the moment the sky is shown off.
## Learned
- A probe on drawcheck's recorder sets `__perf.main` (else it passes on zeros) and counts after a real-time settle (first frames bake).
- Any eased camera zoom stales the ground's tile cache every frame: a zoom feature needs a sky-awake draw count, not only stills.

Lessons applied: CI #93, D153 (zero counts thrown out), D168 (D168 set = the suite: all 13 source-reading tests and every glowSky/zoneArt
importer are in its file list), gates.md (guarded lists, shards name their files). Turnover note: NOT rewritten (no landing).
