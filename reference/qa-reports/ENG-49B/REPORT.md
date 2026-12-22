# ENG-49B: 4-9's turning spire, pieces 2-8 (t-eng-49b)

Base: t-eng-49a dbe46e167 + release-0.10.15 60e9d8e5a, merged at 7e7e2d3b8 (step 1). Started 11:46 AM ET 12-19 (clock, pasted).
Everything below is CHECKED by me (my runs; the log named) unless it says REPORTED. Times and hashes are pasted, never typed (my two typed
stamps of 12-19, "1:05 PM" and "12:50 PM", were wrong and were corrected to the lead).

## FIRST: where it stands, and the exact next step
Pieces 2, 7, 4, 3, 5, 6 (the plan's order) and the bots inside each are built, each with its toy, test, plant and stills. Every lead
send-back is done and ACCEPTED by the lead on the real stills, except the last (2:15 PM: words level), done at 5a5f7acc7 and waiting
for the lead's look:
- 12:58 PM: smooth rims, the gust lane on the stone, the stone crumble words.
- 1:09 PM: the far face's light and falls, her ledge painted.
- 1:24 PM: the exit standing on her ledge.
- 1:27 PM: the painted rock, crown and ledge lips.
- 1:49 PM: the spire-top camera.
- 1:59 PM: the edge line and the gate's foot (accepted 2:15 PM).
- 2:15 PM: "Touch the door!" level.

Final code head: **5a5f7acc7**. The full test list ran on 04ff29904: the one commit after it changes only the projecting context's
two text calls (and adds their test), and its own test files ran green on it. drawcheck ran on 5a5f7acc7. The proof table at the bottom gives each check's head. Anything still marked PENDING there ran out of
the session's time: run it as written.

## Step 1: the merge (7e7e2d3b8)
33 files conflicted (merge base e0b7ba89a). Every hunk read both sides (zdiff3); in each, release-0.10.15 holds the later form of the same
lead-line work, so each hunk took release's side and lines either side merged cleanly were kept. threadFixtureStage.ts: release's toys and
hooks plus the spire toy. Result CHECKED: in src/ and tools/ the head differed from 60e9d8e5a only by ENG-49A's spire files. Named: my
first pass used `checkout --theirs` (whole files) and dropped cleanly merged lines; caught before commit, redone hunk by hunk.

## What changed (file:line on 9db2424c3)
- **Piece 2, a miss lands on the ring below**: src/game/spire/ringCatch.ts (ringEdges :32, flyOff :55, ringCatchFaults :85): every ring
  edge above the foot, one turn, flown in the real engine on the InputEngine, a drop and a full-speed run-off. Toy 4-97
  direct/spireCatchHarness.ts. direct/lay.ts:595 a spire is laid by the LAYOUT (DirectLayout.spire) and carried to the stage (ENG-49A's
  toy-only hook removed). tools/inspect/route.ts:304 and :685 on a spire stage the route's links down land where the fall lands and leave
  by a ledge end (the lead approved, guarded by stage.spire). spire.ts:97 joinLedges (a ring all round is one floor).
- **Piece 7, one World 4 move per ring on the turning wall**: src/game/spire/spireCtx.ts (the PROJECTING CONTEXT: the game's own draw code
  drawn round, each call at its own world point; no adapter per kind, no draw call added). engine.ts:9776 renderSpire draws World 4's
  pieces, the stage pieces, the climbing vines, the zones' bases and effects (:9837), the ropes, the flags, the pickups (:9742
  drawCollectibles, extracted from render) and the doors through it. spire/spireKinds.ts + levelCheck.ts:649: the level check refuses a
  kind laid on a spire with no round draw. spireArt.ts: crumbling ledges shake and darken, broken ones are not drawn. route.ts:461 on a
  spire a presumed hop is never higher than the double jump. Toy 4-75 direct/spireMovesHarness.ts.
- **Piece 4, the glide ledge**: the gap 380 both settings on toy 4-75's ring 4 (spireMovesHarness.ts MOVES_ROW.glide, glideGap).
- **Piece 3, doors to the far face**: spire/spireDoor.ts (doorAt :26, doorFrame :33, spireDoorFaults :48); engine.ts:2183 and :9713
  stepSpireDoor (Up in a mouth: the vine rule; held while inside; the camera eases mouth to mouth, :8038), the mouths drawn round
  (spire/spireDoorArt.ts, src/assets/w4-49/door-open.webp, door-dead.webp); lay.ts:598 doors laid as level-check links; route.ts:666 a
  'door' move; firsttimer.ts:375 DOOR_SKILL, :3927 doorPlan. Toy 4-98 direct/spireDoorHarness.ts.
