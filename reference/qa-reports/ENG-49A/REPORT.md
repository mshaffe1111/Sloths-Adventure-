# ENG-49A, the FIRST PROOF: the bare turning spire (toy 4-96, `?fixture=spire` / `window.__play('4-96')`)

Base 5008aae64. Proof code at b9a2098a0 (measured); dc22b90bf adds only the pixel check's wait (tools/perf/spireturn.mjs, 2 lines); 4193c3747 moves
the test file (src/game/spire.test.ts) into CI's glob.
Session started 7:53 PM ET; plan sent 8:05 PM; GO queued 8:06 PM; this report written by 9:20 PM. Everything below is CHECKED by
me (my runs, the logs named) unless it says REPORTED. Numbers are HEADLESS (this container's Chromium, 4 cores, no phone GPU:
software raster): CPU time and call counts, not phone numbers.

## Verdict
The spire is BUILT, NOT FAKED, and it holds: it reads as a round tower turning (stills below), one turn round is the same picture
(99.3% / 99.9% of the rock's pixels), it is within the draw limits, and it costs about what a shipped World 4 stage costs
(spire p95 / 4-1 p95 = 0.56 to 1.10 at every like-for-like point). **I recommend going on with the round spire, not the fallback.**

**But the pass line as I wrote it is not met, and the control fails it too.** At 4x CPU throttle the shipped 4-1 itself runs p95 103 to
127 ms at 14 to 16 fps and the governor drops it to q2: the absolute parts of my line (p95 <= 12 ms, nothing over 50 ms, >= 29.5 fps,
q0 throughout, at 4x) cannot be met in this container by the game we ship. **My miss:** I proposed absolute numbers without first
measuring the control under them. The relative part (<= 1.25x 4-1) and the drawcheck part pass. The absolute check belongs on a
phone: the lead's test link on Matt's Pixel (the §5 phones). The lead rules.

## THE LEAD'S RULING on the proof (its message queued 9:30 PM ET, read 9:37 PM)
GO the round spire (not the fallback). **In this container the bar is RELATIVE: spire p95 <= 1.25x 4-1's at like-for-like points,
plus drawcheck's limits, plus no gap over 60 ms in frameprof's first 5.6 s live. The absolute numbers are checked on a phone at 4-9's
release (the test link on Matt's phone).** R 160, rings of 270, sideways at the engine's own zoom: accepted. Every piece's checkpoint
reports drawcheck upright (353 of 400 used bare). Pieces 2-8 GO in the plan's order; budget 4 h from 9:37 PM, hard stop 5 h.

## The pass line, item by item (counts lines from the logs)
Log: the final pass `final.txt` (head b9a2098a0, 20 s walk each, idle machine, one dev server). A first matrix at b752ffe69 (before
the 3-px slice floor) is `full.txt` and agrees.

| Item (my plan's line) | Spire | 4-1 control | Result |
|---|---|---|---|
| 4x, update+render p95 <= 12 ms | upright 114.1, sideways 71.3 | 103.4, 126.7 | FAIL both (the control too) |
| 4x, no frame over 50 ms after 1 s | 98 / 127 gaps over 50 | 105 / 128 | FAIL both |
| 4x, mean >= 29.5 fps | 17.48 / 23.31 | 16.09 / 14.11 | FAIL both |
| 4x, q0 the whole run | 0/1/2 / 0/1/2 | 0/1/2 / 0/1/2 | FAIL both (governor) |
| spire p95 <= 1.25x 4-1 p95 | 4x: 1.10 up, 0.56 side; 1x: 1.10 up, 0.70 side | | PASS |
| like for like, picture pinned (SPIREPROF_Q), 4x upright | q0 127.7 vs 128.0 (1.00); q2 44.4 vs 41.1 (1.08) | | PASS |
| drawcheck limits on 4-96 | up: 353 drawImage calls (<=400), 4.47 screens (<=7.5), 1 clip (<=19), 0 gradients/shadow/filter/readbacks; side: 221, 3.91, 1, 0 | | PASS (`drawcheck2.txt`) |
| 1x (unthrottled), both shapes | up p50 22.4 p95 26.2, 29.85 fps, q0; side p50 14.5 p95 17.6, 29.98 fps, q0 | up 16.8 / 23.8, 29.71 fps; side 19.4 / 25.3, 29.80 fps | over 12 ms both; 30 fps and q0 both |
| frameprof.cjs, first 5.6 s live, gaps over 60 ms | up: none; side: none | up: one 83 ms; side: one 83 ms | spire clean |
| one turn round = the same picture (tools/perf/spireturn.mjs) | up: 99.28% same, 55.21% a quarter turn on (366,720 px); side: 99.85% vs 53.62% (50,616 px) | | PASS |

Counts lines (copied):
```
SPIREPROF 4-1-412x915-x1 frames=605 fps=29.71 work p50=16.8 p95=23.8 max=29.5 draw p95=23.4 gaps>50=4 worstGap=53.8 quality=0
SPIREPROF spire-412x915-x1 frames=603 fps=29.85 work p50=22.4 p95=26.2 max=73.1 draw p95=26 gaps>50=4 worstGap=76.6 quality=0
SPIREPROF 4-1-915x412-x1 frames=609 fps=29.8 work p50=19.4 p95=25.3 max=39.1 draw p95=24.8 gaps>50=2 worstGap=51 quality=0
SPIREPROF spire-915x412-x1 frames=601 fps=29.98 work p50=14.5 p95=17.6 max=24.9 draw p95=17.4 gaps>50=1 worstGap=52 quality=0
SPIREPROF 4-1-412x915-x4 frames=332 fps=16.09 work p50=11.3 p95=103.4 max=155 draw p95=100 gaps>50=105 worstGap=201.4 quality=0/1/2
SPIREPROF spire-412x915-x4 frames=373 fps=17.48 work p50=40.6 p95=114.1 max=136.8 draw p95=111.1 gaps>50=98 worstGap=162.5 quality=0/1/2
SPIREPROF 4-1-915x412-x4 frames=293 fps=14.11 work p50=12.8 p95=126.7 max=171.8 draw p95=122.2 gaps>50=128 worstGap=244.3 quality=0/1/2
SPIREPROF spire-915x412-x4 frames=486 fps=23.31 work p50=24.2 p95=71.3 max=92.1 draw p95=69 gaps>50=127 worstGap=120.9 quality=0/1/2
SPIREPROF 4-1-412x915-x4-q0 frames=77 fps=6.19 work p50=96 p95=128 ...   SPIREPROF spire-412x915-x4-q0 frames=104 fps=8.06 work p50=109 p95=127.7
SPIREPROF 4-1-412x915-x4-q2 frames=276 fps=21.46 work p50=24.2 p95=41.1   SPIREPROF spire-412x915-x4-q2 frames=291 fps=22.96 work p50=37.7 p95=44.4
SPIRETURN 412x915 pixels=366720 same=0.9928 quarter=0.5521        SPIRETURN 915x412 pixels=50616 same=0.9985 quarter=0.5362
drawcheck 4-96: port drawImageCalls 353.00 (limit 400) ... PASS (55 s)
```
Named plainly: the final 1x upright spire run had ONE frame of 73 ms (worst gap 76.6); the first matrix's worst there was 37.8 ms,
and the control had 4 gaps over 50 ms in the same pass. Every frame time is our own update + render (performance.now round
GameEngine.prototype.update/render, the page bot's way), per frame, 20 s of a scripted walk round with a jump every 1.1 s.

## R and the sideways zoom (the lead's question)
- **R = 160.** Upright the rock is 300 of 412 CSS px (73%); R = 200 would be 375 (91%), leaving about 18 px a side, so the ledges'
  lips and what comes round would be cut by the screen's edge. Upright is the tight shape; sideways has room either way. A turn is
  C = 1005 px, about 3.5 s of a run.
- **Sideways: the engine's own zoom (0.763), no spire zoom.** It shows about two rings (540 world px / 270): his ring and the one
  above, with Pokey at his usual size. Zooming out to show more would shrink him; I propose not to.
- **Ring height 270** (3 Pokeys). The art run can size to these.

## The fixes this proof took (each measured; one round, PERFORMANCE-RULES §2)
1. **Smoothing 'low'** for the spire's draws (§2.8; the engine draws with 'high'): upright p95 46 -> 30.5 ms (first two clean runs).
2. **Square slices sized by the curve, no shear** (spire.ts:72 sliceWidth): sheared drawImage is the slow path headless; removing
   the rock's slices cut about 20 ms a frame in a layer-off test; square slices no wider than a 1.5 device px step keep the bows smooth.
3. **No slice under 3 device px on screen** (SLICE.px): drawcheck 434 -> 353 calls a frame upright (limit 400).
4. **The backdrop only round the rock** (spireArt.ts:247 clipOutsideRock, one rect clip; §2.5).
5. **Baked pictures are ImageBitmaps** (§2.12; spireArt.ts:50 pic): no measurable change headless, kept because the rule says so.
A process mistake, mine, found and fixed at 8:53 PM: my runner stopped the npx wrapper, not vite, so up to 28 dev servers I started
stayed up between about 8:20 and 8:53 PM. The layer-off experiments of that half hour ran beside them (their effect, 12 vs 33 ms,
was large enough to read); every number in the table above is from runs with one server, started and stopped by its own PID.

## What changed (file:line)
- `src/game/spire/spire.ts` (new): SpireSpec :16, stripU :41, angleAt :48, sideX :51, lipLimit :54, spireCamX :57, unroll :60
  (rings in turn space, laid `turns` times), sliceWidth :72 / SLICE :82.
- `src/game/spire/spireArt.ts` (new): the code-baked STAND-IN rock strip (bakeRing :66, one seamless ring tiled), round shading
  (bakeShade :126), stand-in ledges in 5 shades (bakeLedges :140), ImageBitmaps (pic :50), SPIRE_TILT :23 (the look down that
  bows the courses), stamp :209, drawLedges :215 (far lips before the rock, fronts after), clipOutsideRock :247, drawSpire :265.
- `src/game/engine.ts`: imports :106-107; field `spire` :981; stage start :1442-1443; **updateCamera branch :7745-7746**
  (`if (this.spire) this.camera.x = spireCamX(p.x, vw)`); **render hook :8604** (early branch like slideRun's) and
  **renderSpire :9353** (backdrop clipped round the rock, the spire, then him in the world's own transform, the iris).
  These two are the lead's to bring at the release merge (the lead's GO ruling (d)).
- `src/game/stageGenerator.ts:198` GeneratedStage.spire; `src/game/threadFixtureStage.ts:285-286` the toy row, :324 the stage
  carries its spire; `src/game/direct/spireHarness.ts` (new) toy 4-96: R 160, rings of 270, 12 turns, ring 0 all round, 5/4/3 ledges.
- `src/game/spire.test.ts` (new, 4 tests). Tools: `tools/perf/spireprof.mjs` (new), `tools/perf/spireturn.mjs` (new),
  `tools/perf/frameprof.cjs` (opens a toy by its fixture word).

## Tests and checks (counts lines)
- `npx tsc --noEmit -p .`: clean (b9a2098a0).
- `npx tsx --test src/game/spire.test.ts`: `# pass 4 # fail 0`. RED on the base: the same file on 5008aae64:
  `Error [ERR_MODULE_NOT_FOUND]: Cannot find module .../src/game/spire/spire.ts`. PLANT: turn 3's copy shifted 10 px:
  `not ok 2 ... error: 'the ledge at 2210.6 (ring y 1200) has its copy one turn on'`; restored: pass 4.
- `npx tsx tools/engine/generalitycheck.ts`: `103 engine files ..., 26 literals, 26 known PASS`.
- The lock, two runs (`tools/engine/lockall.ts --layouts 4`, both settings): recorded on 5008aae64 (`lock: wrote 816 builds of 102
  stages`), checked on dc22b90bf: `lock: 102/102 stages unchanged`. (4 layouts, not 16, to fit the proof's clock: the 16-layout run
  was about 40 min on this loaded 4-core machine.)
- The full suite (CLAUDE.md's list plus the spire test) on dc22b90bf, started 9:17 PM, STILL RUNNING at 9:32 PM: 1,811 ok, 1 not ok so
  far. The one: `ciTests.test.ts: test files no workflow runs: + 'src/game/spire/spire.test.ts'` (MINE: a test in a folder no
  workflow's glob runs). Fixed at 4193c3747 by moving it to `src/game/spire.test.ts`: `spire.test.ts + ciTests.test.ts: # pass 8
  # fail 0`. The final counts follow in a message when the run ends.

## Pictures (this folder)
- `spire-412x915.jpg`, `spire-915x412.jpg`: the stills, phone size, DPR 2, mid-walk.
- `turn-412x915.jpg`, `turn-915x412.jpg`: at x, at x + C (one turn on: the same), at x + C/4 (turned).
Polish check (my eye, as Matt would see it): round, the courses and ledges bow, far lips show past the edge, no seams. Rough, named:
the ledges' far lips step slightly where the face turns away (the 3 px floor); below the foot ring the rock ends in a flat cut over
a dark band (4-9's mist at the foot covers it, piece 5); the rock and ledges are code-baked stand-ins (the art run replaces them).

## Not in this proof (by the plan's order)
Only the backdrop, the spire's rock and ledges, Pokey, his glide leaf and the iris are drawn round: Dot's in-world flights, flags,
pickups, the exit, particles and every piece kind wait for pieces 2-8, each with its round draw (and a check that refuses a kind with
none). **Risk for those pieces:** 353 of drawcheck's 400 calls are used upright by a bare spire with a full foot ring; the level's
pieces need room: partial rings (not a full ring) and wider slices at the front are the levers; I name it now, not later.

## Found, not mine
- frameprof.cjs could not open a toy (it only knew `?autostart=1&level=`); fixed with `?fixture=` (it is a tool, not a lane's file).
- After a file changes, the dev server serves `engine.ts?t=...`: a timing hook must import the page's own URL (spireprof does).
- Headless 4x is no phone stand-in for this game: the shipped 4-1 falls to q2 and 14-16 fps under it.

## Learned
- In headless Chromium a sheared drawImage is the slow path; square slices sized by the curve look as smooth and cost far less.
- Start vite as `node_modules/.bin/vite --strictPort` and stop it by that PID: stopping `npx` leaves the server up.

## Hours and cost
7:53 PM to 9:20 PM ET (plan 12 min; proof from the GO at 8:06 PM). get_session shows no cost figure.
