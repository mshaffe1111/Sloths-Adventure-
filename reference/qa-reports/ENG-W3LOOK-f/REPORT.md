# ENG-W3LOOK-f REPORT (t-eng-w3look-c; R-165.650: a zooming camera keeps its tiles). Fix landed on the branch, skydraw within limits but for R-165.649. NO FREEZE YET: gates still running at the line.

**EXACT NEXT STEP** (stamped Mon 11/30 1:15 PM ET by `TZ=America/New_York date`, at the line): the code head is **20a9e9b05** (report commits after it touch only
this folder). Read the late counts on `t-eng-w3look-c-late` (suite 3 shards, the stock drawcheck, the lock line vs head). Then on
20a9e9b05, NOT RUN in this box: the CI tool line, tierBots, clipcheck ALONE, buildcheck ALONE on the line b3c361eee AND 20a9e9b05
(1-1 Normal p95 within 150), the 16 ciTests.known files on both trees. Then FREEZE to '@parent' with every totals file.

## Root cause (read in code): TWO keys, not one
`drawGroundChunks` (protoArt.ts, was :1645) keyed the ground squares on `scale.toFixed(4)` AND `Math.round(depthView)`. depthView is set
every frame from `camera.viewportHeight` (engine.ts:7668), which is the css height over the zoom, so it moves with any zoom too. Either one
released every square each frame of the eased pull; CHUNK_BUDGET (3) repainted 3, `missing` returned false, and drawProtoScene fell back
to the code painter (groundPaint depthBand/shadeSoil/drawSoil). The walls (`drawWallChunks`, was :1093) keyed on scale only (no depthView).
My first commit (519c0639b) removed only the scale and skydraw stayed at 23.80 gradients: that is how the second key was found.

## The fix (protoArt.ts only; lead's ruling option 2)
- Neither the scale nor the view height is in either key. Each square keeps the scale (`at`) and, for the ground, the view height (`dv`) it
  was painted at, and is drawn with its OWN source rect (CHUNK_PAD*s, CHUNK*s) into its world square: an older tile is drawn scaled.
- A square of another scale/view height is stale; stale squares are painted again within CHUNK_BUDGET once the zoom HOLDS (same scale
  and view height as the last frame, 1e-4), the old tile replaced in place (freed as it is replaced: never two sets in memory). My call,
  inside the ruling: repainting 3 a frame WHILE the zoom moves would allocate 3 canvases every frame of the pull (§3) for tiles thrown
  away the next frame; held-only repaint costs nothing during the move. The sky's eased zoom is unchanged.
- A square that has never had a tile (zoom out past the budget) is the only thing drawn live, clipped to those squares (one clip; the
  live painter over the whole view, as the live ground always was, so its darkening matches the old fallback). Walls: the same, the
  live soil + set-back shade clipped to the unpainted squares, the tiles + depth gradient clipped to the painted ones.
- No per-frame allocation added: Map lookups by the key string the loop already built; the clip rects are path calls.

## Planted tests (src/game/groundSeams.test.ts, 2 new; the FIX-22b harness)
1. Ground: 8 squares painted at 2x, then an eased zoom 2.0 -> 2.3 over 12 frames with `setDepthView(1080/s)` per frame as the engine
   does, held 12: every frame 0 live soil tiles and 8 squares drawn from tiles; after the hold every square's source is 2.3. Then a zoom
   out to 1.6 that shows 8 new squares: the 8 painted ones are still drawn from their tiles.
