# ENG-SOILSEAM: straight lines across the soil face (report)

STATE: code head 7bc5507ad on t-eng-soilseam (pushed). The four lines and the band's straight bottom are gone on the final stills
(lip-crop-4-7.jpg, lip-crop-3-3.jpg, 4-7start-*.jpg). Toy on the final head: everything GREEN but one reading: 1-1 at zoom 1, edge
sharpness 0.51 against the 0.5 line, on a flat profile (largest one-row change 1.6/255, six-row change ~3.1, just over the toy's own 3/255
'no edge' floor). `TOTAL: RED 1`, EXIT 1. Not loosened. Drawcheck 4-7 = base; changed-file tests 100/100; tsc clean.
NEXT STEP: the lead: rule on the 1-1 zoom-1 sharpness reading ("Open" 1); merge t-eng-soilseam's code.

Lane ENG-SOILSEAM (Opus 5.5 high), session_01FhBbYKzeuLdnB36nzGsPX6. Base t-eng-perf47 57155b440 (code = b9b8e3103). Branch
t-eng-soilseam. Start 4:53 PM ET; GO 5:07 PM; report 6:3x PM. Brief: reference/handoffs/briefs-1220/eng-soilseam.txt (lead branch).

## The causes (cause checkpoint 5:05 PM, stills/cause-proof.jpg)
Not the 256-unit ground squares: the same frame drawn live is identical in the band (panel B). The lines sit at world y ~1032 and 1200.
1. **The lighter band under the lip, hard bottom edge**: CODE. The soil's two darkening passes (blobs, darkening with depth: shadeSoil)
   darkened the soil under the lip; the lip strip and the bank-end piece, drawn after, were not, so the lip's straight band bottom (row 80
   of 160) stood 11/255 lighter (4-7: lip 91 over soil 79). Soil darkening off: the step is gone (panel C).
2. **The line at y 1200**: the 600-unit soil tile row seam, CODE. FILL_INSET cut 3 px off every fill edge and stretched 1018 px over 600
   units: the next brick row's texture landed ~6 rows down and ~1.8 units sideways of where the brick-periodic art carries on (panels D/E:
   the w4 fills laid outside the game, inset 0 vs 3).
3. **The bank-end box ("stops short, with a hard edge")**: CODE, pieces/mossPiece.ts drawJoin: the moss run's rock (gorge-face.webp) laid
   over the floor's end from a straight top at j.y + 34, in six 12-unit columns of falling alpha (stills/bank-end-join-proof.png: the
   frame with only gorge-face skipped has no box; fixed: stills/bank-end-4-7-final.png, base left, head right). My first call ("the end piece's art") was wrong and corrected at 5:38 PM.
4. **The thin reddish hairline at the band's bottom** (the lead's 5:52 look): the lip strips' own pixels, a warm keying fringe on rows
   77-81 (stills/lip-fringe-w4-sheet.png), in w3, w4, w7, w8, w9, w10. Fixed in the engine on the lead's ruling (b), 6:01 PM.

