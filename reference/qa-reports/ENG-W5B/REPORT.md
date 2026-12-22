# ENG-W5B: 5-1's other pieces (the polite trolley, the glide-in, hop props, shy orchids, rows, the bloom over water, the painted props)

## For the level builder (read first): each piece, its file, one row of data, its limits, what must never be set
All are rows on a `DirectLayout` beat (`src/game/direct/lay.ts`), run by `src/game/w5Play.ts`, their rules in `src/game/w5Kit.ts`; the
maker THROWS on a fault (the faults function named). Numbers are px over the floor and seconds; never change a piece's numbers per level
(they are the rule; the tests hold them).
- **Polite trolley** (`Beat.trolleys`; `TROLLEY` w5Kit.ts:225; `trolleyFaults` lay.ts:682): `trolleys: [{ x0: 1200, x1: 1800, floor: 900, home: 'right' }]`
  (x0..x1 = its body's travel; `home` defaults to the end away from the spawn; `start`, `id` optional). Limits: stretch >= 288; hard bark
  >= 180 beyond EACH end; 110 clear over its 57 tray; 55 px/s; reach 120; far-end offer 300; hold 60 for up to 10 s; parked 4 s. Never:
  soft ground or a gap on the stretch or its bark; a flag on its stretch; its home on the spawn's side or outside the world; two trolleys
  on one stretch; anything over its top within 110.
- **Hop props** (`Beat.props`; `HOP_PROP` w5Kit.ts:444, `propSpan` :458; `propFaults` lay.ts:717): `props: [{ kind: 'pot', x: 520, floor: 900 }]`
  (`kind` pot | cup | rug; x = its middle; `flip: true` mirrors it). Tops 32.7 (pot), 29.5 (cup), 30.9 (rug, SOFT: stopped on it he
  sits); solid only over its measured span. Never: taller than 70 (HOP_PROP_MAX); off one floor (over a gap or an edge); inside another
  piece or prop; within a stump's reach (46 px plus half the prop); in a trolley's stretch (+-42.2); a rug where he must stop and stay free.
- **Soft beds** (`Beat.softBeds`; `SOFT_BED`/`softBedOf` w5Kit.ts:468/:473; checked by `propFaults`): `softBeds: [{ kind: 'mossBed', x: 2650, floor: 900, take: 'B' }]`
  (`kind` bolster | mossBed; `take` A or B, default by x). Bolster 280 wide, moss bed 221.6 / 240; SOFT (he sits when stopped). Never: off
  one floor, inside another piece; the flat cushion (A1, not painted yet).
- **Shy orchids** (`Beat.shyOrchids`; `SHY` w5Kit.ts:975): `shyOrchids: [{ x: 860, floor: 900 }]`. Close within 140 ahead, open 220
  behind, 0.5 s / 0.9 s, 72 tall, drawn BEHIND him. Dressing only. Never: without a floor under it (throws); used as a floor or a cost.
- **Carvings** (`Beat.carvings`; meecaLines.ts `MEECA_WARNINGS`; `CARVING_HIGH` w5Kit.ts:1078): `carvings: [{ x: 640, floor: 900, warn: 'sit' }]`
  (`warn` = a MEECA_WARNINGS id; the letters are the ones the player cut, read as the stage starts). The trunk is 128x470. Never: an
  unknown `warn` id (throws); where its top letters sit under the HUD band sideways (Found 2).
- **Set table with its card** (`Beat.tables`): `tables: [{ x: 1120, floor: 900, card: 'For the traveller.' }]`. Its card says the line when
  he comes near.
- **Bounce bloom** (`Beat.blooms`; `BLOOM_W` 70 lay.ts:571; `bloomFaults`, `BLOOM_FLAG` 700 lay.ts:745): `blooms: [{ x: 1090, y: 930 }]`
  (x = its middle, y = its top; `w` optional). Over water, Dot says `W5_TEACH.bloom` as the first one comes into view; the bots cross it
  (`BLOOM_SKILL`). Never: over water with neither a teaching pool (`softWater: [{ x0: 900, x1: 1280, back: { x: 820, floor: 900 } }]`)
  under it nor a flag within 700 px before it (throws). 5-1's first is over a teaching pool (the lead's ruling).