2. Wall (2-6's bank face, world 2): the same zoom; 0 live soil, every wall square from its tile, all at 2.3 after the hold.
Red on 218b5bdfd: `zoom frame 0 (scale 2.0392): 7 soil tiles drawn live` (ground) and `6 ... over wall squares` (wall), `# tests 11 # pass 9 # fail 2`.
Red on 519c0639b once the plant set depthView (ground: 7 live at frame 0). The zoom-out check proven red by mutation (`missing > 0 ->
return false`): `0 of the 8 painted squares drawn from their tiles`. Green on 20a9e9b05: `# tests 11 # pass 11 # fail 0`.
tsc exit 0; generalitycheck PASS (69 engine files, 26 literals, 26 known).

## skydraw (box e's probe, scratch tree 20a9e9b05's protoArt + kit a406a4462 on :5199; judged by drawcheck.mjs, limits.json unchanged; DRAWCHECK_VERBOSE)
| 3-1, worst spot | gradients (2) | drawImageScreens (7.5) | drawImageCalls (400) | clips (19) | shrunkOver2_5x (32) |
|---|---|---|---|---|---|
| sky awake, upright (held) | **0.00** (was 23.80) | **7.19** (was 48.66) | **275.40** (was 675.70) | **2.00** (was 50.90) | 109.10 |
| sky awake, sideways | 0.00 | 7.41 | 222.00 | 1.00 | 78.00 |
| NOSKY, upright | 0.00 | 6.19 | 224.00 | 2.00 | 45.60 |
| NOSKY, sideways | 0.00 | 6.42 | 211.00 | 2.00 | 76.00 |
Files: skydraw/judge.txt, nosky/judge.txt, port/land.json.gz. Spots: sky upright awake true, skyZ 0.717 at the held spot.
The only breach left: shrunkOver2_5x, **R-165.649's (inherited, 3-1's art sizes; the lead's ruling)**: 109.10 / 78.00 with the sky, 45.60 /
76.00 without (box e: 45.6 and 78.0 without on c99b800e5). Named for the lead: drawImageScreens 7.19 upright with the sky is 0.31 under
its limit; NOT fixed, not mine to move (no limit changed).

## Gates on 20a9e9b05 (counts at the line; finals to t-eng-w3look-c-late)
- Suite, 3 shards of the CLAUDE.md list (653 files, guarded, each log's first line names its head, file count and first file), at the
  line (Mon 11/30 1:15 PM ET), still RUNNING, no totals yet: shard 1 (217 files, holds src/audio/assetFetch.test.ts) 396 ok / 0 not ok; shard 2 (218,
  holds src/audio/acts.test.ts) 425 ok / 0 not ok; shard 3 (218, holds src/audio/adaptive.test.ts) 448 ok / 0 not ok. groundSeams.test.ts
  is in shard 1. These are NOT totals (CI #93): the `# tests/# pass/# fail` lines go to t-eng-w3look-c-late.
- Stock drawcheck (node tools/perf/drawcheck.mjs, head 20a9e9b05): RUNNING at the line (done through 1-7 port, no breach printed yet;
  it judges at the end).
- Lock: lockall --layouts 16 --out on the line b3c361eee RUNNING (at 4-8 at the line); --check on 20a9e9b05 follows in the same job.
- knowncheck on 20a9e9b05: PASS (seconds; artUse.allow 210 entries).
- NOT RUN: CI tool line, tierBots, clipcheck, buildcheck (line + head), ciTests.known files. No claim for any (CI #93).
- Box e's late shards: `t-eng-w3look-c-late` does not exist on origin (git ls-remote, 12:48 PM ET): box e's suite counts on c99b800e5
  were never posted; this box's shards replace them.
- Two shards I started on 519c0639b were STOPPED when I changed the tree under them (the depthView fix): thrown out, no counts used.

## Polish check (1x stills, stills1x/: box d's sky.mjs, Normal, DSF=1, on the scratch tree)
- b-woke-0.5s upright (mid-pull, old tiles drawn scaled): the soil and ledges read as one surface, no square edges, no blotch. PASS.
- d-held-3.5s upright (held, repainted): even; the roof of lights across the top; Pokey lit. PASS.
- c-pulled-2s sideways: even, no square edges. PASS.
- Not judged by a moving clip: a soft-to-crisp step when the squares repaint after the hold (3 squares a frame) is possible on a 2x
  phone; not visible in the stills at 1x.

## Learned
- A tile cache's key is EVERY input to the paint, and any of them that follows the camera (scale, view height) stales it under a zoom:
  read the setters' callers (setDepthView <- engine viewportHeight) before naming the root cause from one key.
- A planted test for a render cache must drive every input the engine drives per frame (here setDepthView), or it passes on a half fix.
- Never edit the tree under a running suite: stop and rerun.

Lessons applied: D153/CI #93 (no claim without counts; zero-count probe runs thrown out), D168 (the suite is the whole CLAUDE.md list),
gates.md 11-30 (guarded lists, shards name a file), D167 (`git cat-file` before 'same'), law 22 (no limit or test moved).
Turnover note: NOT rewritten (no landing yet).
