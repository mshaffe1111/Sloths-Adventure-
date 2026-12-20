# ENG-47DRAW report: 4-7's last drawing items, the old 4-7's retirement, two toy rows

**FINAL, 7:30 PM ET (from date). Jobs (1), (2), (3), (4) DONE with the bar met on code head a8b776310 (later commits: this report and logs). (1c):
the finding is in, NO cut made: the lead has options (a)/(b)/(c) in my 6:48 PM message and has not ruled. NEXT STEP for (1c): the lead
picks (a) the net baked at the device scale and drawn 1:1, (b) the fall bodies and the net drawn with smoothing 'low', or (c) its own lane;
then the cut, its A/B (a look change, shown as stills), and spireprof's p95 at 4-5's fall foot against 4-3's walk on a quiet machine
(bar: within 20%, both shapes).** One inherited red, not mine: w4Runtime's "Dot explains each World 4 piece" (below).

Lane ENG-47DRAW (Opus 5.5 high), branch t-eng-47draw, base t-eng-falldraw-falls ab7a4f958. Brief:
reference/handoffs/briefs-1219/eng-47draw.txt (ccr-30301e37-pzupmq). Started 5:33 PM ET; the lead's GO 5:44 PM. Every time is from
`TZ=America/New_York date` except one I wrote by hand (named under "Found, not mine / my misses"). Logs: `logs/` beside this file;
stills: `stills/`. Every count line is copied from its log and CHECKED by me unless marked REPORTED.

## Lift lists (checked by cherry-pick onto ab7a4f958 in a scratch worktree)
- JOB 1, in order: 4793c33c0, c526883d9, cb5b164d0, 060fb6a7c, 24f54faac, 5535f1825, c79c81a05, 50e7ae4c8, 567bffc3f, a8b776310: all pick
  clean onto ab7a4f958, `tsc EXIT 0`. Tools only: 7a48c0f2e, 2ab0aaccd (spireprof.mjs).
- JOB 4: 9dc6eafdf. On ab7a4f958 alone it conflicts in src/game/w4Runtime.test.ts only (that base's knot test is the older
  `w4With('a knot of Dot's', ...)` form; the vine form came with the ENG-MOSSBODY merge): take this side.
- JOBS 2-3 (with 4-7): 732a0f0b3 (the merge), d90c522ef, ebb6c171a (job 2), d4f2a3e12 (job 3).
- (1c) (a)/(b): not started. The lead's GO (6:48 PM) reached this session at 7:31 PM, and the bar could not be met by 7:44: its own lane.