- **Firefly** (`Beat.firefly`; `FIREFLY` w5Kit.ts:1083): `firefly: { x: 260 }`. Flicker's one pass at the view's left edge (4.5 s) the first
  time he reaches x. Never: a second one in a level (throws).
- **Glide-in arrival** (`DirectLayout.arrive`; `ARRIVE` lay.ts:569 {x 40, up 320, clear 900}; `arriveFaults`): `arrive: 'glide'`. He glides
  in from 320 over his landing at x 40, at the start and on a restart only, never at a flag. Never: no single floor from the left edge to
  940; anything on its screen (a platform, a creature, a zone); the spawn off that floor; no room overhead (all throw).

## OWED
**Art still owed (the lead's; nothing code-drawn stands for a look):**
1. **A painted hedge mouth** for a trolley's home: stand-in two painted ferns (`fern`, 110 and 96 wide) in front of the parked trolley, its
   top showing over them (the lead: "parked behind the ferns" reads as a stand-in).
2. **A pink half-closed orchid** frame: the painted `orchidHalf` is white-grey beside the pink `orchidOpen`, so the shy orchids cross-fade
   open over closed (the closed bloom whole underneath, never see-through) and the half frame is not drawn.
3. **Dot's wing to her pouch** (job 5e): Dot has NO painted frame for it (her poses: hover, perch, yelp, flinch, dizzy, cheer, puzzled,
   sad, gasp, sleep; `dotSprite.ts:18`; storyMemories.ts plays that moment as `D:sad`). Nothing built.
4. **The flat cushion (A1)**: not in w5-props2 (the next paint batch); rows use the bolster or the moss bed (the lead's ruling).
5. **Still owed from ENG-W5A**, unchanged here: Pokey's sleepy / sit frames (the silk wrap is W5A's stand-in; nothing here draws, sizes or
   depends on the wrap, so the painted frames drop in). W5A's owed soft ground and bare stump are now painted (job 7: the moss beds and
   bolsters as soft beds; the bare stumps stumpA/stumpB on every stand-to-find stump).
**Words:** `W5_TEACH.bloom` "A bouncy bloom. Hop on it and it tosses you over." is the lead's STAND-IN until the final words come.
**For the level builder:** 5-1's final words are in reference/design/v2/w5-words-51.md on claude/practical-hopper-ddpvwh; its w5.bloom
and w5.trolley lines replace the two stand-ins (`W5_TEACH.bloom`, `W5_TEACH.trolley`). The LEVEL lane puts them in, with the tests that
hold them (the lead, 12-21); not done here, not on this head. Lay a carving where the HUD band is clear in landscape (Found 2). The
props' spans are ruled (the lead, 12-21, on its own overlap stills): no more changes to the pieces.
**Not wired from the sheet:** the wheel (dropped by the lead; its pixels stay in w5-props2.webp so no rect moves; not in the data file).

**STATE:** jobs 1-7 built, tested, pushed on t-eng-w5base, and the lead's three faults from playing 5-83 (12-21) fixed: the seat at the
cushion's painted top, the far-end offer, and the hold at the seat; plus each hop prop solid only over its measured span (found in my own
props stills; its tall sides grown back by the lead's ruling).
**Final code head db9332a54**; later commits hold only stills, logs and this REPORT. Every bar line below is at that head. Runs on
b024845e5, 2fac30b10, e9baf98dc, 71a480c7b and 7558a0a81 were stopped when the code moved under them; none is quoted as the bar (the
7558a0a81 lock had finished, 102/102 unchanged, kept as a cross-check: logs/lock-diff-06fc22e0a-vs-7558a0a81.txt).
**EXACT NEXT STEP:** none from me. Owed by the bar: the 402 touched test files listed in logs/touched-unreached-db9332a54.txt (`npx tsx --test --test-concurrency=3 $(grep -v '^#' reference/qa-reports/ENG-W5B/logs/touched-unreached-db9332a54.txt)`), run when the level's base is joined (the lead). To play the toys (DEV build): `npm install --no-audit --no-fund --legacy-peer-deps && git checkout
package-lock.json && npx vite`, then `http://localhost:5173/?fixture=trolley` (5-83), `glide` (5-84), `props` (5-85, with the soft beds),
`orchids` (5-86), `rows` (5-87), `pond` (5-88), `pool` (5-89), or `window.__play('5-83')` etc. in the console; W5A's stumps are 5-82
(`?fixture=stumps`).

