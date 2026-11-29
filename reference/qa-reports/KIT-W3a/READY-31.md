# READY-31: 3-1's entry gate (two-hour-level.md §3, R1-R7). KIT-W3a box u; written on t-kit-w3a b4476d144 (the merge of t-eng-w3 4c7712a9d; tree-identical to box u's own merge e8ee1bae2, git diff 0 lines)

3-1 is NOT READY. Every row below names its tool, its counts line and the hash it ran on, or what it waits on.

| R | Item | State | Tool | Counts line | Hash |
|---|---|---|---|---|---|
| R1 | the whole node string rolls clean, real row, 8 seeds x both, 0 refusals | **waits on R-165.615 (the clock swell), R-165.609 (#soft laid hurt), R-165.617 (FLAGS), R-165.612 (dyPx)** | probe/r1n.mts (box t) | box t: `16 rolls: 0 clean, 0 flags-only, 16 refused-other, 0 threw` (S pool short 16, #soft laid hurt 16, FLAGS 15; boxt/r1n-t.txt). NOT re-rolled on b4476d144 in box u (4c7712a9d changes dark.ts lights + the bot firsttimer.ts; the lay is NOT proven unchanged: re-roll with (a), step 6) | 05533834a |
| R2 | every piece LANDED on t-eng-w3 | landed: the dark stop R-165.580 (44e0bbbdb), the tower R-165.594 (b) ae212a7f + (A) 74824212, the dark words + R-165.598 (47b7953e4), R-165.603 one zone (329b1672 via 9c01b3cc), R-165.601 + .597 (4c7712a9d). **waits on R-165.604 (a) thorn bed, (b) hurt shelf; R-165.615, .609, .617, .612** | `git merge-base --is-ancestor <h> origin/t-eng-w3` and `HEAD` | 7/7 named hashes y on both | b4476d144 |
| R3 | words approved and in the data | 9/10 approved lines of lines-3-1.md (t-story 3557af5c) word for word in the data; `3-1.way` a KNOWN GAP: waits on a stage-1 slot in wayside.ts (World 1-3 asides start at stage 2, lines-3-1.md :19; none invented). **RETIRE AT SHIP (the lead's ruling, box u; lines-3-1.md :31 "they go when 3-1 ships"): dotLinesData.ts:186 float.dark, :187 hint.3-1.open, :188 hint.3-1.spores, dotTips.ts:38 (World 3's hand-built stages may still read them)** | playerText.test + gen2/teachTips.test; grep -F of each line's text in src | `# tests 84 # pass 84 # fail 0` (boxu/words.txt) | b4476d144 |
| R4 | art cut, catalogued, scale vs Pokey 89.1 px, in the build | PART. The real row lays (seeds 1-2 x both) solid/branch x696, solid/log x28, solid/moss_stone x72, bouncy/moss_stone x16, vines, flowers, the exit totem, spore + dark zones. W3's kit (w3.ts:13, src/assets/kits/w3.webp) rows: w3#branch 0.61 Pokey (tiled: no verdict), w3#bank 1.5 (no verdict), w3#mossStrip 0.52, w3#boulder 0.82 (ok), w3#stump 0.82 (ok); w3#perch 4.11 is OUT of scale (not laid on 3-1 by style; check). **NOT CHECKED in box u: the glowworm, fungus-cap and puff props (DARK_GLOW_PROPS) by inventory row; waits on R-165.604 (a)/(b): the thorn and moss beds' rows** | probe/art31.mts; inventory.test (the scale gate) | art31: `ART31 counts: 63 rows matched; scale_ok not false 53, false 10` (the 10 are other worlds' / W1 pieces sharing the slot words, not W3's kit); inventory.test `# tests 10 # pass 10 # fail 0`, `out of scale: 228 rows (W1 file 50); Pokey 89.1 units` (boxu/inventory.txt) | b4476d144 |
| R5 | base frozen | **waits on R1/R2** (nothing to freeze while engine pieces still land) | chattr + hash | - | - |
| R6 | meter prices every piece (coveragecheck with 3-1) + bots play its shape | **waits on R1** (castBots x40 on a clean roll; METER-W3 prices a blind rim and the puff, 3-1.md :14) | coveragecheck; castBots 3-1 x40 | ENG-DARKW box 7 on the 601 head: castBots 3-1 x40 360/360 rows, pass 58, unlit 0, gaveUp 0 (605848a54's REPORT) | 4c7712a9d |
| R7 | packet: design row, targets, stills | design row 3-1.md (t-design-31-32 98a419dd9); targets below | - | - | - |

## The dark (box m step 4's bar, now a kit test with its plant)
src/game/gen2/worlds/w3Dark31.test.ts on the real row (buildStage), seeds 1-8 x both: ONE dark zone, the descent from the mouth to the
last landing 100% inside it, every piece in that band inside its x band; the grotto floor (the shrine's lit pocket, 3-1.md :32) not
counted. PLANT: w3-31-shaft-drops (C) without its darkEnds. On 13ce62252's tree (= b4476d144 + docs): `# tests 2 # pass 2 # fail 0`; `DARK31 counts:
16/16 rolls on the bar`; `DARK31 PLANT counts: 4/4 caught` (each planted roll: 2 zones, 95%, the shaft's band y ~5100-5900 unlit) (boxu/w3Dark31.txt).
Cost: 579 s for the 16 rolls with 4 other runs on 4 CPUs. Still to run on the glow merge (68bd86b2 moves World 3 zones by the glow key).

## Targets (R7)
- Meter slot: 3-1.md :14 (Normal 19-31; Easy at most 11.7). The bots' bar: 3-1.md :14-15 (bots 2:00+), castBots x40 all five bots.
- Stills to shoot when a roll is clean (rule 29), phone size, upright and sideways, Normal and Easy: the mouth, a dark stretch with a
  lit glowworm, a thorn gap (after 604 (a)), the moss (Easy), the shaft, the shrine pool.
