# ART-W3CAP-c (R-165.636 pass 3 + R-165.663): capW, stalks to any surface, and the 3-1 TRUNK TOP

**EXACT NEXT STEP** (stamp: Wed 12/2 9:53 AM ET): the art is done; nothing is left for ART-W3CAP. The 3-1 kit merges t-art-w3cap by hash and
(1) draws each cap on its w3-shelf-hops shelf with its stalk under it as a 3-SLICE piece down to whatever surface is below (head, the
tile repeated, the foot on the surface; a drop shorter than head + foot draws head and foot squashed to the drop: the rule is in each
stalk's catalog row and in tools/art/hfw3cap/stills.py); (2) draws w3-trunktop#topA at the TOP of every tree_climb that goes DOWN through
a floor (gen2/tower.ts stopVines), its floor line on the floor top and its trunk centre on the climb's x, over the floor and under
Pokey; (3) shoots the REAL screen upright and sideways, on a fresh save, before and under the glowworm sky. The lead decides the open
point below (the trunk top is dim in the darkest part of the tower).

Branch t-art-w3cap: art, tools, catalog rows, emitted inventory, the inventory test's count. No engine code.

## (A) capW + the stalks
- capW redone from **growW-s11** (spec-w3capc): flat top, organic spots, no dot row, no beam. growW-s41 FAILED cutcap's dome check (cap
  412 wide on a 243 footing, 1.7x) and is not used. cutcap: `footing 243.2 of 243.0 OK`, `cap width 277 of footing 243.0 OK` (1.14x).
  Seen at 2x, the take painted SQUARE DABS on the cap face and the glow key left a frayed, grey-flecked halo edge: tools/art/hfw3cap/polish.py
  smooths the face (above the gill line, the ink kept) and gives the halo a blurred alpha and its own alpha-weighted colour. Fixed, not
  left (stills/stalks-ground-sideways.jpg).
