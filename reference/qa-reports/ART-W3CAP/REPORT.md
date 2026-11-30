# ART-W3CAP (R-165.636): 3-1 beat 3's glowing fungus caps

**EXACT NEXT STEP** (stamp: STAMP): NEXTSTEP

Branch t-art-w3cap, cut from origin/t-eng-w3 0060fbd26: the art, its tools, its catalog rows and the emitted inventory only (the 3-1 kit merges it by hash and wires the caps into w3-shelf-hops).

## What was made
Three glowing grotto caps, painted on Hugging Face (Qwen-Image-Edit-2511 img2img from paste-ups, ART-W3's own pipeline
tools/art/hfnext/run.sh, ref = ART-W3's sheet reference/art/hfnext/starts2/ref-w3.png, whose teal glowing mushrooms set the style).
Each is sized 1:1 to the shelf it stands in for in w3-shelf-hops (the lead 11-30; origin/t-kit-w3a a406a4462 w3.ts:315-330,
Easy's +48 px landing pad types.ts:1026):

| cap | file (cut) | take | footing (world px) | box | stands in for |
|---|---|---|---|---|---|
CAPROWS

Footing = the cap's top line, measured on its dark ink outline (not the halo); the measure re-scales until the footing on the CUT is
the width laid within 2% (cutcap.py prints `footing X of Y OK`, and exits 1 with FAIL on a dome). Every box is under 1.0 Pokey tall
(the platform cap), with room for the ~1.08x stretch a 124-140 shelf asks of capS.

Rows: CATALOG-MASTER.csv `w3-cap#capS/capM/capW` (part W3CAP), layer platform, engine_slot `landing/platforms solid fungus_shelf`,
worlds 3 best (a glowing cap over dark water: 3-1 "Follow the glow"), then 8 Twilight Treetops (blue-night glowing pad), then 6 Deep
Mangrove (a pale cap in black swamp water); no-fit reasons for 1, 2, 4, 5, 7, 9, 10. The footing text in each row names its mapping
("STANDS IN FOR ..."). Inventory emitted (w3, w6, w8 change only).

## Rounds (law 0: what did not work)
- Round 1 (spec-w3cap, 5 takes kept in takes/cap*.webp): every take came back a ROUND DOME on a tall stalk. A dome has no top to stand
  on (a 130-unit footing on one needs a ~340-unit cap); cutcap's check FAILs it. Stopped early (capM s37 and capW never ran).
- Round 2 (spec-w3cap2, 9 takes in takes/flat*.webp): flat-topped table-cap starts (starts2.py) + "a flat top, not a dome": all 9
  flat, all 9 pass the footing check. Picks by eye at phone size against the 3-1 look: s23 for each (the tightest, cleanest halo;
  one family).

## Stills (mock-ups, a scratch harness: not the engine)
reference/qa-reports/ART-W3CAP/stills/: hops-normal-upright, hops-easy-upright, hops-normal-sideways, hops-easy-sideways: the caps laid as
w3-shelf-hops lays its shelves (85 across, 70 down), Pokey (idle, 89.1 px) on a cap, World 3's far cave darkened with a light round
him, a stand-in band of dark water, 2 px a world px.

## Polish check
POLISH

## Gates (this branch, the art only)
GATES

## Spend
SPEND

## Learned
- Qwen-Image-Edit turns a "cap" start into a dome whatever the prompt says unless the START is already a flat plate: give the shape in
  the paste-up, and say "a flat top, not a dome" with "dome" in the negative.
- The glow keying (cut.py glow) thins and tints any pale part of a piece within 40 px of the grey (here the stalk): look at a glow cut on
  a DARK ground before trusting it.
- Measure a footing on the ink line, never on alpha, for any piece with a painted halo: the halo is near-opaque right down to the line.
- Proposed rule (level.md / art): a standable piece's footing is checked on the CUT against the width the brick lays (a printed
  "footing X of Y OK" line), not eyeballed.

Lessons applied: D15 (the footing measure was tested on the first take before trusting it: it read the halo, fixed to the ink line, and
it now fails a dome), D40 (the caps replace nothing being rebuilt: they fill a slot that has no art), the art-fit rule (every row tagged
3, 8, 6 with reasons), D68/D134 (pushed and ls-remote checked before the hand-over).
