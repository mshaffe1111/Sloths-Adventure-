# ENG-FALLFRAME: the falls' slow frames (in progress)

NEXT STEP (if this lane stops here): checkpoint (b) is sent; job (2) waits for the lead's look. Then the frame bar (spireprof) and the
final bar (tsc, tests, drawcheck full gate, the A/B, the lock, castBots) on the final head.

Lane ENG-FALLFRAME (Opus 5.5 high), branch t-eng-fallframe, base t-eng-47draw 2ab0aaccd. Brief:
reference/handoffs/briefs-1219/eng-fallframe.txt (lead branch ccr-30301e37-pzupmq). GO on job (1) 7:42 PM (the lead).

## Job (1): the nets at the device's scale (LANDED: bcbb493bb, c7038f59f)
- `src/game/netArt.ts` drawNets: each net baked at k = the drawing transform's scale (dpr x zoom) in 512 px tiles, its box snapped to
  whole device pixels, each tile painted with setTransform(k, 0, 0, k, -tileX, -tileY) (tiles join exactly), from the 2x pictures with
  smoothing 'high'; stamped 1:1 (setTransform(1,0,0,1), drawImage(tile, x, y), whole pixels). Re-baked on the zoom's step as the strips'
  fits: while k moves the last whole bake is drawn scaled; once k holds, one tile a frame; a tile in view with nothing to draw it from is
  baked at once. Kept: the tiles in view and one ring once seen; a net more than a view off is let go. canvasLost on every tile.
  (The lead's GO said bands of 512 rows; tiles are bands cut across too, so a 960-wide net upright keeps only its columns in view.)
- `src/game/engine.ts` drawNets call: passes the view's y range.
- `src/game/netArtBake.test.ts` (new): 4 tests, RED on 2ab0aaccd (4 fail), GREEN on head; the memory test RED on bcbb493bb (the ring baked
  ahead), GREEN on c7038f59f.
- Each code commit lifts clean onto release-0.10.16 by itself (scratch tree, cherry-pick): bcbb493bb -> 3531c4427, then c7038f59f -> 4c1b32bb6.
- `tools/perf/netsizes.ts`: every net's bake in bytes, world size and at a device scale.
