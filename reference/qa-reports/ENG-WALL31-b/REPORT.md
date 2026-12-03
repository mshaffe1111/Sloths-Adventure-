# ENG-WALL31-b: R-165.684, walledEnd's wrong-OPEN band (picks up R-165.672 from ENG-WALL31-a)

Branch t-eng-wall31-b from origin/t-eng-wall31 a853dd14b. Trees used (scratch, never pushed): base-built kit = t-kit-w3a 70878980;
fix = ba060c5c5 (a's walledEnd); merge = 70878980 + ba060c5c5 rebuilt here as 3c3e152b4 (a's 27e033551 is the same two parents).

## EXACT NEXT STEP (stamped Thu Dec  3 14:59 EST 2026 by `TZ=America/New_York date`; the lead said GO on plan B at 14:56 ET)

THE LEAD'S GO (two messages, 14:56 ET): plan B approved, shape `mendBandEnds` in tower.ts, mending ONLY the lay's own catch boughs
(never a section piece): trim or slide, re-judge, refuse by name. Three conditions set before the result:
 (1) MARGIN: trim to the band's edge plus one frame of his top run speed. Engine constant: physics.ts PHYS.maxRun = 285 px/s, one 30 fps
     frame = 9.5 px. Wall band edge WALL_HALF 19 + HANG.off 15.84 = 34.84 px -> a wall face at >= 44.34, i.e. **45 px** off the end.
     Step-on band edge 2 x HANG.off = 31.68 px (a's falling-frame catch 22.9-31.7) -> step-on wood at >= 41.2, i.e. **42 px** off.
     Trims on the 7 (to OPEN): L55 34 -> 45 = 11 px; L61 33 -> 12; L63 32 -> 13; L84 32 -> 13; L96 33 -> 12 (each the lay's run bough);
     L11 step-on 28 -> 42 = 14 px; L49 23 -> 42 = 19 px (the lay's bough past the block's end, trimmed or slid away). On boughs of
     121-228 px. The lead: the trim must stay invisible on screen (one AFTER still of L55 on the built page, upright and sideways).
 (2) FLIGHT: walledFlown/realPlay flies every trimmed end on Normal fresh, Easy, AND Normal right after Easy at full easeInShare
     (probe/bandfly.mts 'after-easy': setDifficulty('easy') then switchDifficulty('normal'), assistNow 1: proven headless, below). He
     must leave the end and land on the lay's judged landing in all three.
 (3) REFUSALS by cause on 3-1 (100 x both), 1-4 and 2-6 (200 rolls each) before landing; more refusals than the 7 rolls B moves ->
     the numbers go to the lead BEFORE landing.
In order:
1. Base logs (each alone) of the 16 test files that import tower.ts, on 1451a3bfa: running here at the line in two lanes,
   logs/base-1451a3bfa/SUMMARY-lane.aa.txt and SUMMARY-lane.ab.txt (each file's line, 'LANE DONE' at the end). First 6 in: camRepick
   8/8, cameraFollow 14/14, cameraWall 3/3, easyRouted 1/1, firstMet 2/2, legs 10/10, all EXIT 0. a's 31-reader lanes (indirect readers
   too) land on t-eng-wall31 from a's container: merge origin/t-eng-wall31 (never force) when they do.
2. TEST FIRST: a toy (gen2/toyTower.ts is the fixture to try first) where layCatches lays a catch bough whose end stops 32 px from a
   section's 90 px block (the 7's shape), and one whose bough lies 23-28 px past a block's end 9-12 px up (L11/L49's shape). Assert BY
   PROPERTY (every solid run end of the lay: not (walledEnd(.., HANG.off + 9.5 margin) && !walledEnd(.., HANG.fall - margin)), the band
   predicate, exported as `bandEnd`): RED on 1451a3bfa and on ba060c5c5, GREEN on the fix. Never by roll number (D151).
3. Code: `bandEnd` + `mendBandEnds` (tower.ts, new), called from towerCatches after mendBedEnds on both flows, its trial checks the
   same as mendBedEnds' (bedEndMisses, headRoomClashes, keepOut, `kept` = downInvariant going down), refusal text
   'tower: a run end in the wrong-OPEN band: ...'. tower.ts functions touched: towerCatches (two call lines), new bandEnd, mendBandEnds.
   ENG-EASY31-b edits layCatches (rule 4d toWall) and ENG-INTRO31-a stopVines: no overlap expected; say so in the batch note.
