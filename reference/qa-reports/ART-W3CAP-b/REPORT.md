# ART-W3CAP-b (R-165.636 pass 2): the caps grow from the water. STOPPED EARLY on the lead's STOP (usage limit 93%): PARTIAL

**EXACT NEXT STEP** (stamp: Tue 12/1 10:36 AM ET), after the Wed 2 AM reset, on t-art-w3cap (this hash or later):
1. capW: ONE sandbox (rtx-pro-6000, ostris/aitoolkit, --forward-hf-token), `bash run.sh 26c0494101a480afd23f163ef8fe63448d1cffa5 spec-w3cap3c`
   (growW x seeds 11/41, the flatter prompt that gave growM-s11; if both dome, seeds 5/53 in the same sandbox). Cut:
   `GROW=1 python3 -I tools/art/hfw3cap/cutcap.py reference/art/hfw3cap/takes/growW-sNN.webp capW 243 reference/art/hfw3cap/cut` (both
   checks must print OK: footing, and cap width <= 1.25x). Terminate; log HF-SPEND.
2. `python3 -I tools/art/hfw3cap/catalog.py && python3 tools/art/catalog_master.py --emit`; inventory.test count 231 -> 232
   (src/game/art/inventory.test.ts:97-98, "+ ART-W3CAP-b: the stalks of capS and capM" -> "their 3 stalk pieces"); push FIRST, then
   `git fetch origin t-art-w3cap` and run `npx tsx --test src/game/art/*.test.ts` (its "every row's image exists" test reads the stalk
   files from origin/t-art-w3cap: it fails until they are pushed; see Gates).
3. Stills: `python3 -I tools/art/hfw3cap/stills.py reference/art/hfw3cap/cut reference/qa-reports/ART-W3CAP-b/stills` (all four; the
   Easy ones need capW). Look at them; send '@parent' the Easy sideways.