- **The stalk, per the lead's ruling** (grows to whatever surface is below, pale, lit at the top, darkening down, no seam):
  tools/art/hfw3cap/stalk3.py rebuilds each `cap*-stalk.png` (capS, capM, capW) as ONE 3-slice piece: head (the take's lit top, eased
  down) | tile (repeats or stretches) | foot (built from the shaft's own texture, darkening to blue-black and flaring 1.22x into the
  surface). The stalk is straightened (capM's lean made a sideways jog at the join in the first mock-up), its hue AND tone matched at
  each join (a luminance-only match left a cream-to-blue band), the painted water cut off (capS's foot carried ripples), and the shaft
  graded to 0.68 of the take (at 1.0 a long stalk was as bright as the cap in the dark). Seam check on every join, every cap:
  `dL 0.0, dwidth 0 px OK` (head|tile, tile|tile, tile|foot). Slices (cut px, 2.5 a world px): capS 116|122|67, capM 203|214|118,
  capW 250|264|145; picks.json carries slices, cx (the stalk centre in the cap box) and dx.

## (B) the trunk top (R-165.663: 'didn't know there was things you had to climb down')
- Paste-ups (tools/art/hfw3trunk/starts.py) built on World 3's OWN kit trunk bark (kits/w3.webp, w3#trunk): a trunk passing through a
  floor slab, continuing below it, with three tops: A snapped and hollow, B a hollow ring with roots, C split in two.
- Takes: topA s11, topB s11 + s23, topC s11 (reference/art/hfw3trunk/takes/). All three concepts came back reading 'this goes down': the
  model painted a lit hole round the trunk and the trunk carrying on down into a dark pit under the floor. topB s23 barely rises above
  the floor (not cut).
- Cut (tools/art/hfw3trunk/cuttop.py): the trunk at the floor = 44 world px (the climb trunk draws ~40), above the floor keyed from the
  grey, under it only an oval hole rim and the trunk's own columns fading; bark colour matched to the kit trunk's mean (KIT=). Rises:
  topA 56 world px (0.63 Pokey), topB 60 (0.67), topC 52 (0.59): he stands BESIDE it (stills); none is a platform (jagged / hollow tops).
- **Pick: topA.** Its black hollow and jagged top say 'broken trunk, a hole going down' and cannot be read as a step. topB pops most in the
  dark (its rim glows) but its dark slit reads as a DOOR into a stump and its ring top as something to hop onto; topC is clean (two mossy
  points) and kept as a variant for variety across a route's 2-8 climb-downs.
- Rows: CATALOG-MASTER `w3-trunktop#topA/topB/topC` (part W3TRUNK): layer decor near, float_class grounded, footing = lay the floor line on
  the floor top at the climb's x, scale 0.74-0.83 Pokey drawn box (scale_ok y), world fit 3 best (the down tower), then 6 Deep Mangrove,
  then 1 home forest (bark matches; rim re-tinted warm) / 8 for topB; no-fit reasons for 2, 4, 5, 7, 9, 10.

## Stills (mock-ups, a scratch harness: not the engine), reference/qa-reports/ART-W3CAP/stills/
- stalks-ground-sideways.jpg, stalks-ground-upright.jpg: capS, capM, capW with stalks grown to a cave FLOOR (head + tiles + foot; short
  drops squashed); hops-*.jpg re-shot: the stalks down to WATER.
- trunktop-dark-sideways/upright.jpg (the dark tower, before the glowworm sky) and trunktop-sky-sideways/upright.jpg (under it): left,
  today's flush trunk top; right, topA; Pokey beside it; the kit trunk going on down to the storey below.
- topB-/topC-trunktop-dark-sideways.jpg, trunktop-ABC-dark-phone.jpg (the three side by side at phone size).

## Polish check
- Caps stand-on read: YES, capW's top is flat and lit; footing checked on the cut (stills/stalks-ground-sideways.jpg, Pokey on capM).
- capW face and halo: FIXED (square dabs smoothed, halo edge smooth, no grey flecks) (stalks-ground-sideways.jpg, right cap).
- Stalks reach the surface with no seam: YES, water (hops-*.jpg) and ground (stalks-ground-*.jpg); measured dL 0.0 at every join.
- Stalk light: lit under the cap, darkening steadily, dimmer than the cap: YES (stalks-ground-sideways.jpg).
- Trunk top reads 'goes down', not a platform: YES at the size he meets it (trunktop-dark-sideways.jpg right vs the flush top left).
- **ROUGH, named:** (1) in the DARKEST part of the tower all three trunk tops are dim (trunktop-ABC-dark-phone.jpg); the lit hole rim is
  the main cue, and it is small. The fix is not more paint: either the kit lays the trunk top inside the light Pokey carries, or a
  code-drawn soft teal glow at the hole (a small touch, STAGE-RULES §4). Lead's call. (2) topA's bark, matched to the kit's mean, is a
  little greyer and less mossy than the kit trunk beside it (trunktop-sky-sideways.jpg). (3) capW is a deeper cap than capS/capM (big
  gills): it reads as the big one of the family, not a twin. (4) The stills are a scratch mock-up; the real-screen check is the kit's.

## Gates (this branch: art, rows, the inventory test's count; no game code)
- `npx tsx --test src/game/art/*.test.ts`: 16/16 after the push (the count 231 -> 235: the capW stalk, topA, topB, topC).
- `node tools/perf/artcheck.mjs`: PASS.
- tsc: NOT RUN here: this container has no node_modules (`Cannot find type definition file for 'vite/client'`); no .ts changed but one
  test string. Build, drawcheck, clipcheck: not run (no game code); the kit runs them when it wires the pieces.
- knowncheck PASS; generalitycheck PASS; roadmapcheck and timecheck could not run (this clone is shallow; both need full history). I
  touched no roadmap, STATE or handoff line; the one stamp in this REPORT is from `date`.

## Spend
ONE sandbox 6b102d60219d723235d43bb9, ~9:38-9:51:47 AM ET, ~14 min, **~$0.64** of the $4 cap, 6 takes. Balance ~$35.6. Terminated
(by `date`). Logged in reference/art/HF-SPEND.md.

## Learned
- A stalk (or any column) that must reach any depth is a 3-slice piece: straighten it, match HUE and tone at each join (luminance alone
  leaves a colour band), wrap the tile, and build the foot from the tile's own texture; print a seam check per join.
- Judge a glow cut at 2x on a dark ground before trusting it: capW's square dabs and grey-flecked halo were invisible at 1x on grey.
- Paste-ups built from the world's own kit art (here the kit trunk) bring the take close; still match the bark colour to the kit after.
- A piece cut out of a take that paints a whole floor: keep only an oval rim and the piece's own columns under the floor line, or the
  floor slab comes along as a bar with hard ends.
- Proposed rule (level.md / art): every down-climb's top carries a visible 'goes down' marker (a trunk-top piece), checked on a still in
  the dark part of the level, never flush with the floor.

Lessons applied: D173 (stills say MOCK-UP; the real-screen proof is the kit's from a built page), D40 (the trunk top fills a slot with no
art; the stalks were being replaced, so their rebuild is this job, not a patch), D68/D134 (pushed and ls-remote checked before the
hand-over), D128/D158 (every time from `date`; one stamp corrected), the art-fit rule (every row tagged with worlds and reasons).

---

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
