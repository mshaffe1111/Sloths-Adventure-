# ENG-SPIRE3: what 4-9 still needs from the engine, three jobs (t-eng-spire3)

Base: t-eng-spire2 at 6de38171b (it already holds 4-9: t-direct-49's later commits are reports only, so no scratch merge was needed;
4-9 is in every run below). GO 1:50 PM ET 12-20 (first `date`). Every time is pasted from `TZ=America/New_York date`; every hash from git.
CHECKED = by me, on the log named (logs/ in this folder). FRAME NUMBERS ARE A SOFTWARE RENDERER'S (headless Chromium, no phone GPU).

## FIRST: where it stands, and the exact next step (3:44 PM ET)
Code head 1234a6a7a (job 1: 1726d31af, dec59cd27, 6c643b9f3, 83347e363, e9b4ddccb, 1234a6a7a; job 2 (a): 825c8f9d1). Lands with 4-9's
release (the lead, 2:55 PM), not 0.10.16.
1. **Job 1: LAND, the lead's conditions met but one.** (1) ACCEPTED: real engine, `pocketjump: 5786 moves off the ledges, the pocket's
   floor stood on 0 times`; a drop from above into 4-9's slot between buttresses 83/84 does reach 82, but nothing leads to their tops
   (y 520): UNREACHABLE. (2) ACCEPTED AS UNPROVEN (the lead's ruling): 3-1 Easy's p77/p80/p97 never reached by the engine (RealReach,
   240 flights off p9's end), but RealReach stands on only 19-20 of 3-1's platforms; the flood's "not reached" is the safe side: at worst
   a find moves to a place proved reachable, never into a sealed one. (3) ACCEPTED: AIR_LAND. (5) ACCEPTED without stills: 9-3 layout 1's
   find #117 keeps its id; its old place is reachable ground (not a pocket); it moved because the generator's pick shifted when sealed floor
   p78 left the reachable list. The lock with that change intended: `9-3 (intended): collectibles, dress` EXIT 0
   (logs/lock-check-head-1234a6a7a-intended-9-3.txt). (6) ACCEPTED: stats.maxGapUsed changed in 459 builds, read by nothing.
   **(4) OVER THE LINE: the level check is 55% slower.** `lcdump --layouts 4` alone, one run each: base 6de38171b `seconds=137`, head
   1234a6a7a `seconds=212` (logs/job1-lcdump-timed-alone-layouts4.txt). Not measured: which CI gate it moves and by how much (the test
   shards call validateStage through many tests; lockall builds call it in the generator).
   **Exact next step:** make the air test cheaper without changing one answer (the diff stays `compared 3264 builds` with 4-9's 82 and the
   listed pockets only): e.g. flood only when the landing lies under a lid or beyond a wall from the take-off (a pair with open sky over
   the landing and no wall between needs no flood), and cache floods across walks; then time lcdump --layouts 4 alone again and the CI
   test shard that runs levelCheck's tests, base vs head. Then run the tests importing levelCheck.ts (105 files).
   **The lead's ruling (3:47 PM): job 1's air test does NOT land until it costs at most base +25% with not one answer changed: lane
   ENG-AIRFAST, with 4-9's release, seeded by the next step above.** And it is PHONE LOAD TIME, not only CI's: YES, the shipped game
   calls validateStage (so the air flood) while a stage loads. engine.ts:1343 builds the stage on load:
   `this.currentStage = this.easy ? easyStage(withGoals(generateStage(config, 'easy'))) : withGoals(generateStage(config, 'normal'));`
   generateStage (stageGenerator.ts:2981) reaches it at stageGenerator.ts:3103 (`finishStage(stage, acceptedIds ?? validateStage(...))`),
   :3113 (finishReach, gen2 stages), :2928 (the layout-variant search), and World 4 Normal through w4Normal (stageGenerator.ts:3030 ->
   w4Normal.ts:35 and :42, twice); Easy adds easyStage -> easyMode.ts:141 and :142 (twice more), :304, :541. Also on the load path:
   petalPass.ts:43/55/110, stageTime.ts:363/395, protoStage.ts:5185, gen2/pipeline.ts:4760-4773, mixer/w1mix.ts:1292 (not traced each).
2. **Job 2 (a) ACCEPTED (3:08 PM), drawcheck PASS:** full gate on 1234a6a7a `PASS (1046 s)` EXIT 0 (alone; logs/drawcheck-head-1234a6a7a.txt),
   and 4-9 both shapes `✓ 4-9 port`, `✓ 4-9 land`, `PASS (57 s)` (its list has no 4-9; logs/drawcheck-4-9-head-1234a6a7a.txt). So the
   +10% whole-run p50 is the accepted trade.
   **Job 2 (b) NOT FIXED; its own lane with 4-9's release (the lead, 3:08 PM).** A plain run, sideways, base and head alike: one frame
   96-134 ms at zoom ~0.61-0.66 on the way back in (upright: only under gpuprof). Bisected (logs/job2b-hero-spike-trace.txt): only taking
   the WHOLE rock layer (drawSpire) away removes it; no single part of it does (stone, shade, ledge lips, crown, her ledge), nor the
   backdrop, the decor, the front pieces; the time lands at Pokey's ctx.restore(), where the queued drawing is flushed. The size test:
   it does NOT follow the rock band's size (5 tiles 94-110 ms, 2 tiles 106-135, 1 tile 122). Next: a Chrome trace with raster
   categories on that frame; the same with the spire drawn at quality 1; the same zoom ease on a stage with no spire.
3. **Job 3 DONE and RULED (the lead, 3:08 PM):** a creaking bough is a taught, safe drop (Dot's line says so; the fall is 165 px to solid
   floor); it does NOT count as fragile for the 4-9 rule (a vine's top never on a crumbling floor).

## Brief seed: ENG-ZOOMFLUSH (the lead, 3:30 PM: its own lane, done before 4-9 ships)
- The fault: 4-9 at x 35200 (ring 6), the look down; on the way back in, ONE frame of 96-134 ms. Sideways 915x412 in a plain run (no
  profiler), at zoom ~0.61-0.66, base 6de38171b and head 1234a6a7a alike; upright only under ?gpuprof=1 (121-131 ms at zoom 0.811).
  Software renderer numbers.
- Where the time lands: renderSpire's 'hero' segment, at drawStandard's ctx.restore() (heroSprite.ts), where the canvas flushes its
  queued drawing (CPU profile over 1.5 s: restore 267 ms self, shearStamp's setTransform 208 ms). No canvas call over 3 ms on any
  context, no off-screen draw, no createImageBitmap.
- Bisect table (sideways, the frame over 50 ms by segment, ms):

| skipped | result |
|---|---|
| nothing | hero 94.5 (zoom 0.661) |
| the whole rock layer (drawSpire) | NO frame over 50 ms |
| backdrop (renderScenery) | hero 116.9 |
| decor (vines, doors, pickups, pieces) | hero 104.6 |
| front (pieces, particles, zone FX) | hero 107.2 |
| hero (no flush point) | NO frame over 50 ms |
| rock stone stamps only | hero 125.6 |
| rock shade only | hero 111.2 |
| ledge lips only | hero 89.9 |
| crown only | hero 130.1 |
| her ledge only | hero 111.2, 122.9 |
| band 5 tiles (3632 px) / 2 tiles (1472) / 1 tile (752) | 94-110 / 106-135 / 122: NOT the rock canvas's size |

- Next steps: (1) a Chrome trace with raster categories (disabled-by-default-devtools.timeline, cc, skia) on that frame; (2) the same run
  with the spire drawn at quality 1; (3) the same zoom ease (in and out) on a stage with no spire.
- Where the patch went: the bisect's skip flags and segment timer were a temporary edit to engine.ts renderSpire and spire/spireArt.ts
  drawSpire, taken out again (never committed). The drivers are on the branch: tools/bisect.mjs (needs that patch), tools/heroprof.mjs
  (CPU profile part runs as is), tools/drawtrace.mjs; the logs: logs/job2b-hero-spike-trace.txt.

## Job 1: the level check credits a sealed pocket
- What changed: src/game/airPath.ts (new): `airFrom` floods the air from one take-off (a ledge's top, or a climb's whole height): rows of
  his feet's height, a wall (solid, 50 px+) stops his body from its top down, a ledge's top catches him falling (the take-off's own too),
  each row bounded by his own reach at that height (the check's reach functions, every move the stage allows, no margin); a landing
  counts his middle up to AIR_LAND = STAND_SIDE x HERO_WIDTH + FORGIVE.normal.landPx = 19.4 px past its end (the engine's onFloor
  numbers, Normal's: never wider than the game). `roomOn`: a buried landing (no room for him on any of its top) is not this test's.
  src/game/levelCheck.ts: `airLedge` on every jump/drop link (section 1), `airClimb` on every vine leave (section 2), only where a wall
  stands near, never for a piece that moves; one flood a take-off a walk. physics.ts `HERO_WIDTH` (44, the engine's player.width).
- tools/engine/lcdump.ts: every stage's level-check output (errors, reached ids, stats), N layouts x both settings.

| Bar item | Result | Log |
|---|---|---|
| toy RED on base | levelCheckPocket.test on 6de38171b: `# pass 1 # fail 1` EXIT 1 (walled: `reached 1 2 3 4 6`: the pocket floor 4, and 6 past the buttress) | logs/job1-toy-red-base-6de38171b.txt |
| toy GREEN | `# pass 3 # fail 0` (walled: `reached 1 2 3`; the plant without the wall reaches 4; the landing no wider than the engine's) | src/game/levelCheckPocket.test.ts |
| 4-9 | lc82: `reachable false; nodes with an edge into 82: p83 ; p84` (the buttresses' tops, themselves unreached) | - |
| every stage, layouts 1-16, both settings | `compared 3264 builds; reached ids changed: 125 builds; errors changed: 0 builds`: 4-9 lost [82] 32/32; 93 builds of 13 other stages (see FIRST 1) | logs/job1-lcdump-diff-base-vs-1234a6a7a.txt (the same on e9b4ddccb) |
| the lock (layouts 4) | record on base `lock: wrote 816 builds of 102 stages`; check on 1234a6a7a `lock: 101/102 stages unchanged`, `9-3: collectibles, dress` EXIT 1; with `--intended 9-3` EXIT 0 | logs/lock-record-base-6de38171b.txt, logs/lock-check-head-1234a6a7a*.txt |
| lift onto release-0.10.16 afe3ef320 | 1726d31af, dec59cd27, 6c643b9f3 cherry-picked clean (scratch tree) | - |
| cost | the full dump 1022 s on head vs 698 s on base (the lock ran beside part of the head's) | the dumps' COUNTS lines |

Pictures: stills/job1-changed-pieces-sheet.png and sheet2.png (diagrams of the stage data, not screen shots).

## Job 2: 4-9's look-down stutter
- (a) What changed: spire/spireArt.ts: the rock is baked ONCE a spire as one band of 5 wall tiles + 32 px of the next (ROCK_BAND), laid
  down the view band after band (`bandStamp`: each next part stamped over the last's 32 px, so the join is whole); `bake(s)` no longer
  takes the view's height, so no view (the look, a giant's frame) bakes it again. Commit 825c8f9d1.
- Memory, the rock's canvas (logs/job2-rock-bakes.txt): upright base 2011 x 4320 at the start (34.7 MB) then 2011 x 5040 at the look
  (40.5 MB, over 4096 a side); head 2011 x 3632 (29.2 MB) throughout. Sideways base 2011 x 2880 (23.2 MB) then 2011 x 3600 (29.0 MB);
  head 2011 x 3632 (29.2 MB).
- It does NOT lift onto release-0.10.16: src/game/spire/ is not on it (trial cherry-pick: modify/delete conflict). It lifts with 4-9.

| Bar item | Result | Log |
|---|---|---|
| spireprof AT=35200:780, 3 reps, upright, base / head alternating | base max 119.9 / 96.9 / 128.2 ms (one frame each at ~3.6 s, the re-bake); head max 29.9 / 23.7 / 32.4, frames over 50 ms none. Zoomed-out steady (3.6-5.8 s) p50 base 19.3/16.0/19.1, head 22.3/17.5/18.6. Head's p50 over the whole run 20.5/17.5/19.5 vs base 17.1/15.7/18.1 (the band's extra stamps where two bands meet) | logs/job2-spireprof-35200-3reps.txt |
| (b) the zoom back | NOT FIXED (FIRST 2): sideways 96-119 ms at zoom 0.661 on base and head; upright only under gpuprof | logs/job2b-hero-spike-trace.txt |
| the stage's start | ready line ms, upright base 2210/2030/2037, head 2191/910/1969; sideways base 1854/1882/2029, head 2453/1703/1663 (the dump ran beside all of these; head's upright rep 2 drew 6 sheets: cached) | logs/job2-readyline-4-9.txt |
| stills, the look's widest frame | stills/job2-look-widest-{base-6de38171b,head}-{412x915,915x412}.png: the rock reads the same, no seam. Upright at the same moment (the first frame at zoom <= 0.58, both 0.5792): stills/job2-look-same-moment-pair-412x915.png (base left, head right; the rock reads the same; the camera's height differs a few px) | - |
| spire tests | spire.test 4/4, spireMoves.test 16/16, spireTop.test 17/17 | - |

