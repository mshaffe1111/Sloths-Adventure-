# ENG-SPIRE3: what 4-9 still needs from the engine, three jobs (t-eng-spire3)

Base: t-eng-spire2 at 6de38171b (it already holds 4-9: t-direct-49's later commits are reports only, so no scratch merge was needed;
4-9 is in every run below). GO 1:50 PM ET 12-20 (first `date`). Every time is pasted from `TZ=America/New_York date`; every hash from git.
CHECKED = by me, on the log named (logs/ in this folder). FRAME NUMBERS ARE A SOFTWARE RENDERER'S (headless Chromium, no phone GPU).

## FIRST: where it stands, and the exact next step
1. **Job 1: the lead ruled LAND (2:55 PM) on six conditions; their state:** (1) real engine over every sealed pocket's ledge: DONE,
   `pocketjump: 5786 moves off the ledges, the pocket's floor stood on 0 times` (4-9 82 under 79 and 80, 9-3 L1, 5-6 L3, 10-7 L4;
   logs/job1-pocketjump-real-engine.txt). (2) 3-1 Easy: the engine never reached p77 / p80 / p97 (RealReach L4 and L5, and 240 flights
   off p9's end with a turn back: 0; the engine has no glide at 3-1), BUT RealReach stands on only 19-20 of the stage's platforms there,
   so it is not proof the ledges are sealed (logs/job1-reach31-L*.txt, logs/job1-glide31-real-engine.txt). (3) the landing: ACCEPTED
   2:58 PM (AIR_LAND, toy 3). (4) the dump timed ALONE: NOT DONE (both runs had company: base 698 s, head 956 s; drawcheck ran after).
   (5) 9-3 L1's find #117: id unchanged in the lock's build (base find #117 at 10656,554 -> head #117 at 2278,554); its old place is NOT in
   a sealed pocket (over ground p32 under a ledge 78 px up): it moved because the generator's pick from the reachable list shifted when
   p78 (a sealed pocket floor) left the list. Stills NOT TAKEN: the page's builds of 9-3 are not the lock's (page ?layout=fixed: find
   #120 at 15845,557; ?layout=1: #131 at 2898,554). (6) maxGapUsed: changed in 459 builds, read by nothing in src or tools (grep).
   Exact next step: time `npx tsx tools/engine/lcdump.ts --layouts 16` alone on base 6de38171b and on head, one run each, nothing beside
   (about 12 and 16 min); find which page build is the lock's 9-3 L1 (stageGenerator.ts rollLayoutVariant vs lockall's setLayoutVariant)
   for (5)'s stills; then rerun the tests importing levelCheck.ts.
2. **Job 2 (b) NOT FIXED; its own lane with 4-9's release (the lead, 3:08 PM).** A plain run, sideways, base and head alike: one frame
   96-134 ms at zoom ~0.61-0.66 on the way back in (upright: only under gpuprof). Bisected (logs/job2b-hero-spike-trace.txt): only taking
   the WHOLE rock layer (drawSpire) away removes it; no single part of it does (stone, shade, ledge lips, crown, her ledge), nor the
   backdrop, the decor, the front pieces; the time lands at Pokey's ctx.restore(), where the queued drawing is flushed. The size test:
   it does NOT follow the rock band's size (5 tiles 94-110 ms, 2 tiles 106-135, 1 tile 122). Next: a Chrome trace with raster
   categories on that frame; the same with the spire drawn at quality 1; the same zoom ease on a stage with no spire.
3. Job 3 DONE and RULED (the lead, 3:08 PM): a creaking bough is a taught, safe drop (Dot's line says so; the fall is 165 px to solid
   floor); it does NOT count as fragile for the 4-9 rule (a vine's top never on a crumbling floor). Job 2 (a) ACCEPTED 3:08 PM pending
   drawcheck.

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
| every stage, layouts 1-16, both settings | `compared 3264 builds; reached ids changed: 125 builds; errors changed: 0 builds`: 4-9 lost [82] 32/32; 93 builds of 13 other stages (see FIRST 1) | logs/job1-lcdump-diff-base-vs-e9b4ddccb.txt |
| the lock (layouts 4) | record on base `lock: wrote 816 builds of 102 stages`; check on e9b4ddccb `lock: 101/102 stages unchanged`, `9-3: collectibles, dress` EXIT 1 | logs/lock-record-base-6de38171b.txt, logs/lock-check-head-e9b4ddccb.txt |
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

## Learned
- A geometric check's model must match the engine's own numbers (landing width, wall half-width) or it moves 30+ stages for nothing:
  the first run moved World 2 whole until the landing counted his body.
- Push in the first half hour, even work in progress.

## Hours and cost
1:50 PM ET (GO) to the time in the last commit.
