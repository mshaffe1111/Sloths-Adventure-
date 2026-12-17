# ENG-46C: 4-6's look, the engine's draw (base b43261f3e, branch t-eng-46c)

Started 2:16 PM ET. Causes found by a draw-call probe on the real page (which call paints the pixels), not by eye.

## What changed (file:line on the final head)
1. **Her over Pokey** (`src/game/pieces/divePiece.ts` draw, layers): she was on 'front' (over him). Now drawn on 'world' (behind him),
   last in that layer so she stays over her lane and wake. Under a lip and beside his ride he is on top. No 'front' layer any more.
2. **The wake read as a waterfall** (`divePiece.ts` drawWake): the old tiles were laid from foot + rise, so the painting ran DOWN the
   column like falling water; it now climbs. The column is one sheared strip (the gust's lean is straight in height, dive.ts
   wakeShift, so no step between tiles), each piece cut exactly at the next on a whole device pixel, the foot and top faded in 16 px
   slices over 80 px, no clip (the old clip made the hard top edge). The tile is baked once into a seamless loop (wakeLoop: its last
   12% cross-faded into its top; the painting's own foot ended on a hard cut). Seven baked streaks (white core, teal edge) climb it.
   The lead's wind paintings (HF cut bdc4b558f, round 2) replace wake-tile and wake-crown (same files, same sizes; catalog rows
   updated, inventory emitted): teal strokes curling UP with leaves and seeds carried in them. Their straight-cut sides are faded 26%
   in the loop bake; the crown's flat-cut stem foot is faded from 0.6 down (crownFaded, baked once) into the column's faded top.
3. **The twist's line lost on the falls** (`divePiece.ts` drawLane, laneShaded): the lane's clear channel is shaded dark-teal UNDER
   the painting (destination-over, baked once), darkest at the mist walls' inner edges.
4. **Seams**: both were drawWake (probe: the 400x800 tile at each block): the stair at the fall's foot (05) was the per-tile sway and
   widening; the light rectangle (16) was the clip's top edge plus the 2 px tile overlap. Gone with item 2's strip.
5. **The rest "cave"** (`src/game/pieces/nookPiece.ts`, `src/game/nookArt.ts`, new): the lead's painted nook (HF cut 92829b481,
   catalog row w4-46#rest-nook) drawn on 'back' under a ROOF over a story panel only: a shelf no deeper than 60 px, its top 140-320 px
   over the panel's floor, reaching 240 px or more past the panel both ways. Fitted so its sandy floor is the ground and its overhang's
   underside the roof's underside. A sweep of every stage, both settings: only 4-6's rest matches (4-2's 375 px shelf over its panel,
   the panel near one end, does not: the `over` rule). Loaded before the first frame (stageManifest 'nook-art', plainSheets).
6. **The old builder**: by the lead's split (2:34 PM), only the dead test `w4Puzzles.test.ts` "4-6 in the real engine: shut, the
   pinwheel..." is out (it read kit.rooms on the direct 4-6, which has none). The builder retirement is its own job.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| red on b43261f3e (base divePiece.ts, the new diveLook.test) | `# pass 1 / # fail 3`: no front layer (`layers world, front`), the wake strip, the shaded lane; the nook test red on base by the files' absence | logs/red-base-divePiece.txt |
| green on the head (diveLook.test, 5 tests) | `# pass 5 / # fail 0` (logs/green-diveLook.txt is the 4-test run before the inventory test; all 5 run in touched) | logs/green-diveLook.txt, logs/touched.txt |
| before/after stills: 02 (first ride), 05, 07, 08 (lip), 11 (rest), 14 (lip), 16; both shapes, both settings, the wind art in | contact sheets; I looked at each | stills/SHEET-upright.jpg, stills/SHEET-sideways.jpg |
| drawcheck 4-6 alone, head a22375c48 | `PASS (66 s)` (base: `PASS (74 s)`) | logs/drawcheck-4-6-head.txt, logs/drawcheck-4-6-base.txt |
| tsc, head a22375c48 | EXIT 0 | logs/tsc.txt |
| touched b43261f3e, head a22375c48 (first line `# touched a22375c48 base b43261f3e`; 19 files) | `# tests 183 / # pass 182 / # fail 0` (1 todo), EXIT 0 | logs/touched.txt |
| generality | `103 engine files ... 26 literals, 26 known`, PASS | logs/generality.txt |
| lock: record on b43261f3e, check on a22375c48 | `lock: wrote 3264 builds of 102 stages`; `lock: 102/102 stages unchanged`, EXIT 0 (draw only: nothing moves) | logs/lock-record-base.txt, logs/lock-check-head.txt |

## Frame cost (drawcheck 4-6 raw results, the dive and nook sites, 32 counted frames)
| | base b43261f3e | head a22375c48 |
|---|---|---|
| upright drawImage / frame | 5.59 | 15.34 |
| sideways drawImage / frame | 20.22 | 27.25 |
| clips / 32 frames | 16 | 0 |
Against PERFORMANCE-RULES.md §8.1 (tools/perf/limits.json), 4-6's worst counted frame, the whole canvas (drawcheck raw results):
| | limit | base b43261f3e | head a22375c48 |
|---|---|---|---|
| drawImage calls, sideways / upright | 400 | 182 / 90 | 202 / 109 |
| drawImage screens, sideways / upright | 7.5 | 6.70 / 5.35 | 6.68 / 5.34 |
| clips, sideways / upright | 19 | 6 / 4 | 5 / 3 |
| new canvases in a frame | 0 | 0 | 0 |
WITHIN its limits: the calls rise about 20 a frame (the faded ends' slices and the streaks), the area drawn does not (the slices cover
the same column), clips fall. No new per-frame canvas: the lane shade, the wake loop, the crown fade and the streak are each baked once. The added calls are the faded ends' slices
and the streaks; the area drawn is the same column.

## Found, not mine
- A faint horizontal line in the falls behind the twist (16 upright, about y 335 at 2x): the falls set's own tile joins
  (w4FallsArt.ts drawFallBodies, FallsPiece), not the wake.
- The twist's second line is drawn high in the upright view (mostly behind the HUD at u 0.8): the camera's framing, not the draw.

## Learned
- Probe the draw calls at the bad pixels before guessing (a CanvasRenderingContext2D wrapper with a stack, one frame): both seams and
  the "waterfall" were one function.
- A tiled strip that "rises" must be checked for its direction in a test: this one fell for its whole life.

## Time
Start 2:16 PM ET; causes to the lead 2:23 PM; code 2:38 PM; nook in 2:58 PM; wind art landed 3:19 PM, in by 3:28 PM (final code head
a22375c48); final runs and sheets 3:40 PM. About 1 h 25 of the 1 h 15 budget (the wind art came at 3:19); inside the 1 h 45 stop.
