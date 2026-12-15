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
