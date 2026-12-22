# ENG-47B report: 4-7 "Off the Edge"'s pieces, finished with their art

## OPEN, stopped at 12-19 2:59 PM ET (from date; the lead's 12-19 3:20 PM line): 4-42's drawcheck, upright, still over its limit
- **Where it stands**: drawcheck on the 5 toys at 0a555ae47: 9 of 10 pass; 4-42 upright drawImageScreens **7.99 > 7.5** at x 2350
  (spots 1 and 2, the basin under the side fall; was 8.29, and 8.29 on a2dae1286 too: ENG-47A's toy). 4-42 sideways 7.22 (was 7.46-7.49).
  logs/final-0a555ae47/drawcheck-toys-0a555ae47.txt.
- **Done (0a555ae47, w4FallsArt.ts drawFallBodies)**: a fall's body tiles were laid whole from above the box's top to past its foot and
  the clip cut the rest away unseen, but drawcheck counts (and the screen fills) every drawImage's area inside the canvas, clip or not:
  each tile is now cropped to the box before it is drawn. The picture is the same (stills/spot-4-42/, before 99e3ca85d / after, both
  shapes; only the water's phase differs). fallsCrop.test GREEN `# tests 1 # pass 1`, RED on 99e3ca85d (`72 tile parts outside their
  box`). Moss tests 9/9 files green, w4FallsSeam 5/5, fallsToy 5/5, waterfalls 5/5, tsc EXIT 0, lock `102/102 stages unchanged`.
- **The cause of the rest (0.49 screens)**: at x 2350 upright the view is the basin under a fall that fills most of it, and every
  layer behind and over the fall is drawn in full: per frame averaged over all four spots (the two at x 2350 carry about twice that),
  the backdrop (scenery.ts drawFitted 1.58 + its foot 0.69), the vignette 1.00, the ground chunks 0.91, mistDrift 0.69, the fall's
  bodies 0.61 (after the crop), the updraft's glow column and wisps (w4Grit.ts drawSoftColumn, w4Play.ts drawUpdraft) 0.35, lanePool
  0.28, the falls' lips and foot (w4FallsArt.ts blit) ~0.4. None of it is plainly unseen: the falls are see-through by design.
- **Next step (a new engine lane)**: measure per call site AT x 2350 (drawcheck averages sites over all spots; the harness keeps only
  per-frame totals per spot: add per-spot site areas to tools/perf/instrument.js, or play only that spot), then cut what the fall's
  body covers: (1) the updraft glow's sprite is faded at its sides and ends, so its rectangle fills far more than it shows: draw it as
  a narrower core plus the faded strips only where they are in view, or bake it at its drawn size; (2) the backdrop layers behind the
  fall's opaque middle (if its middle is opaque at alpha 1, a clip-free skip of the backdrop rows it covers); (3) the falls' foot and
  lip pieces cropped to the box as the bodies now are. The 4-7 level will lay that spray and a longer curtain: its own drawcheck needs it.


Lane ENG-47B, branch t-eng-47b (taken over from ENG-47A's t-eng-47a a2dae1286). Brief: reference/handoffs/briefs-1219/eng-47b.txt on
ccr-30301e37-pzupmq. Started 11:46 AM ET (from `TZ=America/New_York date`). Every count below is CHECKED by me unless it says REPORTED,
copied from the log named beside it (logs/ beside this file). Final head: 0a555ae47 (b61858ba7's code, the second rock take, + mossSlide.test's layer line 99e3ca85d + the falls' tile crop
0a555ae47). 4-7's pieces FROZEN at b61858ba7 for DIRECT-47 on the lead's word; 0a555ae47's crop for the lead to name. The 4-7 stills set (stills/compare, stills/head) is at 668e6d207; 5ed3261ad after it touches only a shelf under a
piece that paints its own floor (none on the 4-7 toys).

## Step 1: the base (t-eng-47a + release-0.10.15 60e9d8e5a, one merge commit eeb928d7c)
- 34 conflicts. 25 in files ENG-47A never touched (5008aae64..a2dae1286): the release's copy taken whole, each read (the release's copy
  is the later one: 5008's lines replaced or moved). 9 in ENG-47A's files: the release's copy, then ENG-47A's own diff applied 3-way;
  4 clean, 5 by hand (pieces/index.ts, direct/lay.ts, levelCheck.ts, realReach.ts, engine.ts: each the release's lines + 47A's moss
  lines). Every one listed in eeb928d7c's message. tsc EXIT 0.
- One red the merge made (not inherited: 4-41 does not exist on 60e9d8e5a): slideBots 539/540, 4-41 middle Easy seed 1 hits 1. Cause,
  traced frame by frame: the release's taughtBefore (ENG-46A) gives a bot the leaf from the start; firsttimer.ts overDeep read only
  platforms, so over the moss's run-up he was "over a drop", flicked for the leaf, the flick was spent as his double, and the rock caught
  him. Fix a39ec3e28: overDeep counts a moss run's surface under him as ground (tools/inspect/firsttimer.ts overDeep). slideBots.test.ts
  now counts hearts as the tool does.

## Step 2: what changed (file:line at the code head)
- `src/assets/w4-47/` the six paintings as the lead cut them (f0808be86), byte for byte. `reference/art/CATALOG-MASTER.csv` rows
  w4-47#crust, moss-top, moss-dip, moss-lip, pk-slide, pk-surprised (+ the gorge face's row names the moss body), `--emit` into
  src/game/art/inventory/w4.json and cast.json.
- `src/game/mossArt.ts` (new): the loader, each picture's world size (its file at 2x), where each meets the surface (MOSS_ART_FIT, read
  from the pictures' own alpha), the soft edges baked ONCE as a picture loads (MOSS_SOFT: foot and inner sides fade into the rock under
  them), drawSlidePokey (a slide cell, contact point on the surface, turned to the slope, mirrored for facing).
- `src/game/pieces/mossPiece.ts`: the stand-in (flat fill, two-tone band, MOSS_LOOK) DELETED. Now: drawBody (the rock under each run is
  World 4's cliff rock, 4-1's gorge face, in 128 px columns from each column's own surface down; a lip end's rock breaks off in an
  undercut edge, breakFace); drawCrust (the crust in slices, each sheared to the run's slope across it, its repeat read from the run's
  own x); mossDecor (a dip on each rest pool and in each valley, the valley's two halves sheared to its sides; a top on each crest that
  tips into a steeper fall, tip on the crest; a lip at each lip end, corner on the end, mirrored at a left end); drawHero + slideCell
  (his frame: surprised his first 1.1 s, lean on a rise, wobble a moment each beat at speed, slide, flung off a lip; on his feet, the
  standard hero, stopped or walking on level moss).
- `src/game/stagePiece.types.ts` StagePiece.drawHero, `src/game/pieces/index.ts` piecesDrawHero, `src/game/engine.ts` the hero draw asks
  the pieces after a kit's poses (no stage id: any piece may draw him in its own pose).
- `src/game/types.ts` PlayerState.flung; `src/game/engine.ts` mossFrame sets it on a lip's throw; cleared on landing, a hold, the leaf,
  a double jump, groundJump and the valley set-back.
- `src/game/mossArt.test.ts` (new). `tools/inspect/pageSlideBot.mts` (roads and spray moments), `tools/inspect/mossShoot.mjs` (at-lip).
- The lead's send-backs (12:27 and 1:47 PM): the crust baked 15% darker once at load (mossArt.ts CRUST_DARKEN); the rock tiled from each
  run's own origin (rockOrigin; mirroring every other tile was tried and dropped: mirror axes) and taken in turn from ROCK_TAKES (one take
  today: the plug-in point for the lead's second take); where a floor meets a run's ground end the moss's rock is feathered 72 px over
  the floor's end (mossJoins, drawJoin, 'world' layer).
- `src/game/lipShelf.ts` (own commits 3b931d6ee, 5ed3261ad; the lead's send-back 3: "a floor must read solid"): a World 4 thin shelf's
  soil body opaque to its foot (BODY_EDGE 4 px soft) with its underside shaded (FOOT_SHADE), where it faded out over its lower half
  (BODY_FADE 30 of BODY_DEPTH 62) and read see-through over the mist; a shelf over a piece that paints its own floor is drawn lip only
  (`PieceKind.paintsUnder` in stagePiece.types.ts, marked `Platform.lipOnly` as pieces start in pieces/index.ts; the rest nook names
  its roof, pieces/nookPiece.ts). `tools/inspect/shelfShoot.mjs` (new): each listed shelf stood on and shot, both shapes.

## The proof table
Logs: logs/ (step 1: logs/ and logs/a39ec3e28/; step 2: logs/step2/, logs/gaps/, logs/prof/, logs/stills-runs/).

| Bar item | Counts line | Log |
|---|---|---|
| tsc | `tsc EXIT 0` at eeb928d7c, a39ec3e28 and b4c9b156d | inline |
| Step 1: 4-7 toy tests, fresh process a file, at a39ec3e28 | mossSlide `# tests 24 # pass 24 # fail 0`; mossCam 4/4; mossEdge 6/6; mossPipe 4/4; mossRoads 7/7; mossRocks 7/7; mossSpray 4/4; slideBots.test 11/11 | logs/a39ec3e28/ |
| Step 1: the merge's one red, and its fix | eeb928d7c: `slideBots seeds 1-12: 539/540 PASS` (4-41 middle easy s1 hits 1); slideBots.test with hearts counted `# tests 11 # pass 10 # fail 1`; a39ec3e28: `11/11`, `540/540 PASS, valley set-backs 0` | logs/slideBotsTool.txt, slideBots-RED.txt, slideBots-GREEN.txt, slideBotsTool-fix.txt |
| mossArt.test.ts RED before the art (a4d8f6838, the step-1 head) | `# tests 1 # pass 0 # fail 1` (its exports do not exist) | logs/step2/mossArt-RED-a4d8f6838.txt |
| … GREEN at the code head b4c9b156d | `# tests 5 # pass 5 # fail 0`; it caught one fault of mine on the way (an easing bend, 4-40's 27° into 6°, laid as a valley): RED 1 fail, fixed in dcf673d14 | logs/step2/mossArt.txt |
| 4-7 toy tests at b4c9b156d, fresh process a file | mossSlide 24/24, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSpray 4/4, slideBots.test 11/11 (realReach on every toy, both settings), mossArt 5/5 | logs/step2/*.txt |
| slideBots (every bot, both settings, seeds 1-12), unchanged or better | a2dae1286: 540/540 (REPORTED by ENG-47A; 4-41 alone checked 108/108); e959c676c: `slideBots seeds 1-12: 540/540 PASS, valley set-backs 0` (drawing commits after it run nothing headless) | logs/step2/slideBotsTool-e959c676c.txt |
| Inventory | inventory.test `# pass 10 # fail 0`, catalogMerge `# pass 1 # fail 0` (a23cb036c) | logs/step2/ (from the check run) |
| Generality | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` PASS (dcf673d14) | inline |
| Lock, 16 layouts: recorded on 60e9d8e5a, checked on the head | record `lock: wrote 3264 builds of 102 stages`; check at dcf673d14 `lock: 102/102 stages unchanged` (the step-2 commits after it touch drawing only) | logs/step2/lock-*.txt |
| drawcheck on the 4-7 toys, alone (DRAWCHECK_SCENARIOS=4-95,4-40,4-41,4-42,4-43) | e959c676c: `played 10 of 10 asked`, 9 pass; the 1 breach is 4-42 upright drawImageScreens 8.29 > 7.5 at x 2350, **inherited: a2dae1286 gives the same 8.29 at the same spot** (its sites: scenery drawFitted, the vignette, ground chunks, mist; no moss). 4-42 sideways 7.45 (base 7.46). Others 5.13-6.25 | logs/step2/drawcheck-toys-e959c676c.txt, drawcheck-4-42-a2dae1286.txt |
| … the run before the fix | dcf673d14: 4-42 sideways 7.54 > 7.5 (base 7.46): the rock drew whole 512x1024 tiles under its clip (4-95 sideways: 22.5M px² of drawImage for a 6.1M px² clip). Fixed in e959c676c (columns from the surface down) | logs/step2/drawcheck-toys-dcf673d14.txt |
| Frame gaps, no stills (pageSlideBot STILLS=0, Normal, both shapes), head e959c676c vs base a2dae1286, run alone | 4-40: head 0/0 over 50 ms (max 33/50), base 0/1; 4-41: head 0/1 (max 50), base 0/0; 4-43: head 1/2 (max 67), base 0/0; 4-95: head 0/1 (max 33/67), base 0/0; 4-42: head 16/8 (max 133/50), base 0/3. Control (no moss): 4-1 walk head 0/0 (max 50, median 17/17, p95 33) vs base 1/0 (max 83); 4-3 walk head 0/0, base 0/0 | logs/gaps/head, logs/gaps/base |
| … 4-42 re-run alone, head and base in turn, twice | head 3/1 then 29/20 (max 50 every run); base 0/0 then 15/12 (max 67). The counts swing with the machine (the 4-1 control in the same slow spell: median 33 ms sideways, no moss in it); no gap over 67 ms on either | logs/gaps/rerun42/ |
| mossArt.test at the head 8ee197da0 (with the floor joins test) | `# tests 6 # pass 6 # fail 0` | logs4 (inline) |
| drawcheck on the toys at 8ee197da0 | 9/10; 4-42 upright 8.25 (base 8.29, inherited); 4-42 sideways 7.46 (base 7.46) | logs/step2/drawcheck-toys-8ee197da0.txt |
| drawcheck on the toys at the code head 5ed3261ad | `played 10 of 10 asked`, 9 pass; the 1 breach 4-42 upright drawImageScreens 8.29 at x 2350 = a2dae1286's own 8.29 there (inherited); 4-42 sideways 7.46 (base 7.46); the others 5.20-6.27 | logs/step2/drawcheck-toys-5ed3261ad.txt |
| lipShelf.test: body opaque to its foot | GREEN 3b931d6ee `# tests 2 # pass 2 # fail 0`; RED 83f5978e6 `# pass 1 # fail 1`; the old 30 px fade planted into the fixed painter: `its alpha fades from 32 px under the walk line (to 62)`, caught | logs/step2/lipShelf-*.txt |
| lipShelf.test: lip only over a piece that paints its floor (real engine, 4-6's nook roof; and the bake) | GREEN 5ed3261ad `# tests 3 # pass 3 # fail 0`; plant (body always drawn): `lip only: its body drawn (soil true, shade 1)`, caught | logs/step2/lipShelf-5ed3261ad.txt, lipShelf-PLANT-lipOnly.txt |
| Lock, World 4 stages, after the shelf change (look only) | 3b931d6ee vs the 60e9d8e5a record: `lock: 6/6 stages unchanged` | logs/step2/lock-check-w4-3b931d6ee.txt |
| Every shipped World 4 thin shelf over open air, before/after | 4-1 1, 4-2 24, 4-3 10, 4-4 0, 4-5 1, 4-6 7 (Normal; Easy the same): list stills/shelves/shelves-normal.json; 86 stills a build, both shapes: stills/shelves/<stage>-<shape>.jpg, pairs pair-*.jpg, the nook nook-4-6-x10860-*.jpg | logs/step2/shelf-before.txt, shelf-after.txt |
| Whole unit suite (CLAUDE.md's list) at b4c9b156d, PARTIAL (stopped by me at 1:47 PM to free the CPU for the send-backs) | `ok 1973 not-ok 3`; the 3 inherited, red on 60e9d8e5a too: artUse nestEmpty (`# tests 1 # pass 0`), climbTime (`# tests 5 # pass 4 # fail 1`), directLevel32 (`# tests 22 # pass 21 # fail 1`). The rest of the suite (~3,200 tests) NOT run by me | logs/step2/suite-b4c9b156d-PARTIAL.txt |
| The second rock take (b61858ba7): tests | mossArt `# tests 7 # pass 7 # fail 0` (takes alternate across, never the second beside itself; the file the face's size; its inventory row); lipShelf 3/3; inventory 10/10; artUse only the inherited nestEmpty (the new file counts as drawn) | logs/step2/*-b61858ba7.txt |
| … drawcheck on the toys | `played 10 of 10 asked`, 9 pass; 4-42 upright 8.29 = base (inherited); every number the same as 5ed3261ad's | logs/step2/drawcheck-toys-b61858ba7.txt |
| … lock, 16 layouts, every stage | `lock: 102/102 stages unchanged` | logs/step2/lock-check-b61858ba7.txt |
| … stills: one long run (4-41) before 5ed3261ad / after, both shapes | stills/rock-b2/rockb2-sideways.jpg, -upright.jpg, full-size pair; no straight seam at the 512 px joins that I can find; the blotch repeat gone | stills/rock-b2/ |
| **FINAL, on 99e3ca85d, nothing else running, each file its own process** | mossSlide `# tests 24 # pass 24 # fail 0`; mossCam 4/4; mossEdge 6/6; mossPipe 4/4; mossRoads 7/7; mossRocks 7/7; mossSpray 4/4; slideBots.test 11/11; mossArt 7/7; `tsc EXIT 0`; drawcheck on the toys `played 10 of 10 asked`, 9 pass, the 1 breach 4-42 upright 8.28 (base 8.29, inherited); 4-42 sideways 7.49 this run (7.46 the runs before, base 7.46): under its 7.5 by a hair, the toy's own falls scenery | logs/final-99e3ca85d/ |
| … the red it caught: mossSlide at b61858ba7 | `# tests 24 # pass 23 # fail 1`: its layers test pinned ['back']; the floor join (60eacaf48) adds 'world'. **My miss: I did not re-run mossSlide after 60eacaf48.** Fixed in the test as the rule now is (['back', 'world'] and one join on 4-95), 99e3ca85d | logs/final-99e3ca85d/mossSlide-RED-b61858ba7.txt |
| Every test file that names the later changes (nook, lipShelf, pieces' start, 4-6, gorgeArt, moss): 29 files at 99e3ca85d | `# tests 215 # pass 210 # fail 5`, all 5 inherited, the same tests red on 60e9d8e5a: climbTime 1, realPlay 2 ('nothing past the shrine'), stillSpot 1, w4Runtime 1 (Dot's knot); each file the same counts on both heads | logs/final-99e3ca85d/touched.txt, R2-*.txt, H-*.txt |
| CPU profile, 4-95 Normal upright, one slide (1.0-8.5 s, mossShoot's frameprof) | render total: head b4c9b156d 1358 ms vs base a2dae1286 745 ms (base's profile taken with the other stills lane running beside it). With the rock body off (a throwaway build): 752 ms. With the crust off: 1358. Clip off: 1334. Rock from a decoded canvas: 1470. **The extra ~2.7 ms a rendered frame is the rock body's own paint** (half the screen of painted rock where the stand-in was one flat fill), headless desktop software drawing: not a phone's milliseconds | logs/prof/*.txt |

## Polish check (stills: stills/head/ vs stills/base/, 390x844 and 844x390 at 2x, Normal and Easy, every toy)
Comparison sheets, base above head, every moment: stills/compare/<toy>-<setting>-<shape>.jpg (20 sheets, head 668e6d207); the raw
Normal stills in stills/head/ (668e6d207) and stills/base/; the send-backs' picks in stills/sendbacks/. Every still LOOKED at by me.
- **The crust**: 15% darker than painted (the lead's pick between the two in stills/sendbacks/crust-pick-*.jpg); its hue kept so the
  slide reads from far.
- **4-40's flower shelf** reads solid (it was the release's shelf painter fading its body over the mist, fixed in lipShelf.ts above).
- **The slope reads as wet moss on rock**: the painted crust follows every slope, valley and crest with no seam between slices; its
  drips hang straight (sheared, not turned). The rock under it is World 4's cliff rock (4-1's gorge face): **it reads; no new paint
  needed for the body** (stills/compare/4-41-normal-sideways.jpg against the base's flat fill).
- **Joints**: the dip's pool on 4-95's rest pool and in its two valleys (the valley's dip bent to its sides, 4-95 mid-slide sideways),
  the top's tipped slab on 4-40's two-roads crest and 4-95's crest, the painted lip with its cut face and drips at 4-95's and 4-42's lip
  ends; under a lip the rock breaks off in an undercut edge (fixed: it was a ruler line down the screen, my first stills).
- **Soft feet** (fixed): my first stills showed the top and dip as boxes pasted on the rock, and the crust's foot as a ruler line; each
  ground piece now fades into the rock under it (MOSS_SOFT, baked once).
- **Pokey**: sliding, turned to the slope (4-95 mid-slide); leaning back on the rise (4-95 at-lip sideways); flung off 4-42's lip over the
  spray; on his feet, standing, on the rest pool (4-95 rest; he sat there in my first stills: fixed). The surprised face shows in his
  first 1.1 s on the moss (mossArt.test; the stills' moments come after it).
- **Rough, named, not fixed by me**:
  1. The rock's repeat: fixed by the lead's second take (gorge-face-b2.webp, 3cf890c2a, re-cut to meet the face at both edges), first,
     second, first... across each run from its own origin (b61858ba7; stills/rock-b2/). The 4-7 compare set is at 668e6d207, before it.
  2. Where a start floor meets the moss: the hard line is gone (feathered 72 px, the lead accepted it); the two rocks still differ in
     tone, read as a different cliff behind (the lead, 1:47 PM).
  3. Upright at full speed the camera (ENG-47A's piece 3) frames a second ahead, so he is small on screen (4-95 mid-slide upright).
     Not mine (frozen piece); the lead may want to see it on the phone.
  4. 4-43's ending (he sails down into the white) is ENG-47A's, unchanged; my hook leaves it alone (he is not flung there).

## Found, not mine
- artUse.test.ts: `W4 src/game/w4PropsData.ts#nestEmpty` unused: red on 60e9d8e5a too (`# tests 1 # pass 0`), the release's (the nests
  left w4Play). Inherited; not touched. logs/step2/artUse-60e9d8e5a.txt.
- drawcheck 4-42 upright drawImageScreens 8.29 > 7.5: the same 8.29 on a2dae1286 (the toy's falls scenery). Inherited.
- pageSlideBot never reaches 4-42's shrine (it does not open the leaf over the basin: its lip rule wants a floor 180 px under him, and the
  basin is shallower; it stands at x 2581) and loses 4 lives at 4-95's lip: both the same on a2dae1286. The headless bots pass both
  (slideBots). With stills captured in the run, the page bot took a heart on 4-41 upright at the head (twice), not at the base; with no
  captures (STILLS=0) 0 hearts on both: a capture's pause lands in its 0.22-0.3 s tap window. A tool limit, not the game.
- 4-40's pale flower shelf came from lipShelf.ts (ENG-SHELF, in release-0.10.15): the step-1 head a4d8f6838 showed it before any art
  (stills/sendbacks/4-40-flower-floor-base-step1-head.jpg). Fixed here on the lead's word (own commits 3b931d6ee, 5ed3261ad).
- Mine, caught and fixed: mossSlide.test's layers line went red with my floor join (60eacaf48) and I did not re-run that file until
  the lead's final set (fixed 99e3ca85d). And db0d2bd26 appended a note with a comma to a catalog row unquoted, splitting it; --emit failed on it; fixed in
  83f5978e6 (the inventory never changed: notes are not emitted). And two message times I typed by hand (the lead caught one 10 min
  ahead): every time since is pasted from `date`.
- tools/art/catalog_master.py has no "add rows" mode: a csv rewrite re-quotes 16 other rows; I inserted the 6 rows as text instead.

## Learned
- A tiled fill under a clip costs the screen the whole tile: drawcheck's drawImageScreens counts what drawImage fills, not what the clip
  shows. Draw only the strip the clip keeps (here: columns from the surface down).
- A painted piece cut straight over another painted rock reads as a box pasted on; bake a soft foot into it once at load.
- After any change to a piece, re-run every test file that names that piece, not only the new one: a layer added for one send-back
  broke an old assertion I had not re-run.

## Hours and cost
Started 11:46 AM ET; DONE sent 2:14 PM ET (2 h 28 m; budget 3 h). Step 1 (merge, the bot fix, its proof) to 11:55 AM; step 2 and the
bar to 12:31 PM's first stills; the lead's send-backs and the lipShelf job 1:24-2:09 PM; the rest the bar's runs. Cost: get_session
shows no cost figure for this session (REPORTED as unknown).
After DONE: the second rock take in (b61858ba7, its proof above) by 2:28 PM ET.
