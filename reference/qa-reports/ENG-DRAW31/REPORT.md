# ENG-DRAW31: the draw check's two breaches on 3-1's listed layouts (report written @@NOW@@; branch t-eng-draw31 from origin/t-eng-31fix bcc1e31dc)

**EXACT NEXT STEP: @@NEXT@@**
Built by the ENG-33B session on the lead's word (2:19 PM ET). CHECKED = I ran it, the counts line is copied from the named log
(reference/qa-reports/ENG-DRAW31/logs/). REPORTED = someone else's word, or read in code and not run.

## The find, reproduced on bcc1e31dc (CHECKED, both "played 2 of 2 asked")
- PERF_LAYOUT=4, 3-1 sideways: "✗ shrunkOver2_5x 39.00 at spot 2 (x 50) > limit 32" (base-bcc1e31dc-layout4-3-1-FAIL.txt).
- PERF_LAYOUT=6, 3-1-sky sideways: "✗ gradients 10.00 at spot 1 (x 490) > limit 2" and "✗ drawImageScreens 8.34 at spot 1 (x 490)
  > limit 7.5" (base-bcc1e31dc-layout6-3-1-sky-FAIL.txt; ENG-31FIX saw 8.75 and 8.09, the plant below gives those again).

## The causes (CHECKED)
**Layout 6: one frame that draws the whole ground live.** Traced frame by frame from the moment he is put on each spot (110 a
spot, frame-trace-base-layout6.txt): every frame has 0 gradients on the screen but single frames of exactly 70, each with 20
screens of drawImage against 6 on the frames around it. At spot 1 that frame is the 45th, inside the gate's counted frames.
`protoArt.ts drawGroundChunks` keeps the ground in 256 px squares, painted 3 a frame at most; a square in view never painted and
over that budget made the WHOLE ground draw live that frame. Sideways a row is 5 or 6 squares, so every row the view crossed cost
one such frame. It is a real hitch in play, not a quirk of the gate; the base passes the same seed because its layout puts the
row crossing outside the counted frames.
**Layout 4: glows squeezed from one large sheet.** At spot 2 a spore cloud glitters (each dot the 64 px glow drawn 8 to 12 px
across) beside the stage's glowing plants and motes (a 128 px or 64 px glow each).

## The fixes (file:line on @@HEAD@@)
- **THE RING** `src/game/protoArt.ts:2221` (in drawGroundChunks; `:2094 CHUNK_RING`, `:2141 dropFarSquare`): with the budget a
  frame has left, the squares just OUTSIDE the view are painted before the view reaches them, only while the zoom holds. The
  memory cap holds: once it is full a ring square takes the place of the oldest square farther off than the ring; where the view
  and its ring alone fill the cap the ring stops. A ring that is whole is not looked at again until the view moves a square, a
  sheet arrives or the zoom changes. A square is missing now only after the view JUMPS (a respawn, under the iris).
  My first ring (into free memory only) did NOT fix it: traced, the cap was already full (70 of 70) after the walk between spots.
- **THE GLOWS**, brought over from t-eng-33b fdfc2bf64 as its files: `glow.ts` (glowCopies: a glow painted at its largest size and
  each half down to 4 px; pickGlow: the smallest copy still at least the glow's size on the screen; glowView / glowScale),
  `envPlants.ts glowDot`, `scenery.ts renderWeather` (spores, fireflies, embers), `engine.ts` (+4), `glow.test.ts`,
  `tools/perf/glowcompare.mjs`. New here: `zoneArt.ts:196`, `:206` the cloud's glitter picked the same way, and
  `glow.ts:64 glowScaleNow` (the engine's word, else one read of the canvas's transform a pass).
- **The file list, bcc1e31dc to @@HEAD@@, src and tools:** engine.ts (+4), envPlants.ts, glow.ts, protoArt.ts, scenery.ts,
  zoneArt.ts, glow.test.ts (new), groundSeams.test.ts, tools/perf/glowcompare.mjs (new). No layout, generator, seed list, physics
  or bot file: 3-1's proved list and the lock stand (REPORTED by the file list; neither was run again here).

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
@@ROWS@@

## Rough, named plainly
- **No pixel proof for the ring.** The base and the fixed tree, each run to the same game time at layout 6's footing, differ by
  mean 2.970 of 255 (max 205); the fixed tree against ITSELF in a second run differs by 2.946 (max 204). Two runs never give the
  same frame (the glowworms, the dark's light), so that comparison proves nothing either way (two-runs-compared-NOT-a-proof.txt).
  What stands for "same picture" there: the ring changes WHEN a square is painted, never what paints it (paintTile is untouched in
  the diff), and the frame it removes was the one frame drawn differently.
- The ring is whole only where the memory cap has room for the view and one square around it: true on the gate's phone (70
  squares kept sideways, 24 in view). At a higher pixel ratio, where the cap holds few more squares than the view, the ring is
  partial and a row can still come in live.
- The box was overloaded while this ran (the K6 unit suite, then five browser jobs at once): the kernel killed a process for
  memory once, three draw check workers lost a tab and retried ("retrying after ... Target crashed"), and one trace timed out.
  Every counted line above is from a run that printed its full "played N of N".
- I assumed the cloud's glitter was about 27 of the 39; planted, it is 14 (plant 2 was NOT red at 25.00). The plant that brings
  every glow back is the red one.

## Found, not mine
- `protoArt.ts:979 drawBranchArt`: the 2048x1229 branch sheet drawn 3.69x shrunk, 5 to 7 a frame at every spot of 3-1: the debt
  limits.json already names ("32 until those draw from baked copies, then 20"). SKIPPED on the lead's word (2:33 PM).
- The tower WALL's squares (`protoArt.ts` paintWallTile's loop, about line 1440) have the same rule, a square over the budget
  draws the wall live that frame, and no ring. Not seen in these runs.
- `src/game/mixer/stumps.test.ts` "a log on a stump is thin and its stump meets its underside" fails on the untouched base
  bcc1e31dc run alone ("# tests 3 # pass 2 # fail 1"): inherited.
- 3-1-sky UPRIGHT on layout 6 draws 7.24 screens a frame against the 7.5 limit, before my fix and after (within 4%).

## Learned
- Trace every frame before fixing a gate number: "10 gradients a frame" was one frame of 70, and the first fix I wrote for it
  (a ring into free memory) did nothing until the trace showed the cap was full.
- Plant each half of a fix alone before claiming its share: I had the glitter's share wrong by half.
- Run browser jobs two at a time on this box, never five.
