# ENG-SPIRECRUMBLE: the spire's crumbling ledges (t-eng-spirecrumble)

Base: t-direct-49 at 3a999da3b. Started 4:54 PM ET 12-19; GO at 4:56 PM (the lead's message). Every time is pasted from `date`; every
hash from git. CHECKED means by me, on the log named (logs/ in this folder); REPORTED means someone else said it.

## FIRST: where it stands, and the exact next step
**The lead's ruling, 5:47 PM: (a).** Jobs 1-3 ACCEPTED at 8d75784ef, named to DIRECT-49. Job 4 (d5326a69e) waits: the
effects-sheet warm fix is its own engine job (ENG-WARMFX), with its own lock and frame proof. Answered from the code before closing:
job 1 fires on a landing on a pit floor and on a walled zone's ring below, as long as that floor's top is at the ring height
(ringFall.ts:21 the grid, :36 the lower ring, :41 the ledges; engine.ts:3372-3373).

Jobs 1-3 are done and meet their bar: code head **8d75784ef**. Job 4 (the particles on the spire, **d5326a69e**, its own commit on
top) is built and draws, but it does **NOT meet the lead's frame bar**: on toy 4-96 upright, one frame of 61.5 ms of work in 3 runs
(base: none over 50), and work p50 +2.4 to +5.2 ms upright (the particles cost what they cost on a flat stage; the spire drew none).
Likely cause (not yet proven): the effects sheet (boss-fx.webp, bossFx.ts drawFx -> sheetBake.ts drawSheet) was never drawn before
stageReady's settle on the spire, so it is never baked to its drawn size or mip-warmed, and every dust and spark draws from the full
sheet, shrunk; the first such draw builds its mipmaps on a frame of play (sheetBake.ts's own note: "Pokey's sheet alone cost about
140 ms"). **Next step**: either (a) DIRECT-49 merges 8d75784ef (jobs 1-3) and job 4 waits; or (b) a follow-up job: stageReady notes
the effects sheet's draw size before settleSheetBakes (every stage, not only the spire: a flat stage that draws no particle in its
ready frames has the same first-use cost), then spireprof 4-96 again (the command below) and drawcheck. The lead's call.
spireprof command (both dev servers: base `node_modules/.bin/vite --strictPort --port 5301` in a 3a999da3b worktree, head :5300):
`SPIREPROF_Q=0 node tools/perf/spireprof.mjs http://localhost:5300/ spire 412x915 1 20 <outdir>` (and 915x412), 3 reps each, alternating.

## What changed (file:line on d5326a69e)
- **Job 1, a fall to the ring below makes the ring he fell from whole** (one rule for every spire, none in a level):
  src/game/spire/ringFall.ts `ringFallWhole` (pure) and `ringAt`. engine.ts at the landing (`if (this.spire) { ... ringFallWhole ... }`,
  just after `this.landedOn.t = this.gameTime`): the moment he LANDS on a ring lower than the last ring floor he stood on
  (`ringStoodY`, kept while grounded on a spire, cleared at a stage's start), every fragile platform on the rings from that one down to
  just above the landing is whole (broken, fragileTimer, regrowAt cleared), along the whole strip, each one that was broken with the
  regrow's spark. Guard: a ledge his body overlaps (regrow.ts mayRegrow's box) is left as it is. A stage with no spire: nothing runs
  (`this.spire` null). WHY LANDING: the earliest moment he is surely off that ring, whatever way he goes back up (vine, door, steps, a
  jump); a vine-grip trigger misses every other way back. He stands a ring below as they come whole, never on one.
  Toy: src/game/direct/spireCrumbleHarness.ts (the ring-catch toy's spire with 4-9's crumbling run and a back-up vine; `flat`: the same
  rows with no spire). Test: src/game/spireCrumble.test.ts.
- **Job 2, Floor.crumbleAfter**: direct/lay.ts Floor.crumbleAfter (seconds), laid as the new **Platform.hold** (types.ts; the hold only:
  Platform.crumbleAfter stays World 7's ruin-tile marker, which crumbleArt/protoArt/spanArt/platformPlan/levelCheck read as a look and
  a kind). engine.ts crumble: `crumbleAfter ?? creak ?? hold ?? CRUMBLE_HOLD` (regrow.ts CRUMBLE_HOLD = 1.1, the one constant; spireArt's
  CRUMBLE.hold reads it, and its crumble look reads hold). layDirect refuses: under 1.1 on Easy, on a floor that does not crumble, not a
  time. No level sets it. Test: src/game/crumbleHold.test.ts.
- **Job 3, the ring-catch reading**: spire/ringCatch.ts `ringEdges(s, platforms, read)` / `ringCatchFaults(s, make, read)` read the WHOLE
  strip by default (`{ turn: 'middle' }` for a repeating toy: spireCatch.test.ts passes it, its assertions unchanged); Flight.left; a
  full-speed run-off that never leaves the ground (a wall he cannot run off) is not counted; every drop is checked. Test:
  src/game/ringCatchStrip.test.ts (on 4-9's data, read only).
- **Job 4 (the lead's, 5:03 PM), the particles on the spire**: renderSpire drew NO particles (base too): no debris as a ledge broke, no
  jump or landing dust, no spark. engine.ts `drawParticles` (render's particle loop, extracted unchanged) is drawn in renderSpire's front
  pass through the projecting context (spireCtx), each at its own world point, after World 4's front and before the zones' effects
  (the flat pass's order).

## The proof (counts lines copied from the logs)
| Item | Result | Log |
|---|---|---|
| tsc | clean on every commit | - |
| generality | `26 literals, 26 known PASS` | - |
| J1 RED on base | engine.ts of 3a999da3b + the toy and test: normal and easy `expected 'ooooo' actual 'ooXoo'`, `# pass 2 # fail 2` EXIT 1 | job1-red-base-3a999da3b.txt |
| J1 GREEN | `# tests 4 # pass 4 # fail 0` EXIT 0: `normal spire: fell ooXoo, landed y 930 (ring 1 930) ooooo, back at the run's edge after 6.1 s: ooooo` (easy the same); `flat: fell ooXoo, landed ooXoo, back after 6.1 s: ooXoo` (no spire: nothing runs); never inside a ledge as it comes whole (every frame); the pure function's rings and guard | job1-green.txt |
| J1 PLANT (the call out) | the same 2 reds, EXIT 1 | job1-plant-rule-out.txt |
| J1 4-9 proof (crumble49.scratch.ts, head) | `fell: ... broken ooooo` (whole as he lands); `back at the run's edge x 6182 after 6.2 s in all: ledges o(whole) x5` EXIT 0 (on 8af9b5b90: `X(broken)`) | crumble49-head.txt |
| J2 GREEN | `# pass 4 # fail 0`: spire and flat, both settings: `laid 1.6 -> breaks 1.567 s after he lands; absent -> 1.1 s` (the timer breaks on the frame it reaches 0: within one 30 fps frame); layDirect refuses Easy 1.0 (`crumbleAfter 1 s on Easy is under the engine's 1.1 s`), a non-crumbling floor, 0 and NaN; Normal lays 1.0; with hold the platform equals one without but for hold (baseLook 'plank', crumbleAfter undefined) | job2-green.txt |
| J2 RED on base | `SyntaxError: ... does not provide an export named 'CRUMBLE_HOLD'` EXIT 1 | job2-red-base.txt |
| J2 PLANTS | engine reads no hold: 2 reds (`laid 1.6 -> breaks 1.1 s`); no Easy check: 1 red | job2-plant-engine-reads-no-hold.txt, job2-plant-no-easy-check.txt |
| J2 pixels (the lead's ask) | the real page held still, clock frozen, the game canvas: hold 1.6 on every fragile platform vs none: 4-1 `0 px` both shapes; 4-9 every differing pixel is Dot's flutter (her box; none near the ledges) | job2-pixels-hold.txt |
| J3 today's reading on 4-9 | `ringCatch: 50 edges, faults 13` (every one `a full-speed run-off: never landed in 4 s`), both settings (kit49.scratch.ts --catch on base code) | job3-today-kit49-catch.txt |
| J3 RED on base | the new test on base ringCatch.ts: `0 edges on 0 rings`, `# pass 0 # fail 3` EXIT 1 | job3-red-base.txt |
| J3 GREEN | `4-9 normal: 50 edges on 7 rings, 100 flights, faults 0; run-offs into a wall (not counted, their drops checked): 13 R21120/r7 R19076/r6 L19259/r6 R21520/r6 R21520/r5 R15054/r4 L15237/r4 R21520/r4 R21520/r3 R8017/r2 L8200/r2 R21520/r2 R21520/r1` (easy the same), `# pass 3 # fail 0` | job3-green.txt |
| J3 PLANT (ring 1 out under ring 2) | `44 faults, e.g. "the left end at x 4740 (ring 2, y 1860), a drop: landed at y 2400, past the ring below (y 2130)"` | job3-green.txt |
| spireCatch (the toy, middle turn) | `# pass 6 # fail 0` | spireCatch-head.txt |
| J4 stills | 4-9, DPR 2, both shapes, the game paused on the frame: 3 frames after the ledge breaks `particles 11 (puff,grit)`; 2 frames after the landing `particles 16 (puff,grit,flash,star); at landing ooooo` | stills/fx-* |
| drawcheck 4-75, 4-96 | base 3a999da3b `PASS (150 s)`; head d5326a69e `PASS (165 s)`; every count the same but drawImageScreens 3.93 -> 3.92; worst drawImage calls 174 / 400 | drawcheck-base-3a999da3b.txt, drawcheck-head-d5326a69e.txt |
| castBots 4-1..4-8 seeds 1-12 both settings | base 3a999da3b vs head c2a5e9315 (the engine of jobs 1-2; job 3 is kit-only, job 4 render-only, RealPlay never renders): **every row identical** on all 8 stages (108 rows each) | castbots-base-vs-head.txt, castbots/ |
| castBots 4-9 seeds 1-3 (named) | the same pass rates base and head; kid Normal seed 1: base 1 rescue (x 6341), head 2 (x 5903, 5611): see Found | castbots-4-9-seeds1-3-{base,fin}.txt, k49-kid-seed1-normal-frames-{base,head}.txt |
| lock (--layouts 4) | record on base 3a999da3b `lock: wrote 816 builds of 102 stages` EXIT 0; check on head d5326a69e `lock: 102/102 stages unchanged` EXIT 0 (nothing moved; no level sets crumbleAfter, so job 2 lays nothing yet) | lock-record-base-3a999da3b.txt, lock-check-head-d5326a69e.txt |
| tierBots (head d5326a69e) | `# pass 9 # fail 0` EXIT 0 | tierbots-head-d5326a69e.txt |
| test files, each in its own process (head d5326a69e) | 180 files: the spire ones (spire, spireCatch, spireCrumble, spireDoors, spireGlide, spireMoves, spireTop, ringCatchStrip, crumbleHold, w4Stage49), every src/ and tools/ test naming crumble or fragile (paintFall included: `# pass 20`), and every test that imports direct/lay.ts (there is no lay.test file: these are its tests). **176 EXIT 0; 4 red, all INHERITED** (the same reds and the same messages on base 3a999da3b): groundwork 1 (`'1 stages checked'`), w4Runtime 3 (no knot of Dot's; 4-9 Tips says no "fern" before the frond; no boulder over a floor), zones 1, validate 4 (route/beats). Total 1,647 pass, 9 fail | tests-summary.txt, tests/, inherited-*-on-base.txt |
| frame pass 4-96 (spireprof q0, 3 reps a shape, base/head alternating, nothing else running) | upright: base work p95 28.2/22.4/28.6 (median 28.2), max 33.6/27.5/32.2, **0** frames over 50 ms; head p95 29.6/27.5/29.2 (median 29.2, 1.04x), max **61.5**/40.2/35.2, **1** frame over 50 ms (3.34 s in: draw 61.3, then 40-47 ms at 3.44, 3.52, 4.17 s); p50 23.9/20.1/23.8 -> 26.7/25.3/26.2. Sideways: base p95 19.7/19.2/18.4, head 19.7/19.7/19.7, max 28.3 -> 23.7, 0 over 50 both. **Job 4 fails the bar upright (one 61.5 ms frame)** | spireprof-4-96-base-vs-head.txt, spireprof-4-96-summary.txt |

## Found, not mine
- **4-9's run B back-up vine tops out on run A's crumbling ledge** (level49.ts, DIRECT-49's): the vine at x 6000 (run B's x0 6200 -
  BACK 200) is the right end of run A's third ledge (5890..6000). With job 1 that ledge is whole after every fall, so the kid climbs,
  stands on it, and it breaks: castBots kid Normal seed 1 head `37.367 6000 1860 gc oo~ooooo` ... `46.200 5620 1866 a ooXooooo`. Same
  pass rate as base. Sent to the lead 5:22 PM (my message's "5:30 PM" was typed, not pasted: wrong).
- The kid bot stands still on a crumbling ledge after topping a vine (firsttimer).
- The crumbling ledge's painted lip has a lighter middle panel, there before it ever breaks (stills/fx-412x915-0-standing-before-it-breaks.png).
- My first commit (6bee44cbf) names the lead's session in its Claude-Session line; mine is session_01FhBbYM2VaAtQqTMN9yomiG (the later
  commits). Not force-pushed.

## Learned
- A rule that restores state on a set-back has to look at every way the level can put him back on that state. Here a back-up vine
  topped out on a crumbling ledge: harmless while the ledge stayed broken, a loop once it came back whole. Check vine tops against fragile floors.
- A run-off that never leaves the ground is no miss. Judge a kit check by the flight's own outcome, not by geometry.
- A draw pass added where nothing drew it before (the spire's particles) brings its sheets' first-use cost into play. Check that stageReady's
  warm and settle cover what the new pass draws.

## Hours and cost
4:54 PM ET to 5:45 PM ET (pasted), inside the 1 h 30 from GO (4:56 PM) and the 2 h 15 hard stop. get_session shows no cost figure.