4. D168 text-readers (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202)
   BEFORE the first push of the tower.ts edit. Then: the 16 files each alone vs step 1's base lines; walledFlown.test.ts extended
   (condition 2); the band count 0 (probe/baseband.mts style scan on the merge with the fix: 3-1 x 100 x both; 1-4, 2-6 x 200); moved
   and refused by cause (condition 3); the finish probe on 3-1 by cause before/after; the lock base vs fix
   (`npx tsx tools/engine/lockall.ts --layouts 16 --out <file>`), every moved stage named; 1-4/2-6 seed list --check + castBots on any
   moved roll (D170); the AFTER still of L55 (probe/bandshot.mjs on a dev build: NODE_ENV=development npx vite build --mode development).
5. Scratch trees (this container only): base 1451a3bfa, kit 70878980, fix ba060c5c5, merge 3c3e152b4 (kit + fix), dist-merge on
   port 8731, all under this session's scratchpad.

## The flight that settles A vs B (logs/bandfly-L96-after-easy-MERGE-3c3e152.txt, EXIT 0)

3-1 layout 96, Normal, end x 624 y 7469 (a 90 px block 33 px off). Fresh Normal: **ENGINE OPEN, he falls off** (middle 14 px out).
Normal right after a switch from Easy (switchDifficulty, easeInShare 1, assistNow 1): **ENGINE WALLED, he stops, middle 14 px out**.
The same stage, the same setting, two outcomes: no Normal reading of this end is exact. B removes the end from the band instead.

## STEP 2 (a): the honest before (counted, each run alone)

| stage | tree | rolls | refused | run ends | BASE walledEnd wrong-OPEN band | the FIX's band on the same ends | log |
|---|---|---|---|---|---|---|---|
| 3-1 | kit 70878980 (base-built) | 100 layouts x Normal, Easy = 200 | 0 | 29153 | **27 ends in 26 rolls** (wall 25, step on 2) | **7 ends in 7 rolls** (wall 5, step on 2) | logs/baseband-3-1-KIT-70878980.txt |
| 1-4 | kit 70878980 | 200 | 0 | 16034 | 0 | 0 | logs/baseband-1-4-KIT-70878980.txt |
| 2-6 | kit 70878980 | 200 | 0 | 10048 | 0 | 0 | logs/baseband-2-6-KIT-70878980.txt |

(probe: probe/baseband.mts. BASE BAND = the base walledEnd reads OPEN where the fix's walledEnd with Easy's hang, HANG.off, reads
WALLED; the FIX's band = the fix's walledEnd (HANG.fall) OPEN where HANG.off reads WALLED. Each line names the wall's face distance.)

READING: **the 7 are a residual the fix narrowed, not new ends it made.** All 7 of a's merge band ends (layouts 11/49/96 Normal,
55/61/63/84 Easy) are already in the base's 27, at the same x, y and seed on the base-built tree (grep count 1 each, checked). The
fix took 20 of the base's 27 out (walls 22-30 px off, now read walled); the 7 left are walls 32-34 px off and step-on wood 23-28 px off.

## STEP 2 (a2): what the engine does at each of the 7 (flown, RealPlay on the merge, each on its own setting)

logs/bandfly-3-1-MERGE-3c3e152.txt (probe/bandfly.mts: stand him 120 px in, walk to the end, 150 frames):