4. THE LEAD'S RULING NEEDED (found here, step 2 of the brief): **3-1 has no water under w3-shelf-hops.** 3-1 is a down tower; under each
   hop cap is the next tier's branch shelf, 91-432 world px down (median 283; 4 seeds x both settings, 248 shelves,
   reference/qa-reports/ART-W3CAP-b/hopdrops.txt, probe hopdrops.mts run on origin/t-kit-w3a 8bb286369; no water zone on any roll).
   The stalk pieces are cut to the take's painted waterline (capS 129, capM 222 world px) and the stills draw them to a stand-in water.
   Options: (a) the stalk grows to the shelf below and is drawn behind it (stretch to the drop; draw at 1x and cut where the drop is
   shorter, never squash: the stills' rule); (b) the stalk fades into the dark at the drop; (c) 3-1 gets water under the hops (kit).
5. Then R-165.649 (brief step 6) and R-165.646 (step 7), not started.

## What was made (this box)
- **Paste-ups** tools/art/hfw3cap/starts3.py -> reference/art/hfw3cap/starts/grow{S,M,W}.png: each chosen pass-1 take with (1) the
  even dot row painted out (a dot = a short near-white run with teal 16 px above and below it, refilled from the face around it),
  (2) organic spots (seeded, sizes 4-14, uneven spacing, a few flattened on the top), (3) the take's bright stalk replaced by a dim one
  carried 1024 px down, darkening to blue-black.
- **Takes** (Qwen-Image-Edit-2511, ref ref-w3.png): spec-w3cap3 (growS/M/W x 23/37) and spec-w3cap3b (growM x 11/41, "the same outline,
  NOT a dome"). Kept: growS-s23, growM-s11 (flat tops, organic spots, a stalk growing into painted water). The other 6 came back DOMES.
- **cutcap.py GROW=1**: no fade; the stalk graded so its top is at most 0.80 of the cap face's luminance (capS x0.67, capM x0.56: the
  light is the cap's, no beam); the painted water not shipped; a second piece `<cap>-stalk.png` from the cap box's bottom row to the
  waterline, from the same take (the join is the take's own paint). **New check:** cap width <= 1.25x the footing (a dome scaled up
  until its crown is the footing wide passed the old footing check: growM-s23 was a 379-unit cap on a 192 footing). It FAILs
  growM-s23 (379), growW-s23 (506), growM-s41 (436) and passes every flat cap (flatS 136/130, flatM 202/192, flatW 256/243, growS 138/130, growM-s11 202/192).
- **Cuts** (reference/art/hfw3cap/cut/): capS.png 360x200 (footing 129.6 of 130 OK, 0.90 Pokey) + capS-stalk.png 278x323 (129 world px);
  capM.png 524x200 (192.0 of 192 OK) + capM-stalk.png 273x556 (222 world px). **capW.png is still pass 1** (flatW-s37: the dot row, the
  short fading stalk): NOT redone.
- **Rows** (catalog.py): w3-cap#capS-stalk, w3-cap#capM-stalk: layer support, float_class grounded (stands in the water), engine_slot
  decor/support (not solid), worlds 3 best then 8, 6 (reasons), the join offset (dx) and the stretch rule in footing. capS/capM rows
  re-sourced to pass 2. Inventory emitted (w3, w6, w8).

## Stills (mock-ups, the scratch harness, NOT the engine; stand-in water)
reference/qa-reports/ART-W3CAP-b/stills/hops-normal-sideways.jpg and hops-normal-upright.jpg (Normal only: capS + capM; Easy needs capW).

## Polish check
- Mushrooms growing from the water, not saucers: YES on Normal (hops-normal-sideways.jpg): every cap stands on a stalk that reaches the
  water; no light beam under the gills; the stalks are pale and dimmer than the caps.
- Organic spots: YES on capS and capM: uneven sizes and spacing, a few on top; the LED row is gone.
- ROUGH, named: (1) capW is still the pass-1 saucer (Easy's d). (2) The capS stalk is stretched ~2.5x to reach the stand-in water on the
  highest cap; it holds (vertical fibres) but its pale middle is wide: watch it on the real screen. (3) The stalks end at a waterline
  that 3-1 does not have under the hops (step 4). (4) Easy stills not shot.

## Gates (this branch)
- `npx tsx --test src/game/art/*.test.ts` BEFORE the push: `# tests 16 # pass 15 # fail 1`. The one red is "every row's image exists":
  the two new stalk rows point at origin/t-art-w3cap, which did not yet hold the files. AFTER the push and fetch (407b37a8a): `# tests 16 # pass 16 # fail 0`.
- `node tools/perf/artcheck.mjs`: PASS.
- cutcap: capS `footing 129.6 of 130.0 OK`, `cap width 138 of footing 130.0 OK`; capM `footing 192.0 of 192.0 OK`, `cap width 202 of footing 192.0 OK`.
- Not run: tsc, the suite, build, drawcheck, clipcheck (art, rows and tools only).

## Spend
ONE sandbox 6b0ee57254072e8b7174c934, ~10:18-10:35 AM ET, ~17.5 min x $2.75/60 = **~$0.80** of the $2 cap, 8 takes pulled (growW x 11/41
lost at the STOP). Balance ~$36.2. Logged in reference/art/HF-SPEND.md.

## Learned
- Painting the start (dots out, spots in, stalk down) works: Qwen keeps the edited cap and paints organic spots and a stalk into water.
  But on a TALL canvas (768x1152) it domes the wider caps (5 of 6 M/W takes); "the same outline, NOT a dome" + "dome-shaped cap,
  rounded top, parasol" in the negative gave growM-s11 flat. Try it first, or a wider canvas, for any wide cap.
- A footing check alone passes a scaled-up dome: also check the cap's width against the footing (now in cutcap).
- Measure the world before painting to it: 3-1's hops have no water under them (a down tower).
- Proposed rule (art): a grown piece's stalk is drawn at 1x and cut by what is below; stretched only when the drop is longer; never squashed.

Lessons applied: D15 (the new check run on every old and new take before trusting it), D40 (pass 2 replaces pass 1's caps outright; capW
left as is, named), the art-fit rule (stalk rows tagged 3, 8, 6 with reasons), D68/D134 (pushed and ls-remote checked).