## What changed (file:line at db9332a54)
- **The polite tea trolley** (job 1; the lead's rulings 12-21: A, ITS HOME; job 7: the painted cart). `w5Kit.ts:225` `TROLLEY`, its sizes
  from the art (`w5Props2Data.ts`, from reference/art/w5-props2/rects.json): body 91.2 wide, its TRAY (the top he rides) 57 over the floor,
  drawn 91.2x72; the seat 42.2 wide, its top **28** over the floor (44 from the frame's top: the cushion's painted top, MEASURED; the art
  lane's 36.4 was empty air and he floated ~10 px over the cushion, the lead playing 5-83), a soft STEP he hops onto over the lip's 26 px
  hoist, 19.6 out past the cart's end and 22.6 in under the tray's end; on the seat, standing or sat, he is DRAWN `seatSink` 3 px into
  the cushion (`w5Kit.ts:251`; `W5Play.drawSink` `w5Play.ts:316`, added to his drawing's shift `engine.ts:9741`, never his body), with
  no silk splat (`w5Look.ts:971` `splat`, `w5Play.ts:826`) and no ground shadow (`types.ts:122` `Player.noShadow`, set `w5Play.ts:413`,
  read `engine.ts:9774` and `heroSprite.ts:345`/`:409`); 55 px/s; reach 120; seatRoom 4; 0.35/3.0/0.35 s; 0.6 s at a turn; parked 4 s; min
  stretch 288; bark 180 at each end; headroom 110. `stepTrolley` `w5Kit.ts:354` (pure: toward him it stops within reach and offers its
  seat on his side, never onto him (`w5Kit.ts:368`: with no room for the seat it holds, folded); **at its FAR end, before it turns and
  while it pauses there, he on its floor ahead of it within `farOffer` 300 px: it offers there** (`w5Kit.ts:254`, `:380`; the lead waited
  40 px outside its reach and it left); **offered, it HOLDS while he stands on its floor within `hold` 60 px of the seat's open side (its
  3.0 s does not count), up to `cap` 10 s from the offer** (`w5Kit.ts:258`/`:261`, `:373`, `:404`; the lead walked up and thought, and it
  folded away under his nose); stays while he is on its seat or held in it; holds still while he is over it; folds and rolls HOME; never
  comes out while he is within reach of its mouth; carries a rider, never home with one). `trolleySeat` `w5Kit.ts:348`. `lay.ts:304` `Beat.trolleys`, the body and the seat (a soft block to the bed) as
  platforms, `trolleyFaults` `lay.ts:682`. `w5Play.ts:234` `placeTrolleys` (with the seat out the solid body starts 22.6 in from that end),
  the step (carry; sounds `sound.playLog` as it rolls, the puzzle `ring` chime as the seat folds out), `drawTrolley` `w5Play.ts:662` (the
  painted folded cart, its seat end LEADING its travel; the offer frame on the seat's side), the home ferns, `insideSolid` `w5Play.ts:704`
  (a pop never sets him down onto or into the cart). Lesson `W5_TEACH.trolley` verbatim; `w5Lines.ts`, `dotTips.ts` 'w5.trolley'.
  Bot `firsttimer.ts` `TROLLEY_SKILL.wait` (even seeds wait on the bark till it is home; every bot already hops it). Toy 5-83.
- **The glide-in** (job 2). `lay.ts` `ARRIVE` {x 40, up 320, clear 900}, `arriveLand`, `arriveFaults`, `DirectLayout.arrive`;
  `stageGenerator.ts` `GeneratedStage.arrive`; `engine.ts` `startArrive` / `stepArrive` / `frameArrive` (start or restart only, never a
  flag; held gliding at the leaf's 125 px/s down, drifting at GUST.force 120 px/s, till his first touch or his landing; lessons, stage
  hints and World 5 tips held till then; the camera holds the landing), the gust lane's look drawn WITHOUT its arrow (`zones.ts:60`
  `Zone.arrow`, `zoneArt.ts:261`). Toy 5-84.
- **Hop props** (job 3; job 7 sizes from the art; tops and spans MEASURED 12-21). `w5Kit.ts:444` `HOP_PROP` (pot top 32.7 over the
  floor, cup 29.5, both hard, drawn 1 into the ground; rolled rug 30.9 (drawn sunk 3), SOFT). Each is solid only over its measured SPAN
  (`w5Props2Data.ts` `standTop` and `stand`; `propSpan` `w5Kit.ts:458`, mirrored when flipped, the rug's take by its x `propPiece` `:455`;
  laid `lay.ts:1107`): where the painting is within 3 px of its top under his feet, past which it falls away to a LOW flat end (the
  pot's spilled soil, the cup's saucer, a rug's flat fringe); on a TALL side (the pot's round base, a rug's rolled end, over 12 px) the
  solid runs to that end (the lead's ruling on the walked-up stills, `pics-overlap/`): pot [0, 39], cup [13, 41.3], rug A [8, 91], rug B
  [11, 84]. The old full-width solids at the frames' tops floated him up to +7 (the pot's soil), +15 (the cup's saucer), +22 / +12 (the
  rugs' ends); walking up he now stands over the soil (23 px), the saucer (13) and rug B's fringe (11), never through a tall side; `lay.ts` `Beat.props` (blocks to the bed), `propFaults` `lay.ts:717`. Bots hop them with no
  skill. Toy 5-85.
- **Soft beds** (job 7). `w5Kit.ts:438` `SOFT_BED` / `softBedOf` `:443` (bolster A/B 280 wide, moss bed A/B 221.6/240 wide; his feet at the art's
  walkTopY, drawn sunk 3); `lay.ts:312` `Beat.softBeds` (soft blocks to the bed, checked by propFaults). A moss bed and a bolster on 5-85.
- **Shy orchids** (job 4). `w5Kit.ts` `SHY` {near 140, behind 220, close 0.5 s, open 0.9 s, h 72}, `stepShy`; `lay.ts` `Beat.shyOrchids`;
 `drawShy` `w5Play.ts:648` (from drawBack only, behind him; 72 tall by height, under Pokey). Live timed orchids untouched. Toy 5-86.
- **Rows for what exists** (job 5). `lay.ts` `Beat.carvings` (by warning id; the player's cut letters read from the save as the stage
  starts, `CARVING_HIGH` 110 if cut high; her own words on a fresh save), `Beat.tables` (the card says the row's line), `Beat.blooms` (the
  engine's bouncy platform), `Beat.firefly` (one a level; `FIREFLY`, `fireflyAt`: Flicker's painted glow clip at the view's LEFT edge,
  under the HUD band). Toys 5-87 (firefly, carving, table), 5-88 (a pond that costs a life, its flag before it), 5-89 (the teaching pool).
- **The bloom over water** (job 6; the lead's rulings). `firsttimer.ts` `BLOOM_SKILL` / `bloomPad` (to the lip, a full hop at the cap,
  steered onto it, on to the far bank holding the leaf; only where a bouncy platform has nothing under it but the stage's water: none on
  any live stage, scanned layouts 1-4). `lay.ts` `overWater`, `BLOOM_FLAG` 700, `bloomFaults` (a bloom over water needs a teaching pool
  under it or a flag within 700 px before it). `W5_TEACH.bloom` said as the first bloom over water comes into view.
- **The painted props** (job 7). `src/assets/props/w5-props2.webp` and reference/art/w5-props2/{rects,catalog-rows}.json from
  t-art-w5props 07522467 (the wheel-dropped head; no rect moved from 7d5cbdae7); `w5Props2Data.ts` (12 frames, the wheel left out);
  `w5Art.ts:341` `W5B_PROPS_URL`, `w5bArtReady`, `drawW5b` `w5Art.ts:359` (each piece at its own painted size); preloaded with World 5's
  props sheet (`stagePreload.ts:132`). The bare stumps (W5A's stand-to-find) drawn from stumpA/stumpB at 70 wide, the sparkle on the cut top
  (topY); `STUMP.w/h` 84x76 -> 70x74.6. 12 catalog rows added to reference/art/CATALOG-MASTER.csv and `src/game/art/inventory/w5.json`
  re-emitted by `python3 tools/art/catalog_master.py --emit` (only w5.json changed, +12 rows; the art lane's six footings had no x span:
  set 0..w). Their brick slots ('W5 5-1 ...') match no gen2 brick, so no stage picks them up (the lock: 102/102 unchanged).
- **The lead's returns:** the wiggle card comes down the frame he is set down (`w5Play.ts`, host `clearTipIf` in engine.ts, only if it is
  still that card); the shy orchids behind him always (a code-order check, w5Draw.test.ts).
- Tools: `tools/engine/w5bshoot.mjs` (stills), `tools/engine/w5btoybar.ts` (the toy bar), `tools/engine/lockdiff.mjs` (the lock diff).
- Tests (new): `w5Trolley.test.ts`, `w5TrolleySeat.test.ts`, `trolleyRow.test.ts`, `arriveRow.test.ts`, `propsRow.test.ts`,
  `shyRow.test.ts`, `rowsRow.test.ts`, `bloomRow.test.ts`, `w5Draw.test.ts`. On the base none can load (their kinds, rows and toys do not
  exist there): RED on c1bf8c4de, GREEN on the head.

## The proof (counts lines copied from the logs; each log's first line names it and its hash)
| bar line | result at db9332a54 | log (logs/) |
|---|---|---|
| (a) the toy bar: 5-83..5-89 x every bot (kid, child, middle, adult on both settings; expert on Normal) x seeds 1-12 | `COUNTS runs 756 bad 0`; each toy 108 runs, 108 pass, lives 0, rescues 0, inside 0, sits 0 | toybar-seeds1-12-db9332a54.txt |
| (a) **no bot lands on the trolley's seat unasked, seeds 1-12** (the lead's counted line) | 5-83: 108 runs, **sits 0**, held 0 | the same |
| (a) planted, RED | each piece test carries its plant (listed under "The proofs"); all RED as planted | the test logs |
| (b) the lock: 102 live stages x 16 layouts x both settings, against the base code 06fc22e0a | `COUNTS builds 3264 (head 3264) stages 102 unchanged 102/102 moved 0 stages moved [] parts []` | lock-diff-06fc22e0a-vs-db9332a54.txt, lock-head-db9332a54.txt |
| (c) drawcheck on the toys 5-83..5-89, upright and sideways | `played 14 of 14 asked`, `PASS (712 s)`: every toy upright and sideways passes; the only notes are `shrunkOver2_5x` (ground flora and fx, reported, fail over 32). Per frame (drawImage, averaged over its 4 spots): **the trolley 0.45 upright / 0.75 sideways** (one picture when in view; its home ferns 2 more), **the shy orchids 1.5 / 3.0** (two pictures while one cross-fades), against 36.2 / 52.5 (5-83) and 34.5 / 52.0 (5-86) for the whole frame | drawcheck-toys-db9332a54.txt |
| (d) tsc | `EXIT 0` | tsc-db9332a54.txt |
| (d) generalitycheck | `103 engine files ..., 26 literals, 26 known` `PASS` | generality-db9332a54.txt |
| (d) my area's test files, one per process (the 32 files of the W5 pieces, rows, Dot tips, zones, realPlay, art inventory/artUse) | `# tests 400` `# pass 399` `# fail 1`: the one red is `zones.test.ts` "every ordinary World 3 to 10 stage has its zones" (`4-7: its layout declares no zone`): **open fault on this base, fixed in 0.10.17** (not mine): run alone, RED on base c1bf8c4de, GREEN on main c5c433d56, same name (zones-base-c1bf8c4de.txt, zones-main-c5c433d56.txt); 4-7 unchanged from the base in the lock | mine-db9332a54.txt |
| (d) every test file the change reaches (tools/team/touched.ts c1bf8c4de: 571 files), one per process | **INCOMPLETE.** 169 of the 571 files finished: 1134 top-level tests, `not ok` 0. Then the heavy gen2 bot files held the run (gen2/dark 25+ min), and the worker restart at about 9:13 PM ET ended it (the lead had ruled: stop at 9:30, list the rest). The 402 files not finished are listed by name in touched-unreached-db9332a54.txt; they run when the level's base is joined (the lead). Every file in my own area ran in the row above | touched-full-db9332a54.txt |
| (e) stills, 390x844 and 844x390 at 2x | 70 stills over 9 folders (every toy, the overlap set), `no page errors` on each toy's run | shoot-final-db9332a54.txt |

**The proofs the lead asked for** (all at db9332a54, both settings where it says so):
- Walking into the seat he stops on the bark: `pics-trolley/2b-*` and w5TrolleySeat.test (both settings). The hoist planted at 40 px
  (over the 28 px seat): walking lifts him onto it, RED.
- A full hop from the bark against seat and cart (110.8 px wide, the tray 57 up): a single jump lands ON the tray; a double jump clears
  both (Normal and Easy, w5TrolleySeat.test's printed lines).
- The fold-out never comes onto him: the sweep over every spot on the bark and every moment of its beat finds 0; planted (no room
  check) it does, RED (w5TrolleySeat.test).
- With him SAT the cart does not move (w5Trolley.test: 12 s sat, phase wait and x 1300 every frame); carrying him on its tray (over 200
  px) it stops at its mouth and never goes home with him (w5Trolley.test: x = its home x, phase never 'home').
- The far-end offer: offered at 50, 150 and 280 px on its first arrival; at 400 px it turns; planted, RED at 150 and 280 (w5Trolley.test).
- The hold: against the seat it folds at the 10 s cap; 55 px off it holds; 100 px off it goes after its 3.0 s; stepping back at 4 s it
  goes at 7 s; planted, RED (w5Trolley.test); real engine, both settings: 8 s from the offer still out, past the cap folded.
- The seat at the cushion: seatUp 28; drawn 3 into it standing and sat, 0 on the bark (w5TrolleySeat.test); `pics-trolley/2c-*`, `3-*`.

## The lead's questions, answered
- **Easy and water (CHECKED in code):** water costs a life on Easy as on Normal (`engine.ts` water branch -> `loseLife('water')`; the
  soft-fall comment says it outright). Easy's soft falls are for land only. Water is made gentle by TEACHING (`waterTeach.ts`, hand-built
  and old-generator stages only; a direct level only from its own `softWater` row). No rule puts an Easy flag before a pond (`easyMode.ts`
  leaves a direct level whole). The lead ruled: 5-1's bloom is over a teaching pool; the maker refuses a bloom over water without a pool
  or a near flag.
- **The seat** (at 28 over the floor): walking into it he stops against it on the bark (still `pics-trolley/2b-*`; planted hoist 40
  px: lifted, RED). On it, standing or sat, his feet are in the cushion, nothing under or round them in the air (stills `2c-*`, `3-*`).
  On it W5A's rule is unchanged (still 0.4 s he sits; never a heart). From the seat a short hop lands on the tray; a full one clears the
  whole cart; from the tray a hop clears the far side. **A full single hop from the bark against the seat lands ON the tray (it does not clear seat +
  cart, 110.8 px wide, the tray 57 up); a double jump clears both**, Normal and Easy (w5TrolleySeat.test diagnostics). So "Hop over it" is
  a hop on and a hop off, or a double jump. The seat never folds out onto him (with no room it holds folded; planted: it does, RED). Sat on
  its seat the cart does not move (w5Trolley.test: x unchanged every frame he is held).
- **The wrap:** nothing built here sizes or depends on the silk wrap. On a trolley seat its pale splat under his feet is not drawn
  (`drawSilkOnPokey` is shared code, but the caller can tell: a `splat` flag); the wrap itself still draws, as W5A's stand-in.
- **The patient wait:** he waits 50, 150 or 280 px past its far end: offered on its first arrival, then it goes home and the lane is
  clear; at 400 px it turns as before; planted `farOffer` out: RED at 150 and 280; he walks up while it pauses at the far end: offered
  (w5Trolley.test).
- **The other tops** (the lead: a table, nothing off by more than 3 px), game px, + = he floats over the paint (logs/tops.txt):
  at each piece's middle, before -> after: seat +8.3 -> +0.7, pot +4.0 -> +1.0, cup +6.3 -> +1.8, rug A +7.0 -> +1.0, rug
  B +4.9 -> -1.1; beds +1.0 to +2.7 (unchanged); stumps -1.0 (he stands by them). Then over EVERY spot his middle can stand (the highest
  paint under his feet): props over their spans pot -2.0..+5.7, cup -3.5..+2.5, rug A -6.0..+8.0, rug B -6.1..+5.2, the highs only at
  the tall ends the lead ruled to keep solid (they were up to +7, +15, +22, +12 across the full width). The cushion's rounded left end reads up to +6 at the seat's very end. The tray (57) is
  judged by the still `4-him-on-its-top` (at his column its top outline is the teapot).
- **The hold:** offered, he stands against the seat: it folds at the 10 s cap, not 3.0 s; 55 px off, it holds; 100 px off, it folds after
  its 3.0 s; he steps back at 4 s, it folds at 7 s; planted hold out: it folds under him (RED) (w5Trolley.test). Real engine, both
  settings: 8 s from the offer still out, past the cap folded (w5TrolleySeat.test).

## Pictures, looked at as a player would (390x844 and 844x390 at 2x; each set's shoot log names its hash)
Every still below is at db9332a54 (logs/shoot-final-db9332a54.txt names the head on each toy's first line; "no page errors" on each),
390x844 upright and 844x390 sideways at 2x (780x1688 / 1688x780). I looked at each one, zoomed where his feet meet a piece.
- **pics-trolley/** (5-83): `1` rolling toward him; `2` stopped, seat out on his side; `2b` walked into the seat: he stops on the bark;
  `2c` standing on the seat: his feet in the pink cushion, nothing in the air under or round them; `3` sat in it, wrapped, the same;
  `4` on its tray, riding; `5` home, half seen behind the two ferns. Rough spot named: in `4` Dot's wiggle card is still up, because
  the shoot PLACES him on the tray from the seat (no wiggle-free, so the card's clear never runs); in play the card comes down the
  frame he stands free (w5Trolley.test, both settings, with its plant).
- **pics-props/** (5-85): `1`-`3` the pot, the cup and the rug beside him; `4` on the pot (on its solid span's middle); `5` sat on the
  rug (W5A's pale silk splat under him: W5A's sit look on soft ground, kept off only the trolley seat, the lead's ruling); `6` the two up
  the step; `7` the moss bed; `8` on the bolster.
- **pics-overlap/** (5-85, the lead's ask): him walked up against each prop and stopped: `o1` the pot from its soil side (his feet over
  the low soil), `o2` from its round side (he stops at the base, nothing through it), `o3` the cup from its saucer side (feet over the
  saucer), `o4` rug B from its right (he stops at its rolled end), `o5` rug A from its left (at its rolled end; the toy's one rug moved
  76 px IN THE SHOOT ONLY so it draws take A). The set at 2cfe4e6ac (before the grow-back) is in git history at ef96c96e9.
- **pics-glide/** (5-84): `1` the glide-in's first frame, `2` its middle, `3` landed.
- **pics-orchids/** (5-86): `1` open as he comes, `2` closing as he reaches it, `3` closed as he passes (behind him), `4` the pair
  opening again behind him.
- **pics-rows/** (5-87): `1` the firefly at the view's left edge, `2` the carving, `3` the table with its card.
- **pics-pond/** (5-88): the bloom over the pond (its flag before it). **pics-pool/** (5-89): the teaching pool and Dot's bloom line.
- **pics-stumps/** (5-82, W5A's stand-to-find on the painted bare stumps): `1` the sparkle on the cut top, `2` the petal out, `3` take B.

## Found, not mine
0. **Open fault on this base, fixed in 0.10.17, gone when 5-1's base takes that line:** `zones.test.ts:104` "every ordinary World 3 to
   10 stage has its zones, and Worlds 1 and 2 have none" fails with `4-7: its layout declares no zone`: RED on base c1bf8c4de alone, GREEN
   on main c5c433d56 alone, the same name; RED at db9332a54 (4-7 unchanged from the base in the lock). Closed on release-0.10.17 by
   0b87cf8f7, 86afcd6a7 and 8e87dbe60 (the lead's ruling B: a hand-made level's own wind counts). Nothing brought in here.
1. **The glide-in's first upright frame shows a dark bank face at the world's left edge** (`pics-glide/1-glide-in-first-upright.png`,
   the left strip under the ground line). The glide-in's camera frame is clamped at x 0 (`engine.ts:11635`), so this is the world's own
   left edge as any camera at x 0 shows it, here seen because the glide-in holds the start in view. Not traced further.
2. **The carving's top letters sit under the HUD sideways** (`pics-rows/2-carving-sideways.png`, `3-table-card-sideways.png`: "POKEY"
   behind the progress plank and the lives badge). My row lays the existing carving (MEECA_WARNINGS, the trunk 128x470 and its letters) on
   its floor at its x, as the live carvings are; the letters are drawn near the trunk's top. A level builder keeps the HUD band clear of
   a carving, or the carving code draws its letters lower. Not traced further.
3. **The flower's +100 at the stump** (`pics-stumps/2-*`): the petal out, picked where he stands, and the score pop shows; ordinary pickup
   feedback, named only because I listed it earlier as a question. Not a fault.

## Learned
- A raised soft "curb" under WALL_H is never stood on by walking (lift.ts pickFloor keeps the floor laid first) and is walked through:
  a seat or bed is either flush (read by his feet) or a block to the bed that he hops onto.
- The engine's frame cannot run headless (`render()` needs a browser): a draw order is checked from the code's order (w5Draw.test.ts),
  and RealPlay stills the camera unless World 5 is mounted (realPlay.ts COSMETIC): a camera test deletes that stub.
- A time in a message is pasted from `date` in the same step: my 6:20 PM header was typed (it reached the lead at 6:14 PM).
- My first commit, 0f4e989e0 (job 1), carries the wrong `Claude-Session:` line: the lead's session (session_01FhBbYN8wYBCXvN3ZxMVwY8),
  not mine (session_01FhBbYK5z7V9cQzuMrPVhtq). Not rewritten (no force-push); every later commit carries mine.
- A number from another lane is measured before it is built on: rects.json's seat top was empty air, and the props' tops were their frames'
  tops. Each solid top is now checked against the painted top at his column (logs/tops.txt, the script with it). The next art drop gets
  that table before the engine uses it.
- Two message misses on 12-21, both mine: at 8:16 PM I typed the overlap stills' hash ("70c1a4a49"; they were shot at 2cfe4e6ac) and
  said they were on the branch before they were committed; corrected to the lead the same minute (pushed ef96c96e9). The rule I broke is
  the brief's own: every hash pasted from git, a still pushed before it is quoted.
- A one-line change to a shared type (types.ts, Player.noShadow) grew the touched list from 384 to 571 files, the heavy gen2 bot tests
  among them: on 4 cores that run outlasts the rest of the bar. Next time a shared-type field is weighed against the bar's time before it
  goes in (here a local flag in W5Play could not reach the sprite's own shadow, so it stayed), and the area's own files are run first.
- A fix to how he is drawn is checked on every shadow path: the first shadow fix missed the sprite's own shadow (polish layer off), and the
  still showed it.

## Hours and cost
Session created 4:58 PM ET; start line 5:03 PM ET; this REPORT closed at 9:14 PM ET: about 4 h 15 min of work, inside the lead's moved hard
stop (9:45 PM). Cost: get_session does not report one for this session (it gives model claude-opus-5-5, effort high, no cost field), so I
cannot give a number. The time went: jobs 1-7 by about 7:00 PM; then three faults from the lead's play (the seat height, the far-end
offer, the hold) and the props' measured spans, each followed by a restarted bar (five bar starts, four stopped when the code moved).