| layout, setting | piece past the end | walledEnd fall / off | ENGINE |
|---|---|---|---|
| 11 Normal | 24 px bough 28 px off, top 12 px up | OPEN / WALLED | WALLED: steps up onto it |
| 49 Normal | 24 px bough 23 px off, top 9 px up | OPEN / WALLED | WALLED: steps up onto it |
| 96 Normal | 90 px block 33 px off | OPEN / WALLED | OPEN on a fresh Normal (falls; held only with Easy's help, below) |
| 55 Easy | 90 px block 34 px off | OPEN / WALLED | WALLED: stops, middle 15 px out |
| 61 Easy | 90 px block 33 px off | OPEN / WALLED | WALLED: stops, middle 14 px out |
| 63 Easy | 90 px block 32 px off | OPEN / WALLED | WALLED: stops, middle 13 px out |
| 84 Easy | 90 px block 32 px off, top 15 px up | OPEN / WALLED | WALLED: steps up onto it (last line of the log) |

So 6 of the 7 are a wrong OPEN **on the very setting they were built for**: the lay counts a way off that the engine does not give
(on Normal too: the two step-ons at 23 and 28 px catch him in his first falling frames, past walledEnd's 2 x 11.4 = 22.8 px reach).

## STEP 2 (b): SHOW FIRST, the plan, and the choice by counts

BEFORE (the merge 3c3e152b4, built page, dev build for the __engine hook, fresh load; 3-1 layout 55, Easy, end x 541 y 10594, Pokey
where the engine holds him, middle x 526): stills/3-1-L55-easy-end541-upright-BEFORE-merge3c3e152.jpg and
stills/3-1-L55-easy-end541-sideways-BEFORE-merge3c3e152.jpg. He stands at the run's left end with his arm on the rock slab's face,
34 px off: the lay thinks this end drops him to the floor below; on Easy he stands there pressed to the rock and cannot go down.

AFTER (mock, drawn only: the run's end trimmed 2 px so the rock's face is 36 px off, Pokey mid-drop 60 px down the gap):
stills/3-1-L55-easy-end541-upright-AFTER-MOCK-trim2.jpg and ...-sideways-AFTER-MOCK-trim2.jpg. On every setting he walks off and drops
down the gap between the run and the rock. (Rough spots in the mock, named: it is dim because the stage's light lags his 60 px drop in
the 40 frames shot, and the HUD's climb bar had not refilled after the forced move. The real AFTER is shot from the fixed build.)

THE PLAN: **B, the lay keeps every end out of the band**, trimming the run's end inward so the end is a way off on every setting
(the reading the lay already planned with), refusing by name when the trim cannot keep the end's judged landing.

Why B, by counts and engine facts (not opinion):
- **A cannot be exact on Normal.** engine.ts assistNow: on Normal, after a switch from Easy, difficulty.ts easeInShare gives a Normal
  player up to Easy's full help for the next stages, fading over five. The same 3-1 on Normal then holds one player at a 32-34.8 px wall
  (layout 96's 33 px block) and drops another: no single Normal reading is right. And the two Normal step-ons (layouts 11, 49) need a
  new speed-dependent model of the falling-frame catch, not a hang. A would leave 3 of the 7 (all on Normal) open or flip them to a wrong
  WALLED (a real way off whose landing is never judged).
- **B's cost, measured where it is a count:** rolls that hold a band end and would move: 3-1 **7 of 200** (3 Normal, 4 Easy: one end
  each); 1-4 **0 of 200**; 2-6 **0 of 200** (a's fix scans, logs/bandscan-1-4/2-6-FIX-ba060c5c5.txt, and this box's base-built scans):
  B moves no shipped tower roll. Trims needed to clear the band (to 36 px for a wall, 33 px for a step-on): layout 55 2 px, 61 3,
  63 4, 84 4, 96 3, 11 5, 49 10, each on a 121-228 px run.
- **Whose wood (logs/whose-3-1-MERGE-3c3e152.txt, probe/whose.mts): all 7 are ONE shape**: a section's 90 px moss_stone block (id < 70)
  and a lay's 24 px catch bough (branch, ids 140-164). In 5 the bough is the run whose end is in the band (L55/61/63/84 Easy, L96
  Normal); in 2 the bough is the step-on wood past a block's end (L11, L49 Normal). So B never touches a section piece: it is a mend of
  the lay's own catch boughs, the shape mendBedEnds already uses (trim or slide, re-judge, refuse by name), here `mendBandEnds`.
- **B's refusals: NOT YET COUNTED** (needs the step 3 code). A trim moves the end's drop point by 2-10 px, so each of the 7 re-judges
  its landing; a refusal is named by cause and the 12-04 kit rebuild picks another roll. I will report moved and refused by cause on
  3-1 x both and 1-4, 2-6 x 200 before landing; if refusals exceed the 7 moved rolls' share I bring it back to the lead.
- A's cost for comparison: on Easy the 4 Easy ends flip to WALLED (4 rolls re-laid) and Normal stays unsolved (above).

## Polish check

- BEFORE upright (390 x 844, 2x): Pokey at the run's left end, arm on the rock slab, the 34 px gap under him unreadable as a way down.
  That is the defect a child on Easy meets: he pushes at the rock and nothing happens. Looked at: HUD clear of him, no clipping.
- BEFORE sideways (844 x 390, 2x): same pose, the floor below and its petals in view, which is where the lay expects him to drop.
- AFTER mock upright and sideways: he is in the gap, falling, under the run's end. Rough (named above): dim light and the climb bar
  empty in the mock. Not a shipped screen; the real AFTER comes from the fixed build in step 3.

## Learned

- Count the base before reading a fix's residual: a's 7 looked like new ends; on the base-built tree the base had 27 and the fix
  left 7 of them. The before count turns "the fix made a defect" into "the fix narrowed one".
- Fly each counted end on its own setting: 2 of the 7 are wrong on Normal itself (step-ons at 23/28 px), which the hang reading alone
  did not show.
- A judge that depends on the hang must name every source of hang: Easy, the early help by stage number, AND the fade after a switch
  from Easy (easeInShare). The last makes the hang a property of the player's history, not the stage.

## Tower.ts functions touched so far: none (step 2 is probes and stills only).
