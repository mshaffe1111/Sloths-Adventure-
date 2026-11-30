# ART-W3CAP (R-165.636): 3-1 beat 3's glowing fungus caps

**EXACT NEXT STEP** (stamp: Mon 11/30 12:39 PM ET): the 3-1 kit merges t-art-w3cap by hash, packs reference/art/hfw3cap/cut/cap{S,M,W}.png into its atlas and draws them on w3-shelf-hops' shelves by the mapping below (a -> capS; b, c -> capS on Normal, capM on Easy; d -> capM on Normal, capW on Easy), each box's bottom at or below the water line or in the dark, then shoots the REAL screen upright and sideways. Nothing is left for ART-W3CAP: the art half is done.

Branch t-art-w3cap, cut from origin/t-eng-w3 0060fbd26: the art, its tools, its catalog rows and the emitted inventory only (the 3-1 kit merges it by hash and wires the caps into w3-shelf-hops).

## What was made
Three glowing grotto caps, painted on Hugging Face (Qwen-Image-Edit-2511 img2img from paste-ups, ART-W3's own pipeline
tools/art/hfnext/run.sh, ref = ART-W3's sheet reference/art/hfnext/starts2/ref-w3.png, whose teal glowing mushrooms set the style).
Each is sized 1:1 to the shelf it stands in for in w3-shelf-hops (the lead 11-30; origin/t-kit-w3a a406a4462 w3.ts:315-330,
Easy's +48 px landing pad types.ts:1026):

| cap | file (cut) | take | footing (world px) | box | stands in for |
|---|---|---|---|---|---|
| capS | cut/capS.png 356x180 (2.5 cut px a unit) | flatS-s23 | 130 (walk y 31, x 15-341) | 142x72, 0.81 Pokey | a (124-134, both settings); b, c on Normal (136-140): stretch 0.95-1.08 |
| capM | cut/capM.png 524x200 | flatM-s23 | 192 (walk y 33, x 23-503) | 210x80, 0.90 Pokey | b, c on Easy (184-188); d on Normal (190-200): stretch 0.96-1.04 |
| capW | cut/capW.png 662x200 | flatW-s37 | 243 (walk y 40, x 27-634) | 265x80, 0.90 Pokey | d on Easy (238-248): stretch 0.98-1.02 |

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
- Reads as a cap he can stand on: YES. A flat lit top line, his feet on it at every cap (stills/hops-normal-upright.jpg, hops-easy-sideways.jpg).
- Glows: YES. Teal cap lit from within, a bright rim along the top, spots, a soft cyan halo; they are the brightest things in the dark frame.
- Belongs in this cave: YES. ART-W3's grotto mushrooms are the style source; same teal-on-dark as 3-1's glowworms.
- Variety: capW is s37, not s23, because flatM and flatW came out near twins at the same seed; the hop row reads as a family, not one cap scaled.
- ROUGH, named: (1) the stalks are short and fade out in the air above the water, not into it: the box is held under 1.0 Pokey (the platform scale cap; 0.9 for the stretch), and w3-shelf-hops' shelves sit 60-80 px above each other, so a stalk cannot reach the water. In 3-1's dark it reads as sinking into the dark (stills); if the lead wants the stalk to meet the water, that is a stalk-extension piece (layer support, no scale cap) the kit draws under each cap. (2) The pale stalk has a soft brighter band just under the gills where the take's painted light core meets my fade: measured smooth (no step in luminance), visible only at 2x zoom. (3) The halo edge is feathered but still slightly irregular on capS (the take's own paint).
- The stills are a scratch mock-up (not the engine): the real-screen check belongs to the 3-1 kit once wired (law 2).

## Gates (this branch, the art only)
- `npx tsx --test src/game/art/*.test.ts`: tests 16, pass 16, fail 0 (on 0060fbd26 before: 16/16; inventory.test's count of cut pieces not packed 226 -> 229 for the 3 new caps, as ART-W3 raised it for its own).
- `node tools/perf/artcheck.mjs`: PASS. Cuts 356x180, 524x200, 662x200 (none near 4096); reference/art/hfw3cap all in: 864 KB.
- cutcap's footing check: `footing 130.0 of 130.0 OK`, `192 ... OK` (191.6-192.4), `242.8 of 243.0 OK`; every round-1 dome FAILs it.
- Not run (art and rows only, no src code changed beside the test's count): tsc, the suite, build, drawcheck, clipcheck. The 3-1 kit runs them when it wires the caps.

## Spend
ONE sandbox 6b0dafb56c5d61fff191b5bc, 12:17:54-12:37 PM ET, ~19.5 min x $2.75/60 = **~$0.89** of the $3 cap, 14 takes. Balance ~$37.0 (from ~$37.9). Logged in reference/art/HF-SPEND.md.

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