- **Piece 5, the look down**: pieces/lookDownPiece.ts (LOOK :18, stepLook :24), rows Beat.looks (lay.ts:719). Toy 4-76.
- **Piece 6, her door**: SpireSpec.exitDoor (her mouth drawn at the exit); the feather's row on her ledge; types.ts LevelConfig.straightOn +
  components/screenFlow.ts:84 straightOnTo + App.tsx:996: a stage that ends at the next one's door goes straight on into it, its own story
  first (4-10's intro: her line said there, once). NOT set on 4-9's config (the level line's). Toy 4-76 direct/spireTopHarness.ts.
- **Send-backs**: spireArt.ts:220 shearStamp, every ledge and rock slice sheared to the curve; :232 rimLine; ten shades. The crumble tip
  by look: spireArt.ts LEDGE_LOOK names 'lesson.crumble.stone' "Cracked ledges fall. Keep moving!" (dotLinesData.ts row), lessons.ts
  setLessonLookTip, engine.ts:1474 (and the help rung's words). **(6) the far face**: spire.ts:109 farness, SpireSpec.far; engine.ts:9782
  falls behind the spire (w4FallsArt drawFallBodies) and FAR_LIGHT's wash. **(7) her ledge**: spireArt.ts:366 drawHerLedge, her-ledge.webp
  sliced round the spire.
- **The painted rock (the lead's 1:27 PM; d6a6a00ae)**:
  - spireArt.ts SPIRE_PAINT, bakeRock: the lead's re-cut spire-wall.webp tiled round C in whole tiles (3, each 0.93x as painted) and
    down from the ring line (8 courses of 45 world px a tile), so every ring's floor is on a mortar line.
  - bakeCrown: crown-band.webp 2 round C (its stones 0.7x; 1 round would stretch them 1.4x), its foot CROWN.foot = 11 world px over
    the wall's top, never faded. Its own shadow is stamped over it in 0.05 rad slices: chord-wide slices showed bands.
  - bakeLips: the painted ledge lips FIT the projection and replace the code shelf (atlas capL | mid | capR, ten shades; each slice
    is cut where the parts meet).
  - bakeRing, bakeLedges and the rim lines are deleted (new replaces old). warmSpireArt loads the pictures at a spire stage's start.
  - Toy 4-76's top is 3 courses over her ledge. All eight w4-49 pictures have catalog rows (six were missing since P3/P6: my miss)
    and the inventory is re-emitted.
- **The spire-top camera (1:49 PM; 31edb38e1)**: engine.ts updateCamera. On a spire, on the exit's floor or over it, the view's top
  stays a HUD band over the exit gate's top (GATE_H), his feet kept in view first.
- **Words level (2:15 PM; 5a5f7acc7)**: spireCtx.ts fillText/strokeText are placed at their turned point, drawn without the slope.
- **The edge line and the gate's foot (1:59 PM; 04ff29904)**:
  - The line was the crown's own edge squeezed to a sliver by the turn (no stroke: a page hook saw no path point held at the edge).
    CROWN.limb draws the crown to acos(0.2) each side.
  - spireCtx.ts at(): the projection carries the look down's slope at each call's point, so what stands on a ledge has its foot on
    the ledge's drawn top across its width at every turn.

## The proof (counts lines copied from the logs; logs in reference/qa-reports/ENG-49B/logs/)
| Item | Result | Log |
|---|---|---|
| tsc | clean on every commit | (run each time) |
| generality check | `103 engine files ..., 26 literals, 26 known PASS` | - |
| P2 ring catch | `normal: 4 edges, 8 flights, every one caught`; easy the same; PLANT one ring-1 piece out: `4 faults, e.g. "the right end at x 4621 (ring 2, y 660), a drop: landed at y 1200, past the ring below (y 930)"`; kid N/E `exit at 11.5 s, 2 falls off a ring, each onto the ring below`, no rescue; `# pass 6 # fail 0` | p2-green.txt |
| P2 bots, leaf bots | in t-eng-49b only the kid (a leaf bot steps off a 270 drop with a coyote jump back: firsttimer overDeep). On a SCRATCH merge of ENG-BOTLEAF 35b20f5bd (and 0b807fe15): `# pass 9 # fail 0`, all bots 2 ring drops each, no rescue | botleaf-35b20f5bd-scratch-catch.txt |
| P7 moves | projecting-context math; level check + kinds both settings; PLANT moving platform + snake -> 2 named errors; 9/9 bot runs climb 4-75 making every move, no rescue (`kid normal: the exit at 48.6 s; every move made (5 climbs)` ... `expert normal: the exit at 31.4 s`); words: stone "Cracked ledges fall. Keep moving!", 1-5 "Shaky branches drop...", PLANT (engine line out) red | p7-bots-green.txt, p47-green.txt |
| P4 glide | `normal: gap 380 px; 35 jumps, none across ...; the leaf across from 0/5, double + leaf 5/5`; `easy: gap 380 px; 35 jumps, none across ...; the leaf across from 2/5, double + leaf 5/5`; PLANT 60 px nearer `9 of 35 jumps cross` | p4-green.txt |
| P3 doors | `# pass 16 # fail 0` (through both settings; dead end back; a flick is a jump; kit check; PLANT far mouth 200 short -> `the door at x 1825 (floor 1230) comes out at x 2128, not half a turn round (503 px) | ...stands on no floor`; 9/9 bots through, no rescue; PLANT DOOR_SKILL off -> kid rescued) + farness numbers | p3-green.txt |
| P5/P6 top | `# pass 19 # fail 0` (look begins 0.6 s, holds 2.5 s, line once, a move ends it; PLANT hold 0 -> `framed 0.03 s`; her door the exit, the feather before it; 9/9 bots to her door; straightOnTo) | p56-green.txt |
| RED on base | every new test file on 7e7e2d3b8: `ERR_MODULE_NOT_FOUND` (spireCatchHarness, spireMovesHarness/spireCtx, spireDoor, lookDownPiece) | (in the commit messages) |
| route.ts touches no shipped stage | findRoute on every stage of the game, both settings, seed 1, base 7e7e2d3b8 vs head: **ALL 204 IDENTICAL** | route-base-all.txt, route-head-all.txt |
| frame time, merge | same toy 4-96, dbe46e167 vs 7e7e2d3b8: upright p95 36.6 vs 34.2, sideways 24.4 vs 23.4 (clean rep) | ab-49a-vs-merge.txt |
| frame time, shear (send-back) | 4-96, dbe46e167 vs head, busy box: upright 1.28x / 1.06x / 0.93x / 0.96x; sideways 0.98x / 1.08x / 1.11x / 1.24x | ab-shear-busy.txt, ab-shear-3reps.txt |
| painted rock | spireTop.test "the painted rock": the wall round C in 3 tiles of 670.3 px (painted 718), the rock's top on a mortar line; PLANT top 10 px off -> `the rock's top 275 is 10 px off a mortar line`; inventory tests 17/17 (the footing check red until the lip rows had walk spans); spire tests `# tests 70 # pass 70` | paint-plant.txt, paint-green.txt |
| spire-top camera | the real updateCamera, 412x915 and 915x412, two spots on her ledge: the gate's top under the HUD band, his feet in view; PLANT (rule out) -> `915x412 at 2571: view top 169.2, the gate's top 170, the band 146.8`; spireTop.test `# tests 17 # pass 17` | topcam-plant.txt, topcam-green.txt |
| foot on the ledge at every turn | a 120 px foot at the front, half way, the rim: never over the ledge's drawn top; PLANT (no slope) -> `half way: the foot -10.2 px from the ledge's top (-10.2, 0.0, 20.3)`; spire tests `# tests 62 # pass 62` | footslope-plant.txt, edge-foot-green.txt |
| words level | at a = 0.79 and 1.25 the words' transform has no skew, its height unchanged, at the picture's middle column while the picture slopes; PLANT (level ignored) -> `a = 0.79: strokeText drawn with no slope (b -0.225: -9.1 degrees)`; spire tests `# tests 63 # pass 63` | textlevel-plant.txt, textlevel-green.txt |
| drawcheck before/after the painted rock (the five toys) | 8a8dfcf7d `PASS (247 s)` -> d6a6a00ae `PASS (239 s)`; worst-spot drawImage calls, upright/sideways: 4-96 146->166 / 108->125, 4-97 101->109 / 66->70, 4-75 162->174 / 140->149, 4-98 142->148 / 134->140, 4-76 (the crown) 187->236 / 138->188 (limit 400); drawImageScreens unchanged (4-96 4.48 / 3.92; worst 4-98 6.16, limit 7.5); fill+stroke calls down (4-96 20->7) | drawcheck-8a8dfcf7d-pre-paint.txt, drawcheck-d6a6a00ae-paint.txt, drawcheck-pre-vs-paint-verbose.txt |
| drawcheck, later heads | 31edb38e1 `PASS (224 s)`; 04ff29904 `PASS (290 s)` (worst drawImage calls 4-76 225 upright / 147 sideways: the crown stops at the limb now); 5a5f7acc7 `PASS (283 s)` | drawcheck-31edb38e1.txt, drawcheck-04ff29904.txt, drawcheck-5a5f7acc7.txt |
| quick gates, 5a5f7acc7 | tsc clean; `BASE_PATH=/Sloths-Adventure-/ npx vite build` then `chunkcheck: PASS`; artcheck `PASS`; knowncheck `PASS`; generality `26 literals, 26 known PASS`. roadmapcheck and timecheck COULD NOT RUN here: `shallow clone ... FAIL` (they need the full history; CI checks out with fetch-depth 0). clipcheck and paintcheck not run (time; no menu or block style changed) | gates-5a5f7acc7.txt |
| absolute frame cost (the lead's 2:31 PM ask; PERFORMANCE-RULES §1: update + draw 12 ms, no frame over 50 ms) | NOT DONE: the full list held the machine to the session's end (the lead's ruling: the list first). The command is under Not done | - |
| tierBots (calibration replays, 5a5f7acc7) | `# pass 9 # fail 0` EXIT 0 (the 1-1 calibration replays exactly; no 1-1 change here) | tierbots-5a5f7acc7.txt |
| the lock | record on 7e7e2d3b8 `lock: wrote 816 builds of 102 stages` EXIT 0; check on 8a8dfcf7d `lock: 102/102 stages unchanged` EXIT 0; on 31edb38e1 `lock: 102/102 stages unchanged` EXIT 0; on 04ff29904 `lock: 102/102 stages unchanged` EXIT 0 (5a5f7acc7 changes only text transforms, which no build reads) | lock-base-7e7e2d3b8.txt, lock-check-8a8dfcf7d.txt, lock-check-31edb38e1.txt, lock-check-04ff29904.txt |
| frame time, QUIET A/B (the lead's control: the same toy 4-96) | 3 reps, nothing else running but rep 1 of "pre" (my worktree cleanup overlapped it). Work p95 (ms), ENG-49A dbe46e167 / before the painted rock 8a8dfcf7d / head 04ff29904: upright 27.5 28.1 29.2 / 34.9 33.4 30.2 / 33.0 26.8 33.7, median **head/49A 1.17x** (per rep 1.20x 0.95x 1.15x); sideways 22.9 19.6 20.6 / 28.6 22.6 21.7 / 23.2 21.3 21.9, median **1.06x** (1.01x 1.09x 1.06x). Every rep under the ruled 1.25x | ab-quiet-49a-pre-head.txt |
| full test list, final head 04ff29904 | started 2:25 PM, CUT by its own 2 h timeout at 4:25 PM (EXIT 124): **3,260 tests reported, not ok only the 3 INHERITED** (art-use nestEmpty; climbTime 4-5; directLevel32 "no World 4 climb is left on the old builder to sample"; each message identical to 60e9d8e5a's), plus #3046 a TODO (R-165.312), not a fail. Not reached in the time: the files still running at the cut and after them (at 3:56 PM: tools/engine/paintFall.test.ts, running 1 h 31 min then; src/game/gen2/worlds/w3Tower.test.ts; src/game/levels.test.ts, liftRide.test.ts and the src/game files after them). Every spire test file ran green separately on each head (above). Earlier, on d5bc2188e (piece 2): 1,973 ok, 3 not ok, all 3 red on 60e9d8e5a too (INHERITED: artUse nestEmpty, climbTime 4-5, directLevel32); cut at 1 h by my own timeout in darkBots | suite-04ff29904.txt, suite-d5bc2188e.txt, inherited-3reds-on-60e9d8e5a.txt |

## Pictures (stills/, phone size, DPR 2, both shapes)
spireCatch-*-ring{1,2}; spireMoves-*-{steps,vine,gust,frond,glide}; spireDoors-*-{dead,door,far}; spireTop-*-{look,door};
sendback-rims-before-after (the shear, 2x), sendback-rims-*, sendback-gust-*; farface-spireDoors-*-{near,far}; herledge-spireTop-*.
textlevel-spireTop-*-top, textlevel-call-crop-915x412;
paint-spireMoves-*-gust (a ring with a ledge), paint-spireDoors-*-door, paint-spireTop-*-top (the crown), paint-crown-crop;
topcam-spireTop-*-{near,top}; edgefoot-spireTop-*-{near,top}, edgefoot-left-edge-crop, edgefoot-gate-foot-zoom-walkline (the walk line
drawn in red).

Polish named:
- One faint 1 px column in the crown at one place (the lead: not visible at phone scale, leave it).
- At the limb the crown is cut on the rock's straight edge.
- The gate art stands 3-8 px over the walk line at every turn: its own margin, the same as at the front.
- The door toy's buttresses draw as ledge stubs.
- Under the foot is the flat cut over mist, and he does not look up after the look down. Both are carried to the lead's 4-9 art job.

## Not done, named
- The leaf bots' purposeful ring drop waits for ENG-BOTLEAF to land (then the test's bot loop opens to every bot).
- The twice-died crumble line (dotGuideWatch 'help.twice.crumble') still says "Shaky branches..." on the spire (Dot's queue's file).
- Crumbling steps are not slower on Easy (no per-setting hold on a Floor row).
- straightOn is not set on 4-9's config (the level line's, the lead's ruling).
- The level check's model cannot see a block between two floors (the door toy's buttresses): it cannot show a walk round barred; the bot
  plant does.
- The absolute frame-cost profile (the lead's 2:31 PM ask) was not run: the full list held the machine until the session's end, and a
  profile beside it measures the load. Run it on a quiet machine. Use head 5a5f7acc7 or later, with the dev server on that tree
  (`node_modules/.bin/vite --strictPort --port 5300`). The picture is pinned at q0 and there is no CPU throttle (the `1` argument).
  The "work" figures are update + render ms per frame; "gaps>50" and "worstGap" are the frame-gap pass.
  - 4-96, the scripted walk, both shapes:
    `SPIREPROF_Q=0 node tools/perf/spireprof.mjs http://localhost:5300/ spire 412x915 1 20 /tmp/prof`, then the same with `915x412`.
  - 4-76, standing at the crown over her ledge (x 2560, feet y 420: the crown, the gate and her ledge in view), both shapes:
    `SPIREPROF_Q=0 SPIREPROF_AT=2560:420 node tools/perf/spireprof.mjs http://localhost:5300/ spireTop 412x915 1 20 /tmp/prof shot`,
    then the same with `915x412`.
  - The only reading so far is a 3 s smoke run of the crown spot beside the full list, NOT a result: work p50 16.2, p95 30.5 ms; 12 rAF
    gaps over 50 ms; the governor stepped to q1 under the load.
- roadmapcheck and timecheck were not run: this clone is shallow, and both need the full history. CI runs them.
- clipcheck and paintcheck were not run, for time. Nothing here changes a menu, a pop-up or a block style.
- The commit after the full list's head (5a5f7acc7, the words level) is proven by its own test files, drawcheck and tierBots, not by a
  second full list.

## Found, not mine
- 3 reds inherited from 60e9d8e5a (above).
- firsttimer.ts overDeep (LEAF_DEEP 180): a leaf bot's Jump on stepping off a deep drop is a coyote jump back (ENG-BOTLEAF's fix covers it).
- This container: frameprof's first 5.6 s shows 67-154 ms gaps on ENG-49A's own head too (the lead: the 60 ms item is judged on a phone).
- The exit gate art (stageArt.ts drawGateArt) stands 3-8 device px over the walk line on the spire at every turn, front included: its
  frame's anchor sits a little under its painted foot. Measured on the spire only, not checked on a flat stage.

## Learned
- A spire's round draw is a CONTEXT, not adapters: hand the game's own draw code a wrapper that sets the transform at each call's point,
  and carry the curve's SLOPE there too, not only its position: a wide thing placed flat at its middle floats off a sloped ledge.
- A painted band with a broken top cannot be drawn to the cylinder's limb: the turn squeezes anything standing up out of it to a sliver.
  Stop it a little inside the limb.
- A shading stamped one alpha a slice shows bands where the slices are wide: step it finer than the slice.
- Every picture copied into src/assets gets its catalog row in the same commit (my six w4-49 rows were missing for hours; the inventory
  test's footing check caught the new ones only once rows existed).
- Worktrees here are about 5 GB each: remove each one when its check ends, or the disk allowance runs out mid-run (it did: the final suite's worktree failed to check out, "No space left on device").
- Read the message queue at every checkpoint; and never add an assertion after the green run it is reported from.

Lessons applied (reference/LESSONS.md):
- Times and hashes pasted from `date` and git (D30): two typed stamps early on were wrong, corrected to the lead, and none typed after.
- The queue read at every checkpoint and push (D57).
- Stills judged on the real page in both shapes before reporting, with the lead's numbers checked against a walk line drawn in (D79).
- RED first and a plant for every new test.

## Hours and cost
11:46 AM ET to 4:25 PM ET (pasted), about 4 h 40 min, inside the 5 h hard stop; over the 4 h budget by the final checks (the full list alone took its 2 h). get_session shows no cost figure.
