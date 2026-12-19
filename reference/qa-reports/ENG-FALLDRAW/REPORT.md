# ENG-FALLDRAW report: a see-through fall over the screen drew too much (4-42 upright over 7.5)

**FINAL, 5:08 PM ET (the lead's 5:02 PM word).**
- **The falls cut ALONE** (branch t-eng-falldraw-falls, ab7a4f958 = 50a044d00 + w4FallsArt.ts fadedCols + fallsCrop.test, nothing else):
  drawcheck 4-42 upright `✗ drawImageScreens 7.69 at spot 2 (x 2350) > limit 7.5`, **over by 0.19**; sideways 7.10;
  `FAIL: 1 breach(es)` (logs/falls-only-ab7a4f958-4-42.txt). Stopped there as told: no A/B, no lock on it.
- **The falls cut alone, the A/B at the falls spots** (the lead's 5:16 PM word; ab7a4f958 with run.mjs/uncut.js from t-eng-falldraw as
  uncommitted check tools, settled as daff9cc5e; logs/fab-*.txt). Bar 1/255 at 1:1, 8/255 shrunk. **All at most 1, every control 0**:
  4-42 x 2350 up `192 channel values differ (largest 1)`, side `98 (largest 1)`; 4-42 x 450 up/side `0 (largest 0)` (no fall there);
  4-2 x 560 up 23 / side 3, x 4550 up 134 / side 89 (all largest 1); 4-5's fall (x 3900-5700, foot 4200) at x 4800 y 4200 up 2522 /
  side 1549, y 2500 up 6190 / side 5632 (all largest 1, 111-116 draws put back). So the 5-8s seen before were the ground ink box's.
- **Found, not mine: 4-5 at its fall's foot (x 4800, y 4200) is over 7.5 on the BASE**: 50a044d00 upright `drawImageScreens 7.53`,
  sideways `7.90` (logs/base-4-5-pinned.txt; a pinned spot: drawcheck's own four 4-5 spots do not land there, so the gate passes it).
  The falls cut brings it to: upright under 7.5 (✓), sideways `7.56`, still over by 0.06 (logs/fab-4-5.txt).
- Lock on ab7a4f958 (the falls cut alone): `lock: 102/102 stages unchanged` (logs/lock-check-ab7a4f958.txt). Closed 5:29 PM ET.
- **The ground ink box (inkBox.ts, protoArt.ts paintTile/squarePart/drawGroundChunks) is PARKED** as it stands on t-eng-falldraw
  (code 9cbb77fd2); it does not ship. Its open items: the in-page A/B over the bar at 5-1 sideways x 37999 and 2-3 sideways x 9019
  (10/255); nine spots not judged (their control changed: re-shoot with daff9cc5e's settle); the bake misses the bar in pass 2 on 4-42
  (+0.3 ms) and 2-6 (+0.4 ms); that A/B run's 5-1/9-1 breaches not checked on the base.
- **Next step** (the lead's call): 4-42 upright needs 0.19 more than the falls cut gives. Either finish the ground ink box's open items
  above, or find another 0.19 at x 2350 (byspot.mjs on logs: the backdrop 1.58 + its foot 0.70, vignette 1.00, ground squares 1.00, glow
  0.70, mistDrift 0.69, the falls' splash/mist/plumes 0.80, lanePool 0.28 are what remain).


**The lead's rulings after my 4:05 PM stop: (a) at 4:1x PM: the pixel bar is "at most 1/255 where drawn 1:1, at most 8/255 where drawn
shrunk", by the in-page A/B (cut vs the base's draws, one frame, control 0); then: make the tracker cheap and measure the bake (bar: head
median per square within +10% of base, or 0.2 ms where 10% is smaller), the A/B over the scenario set (one per world, every falls spot),
the full gate and the lock on the final head. FINAL HEAD 9cbb77fd2: see "Final head" below.**

**First code head 179cb226d (superseded by 9cbb77fd2: the tracker made cheap, nothing else). 4-42 upright 7.99 -> 7.04, sideways 7.22 -> 6.71;
the 5 toys and 4-2, 4-3 pass in both shapes with every number the same or lower.**

Lane ENG-FALLDRAW, branch t-eng-falldraw from origin/t-eng-47b 50a044d00. Brief: reference/handoffs/briefs-1219/eng-falldraw.txt on
ccr-30301e37-pzupmq. Started 3:02 PM ET (from `date`). Every number below is CHECKED by me, copied from the log named beside it
(logs/ beside this file). Commits after 179cb226d: 95f0e6c3a (a comment) and this report.

## The cause, measured at the spot (step 1)
The per-spot tool was already on the base (tools/perf/byspot.mjs, PERF_BY_SPOT=1): no new tool was needed to read it. 4-42 upright,
spot 1 (x 2350, camera 2218,629), base 50a044d00: **7.99 screens a frame** (logs/base-4-42-byspot-port.txt): backdrop drawFitted 1.579
+ its foot 0.698, fall bodies 1.212 (20 draws), vignette 1.000, ground squares 1.000 (15 draws), updraft glow and wisps 0.700, mistDrift
0.690, the falls' splash/mist/plumes 0.796, lanePool 0.283. Two of those drew what is never seen:
1. **The fall's bodies' inner sides.** Where two bodies meet, each is drawn wider (INNER_SPREAD) with its picture faded to CLEAR over its
   spray edge (fallFade e0: 16% of the picture at each inner side). Those clear columns were drawn every frame.
2. **The ground squares.** A 256-unit square is painted whenever a bank is within 300 units (protoArt.ts paintTile) and was then drawn
   whole. Over 4-42's basin, 15 squares covered the whole screen; the ground there is about a fifth of it.
Left alone, each for a measured reason: the vignette (upright its rings cross: no clear middle); the backdrop behind the fall or the ground
(W4's mid and near strips have no opaque row at their bottom, measured: nothing behind them is hidden); the falls set's pieces (every
frame is full-bleed in the sheet: no clear margin); the updraft glow (its faded margin still changes pixels at alpha 0.32).

## What changed (file:line at 179cb226d)
- `src/game/w4FallsArt.ts:124` fadedCols: the columns a faded body picture paints (an inner side's clear columns left out, two clear
  columns kept at the cut for the smoothing); `:224`, `:233` drawFallBodies draws only those, on the same mapping. 4-2's and 4-7's falls
  go through the same code.
- `src/game/inkBox.ts` (new) trackInk: watches a bake's draws and keeps the box they can reach, never smaller than what they paint (each
  draw's box under its transform, cut to its clip's box, plus 4 px; a curve by its control points, a stroke by width x miter limit; a
  shadow, a filter, text or a Path2D: the whole clip). No pixel is read back (PERFORMANCE-RULES §2); the transform is read once until it
  changes. Made cheap at 9cbb77fd2 (every box plain numbers, the transform followed by arithmetic, the shadow and filter followed on
  their setters, the hot calls hooked without argument arrays). Its bake cost is measured under "Final head".
- `src/game/protoArt.ts:2454-2464` paintTile keeps each ground square's ink box; `:2477` squarePart; `:2431` drawGroundChunks draws each
  square over its box alone (an empty one not at all), on the square's own mapping. Every stage's ground goes through it. The earth
  wall's squares (drawWallChunks) are unchanged.
- Tools: `tools/perf/run.mjs` PERF_SHOT_SPOTS=1 (each spot's frame drawn in one page as built, again as a control, and with every cut
  draw put back as the base drew it, `tools/perf/uncut.js`; compared pixel for pixel, the stills saved) and PERF_SPOT_AT=x:y,.. (pin
  the harness at named spots); `tools/perf/spotdiff.mjs` (two runs' stills compared; see "Found").

## The proof table
| Bar item | Counts line | Log |
|---|---|---|
| 4-42 under 7.5 both shapes | base `✗ drawImageScreens 7.99 at spot 2 (x 2350) > limit 7.5`, sideways 7.22; bodies cut alone (256815fed) 7.68; head 179cb226d upright `drawImageScreens 7.04`, sideways 6.71. At spot 1: ground squares 1.000 -> 0.346, bodies 1.212 -> 0.902 | base-4-42*.txt, head1-*, head2-*, final-toys.txt |
| drawcheck, the 5 toys, both shapes (179cb226d) | base `FAIL: 1 breach(es)`; head `played 10 of 10 asked`, `PASS (252 s ...)`. Every number same or lower: drawImageScreens upright 5.20/5.21/5.57/7.99/5.20 -> 4.89/4.89/5.19/7.04/4.89, sideways 6.12/6.22/6.27/7.22/5.78 -> 5.64/5.69/5.67/6.71/5.33; drawImageCalls lower in 6, equal in 4; all else equal | base-toys-shots.txt, final-toys.txt |
| drawcheck 4-2 and 4-3 alone, both shapes (179cb226d) | base `PASS`, head `played 4 of 4 asked`, `PASS (115 s ...)`. drawImageScreens 4-2 5.68->5.13 / 5.56->5.46, 4-3 5.49->5.20 / 5.64->5.36; drawImageCalls 110->109, 153.50->153.00, 60->57, 91->85; 4-2 upright shrunkOver2_5x 1.00->0.00; every other number equal | base-42-43-shots.txt, final-42-43.txt |
| A test per cut, RED on the base, GREEN on the head | fallsCrop.test (bodies): base `# pass 1 # fail 1` (`76 faded body draws over their clear columns`), head `# pass 2 # fail 0`. inkBox.test (squares): base `# tests 1 # pass 0 # fail 1` (no inkBox.ts, no squarePart), head `# pass 5 # fail 0` | tests/*-RED-50a044d00.txt, tests/head/ |
| Plants (fault put in by hand, test run, put back) | inkBox.test: transform ignored, a shadow at its own box, the clip kept past restore, the transform stale past a translate, stale past a restore: each `# fail 1`. The A/B itself: squares cropped 8 px too tight: `cut vs uncut 28608 / 33396 / 33421 channel values differ (largest 197 / 181 / 183)` | tests/inkBox-PLANT-*.txt, plant-ab-squares-8px-tight.txt |
| Falls and moss test files, each its own process (0a97f89de; fallsCrop and inkBox again on 179cb226d) | fallsCrop 2/2, w4FallsSeam 5/5, fallsToy 5/5, waterfalls 5/5; mossArt 7/7, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSlide 24/24, mossSpray 4/4, slideBots 11/11 | tests/head/ |
| Every test file importing protoArt.ts or w4FallsArt.ts, each its own process | 27 files green, each `EXIT 0` (bankCull ... w1Pits, tests/head/); stageSheets `# pass 8 # fail 1`: **inherited**, the same red alone on 50a044d00 (`W4_FALL_STAGES`: `+ '4-5'`) | tests/head/, tests/stageSheets-base-50a044d00.txt |
| Lock, 16 layouts | record on 50a044d00 `lock: wrote 3264 builds of 102 stages`; check on 9d85d8b2e `lock: 102/102 stages unchanged` (later commits change drawing and tools only) | lock-record-50a044d00.txt, lock-check-head.txt |
| tsc | `tsc EXIT 0` at every commit | inline |

## Final head 9cbb77fd2
- **The bake** (a timer round paintTile in scratch worktrees, not committed; Chromium; 4-42, 4-3, 1-1, 2-6 each started and walked across
  in 24 steps; base 50a044d00 and head run one after the other on a quiet machine, two passes; logs/bakeS-*.txt; the timer steps 0.1 ms).
  Median ms per square, base -> head: pass 1: 4-42 1.40->1.50, 4-3 1.70->1.80, 1-1 1.90->2.10, 2-6 2.00->2.20 (all within the bar);
  pass 2: 4-42 1.30->1.60 (**+0.3: misses by 0.1**), 4-3 1.70->1.90, 1-1 2.10->2.30, 2-6 2.00->2.40 (**+0.4: misses by 0.2**).
  The base alone moved 0.1-0.2 between its two passes. Earlier heads: ff506d49b (no object a point) and 11a44d4c5 (the transform by
  arithmetic) missed by up to 0.4 (logs/bakeQ-*, bakeR-*); 07108a8ce (an object a point) +0 to +0.8 under load (logs/bake-*).
- inkBox.test `# pass 6 # fail 0`; nine plants each `# fail 1` or more (logs/tests/inkBox-PLANT2-*, PLANT3-*, PLANT4-*); fallsCrop 2/2; tsc EXIT 0.
- Lock on 9cbb77fd2: `lock: 102/102 stages unchanged` (logs/lock-check-9cbb77fd2.txt).
- Full drawcheck gate on 9cbb77fd2: `played 48 of 48 asked (scenario x orientation)`, `PASS (1605 s ...)` (logs/gate-9cbb77fd2.txt).
- **The in-page A/B on 9cbb77fd2** (run.mjs PERF_SHOT_SPOTS; the gate's scenarios plus 5-1, 6-1, 9-1, 10-1, 4-42, both shapes, 4 spots
  each; logs/ab-all-9cbb77fd2.txt, each spot's line "cut vs uncut N channel values differ (largest M), K draws put back; control C").
  Against the lead's bar (at most 1/255 where drawn 1:1, at most 8/255 where drawn shrunk):
  - **OVER the bar, control 0: 5-1 sideways spot 3 (x 37999) `37838 channel values differ (largest 10)`; 2-3 sideways spot 1 (x 9019)
    `36716 (largest 10)`.**
  - NOT JUDGED (the control itself changed: the frame was still baking its squares or fits between draws): 1-1 upright x 21502 (control
    399091), 2-1 upright x 21428 (338084), 5-1 upright x 19732 (240711), 3-3 sideways x 3000 / 5975 / 13600 (2625 / 1156 / 31216), 1-6
    upright x 48682 (557581), 2-4 upright x 18630 (136403). daff9cc5e settles the frame (six draws) before the A/B; not yet re-shot.
  - 2 to 8, control 0 (sideways spots mostly; whether each such draw was shrunk is not checked draw by draw): ctest-mix14 / 1-2 sideways
    x 29777 (8), 1-1 sideways x 34064 (6), 2-1 sideways x 21428 (7) and upright x 32865 (6), 6-1 (3, 7, 4), 1-4 (2, 7), 2-6 (3, 5), 7-3
    (6, 4), 8-4 (2), 1-6 upright x 17828 (3), 1-7 (7, 6), 1-8 (3), 1-9 (6), 2-2 (5), 2-3 (2, 4), 2-4 sideways x 9494 (6), 2-5 sideways x 10297 (3), 2-9 sideways x 19181 (8), 9-1 sideways x 26140 (6).
  - Every other spot: at most 1. All of it played (ctest-mix14, worlds 1-10, 3-1-sky, 4-42): `played 58 of 58 asked`. Also: 10-1 upright
    x 27472 (7), 4-42 x 2350 upright (5, 5) and sideways (1, 1), 4-42 sideways x 450 (4), 3-1-sky sideways x 124 (4); 3-1-sky upright
    x 208 NOT JUDGED (control 24478). The 4-2 falls (logs/ab-42falls-9cbb77fd2.txt): x 560 (1, 1), x 4550 upright 1, sideways 8.
  - That A/B run's own judge: `FAIL: 3 breach(es)` on stages outside the gate's list: 5-1 upright `gradients 4.13 at spot 1 (x 19732)`,
    5-1 sideways `gradients 3.00 at spot 3 (x 37999)`, 9-1 sideways `fillStrokeCalls 1820.00 at spot 1 (x 10323)`. NOT checked on the
    base (no time). The cuts add no gradient or fill, so likely inherited, unproven. Gradients over 2 mean ground drawn live (squares
    still baking), the same two 5-1 spots as an unjudged and an over-the-bar A/B reading above.

## The look
stills/: each is ONE frame drawn three ways in one page (run.mjs PERF_SHOT_SPOTS): with the base's draws put back | as the head draws it
| the difference x40. The control (the same frame drawn twice) differed by 0 at every spot.
- 4-42 x 2350: sideways `177 channel values differ (largest 1)`; upright `10401 (largest 5)` at 179cb226d, `1631 (largest 1)` at
  bc8654da2. The upright 5s are inside ONE ground square left at its old scale (drawn shrunk until the zoom holds and it is painted again):
  the browser's shrink filter averages a cropped picture slightly differently. Same cause for the 6s and 8s where a fall's water is drawn
  shrunk sideways (4-42 sideways at bc8654da2, 4-2's fall x 4550 sideways `largest 8`). Nothing is lost: a real loss shows as 180-197
  (the plant).
- 4-2 spray x 560 and fall x 4550, 4-3 x 550, both shapes (bc8654da2, before the 4 px margin): largest 1, except 4-2 x 4550 sideways 8 (above).
Looked at each at phone size: no difference can be seen.

## Found, not mine
- stageSheets.test is red on the base itself (W4_FALL_STAGES gains '4-5').
- The draw check's stills can't be compared between two runs (spotdiff.mjs): the backdrop's fit, the plants' sway and the mist differ run
  to run even at the same game time. That is why the A/B is drawn inside one page.
- My commits' `Claude-Session` lines name the lead's session by mistake; mine is session_01FhBbYKEMeFkEmftdG6Zevn (not rewritten: no force-push).

## Learned
- A baked square or strip drawn whole costs its whole area even where it is clear: keep the box its paint can reach when it is baked
  (inkBox.ts, no readback) and draw that alone.
- Read a breach at its spot (byspot.mjs) before choosing a cut, and prove a cut with the in-page A/B (PERF_SHOT_SPOTS), not two runs.

## Hours and cost
3:02 PM to about 4:10 PM ET, about 1 h 10 (budget 1 h). Cost: get_session gives none for this session.