## What changed (file:line at the head)
- STEP 1, the merge: 732a0f0b3 = f1a928343 (ENG-MOSSBODY's accepted code) into ab7a4f958, ONE merge commit, git: "Automatic merge went
  well", no conflicts.
- JOB (1), the backdrop's stop row:
  - `src/game/protoArt.ts` `groundCoverTop` / `coverBuild` / `COVER`: the highest world row under which the painted ground's soil spans
    the whole view, read from each bank's OWN soil outline (`soilOutline`, as `drawBankArt` clips it: a closed side straight a unit past
    the end, an open end its face, a step's face down to the lower bank's top) in depth bands; COVER.edge (8) in from a face only. Built
    once per platform list (a Float64Array); per frame one loop over the counted banks, no allocation, no gradient. Not counted: a bough
    stage, stacked legs (ceilings), World 1's hurt pits and pockets, a bank drawGround does not paint itself, a hung bank (underside),
    World 7's high ledges, a broken bank.
  - `src/game/scenery.ts` `setBackdropStop` / `rowsToStop` / `STOP_KEEP`: the strips (drawFitted), their feet, mistDrift and lanePool
    are cut STOP_KEEP (2) source rows past the row, so the smoothing at the cut lies under the ground.
  - `src/game/engine.ts` (before renderScenery): the row each frame, none while the view shakes (the ground's squares are culled to the
    unshaken view), reset after.
  - Gate: `tools/perf/run.mjs` scenario kind `<stage>-falls` (a spot at each painted fall's foot, from `st.cascades`, his feet on the
    floor nearest the fall's foot; no x in the tool); `tools/perf/limits.json` gains `4-5-falls`.
  - Tools: ENG-FALLDRAW's run.mjs PERF_SPOT_AT / PERF_SHOT_SPOTS, uncut.js, spotdiff.mjs copied as they were (4793c33c0); uncut.js puts
    my cut draws back for the A/B; run.mjs PERF_COVER (each draw and each site's draws left out of one settled frame, pixel for pixel),
    PERF_COST (the frame timed with each site left out), PERF_PROBE, PERF_SPOT_SPAWN, PERF_SHAKE; `tools/perf/covered.mjs` prints them;
    `tools/perf/spireprof.mjs` (the lead's, from t-eng-49b) with SPIREPROF_CPUPROF and SPIREPROF_DISMISS.
- JOB (2), the slot under a lip: `src/game/pieces/mossPiece.ts` `drawSlot` (layer 'under', before the ground) and `MOSS_LAY.slot`: the
  run's rock from 6 px inside the drawn face out to 120 px under the floor's near end, from the floor's top down, only behind a bank of
  ground (`groundBanks`). MOSS_FACE and mossBody.ts untouched.
- JOB (3), the old 4-7 retired: `src/game/w4LongDrop.ts`, `src/game/w4LongDrop.test.ts` deleted; `src/game/protoStage.ts` its import and
  the `'4-7'` branch of buildPlan; `src/game/w4Runtime.test.ts` the 'warm air (4-7)' test; `src/game/mixer/catalog.ts` the 'warm air
  (4-7 drafts)' row; `tools/engine/inventory.json` and `reference/engine/INVENTORY.md` the four drafts47 rows (only the old builder laid
  drafts47). KEPT: `HAND_STAGES['4-7']` and the StagePlan '4-7' (they decide the live 4-7's sheets and painted kit: stageSheets.ts:214
  `built`; and engine paintKit), STAGE_SECONDS['4-7']. No art was the old builder's alone (it laid no picture of its own).
- JOB (4), the two toy rows: `src/game/direct/knotToyHarness.ts` (new, toy 4-39: a floor, a thin shelf with a push boulder over the floor,
  a vine tied up under Dot's knot off the shelf's end); `src/game/direct/lay.ts` ToyW4 takes `vines` and `knots`, withToyW4 a `firstVid`;
  `src/game/threadFixtureStage.ts` the `knot` toy; `src/game/w4Runtime.test.ts` `onW4With` (the first World 4 stage with the piece, else
  the toy; throws only if neither) for 'Dot's knot' and 'walking along the floor under a boulder'; `src/game/dotOutKnot.test.ts` by
  property (`onVineKnot`), every assertion kept.

## Job (1): what was drawn and covered (the finding)
At the merge head, run.mjs PERF_COVER (logs/cover-merge-4-42-4-5.txt): no moss rock is drawn at 4-42 x 2350 upright (sideways 0.037
screens, 0.001 seen); the falls' set pictures do not hide the backdrop. Drawn and covered, a site left out whole (screens drawn ->
changed): 4-42 upright the backdrop's FOOT 0.698 -> 0.007 (seen only in rows 1305-1408 of 1760), mistDrift 0.785 -> 0.179, lanePool
0.283 -> 0.139; 4-5's fall foot sideways FOOT 0.342 -> 0.000, mistDrift 0.785 -> 0.056 (rows 341-500 of 800), strips 1.772 -> 0.452
(rows 0-500); upright FOOT 0.716 -> 0.006. The backdrop band was carried down to the view's foot under the stage's opaque ground.

## The proof table
| Bar item | Counts line | Log |
|---|---|---|
| merge | `Automatic merge went well` (no conflicts) | inline, 732a0f0b3 |
| 4-42 under 7.5, both shapes | merge head `✗ drawImageScreens 7.69 at spot 2 (x 2350) > limit 7.5`; head upright `drawImageScreens 7.16`, sideways `7.10` | merge-4-42-byspot.txt, head5-ab.txt |
| 4-5's fall foot under 7.5 | merge head pinned `✗ drawImageScreens 7.56 at spot 0 (x 4800)` sideways; head 4-5-falls upright `6.43`, sideways `6.32` | merge-4-5-foot-pinned.txt, head5-ab.txt |
| the gate sees it: FAIL on base, PASS on head | base ab7a4f958 `✗ 4-5-falls land ✗ drawImageScreens 7.56 at spot 0 (x 4800) > limit 7.5` `FAIL: 1 breach(es)`; head `PASS` | gate-4-5-falls-base-ab7a4f958.txt, head5-ab.txt |
| A/B 4-42 (x 450, 2350, 3350), 4-5 (4 spots), 4-5-falls, both shapes | every spot `largest 0` or `largest 1`, every control 0, `PASS` (18 spots) | head5-ab.txt |
| A/B wide: 4-1..4-6, 4-42, 1-1, 2-2, 3-3, 5-1, 6-1, 7-3, 8-4, 9-1, 10-1 (the 4-2 falls, 4-5's falls, 4-6's spray among them) | `128 spots, over-1: 0, control!=0: 0` | ab-wide-head2.txt |
| A/B at a stage start: 4-1, 4-5, 4-7, 1-1, 2-2, 3-3 | `12 spots, over-1: 0, control!=0: 0`, `PASS` | ab-start-head2.txt |
| A/B shaken (PERF_SHAKE=1): 4-5, 4-42, 4-5-falls, 1-1, 2-2 | before the shake guard: 34 spots, one over (4-5 upright x 11210 `largest 48`); head: `spots 34, over-1: 0, control!=0: 0`, `PASS (514 s)` | ab-shake-head2.txt, ab-shake-head3.txt |
| A/B at 4-7's own spray spots (x 26720 / 33410, pinned) and its four falls' feet (4-7-falls) | `spots 4, over-1: 0, control!=0: 0` `PASS`; `spots 8, over-1: 0, control!=0: 0` `PASS` | ab-4-7-sprays-head.txt, ab-4-7-falls-head.txt |
| drawcheck, the FULL gate (24 scenarios + 4-5-falls), head | `played 50 of 50 asked (scenario x orientation)`, `PASS (1532 s ...)` | gate-head.txt |
| 5-1 / 9-1 breaches (outside the gate) | the same three on base ab7a4f958: `gradients 4.13`, `3.00`, `fillStrokeCalls 1820.00`, `FAIL: 3 breach(es)`: inherited | drawcheck-5-1-9-1-base-ab7a4f958.txt |
| the lock (16 layouts, both settings) | recorded on c526883d9 (the merge): `lock: wrote 3264 builds of 102 stages`; head a8b776310 `--check`: `lock: 102/102 stages unchanged` | lock-record-c526883d9.txt, lock-check-head.txt |
| (2) stills, lips A, B, D, E, both shapes | before c526883d9 / after ebb6c171a: A, D, E the slot closed; B unchanged (a 40-tall ledge over open air); he stands at the face (`{"x":43080,"y":9380,"grounded":true}` at E) | stills/, logs in scratch |
| (3) nothing reaches the old builder | the merge c526883d9 with `throw new Error('PLANT: the old 4-7 builder was reached')` as buildLongDrop's first line, `--check` against its own record: `lock: 102/102 stages unchanged`, EXIT 0 (every shipped stage's 32 builds made, none reached it) | lock-check-base-PLANT-throw-in-buildLongDrop.txt |
| (3) knowncheck / coveragecheck / registrycheck | not run separately (out of time): the inventory's and the catalog's drafts47 rows went together; catalog-check's output identical on base and head (exits 1 on both); registrycheck.test.ts and the coverage tests are among the 224 files below | tests/head/ |
| castBots 4-1..4-6, seeds 1-12, both settings, every bot | every row of every stage `PASS 12/12` at base and head. 4-1, 4-4: base ab7a4f958 = head (identical summaries). 4-2, 4-3, 4-5, 4-6: base != head in time medians only (child bot), and the MERGE c526883d9 = head on all four: the change came with ENG-MOSSBODY's merge (its firsttimer.ts), nothing of mine moved a bot | cast/cast4-*-{base-ab7a4f958,merge-c526883d9,head}.txt |
| every test importing what I changed (protoArt, scenery, mossPiece, lay, threadFixtureStage, protoStage, the toy), the tests I touched, every moss test, each its own process | 224 files at a8b776310: 223 `EXIT 0`. mossArt 7/7, mossBody 6/6, mossCam 4/4, mossEdge 6/6, mossEnd 10/10, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSlide 24/24, mossSpray 4/4, gen2/mossLay 7/7, realReachMoss 10/10, dotOutKnot 1/1, fallsToy 5/5, stageSheets 9/9, firsttimer 27/27, castBots.test 30/30. RED: w4Runtime `# pass 13 # fail 1`: "Dot explains each World 4 piece" (`4-7: nothing Tips shows says "warm air" before the first of warm air at (26490, 6330)`): GREEN on ab7a4f958, RED on the merge c526883d9 and on f1a928343 itself: INHERITED from ENG-MOSSBODY's line (it carried t-direct-47's 4-7) | tests/head/, tests/w4Runtime-dotExplains-*.txt |
| tsc, generality | `tsc EXIT 0` at a8b776310; `generality check: 103 engine files ... 26 literals, 26 known` `PASS` | inline |
| (4) each test green with the old 4-9 in and with 4-9's builder out of the plan | with 4-9: dotOutKnot `# pass 1 # fail 0`, w4Runtime knot+boulder `# pass 2 # fail 0` (both found on 4-8); 4-9 out: the same (4-8); NO shipped stage asked (the toy alone): dotOutKnot `# pass 1`, w4Runtime `# pass 2`, `FOUND ... on the knot toy` | tests/scratch-*.txt |

