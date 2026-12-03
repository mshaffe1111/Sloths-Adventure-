# ENG-WALL31-b: R-165.684, walledEnd's wrong-OPEN band (picks up R-165.672 from ENG-WALL31-a)

Branch t-eng-wall31-b from origin/t-eng-wall31 a853dd14b. Trees used (scratch, never pushed): base-built kit = t-kit-w3a 70878980;
fix = ba060c5c5 (a's walledEnd); merge = 70878980 + ba060c5c5 rebuilt here as 3c3e152b4 (a's 27e033551 is the same two parents).

## EXACT NEXT STEP (stamped Thu Dec  3 14:56 EST 2026; WAITING FOR THE LEAD'S GO on step 2's plan)

1. STEP 2 IS DONE AND PUSHED; the lead's go is awaited. On go (plan B below), step 3 in this order:
   a. Base logs first on 1451a3bfa for every test file that reads tower.ts (each alone), then the toys (RED on the base, GREEN on the
      fix, found BY PROPERTY: an end whose walledEnd(HANG.off) and walledEnd(HANG.fall) differ; never by roll number, D151).
   b. Extend walledFlown.test.ts to the band: fly a wall at 31-34.8 px and a step-on bough at 23-31.7 px, Normal fresh, Normal just
      after a switch from Easy (easeInShare 1) and Easy; assert the lay never leaves an end where those three disagree.
   c. Code (tower.ts only): `bandEnd(platforms, end, dir, y)` = walledEnd(.., HANG.off) && !walledEnd(.., HANG.fall); the lay trims
      the run's end inward until it is out of the band (OPEN on every setting), re-judges the end's landing, and refuses by name
      ('tower: an end in the wrong-OPEN band ...') when the trim cannot keep the landing. Name every tower.ts function touched.
   d. Counts: band 0 on 3-1 (100 layouts x both, on the merge with the fix) and on 1-4, 2-6 (200 rolls each); rolls moved and refused
      by cause; the finish probe on 3-1 by cause before/after; D168 (expected 224, base LAND-1202-a p03 log); the lock base vs fix.
2. STEP 1 (a's runs): at 14:53 ET nothing new had landed on origin/t-eng-wall31 (still a853dd14b, logs PARTIAL). Merge it (never
   force) when it lands and read each counts line here; if not landed by step 3's proof, run the lock, shipped movers and 31 readers here.
3. Cleanup: the scratch trees and the static server (port 8731) are in this container's scratchpad only.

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
