# ENG-SPIRE2: what 4-9 still needs from the engine, four jobs (t-eng-spire2)

Base: t-direct-49 at 1d7b770a5. Started 6:26 PM ET 12-19; GO at 6:45 PM (the lead's message; order 2, 4, 1, 3). Every time is pasted
from `date`; every hash from git. CHECKED means by me, on the log named (logs/ in this folder); REPORTED means someone else said it.
FRAME NUMBERS ARE A SOFTWARE RENDERER'S: headless Chromium in this container draws without a phone GPU. They are CPU and call-count
numbers, not a phone's.

## FIRST: where it stands, and the exact next step
(the final table at the end of this file holds the head and the bar's counts lines; this list is the next steps, in the lead's order)
1. **Job 5, the look-down spike (4-9 x 35200): CAUSE FOUND, NOT FIXED.** Quiet read (load 1.4, after the lock and castBots):
   spireprof `SPIREPROF_AT=35200:780` 3 reps on head: work max 135.6 / 136.0 / 140.4 ms, one long frame each (logs/job5-quiet-read-head-35200.txt).
   The game's own layer times (`?ctest=1&gpuprof=1`, tools/lookmeth.mjs GPUPROF=1 LOOK_MS=12000; logs/job5-quiet-layers-35200.txt):
   the look begins ~6.6 s after he is stood there (zoom 0.936 -> 0.57, held, back from ~9.2 s), and there are TWO spikes, neither the panel:
   - **zooming out, 7.37 s: 150 ms, 'ground' 139.5 ms.** spire/spireArt.ts `bake(s, viewH)` re-bakes the whole rock when the view grows
     taller than its rows (`baked.rows < rows`): the look's wider view needs 7 rows where the ready frame baked 5. Fix (general): bake under
     the card for the widest view a framed piece can open (bossCamera.ts GIANT_FRAME.max 1.65): rows = ceil(viewH * 1.65 / WALL_H) + 2.
     CAUTION: upright that is 2011 x 5040 px (7 rows x 720), over 4096 on a side (some phones' texture limit); the look already makes it
     mid-play today. Better: bake the rock in row-bands (two canvases) so no side passes 4096, then warm the widest.
   - **zooming back in, 10.34 s: 161 ms, 'hero' 114.1 ms.** Pokey's draw on the way back in (heroClipsLive / his clip bakes at the size
     he is drawn): not traced further. Next: time drawHeroSloth's clip bake as the zoom eases back up; warm his clips at the stage's
     usual k after any framed view, or keep the usual-size bake while he is drawn smaller.
   - while zoomed out every frame is ~46-52 ms ('ground' 34-40: more rock in view at the same device size), so even with both spikes
     gone the look sits at the 50 ms line on this software renderer.
   Bar to meet: spireprof `SPIREPROF_AT=35200:780` 3 reps no frame over 50 ms, the stage's start still at most 120 ms.
2. **The level check credits 4-9's block 82** (a sealed pocket): validateStage's graph reaches it by p70 -> v21 -> p82, a leap off climbing
   vine 21 (x 32100, 780..1050) through wall 81 (x 32120..32190, 780..2800), and by drops from p79, p80, p83, p84, p85 and v22 into
   pockets the ledges over them and the buttresses seal (tools/lc82.mts). The model's vine leaps and drops do not test a full-height
   wall between take-off and landing. Next: a general wall test on those edges, proven by every stage's levelCheck output unchanged but
   82 (the lead's condition). Until then w4RealReach on 4-9 is red on 82 alone.
3. **Job 3, a vine's top never on a fragile floor: half done.** vineTop.ts `vaultWood` / `vineTopFaults` and the toy
   src/game/vineTopStill.test.ts (`# pass 2 # fail 0`, logs/job3-toy-green.txt) are on the branch, wired into nothing. The sweep RAN
   (quiet machine, 8:08-8:12 PM, changes no stage): `vinetops: 102 stages (4-9 among them), 816 builds, 4090 climbing vines read, stages
   with a find: 1 (1-5)`, 152 finds over its layouts 1-4 and both settings (logs/job3-vinetops-sweep.txt). Every 1-5 find on layout 1 is a
   World 1 CREAKING BOUGH (`creak 1.1`, 20 of 20; logs/job3-1-5-kinds.txt): its climbing vines lead up onto creaking limbs. 4-9 has none.
   So a SHIPPED stage trips, and by the lead's ruling job 3 stops here: no stills taken yet. Next: the lead rules whether a creaking bough
   (World 1's taught mechanic) counts as "fragile" for this rule; then stills of 1-5's finds, then wire it (or narrow it to crumbling
   ledges, which the lead must approve: never narrowed to get green).

## The final bar (code head 54d798ad7; later commits are the report, logs and job 3's unwired half)
| Bar item | Result | Log |
|---|---|---|
| (1) frames | ACCEPTED by the lead 7:39 PM (spire 0.997x / 1.080x, 4-1 0.970x / 1.002x head-first; no worse than base on frames over 50) | logs/job1-spireprof-summary*.txt |
| (1) look | outline-only differences, accepted 7:39 PM; every other pixel within the base-vs-base floor | logs/job1-fxstill-*.txt, stills/ |
| (2) ring catch at a wall | toy RED on base / GREEN; 4-9 30 -> 0 both settings; agreement 30/30 | logs/job2-*.txt |
| (4) RealReach through a door | 4-9 both settings shrine reached, missed 0, traps 0; 4-1..4-8 base = head (also after (A)) | logs/job4-*.txt, logs/job4A-*.txt |
| tsc | clean on every commit | - |
| generality | `PASS` | - |
| the touched tests, own processes | 17 files EXIT 0, 0 fail | logs/tests-summary.txt |
| castBots 4-1..4-8 seeds 1-12 both settings | base 1d7b770a5 = head (4-7 after sorting finish order) | logs/castbots-base-vs-head.txt, logs/castbots/ |
| the lock | record on base `lock: wrote 816 builds of 102 stages` EXIT 0; check on head `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-record-base-1d7b770a5.txt, logs/lock-check-head.txt |
| drawcheck full gate (head) | `PASS (1417 s)` EXIT 0 (run under load from the lock and castBots: counts, not times) | logs/drawcheck-head.txt |
| (3) | half: function and toy; sweep: 1 shipped stage trips (1-5, creaking boughs); stopped for the lead's ruling | logs/job3-* |
| (5) | cause found, not fixed (FIRST, step 1) | logs/job5-* |

## Step 1, the merge
7ca162520: one merge of d5326a69e (ENG-SPIRECRUMBLE job 4) onto 1d7b770a5, no conflicts (engine.ts drawParticles and its stills only).

## Job (2), ring catch at a wall: CLOSED at 9e5b60822
- What changed: src/game/spire/ringCatch.ts `endClosed` (his body, placed just past the lip as a drop places it, overlaps a platform: a
  wall closes that end); `flyOff` marks that drop `closed` without flying it, `ringCatchFaults` skips it. Kit only; no level touched.
- Why: on 4-9 all 30 faults were a drop placed INSIDE a pillar or buttress (from over the floor down past the foot), falling down
  through its inside. He cannot walk off an end a wall closes.

| Item | Result | Log |
|---|---|---|
| toy RED on base ringCatch | src/game/ringCatchWall.test.ts (spireCatch toy + a pillar from 200 over ring 2 down past the foot, floors ending at its faces, as 4-9's x 32120..32190): `# pass 0 # fail 3` EXIT 1: "the right end at x 4621 (ring 2, y 660), a drop: fell past the spire's foot", both settings | logs/job2-red-base.txt |
| toy GREEN | `# pass 3 # fail 0` EXIT 0; both settings faults 0 | logs/job2-green.txt |
| plant (open end) | the ring 1 catch under the open ends out: 4 faults, the left end x 4221 and right end x 5124 ("landed at y 1200, past the ring below"), never the walled end | logs/job2-green.txt |
| 4-9 (DIRECT-49's ringcatch49.mts) | base 1d7b770a5 `normal: 30 faults; 30 a drop placed inside a wall` (easy the same); head `normal: 0 faults` / `easy: 0 faults` EXIT 0 | logs/job2-ringcatch49-base-1d7b770a5.txt, logs/job2-ringcatch49-head.txt |
| spireCatch.test / ringCatchStrip.test | `# pass 6 # fail 0` / `# pass 3 # fail 0` | logs/job2-spireCatch-head.txt, logs/job2-ringCatchStrip-head.txt |

## Job (4), RealReach through a spire door: CLOSED at 8c8ea67fb
- What changed: src/game/realReach.ts `workDoors`: from every reached floor stretch that holds a door's mouth he stands on the stretch at
  the mouth (where every move starts) and the pad holds Up (the game's Up: the slide up) until the engine's own stepSpireDoor has him
  inside, then lets go; the frames run until he stands; that floor is reached, an edge from the stretch. Called from `explore()` wherever
  it runs (door 4's floor was found only in the deep pass). The engine moves him through; nothing is placed in the transit.

| Item | Result | Log |
|---|---|---|
| 4-9 before (the test, REAL_REACH_STAGES=4-9) | "seed 1: the shrine is never reached", 62 never picked up | logs/job4-w4RealReach-49-before.txt |
| 4-9 head, both settings (tools/reach49.mts: the test's body, Easy too) | `normal: shrine reached true; collected 50; missed 0; traps 0; dieOnly 0`; `easy: shrine reached true; collected 56; missed 0; traps 0; dieOnly 0`; doors 12884, 18916, 24947, 30979, 33995 gone through | logs/job4-reach49-head.txt |
| 4-1..4-8 both settings, base = head | every line identical, trials and frames included (e.g. 4-7 normal `trials 1698 frames 100628`) | logs/job4-reach-base-1d7b770a5-4-*.txt, logs/job4-reach-head-4-*.txt |
| door toy (4-98) RED on base | src/game/realReachDoor.test.ts `# pass 0 # fail 2`: shrine false, traps p2.0 v1 p1.1, no door gone through | logs/job4-door-toy-red-base-1d7b770a5.txt |
| door toy GREEN | `# pass 2 # fail 0`: door 1825 p2.0 -> p3.2; the dead end gives nothing new | logs/job4-door-toy-green.txt |

## Job (1), the particles' frame cost: ACCEPTED by the lead 7:39 PM (ruling (a)), at 265b4e59a
- The brief's guessed cause, half right, half wrong (checkpoint (a)): the effects sheet is never baked or mip-warmed before play (CHECKED:
  at live only hero-standard.webp is in sheetBake; boss-fx registers on its first draw in play and stays unbaked). But that is not the
  61 ms frame: from play start the first effects frame costs 22.8 / 27.1 / 18.8 ms against 21.7 / 15.2 / 18.0 before it, and warming it
  ahead did not help (logs/job1-cause/). The cost was every frame there was a particle: drawing each piece from its own cut gave p95
  -8% on the same build (logs/job1-cause/ab2-sheet-vs-piece.txt).
- What changed: bossFx.ts `fxCut` / `warmFxCuts` / `fxCutBytes`, `PARTICLE_PIECES`, `PARTICLE_TINTS`; FxOpts.cut; engine.ts
  drawFxParticle passes `cut: true` (dust, splash, feather, spark) and the water's tints from PARTICLE_TINTS; stageReady.ts calls
  warmFxCuts under the card on every stage and names it in the ready line. Memory, fixed: 32 canvases (8 dust + 6 spark 200x200, splash
  280x209, feather 140x33, and the 8 dust frames in 2 fixed tints) = 4934 KB, made once for the game's life.

| Item | Result | Log |
|---|---|---|
| spire toy upright, 5 reps alternating | median p95 base 35.9 head 35.8 = 0.997x; worst base 58.2 head 57.5; frames over 50 base 4 head 2 | logs/job1-spireprof-summary.txt |
| spire toy sideways | 25.0 vs 27.0 = 1.080x; worst base 61.6 head 41.9; over 50 base 1 head 0 | same |
| 4-1 upright | 40.5 vs 39.3 = 0.970x; over 50 base 30 head 20 | same |
| 4-1 sideways | first run 1.113x (both sides drifting rep by rep); head-first rerun 51.8 vs 51.9 = 1.002x, worst base 78.3 head 67.7 (the lead's reading) | logs/job1-spireprof-summary-4-1-sideways-headfirst.txt |
| "no frame over 50 ms" | NOT met by base either on this machine (it ran ~30% slower than at checkpoint (a)); head no worse on any of the four | same |
| look, frozen frame, every cut look on screen | control base vs base worst 11/255; spire (7ca162520 vs head) 1835 px over 8/255, worst 50 upright, 1627 px worst 67 sideways; 4-1 1402 px over 8, worst 40; every pixel over 8 is on a particle's outline (4-1 sideways also the swaying ferns, both sides). Accepted by the lead as outline-only; the pairs: stills/pair-*-before-left-after-right.png | logs/job1-fxstill-*.txt |
| ready line | `fx cuts 32 (4934 KB)` on 4-96 and 4-1, both shapes | logs/job1-fxstill-*.txt |

## Job (2) addition (the lead's 6:50 PM), at 54d798ad7
ringCatchFaults: an end endClosed calls closed must also stop the full-speed run-off there; if the run-off leaves the ground the end is a
fault, named. endClosed now needs more than CLOSE_IN (2 px) of overlap: the agreement caught a real false close on the toy (a 0.5 px
graze of the pillar calling an open end 43 px away closed). 4-9: `110 edges; closed by a wall 30; the run-off agrees 30; disagrees 0;
ringCatchFaults 0`, both settings (logs/job2-add-agree49.txt). ringCatchWall.test `# pass 4 # fail 0` with the plank plant (a thin plank
at his chest past an open end: named, both settings) (logs/job2-add-green.txt).

## Job (4) (A) and (B), at 54d798ad7
- (A) RealReach.coveredTops: a top lying at the same y under floors that cover its whole width, none fragile, every one stood on, counts
  as stood on. 4-9 "the level check reaches N, the engine never does": 17 -> 1, both settings (only 82) (logs/job4AB-reach49-head.txt);
  4-1..4-8 both settings base = head every line (logs/job4A-reach-head-4-*.txt against logs/job4-reach-base-1d7b770a5-4-*.txt).
- (B) RealReach was right: block 82 is NOT a soft-lock (my 6:57 PM find was wrong: my drop test placed him by hand in a gap the
  buttresses 83 and 84 close, from y 520, 260 over ring 6, where his highest jump rises ~165) (logs/found-block82-gap-walls.txt). A
  general walk-off aim change was tried and reverted.

## Job (3), a vine's top never on a fragile floor
Moved to the next step by the lead (7:47 PM). vineTop.ts vaultWood (the platforms the engine's vault reading, ledgeOut, lands on) and
vineTopFaults (every climbing vine, both ways, no fragile platform in its vault wood); toy src/game/vineTopStill.test.ts `# pass 2 #
fail 0` (RED case: the vine at x 6000 vaulting left onto a crumbling 5890..6000 named; GREEN: still ground, none; a crumble past
VAULT_GAP, a swinging liana: none). Not wired; the sweep not run.

## Job (5), the look-down spike: NOT DONE (see FIRST, step 1)
Reproduced on head: `SPIREPROF_AT=35200:780` 4-9 upright, one 191 ms draw 3.7 s in (under load). Leads only, all taken at load 10-17 on
4 cores (drawcheck, the lock and both castBots running), so none is a measurement:
- the game's own per-layer times (gpuProf.ts, `?ctest=1&gpuprof=1`, tools/lookmeth.mjs with GPUPROF=1): every slow frame at x 35200 is
  'ground' (drawSpire: the rock and its ledges) 38-165 ms and 'bg' 7-33 ms; 'decor', 'front' and 'overlay' (where a panel would
  draw) 0.0-7 ms. At a quiet spot (x 27500, ring 4) under the same load 'ground' averages 47.6 ms over its slow frames, at 35200 61.7
  (logs/job5-layers-at27500.txt, logs/job5-layers-at35200.txt). So the panel's art is NOT shown to be the cost; the rock's draw is the
  suspect, and why it costs more at the top is the open question.
- this.zoom stayed 0.9343 for 6 s standing on the spot (tools/lookmeth.mjs), so the look's widening did not reach applyZoom in these runs:
  check first whether the look began at all (LookDownPiece states) before measuring it.

## The touched tests, each in its own process (tree = b7a1a9a51)
17 files: every spire*.test, ringCatchStrip/Wall, realReachDoor, vineTop/vineTopStill, and every test importing realReach.ts, ringCatch.ts,
bossFx.ts, stageReady.ts or vineTop.ts (gen2/tower, stage11, w4KeepReach, w4RealReach, w5RealReach): **17 EXIT 0, 0 fail**
(logs/tests-summary.txt, logs/tests/). NOT run: every test that imports engine.ts through RealPlay (about 180; the release runs the set).

## Found, not mine
- **4-9's pillar tops "never reached"** (w4RealReach still red on 4-9 for this alone): 16 of the 17 "the level check reaches platform N,
  the engine never does" are the 70-px pillars and buttresses whose top lies flush under the ring floor running over it at the same y
  (pillar 7 x 1740..1810 y 2130 under floor 1740..2500 y 2130): he stands there and the engine names the floor. Pre-existing (7, 8, 9
  are before door 1 and were listed on base). A RealReach.buried fix is offered to the lead.
- **A likely soft-lock on 4-9 (block 82, x 32190..36540, top y 1050)**: a miss into the 143-px gap between ring 6's ledges 79 (..34175)
  and 80 (34318..) lands on it (`drop at x 34200 from y 780: grounded ... y 1050 on platform 82`), and nothing takes him back up: every
  jump and double jump from x 32300..36000 tops out at feet y 885 (ring 6 is 780); the vine at 32100 is past the wall. Not looked for a
  Dot rescue in the real page. logs/found-block82-*.txt, tools/drop82.mts, tools/up82.mts. Sent to the lead 6:57 PM.
  **WITHDRAWN 7:47 PM**: the gap is sealed by buttresses 83 and 84 (y 520..2800); no player reaches it. My drop test placed him there.
- My misses: I read the lead's 6:50 PM and 6:58 PM messages at 7:41 PM, not after each checkpoint (countermeasure: ReadNotifications
  before every commit and every long run). In my 7:56 PM message the time was typed, not pasted (date said 7:51 PM). The block 82 find
  was a placement, not a flight (countermeasure: a find about where he can get is proven by a flight from a place he can reach).

## Learned
- A first-use cost and a steady cost look alike in one bad frame. Time the frames from play start, with and without the fix, before
  believing either; and in Chrome's canvas a draw's own timing includes the queued work it flushes.
- A geometric "closed" or "reachable" needs the engine's word too: the run-off agreement caught a false close, and a drop placed by hand
  invented a soft-lock that walls made impossible.

## Hours and cost
6:26 PM ET (start) to the end time in the last commit's message. get_session at 7:52 PM: cost_usd 3.69 (as the session reports it; may not be the whole).