## Job 3: a vine's top on a creaking bough (measure and show only; nothing wired)
- The table, every find on 1-5 layouts 1-4 both settings (tools/creaktable.mts; logs/job3-creaktable-1-5.txt): `152 finds; no solid wood
  in reach at the top's height: 108`. Every bough gives way at 1.1 s (its creak). Of the 44 with solid wood in reach, 32 reach it before
  1.1 s (0.81 s at best), 12 after (up to 1.70 s). The other way off, always: walk off and drop to the solid floor under it, 0.36-0.50 s
  (a 165 px drop). Layout 1: 44 finds, 33 with no solid wood in reach. GEOMETRY AT FULL RUN (285 px/s), NOT FLIGHTS.
- Stills (the page's `?layout=fixed` is the sweep's layout 1; Pokey stood on the bough 40 px past the vine, 0.3 s in, the creak begun):
  stills/job3-1-5-L1-vine{5500,9640,14017,24877}-{412x915,915x412}.png, sheets stills/job3-sheet-upright.png, job3-sheet-sideways.png.
  Dot's line on screen there: "Creaky limbs drop you, but only down to the roots!" (the stage teaches the creak as a safe drop).

## Found, not mine
- The zoom-back spike (job 2 b) is on base too, sideways, without any profiler.
- 9-3 layout 1 placed a find in a sealed pocket (base); the generator trusts the level check's reach.

## My misses
- First push at 2:51 PM, an hour in (the lead could not open the work). The 3:20 PM in one message was typed, not pasted (date: 3:18 PM).
- The first air model was wider than the engine (LAND_HALF + 7) and moved World 2 whole before I read the engine's own numbers.

## Learned
- A geometric check's model must match the engine's own numbers (landing width, wall half-width) or it moves 30+ stages for nothing:
  the first run moved World 2 whole until the landing counted his body.
- Push in the first half hour, even work in progress.

## Hours and cost
1:50 PM ET (GO) to 3:44 PM ET (this report), 1 h 54 min. get_session gives no cost figure for this session.