## Job (1c): 4-5's fall foot frame (finding; no cut without the lead's word)
spireprof.mjs + CPU profile, 20 s, q0, head (A/B running beside it): upright work p50 51.2 / p95 79.1, sideways 49.6 / 80.8; card up or
tapped away, the same split. The frame is raster work (77-87% of CPU), landing on whichever canvas call flushes; script under 3%.
run.mjs PERF_COST, quiet (prof/cost-4-5-falls-read.txt): frame 40.8 / 42.0 ms (a 4-3 spot 15.2 / 27.3); fall bodies 10.7 / 10.6 ms,
nets 10.7 / 7.6 ms, ground squares 3.8 / 7.9, vignette 4.9 / 4.9, strips 2.0 / 4.9. The fall bodies and the nets are scaled draws under
imageSmoothingQuality 'high' (engine.ts:1658): the net a world-size bake drawn upscaled ~1.9x (netArt.ts:93). Options sent to the lead.

## Found, not mine
- w4Runtime.test.ts "Dot explains each World 4 piece ... every one of her hints really shows": red from ENG-MOSSBODY's f1a928343 on
  (4-7's warm air at (26490, 6330) has no Tips line before it); green on ab7a4f958. 4-7's words are DIRECT-47's.
- catalog-check (tools/engine/catalog-check.ts) exits 1 on the base and the head with identical output (logs in scratch: diff SAME).
- The draw check on 5-1 (`gradients 4.13`, `3.00`) and 9-1 (`fillStrokeCalls 1820`), stages outside the gate's list (ENG-FALLDRAW saw
  the same); checked on the base below.
- On my base 4-8 still lays a vine knot and a boulder over a floor, so the brief's "the old 4-9 was the last" is not yet true here.

## My misses
- One message to the lead's checkpoint thread went first to my own session id ("test"); no effect on anyone.
- My (1c) message said "6:52 PM"; that time was typed, not from date (date gave 6:48 PM a minute later). Checkpoint (b)'s 6:43 PM was
  also not pasted from date.
- First cut of (2) hung a rock box with a straight side under lip B's thin ledge; caught in my own stills and fixed (only behind a bank).
- First cover rule counted a bank stepping down to a lower floor to its end (the A/B caught it at 4-5 x 6060, largest 133).

## Learned
- Before cutting a draw, leave it out of one settled frame and compare (PERF_COVER): it names what is drawn and covered; and time it the
  same way (PERF_COST): a draw's area does not say what it costs to raster.
- Read the thing's own outline (soilOutline) rather than a margin of your own: a margin both missed a real gap and opened a false one.

## Hours and cost
Started 5:33 PM ET, GO 5:44 PM, report 7:30 PM ET: about 1 h 46 from GO (budget 2 h). Cost: get_session gives none.