## What changed (all general: no stage id, world number, seed or x)
- `src/game/groundPaint.ts`: `shadeLip` / `lipShadeRows` (the lip's band takes the soil's darkening, ramped in 3 strips from LIP_MAT, row
  59, none, to LIP_BAND, row 80, whole: moss and roots as drawn); `drawBlobs` (the blob pass, shared); `shadeEnd` takes the blobs too
  (ramped the same way), at the end piece's own place; `fillCopies` / `fillTile` (option C, the lead 5:37 PM: each fill its sheet bled into
  is made clean ONCE when first drawn after the sheet is in: the bled edge copied 1:1 from a fill whose same edge is whole; every soil
  tile is then ONE drawImage of the whole 1024 px on the 600 units of the brick lattice); `despillLip` / `lipTile` (each lip baked once,
  its keying fringe found from each column's own alpha edge and given the band's colour 5-7 rows above, alpha kept; only on a lip whose
  edge is warm along most of it, FRINGE_LIP 9: the clean sheets' lips reach 6.3); `cleanCopyOrigin` (tests read a copy at its frame).
- `src/game/groundTrimData.ts` (new, generated) + `tools/art/hfground/filltrim.py` (`--check`): which fill edges each sheet bled into.
- `src/game/protoArt.ts`: drawBankArt, the dip pockets and the step-foot lips call shadeLip after drawLip.
- `src/game/lipShelf.ts`: its soil and lip from fillTile / lipTile.
- `src/game/pieces/mossPiece.ts` drawJoin: the same rock composed in one reused scratch canvas, faded with two gradients (along: whole at
  the run's end to nothing 72 units onto the floor; down: from nothing at `under`, 34, to whole 24 units lower), drawn as one picture.
- Tests: `groundSeams.test.ts` (the fill copy plan in every world; the lip rows; despillLip on a fringed, a clean and a root column, and a
  lip with no fringe untouched; the ring/zoom/lip tests read a clean copy as its sheet frame), `groundInk.test.ts` (the same recognizer).
- The band's straight bottom (the lead 6:38 PM): `featherLipBand`, in the lip copy (lipTile): each column's band faded out over
  BAND_FEATHER (12) of the lip's 160 rows to its own edge, found by following the opaque run down from the lip's typical band bottom; roots
  (a run on far below) and the moss above keep their alpha. shadeLip now follows the lip's cover: up from LIP_MAT to where the fade starts,
  whole for the band's last 3 whole rows, down with the fade to none past the band (no second darkening of the soil showing through),
  in strips 0.75 lip rows apart (lipShadeRows: [start, whole, end]).
- Toy: `tools/inspect/soilseam.cjs <port>` (browser, the page's own code): soil rows, the lip band (darkening, hairline warmth, and the
  edge's sharpness: one pixel row's largest jump over the largest across 6 rows, 1 for a step), the clean copies, the lip fringe.

## The trim table (every sheet; filltrim.py's own words in logs/filltrim.txt)
Cut (bled): fills 2, 3 bottom (the lip strip under them) in w1, w4, w5 (4 px), w7 (4), w8, w9 (4), w10; w6 fill 1 bottom, fill 2 right +
bottom, fill 3 bottom; w9 fill 1 bottom, fill 2 right + bottom, fill 3 bottom + left (3). Whole: w2, w3 all; w7 fills 0/1 bottoms (7/255 off
but the fill below them is clean: their own paint); w4 every fill's last 5 columns ~4-5 darker (art, under 6.5; it does not show as a
line in the stills). Copies: 2 a world (8 MB) in w1, w4, w5, w7, w8, w10; 3 (12 MB) in w6, w9; bake 2.9-7.3 ms (one 38.5 under load).
Lip copies: 3 a world, 1.88 MB, 5-34 ms a world on this loaded machine; pixels recoloured w3 12451, w4 15061, w7 12143, w8 16183, w9 11552,
w10 6276; w1, w2, w5, w6: 0.

## Proof table
| bar | result | log |
|---|---|---|
| (a) toy RED on base | b9b8e3103 (port 5301, tree 57155b440): `soil rows: ... off the art's own lattice 38`; lip band 4-7, 4-42, 1-1, 2-3, 3-3 every zoom RED; `lip fringe: 30 lips read, ... : 6`; `TOTAL: RED 59`, EXIT 1 | logs/toy-soilseam-base-b9b8e3103.txt |
| (a) toy on a698b6446 (before the 1-device-pixel strips) | `soil rows: 60 seams read ..., off the art's own lattice 0`; `lip fringe: 30 lips read, w4/w8 over 8 after or a clean sheet changed over 0.2%: 0` (clean sheets: 0 px changed in colour where still half opaque); every hairline under 8 (base 30.8 on 4-7); edge sharpness 0.19-0.48, all under 0.5 (base 0.27-0.73); band darkening vs the soil under it 0.014-0.074 apart: 5 readings over 0.06 (4-7, 4-42, 1-1, 2-3 at zoom 1, 2-3 at 1.48); `TOTAL: RED 5`, EXIT 1 | logs/toy-soilseam-head.txt |
| (a) toy on e79aaf806, before the feather (no moss in the toy; d34074f1d's change is drawJoin's alone): `soil rows: 60 seams read (10 worlds x 3 zooms x 2), off the art's own lattice 0`; every lip band `... over 0.06 or hairline over 8: 0`; `lip fringe: 30 lips read, w4/w8 over 8 after or a clean sheet changed over 0.2%: 0` (w4 42-46 -> 1.3-2, w8 38-43 -> 0.9-7); `TOTAL: RED 0`, EXIT 0 | logs/toy-soilseam-head.txt |
| unit, planted | groundSeams.test.ts: the old stretch planted -> `# fail 1`; no clean copies -> `# fail 1`; despill off -> `# fail 1` | (run in this session) |
| (c) drawcheck FULL, alone | 026ff9913: `played 50 of 50 asked (scenario x orientation)`, `PASS (1181 s; ...)`, EXIT 0. 026ff9913 -> d34074f1d: despillLip's lip-level gate (which lips' pixel colours change; every lip is drawn from its copy either way: the same calls) and drawJoin, which only 4-7 draws (not in the gate's list); 4-7 and 4-42 run on d34074f1d below | logs/gate-full-head.txt |
| (c) 4-7 on the FINAL head 7bc5507ad | `drawImageScreens 4.99` / `6.66`, calls 57 / 91, EXIT 0 (= base) | logs/dc-4-7-head-final.txt |
| (c) 4-42 / 4-7 on a698b6446 | 4-7 `drawImageScreens 4.99` / `6.66`, calls 57 / 91; 4-42 `6.94` / `6.92`, calls 68.5 / 88; EXIT 0 each (= the base's below) | logs/dc-4-7-head-final.txt, logs/dc-4-42-head-final.txt |
| (c) 4-42 / 4-7, the same command base and head (DRAWCHECK_VERBOSE=1 DRAWCHECK_SCENARIOS=x, 4 spots) | 4-42 d34074f1d: `drawImageScreens 6.94` / `6.92`, EXIT 0 (base b9b8e3103 6.94 / 6.92, ENG-PERF47 logs); 4-7 d34074f1d twice: `4.99` / `6.66`, drawImageCalls 57 / 91; base b9b8e3103 twice, same command: `4.99` / `6.66`, calls 57 / 102. (e79aaf806 read 6.67: its join box began 12 units above the old top; d34074f1d starts it at the old top.) PERF47's 4-7 6.09 / 6.57 was a 1-spot start run, not comparable | logs/dc-4-42-head.txt, logs/dc-4-7-head-run{1,2}.txt, logs/dc-4-7-base-b9b8e3103{,-run2}.txt, logs/dc-4-7-head.txt (e79aaf806) |
| (c) inkverify 13 stages | e79aaf806 (d34074f1d adds only drawJoin, a piece over the ground, not its squares): `TOTAL upright: squares read 8500, null boxes 1930, cut 0, paint outside a box or left undrawn 0` EXIT 0; `TOTAL sideways: squares read 12937, null boxes 3090, cut 0, paint outside a box or left undrawn 0` EXIT 0 (4-42, 4-7, 4-5, 4-6, 1-1, 1-4, 2-6, 3-3, 3-1, 4-1, 7-3, 8-4, 4-9) | logs/inkverify-head-{upright,sideways}.txt |
| (d) tests of every file changed + importers | 7bc5507ad: `# tests 100`, `# pass 100`, `# fail 0` (14 files incl. bankCull, groundInk, groundSeams, pieces, moss) | logs/unit-changed-head.txt |
| (d) tsc / generality / trim table | tsc 7bc5507ad: EXIT 0; generality a698b6446: EXIT 0 / `PASS` EXIT 0 / `groundTrimData.ts matches the sheets` | logs/tsc-head.txt, logs/generality-head.txt |
| (d) lock vs b9b8e3103 | recorded on the base tree: `lock: wrote 3264 builds of 102 stages` EXIT 0; checked on 11aa994dc: `lock: 102/102 stages unchanged` EXIT 0. 11aa994dc -> e79aaf806 changes only despillLip's lip-level gate (groundPaint.ts, drawing) and a test | logs/lock-record-base-b9b8e3103.txt, logs/lock-check-head.txt |
| load | first ground square after __play, 4-7 / 1-1, 3 runs each, base vs head: 3.5-5.8 s both, noise on this machine (drawcheck and lock beside it) | logs/loadtime-base-5301-head-5302.txt |

## Look (stills/, base left, head right, 2x, same moment)
4-7 start and 4-42 basin (x 2350), both shapes; world 1: 1-1 (x 25700), world 2: 2-3 (x 25000), world 3: 3-3 (x 12300), world 8: 8-4,
4-9 (x 9000: its squares were painted at 1.333-1.4815 there; I did not find a wider spot), both shapes; the six 4-7 moss joins
(x 800, 2300, 7700, 12850, 21950, 45950; 4-7 is the only level with moss joins: 24 of them), both shapes; lip-crop-4-7.jpg and
lip-crop-8-4.jpg. The light band, the y 1200 jog line, the end box and the hairline are gone. The 2-3 head still caught the stage card
(page timing, not the ground).

## Open (named, not hidden)
1. The band's darkening at zoom 1 (the lead's 7:05 PM try): its whole rows read 0.063-0.071 short of the soil at zoom 1 (and 2-3 at
   1.48), because shadeLip's strips (~0.5 units) were thinner than a device pixel there and their clips' edges lost part of the darkening.
   CAUSE PROVEN AND FIXED (7bc5507ad): a strip is never under one device pixel tall (from the context's own transform). Now apart
   0.016-0.057 at every stage and zoom (4-7 0.052 / 0.051 / 0.028; 4-42 0.052 / 0.051 / 0.034; 1-1 0.056 / 0.055 / 0.043; 2-3 0.057 /
   0.056 / 0.048; 3-3 0.026 / 0.024 / 0.016). The one RED left: 1-1 zoom 1 edge sharpness 0.51 (it was 0.47): with 1-pixel strips the
   ramp is 4 rows at that zoom; the profile there is flat (rows -14..+11 of the band's bottom: 60.8 to 52.6, the largest one-row change
   1.6), its six-row change ~3.1 just over the toy's 3/255 floor. No visible edge; the floor not moved.
2. The roots under the band now start a few pixels below the band's visible end (their tops lie in the fade); visible at 2x on 4-7.
2. The art's own soil seams in w5, w6, w7, w10 (the toy's 'art' lines, 26-27 of 60): the art laid whole is itself 2-5 px off at its brick
   seam. The art queue (the lead, 5:30 PM).

## Found, not mine
- A faint vertical line in the grey rock under 4-7's first moss run at world x ~800, base and head alike (the moss body's edge / backdrop).
- World 1's soil: a faint vertical column line in the soil (the fills' own edge columns), base and head alike.

## Learned
- Measure a seam against the art's own whole lay, never against zero: slanted cracks move a row-to-row match even inside a tile.
- A "box" on the ground may be another piece's paint: skip one picture in drawImage and look before calling it the art.

Hours and cost: 4:53 PM to 7:06 PM ET, about 2 h 13 m (from GO at 5:07 PM: 1 h 59 m) (session created 4:52 PM, get_session); cost not shown by get_session.
