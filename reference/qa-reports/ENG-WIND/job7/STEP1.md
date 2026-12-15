# NEXT SESSION PLAN (the lead, 3:23 PM ET 12-15: option (c); written at the top)

(This copy of STEP1.md is on t-eng-slot12, the WIP branch. The rest of the file is step 1 as on t-eng-46pace 963d5c0a5; the seam sheet, the
stills and the probes are on t-eng-46pace under job7/.)

WIP head: t-eng-slot12 151a38a1f. It is NOT for main.
- On it: SLOT.level 12 (walkBand.ts, named with the seam sheet); levelCheck's slot rule reads walkUnder; closeGap lays as many steps as the rise needs.
- `walkUnder.test.ts` is RED on "1-1's finale" (1-1 Normal L126, gen2 w1-sunlit-log, a stair of planks rising 30-31 px).
- Every other test in that file is green, including 4-6 layout 1 clean in both settings.
- The full list of new slots, with what laid each: `SLOTS.md`.

The order, AFTER ENG-ROUTE lands. t-eng-route2 drops 1-1 seeds and re-records tierBots, so a 1-1 recalibration before it would collide.

1. Rebase t-eng-slot12's code onto main with ENG-ROUTE in, and re-run the newslots scan (layouts 1-16, both settings) on it.
2. Fix every placer still laying a slot. Each gets a test RED at the base and a plant.
   - gen2 templates or lay: w1-sunlit-log (1-1 L126); w8-perch-climb (8-3, 52); any others the re-scan names;
   - protoStage buildStiltClimb (6-8, 64);
   - meecaStage buildMeecaStage (5-M, 36);
   - closeGap's fix stays (4-1, 4-6).
   - NO known-list growth, the lead's ruling: 1-1's 5-8 px walk-off seams are real faults in the first stage.
3. slotcheck at layouts 1-16 reads 0, and walkUnder.test is green.
4. ONE recalibration of 1-1: tierBots (`reference/qa-reports/R-165.59/calibration-main.jsonl` recommitted), seeds-1-1 (proven list), `seedlist 1-1 --check`.
5. The lock diff named, exactly the stages with a fixed slot (expected 1-1, 3-1, 4-1, 4-6, 5-M, 6-8, 8-3). castBots rows before and after for each.
6. Every gate; accept.ts.

# ENG-WIND job 7, step 1 (the lead, 3:08 PM ET): the 6 px shelf, the sheet for the lead's pick

## The sheet: `seam-sheet.png`

- Real page (vite at db2960184), 4-6 seed 1 (`?layout=0`), at the live seam itself:
  - the floor plank x 900-1244 y 8152 ends at the side of the shelf x 594-900, 24 px thick;
  - the shelf is moved so its BOTTOM is N = 2 / 6 / 12 / 18 / 24 px over his feet (the live stage has 6, marked red);
  - Pokey stands on the floor 70 px from the joint;
  - upright and sideways, each number on its picture.
- The full stills are in `stills/` (deviceScaleFactor 2). Script: `seamstills.mjs`, log `seamstills.txt`.
- A golden snake (the stage's own) is on the same plank, so in some stills Pokey is in his scared pose. Nothing else is moved.

## Re-based on ENG-FALL's probe (`tools/engine/riseProbe.ts`, STAGE=4-6) (CHECKED)

Log: `riseprobe-ENGFALL-4-6-db2960184.txt`. Rise = the shelf's TOP over his feet, so the bottom over his feet is rise - 24.

| setting | steps up | falls |
|---|---|---|
| Normal | to rise 14 | at every rise from 15 to 76 |
| Easy | to rise 20 | at every rise from 21 to 76 |

- Both ways, each time.
- This matches ENG-FALL's log at 14-26 and carries it to 76.
- My first probe (`riseprobe-db2960184.txt`) set Easy through localStorage, which did not take, and its own setup gave a mixed result at 14. It is superseded by this one.
- So by physics every shelf from just over a walkable step up to over his head drops him. Where a "slot" ends is what reads as the floor carrying on, and that is the lead's pick from the sheet.

Steps 2-4 (test RED at SLOT.level 2 on the live seam; slotcheck of the wider band; generator fix; lock diff named) go to the next session.

## The lead's ruling (3:16 PM ET 12-15), from seam-sheet.png, both rows

- **SLOT.level = 12.** A shelf at a floor's end whose bottom sits less than 12 px over his feet is a slot fault.
- At 2 and 6 px the shelf's grass meets his floor's grass as one ground, so a child walks on and drops.
- From 12 px the shelf's underside stands clear of his floor and reads as a ledge to hop.
- For steps 2-4, next session:
  - name the number with this sheet as its reason;
  - SLOT lives in `src/game/walkBand.ts` (the lead wrote walkUnder.ts: walkUnder() is in that file and reads SLOT.level);
  - then the test RED at 2 on the live seam, slotcheck of the wider band, the generator fix and the lock diff named.
- The 19 MB of stills stays as it is (the lead: smaller copies would only add to history).
