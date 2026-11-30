# READY-31: 3-1's entry gate (two-hour-level.md §3, R1-R7). KIT-W3a box y; written on t-kit-w3a (4db97ab4b = the merges of t-kit-w3a-sig2 84d005d2f and t-eng-w3 c020ffa31 BY HASH; the dyPx pass ff839793e on top)

## BOX ag (12:55 PM Mon 11-30 ET by `date`): lane head t-kit-w3a = e9ee431b4 + this commit (ruling (b) 2a515bb39, merge of LANDED b3c361eee 2bff0be5d); 3-1 is NOT READY
| R | State | Proof or what is missing (owner) |
|---|---|---|
| R1 | NOT MET (R-165.648, the engine lane, after the sky) | on 2a515bb39 (ruling (b), before the moon): 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat' (boxag/r1n-b-lane.txt). After merging b3c361eee: '15 clean, 0 refused on FLAGS ONLY, 1 refused on something else, 0 threw; 16/16 lay every asked beat' (boxag/r1n-moon.txt): easy 2, dark.ts:385 x3; the dark judge (darkRims, dark.ts:209) does not share the tower's wall line (boxag/rimsec-e2.txt). b2c26cd37 + b3c361eee alone: 8 clean, 8 refused (boxag/r1n-base-b2c26cd37+moon.txt). |
| R1-design | MET on the lane | ruling (b): beat 2 w3-two-roots 470 px, beat 5 w3-31-three-roots 705 px: w3Descent31 '# tests 1 # pass 1 # fail 0' (boxag/w3Descent31-b-lane.txt); its plant on a406a4462 red (t-kit-w3a-late 2121f3bde). |
| R2 | PART | the moon (b3c361eee) merged; the shared bricks, the thorn shelves, the sky ENG-W3LOOK-e and the caps' second pass (ART-W3CAP, NOT the first cut dfc3c2f9b) wait on the lead's hashes. |
| R3 | MET | w3Teach31 '# tests 3 # pass 3 # fail 0', 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 0 misses' on 2a515bb39 and on 2bff0be5d. |
| R4 | NOT MET | the caps (second pass), the sky lip (step 6). |
| R6 | NOT MET | w3Thorns '# tests 7 # pass 4 # fail 3' on the head: :57 (test 4) R-165.648's lines (green on b2c26cd37 and on the side); :150 (test 6, 'easy 1: the planted shelf over x 437..533 at y 2369') and :189 (test 7, 'normal 1: the w3-thorn bed x 581..677 y 2766 floats') INHERITED, red ALONE on b2c26cd37 with the same messages (boxag/w3Thorns-alone-on-b2c26cd37.txt '# tests 7 # pass 5 # fail 2'), owner the lead's. w3Tower NOT RUN (killed by this box's own 500 s timeout, no totals). The bots' dip stall R-165.643. |
| R5, R7 | as box af | |

## BOX af (12:17 PM Mon 11-30 ET): lane head a406a4462 + test pins; 3-1 is NOT READY
| R | State | Proof or what is missing (owner) |
|---|---|---|
| R1 | MET (unchanged since box ae) | 3-1's data not moved on the lane head; the windowed first reading broke it (11/16, side branch 09c9619be, boxaf/r1n-windows-SIDE.txt). |
| R1-design | PART (side branch) | ruling (b): beat 5 = w3-31-three-roots (fits the 1026 px bar), R1 16/16 clean on t-kit-w3a-af-beat5; w3Descent31 (b), its plant, w3Teach31 at the line (-late). |
| R2 | PART | no LANDED hash reached box af (the sky ENG-W3LOOK-c: not landed here). |
| R3 | MET on a406a4462 (box ae) | not re-run: the lay did not move. |
| R6 | PART | w3Noise 14/14 (pin fixed, inherited); w3Sig31t 5/5 re-proven by property (inherited; 5/5 on 4d649195f too); w3Sig31v 4/4; w3ThornGaps31 2/2; w3Thorns, w3Tower NOT RUN. ENGINE-WORTHY: the tower lays a must-take walk-off over a later section's hurt floor (REPORT trace). |

## BOX ae (11:42 AM Mon 11-30 ET): t-kit-w3a 28cebd143 (beat 2 laid by the third ruling); 3-1 is NOT READY
| R | State | Proof or what is missing (owner) |
|---|---|---|
| R1 | MET on 28cebd143 | boxae/r1n.txt: 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat'. |
| R1-design | MET for beat 2 | ARC_31 beat 2 'Dc1_' (3-1.md :24 + its node string): w3-two-roots 16/16 (boxae/dphase-beat2-c1.txt); w3Descent31 '# tests 1 # pass 1 # fail 0', its PLANT (D_ back, on 4d649195f) '# pass 0 # fail 1'. OPEN (lead's call): beat 5 'Dc1_' lays w3-root-down (1 root, 235 px) on 12/16, SHORTER than beat 2's two roots (470 px): the develop beat is smaller than the introduce; no long root curtain lays at beat 5. |
| R2 | PART | waits on the landings: moonlight stair, thorn shelves, World 3 shared bricks (KIT-W3-SHARED-a), ENG-W3LOOK's look fixes, the bots' turn-vine fix (none sent to this box). |
| R3 | MET on 28cebd143 (re-proven) | w3Teach31 '# tests 3 # pass 3 # fail 0', 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 0 misses' (boxae/w3Teach31.txt). Not yet on a still (rule 29: bots red). |
| R4 | PART | R-165.636 beat 3's glowing cap art + always-lit light (art lane); R-165.634 the sky + card; the thorn read (owner: the lead's look lane). |
| R5 | waits | on R2 and R6. |
| R6 | PART | R-165.637 the bots (owner: the bots lane). w3Dark31 on 28cebd143 '# tests 2 # pass 2 # fail 0'. dark.test whole on 4d649195f (= 55eacd2cc src) "# tests 25 # pass 25 # fail 0" (boxae/dark-4d649195f.txt). w3Row31 '# tests 6 # pass 6 # fail 0' on 28cebd143. w3.test 11/12 there: :94 INHERITED (red alone on 4d649195f; a stale kit pin since c9df31ba7), fixed, alone 1/1. w3Level 7/7, darkHarness 3/3, w3HazardAsks 7/7, playerText 82/82. The whole w3 files + dark/darkBots/darkHarness/w3HazardAsks/playerText on 28cebd143: RUNNING at the line, counts to t-kit-w3a-late. |
| R7 | MET | 3-1.md (design row, targets :14-15). |

## BOX ad (11:24 AM Mon 11-30 ET): what moved since box ac (t-kit-w3a 55eacd2cc); 3-1 is NOT READY
| R | State | Proof or what is missing (owner) |
|---|---|---|
| R1-design | RULED, NOT LAID | beat 2 = a climb-typed descent of short roots, never w3-cap-down (the lead's third ruling 11-30); next box lays it, its test + plant, R1 16. |
| R6 | PART | the 8 dark reds FIXED at their root (the toy frozen as data): darkBots '# tests 38 # pass 38 # fail 0' (ab7069797 src); dark.test 24/25 there, :150 fixed in 55eacd2cc (alone 1/1; whole file running at the line, counts to -late); darkHarness 3/3. Meter and castBots x40 still wait on R1-design. |
| R2-R5, R7 | as box ac | unchanged this box. |

## BOX ac (11:02 AM Mon 11-30 ET): R1-R7 on t-kit-w3a 8d71a746a (= a3521c9a2's src); 3-1 is NOT READY
| R | State | Proof or what is missing (owner) |
|---|---|---|
| R1 | MET on a3521c9a2 | boxab/r1n-a3521c9a2.txt: 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat'. BUT the design check (TAIL-31-a's first look) finds 2 beats laying the wrong brick, below: R1 re-runs after any fix. |
| R1-design | NOT MET | beat 2 'D_' (3-1.md:24 three soft shelves) lays w3-two-roots/w3-cap-down/w3-cap-steps. A ground brick for it (t-kit-w3a-soft 7a455ebe2, NOT for merge) lays at D_ 14/16 but R1 goes 'R1n COUNTS: 16 rolls on the real row: 0 clean, ... 16 refused on something else' (boxac/r1n-soft.txt; boxac/v11-errors.txt: 'V11 at token 11: 4 of 8 content nodes are g (cap 3)', 'V11 at token 3: g on two neighbouring content nodes', 'pool short at slot 7 (n7 descent)'). The design string refuses a ground beat 2: RULING asked of the lead (re-word to a climb/bounce shape, or a bounce-typed soft brick). Beat 3 'Pf1' (3-1.md:25 glowing caps, always lit): shape matches (w3-shelf-hops, plain hops); art w1-fungus-shelf-big 'needs fix' (inventory w3.json) = R4, art lane; an always-lit World 3 cap light = ENGINE-WORTHY (dark.ts:7-9: every glow sleeps but the mouth's). |
| R2 | PART | t-eng-w3 0060fbd26 merged by hash (b64e88040). Waiting: the moonlight stair, the thorn shelves (with the lead's 11-30 ruling: every hurt landing inside a light that wakes before he decides, proven per roll + plant), ENG-W3LOOK's look fixes + glowworm sky (engine lane). |
| R3 | PART | three teach lines laid: w3Teach31 '# tests 3 # pass 3 # fail 0', 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 0 misses' (boxab/teach31.txt); plant 48 misses. Re-run after beat 2's fix (the drop line's thing moves). Not yet seen on a still (the tail). |
| R4 | PART | beat 3's glowing cap art 'needs fix' (art lane). Rest as box y's row below. |
| R5 | waits | on R1-design and R2. |
| R6 | NOT MET | 8 suite reds on 3-1's head, all 3-1's OWN (the lead 11-30: base 0060fbd26 darkBots 38/38, dark.test 25/25): darkBots.test.ts :198 :391 :427 :602 :849; dark.test.ts :44 :150 :300 (TAIL-31-b on b64e8804). UNTRACED this box (owner: KIT-W3a next box, step 4). castBots x40 on the final head: not run. |
| R7 | MET | 3-1.md (design row, targets :14-15). |
NOT RUN this box: the whole w3 test files (D168); w3Sig31 started 11:01 AM ET on 8d71a746a, still running at the line (to -late); dark.test, darkBots.

3-1 is NOT READY. Every row below names its tool, its counts line and the hash it ran on, or what it waits on.

**Box z (11-29) EARLY WARNING, NOT LANDED:** on the scratch tree t-kit-w3a-try 1e9307634 (t-kit-w3a 5e14db124 + 03b7c2f39 (a) + 018c391e7 R-165.617 + 3db4b1181 R-165.615 BY HASH + 'hurt: true' on w3-31-thorn-gaps) R1 reads 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat' (boxz/r1n-try.txt); thorn gaps hurt 16/16 (boxz/dydrops-try.txt). R1 on t-kit-w3a itself stays NOT MET until those three land; R-165.609 landed here (250225909).

| R | Item | State | Tool | Counts line | Hash |
|---|---|---|---|---|---|
| R1 | the whole node string rolls clean, real row, 8 seeds x both, 0 refusals | **NOT MET: waits on R-165.609 (#soft laid hurt, 16/16), R-165.617 (FLAGS n11, 14/16), R-165.615 (the clock: S pool short 4/16)**. R-165.612 (dyPx) LANDED and applied (ff839793e). Seed 3's only refusal is R-165.609 on both settings | probe/r1n.mts SEEDS=1..8 (the FIXED comparator, box x) | box y, alone on the CPUs (boxy/r1n-dypx.txt): `R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 16/16 lay every asked beat`; FAMILIES: '#soft laid hurt' on T 16/16; FLAGS 14/16 (seed 3 none); S pool short 4/16 (seeds 1, 7 both); S 'g' laid untyped 2/16, bounce 2/16 (seeds 1, 7). The re-roll on the dyPx pass tree: NOT RUN (stopped for the night, the lead 11-28) | 4db97ab4b |
| R2 | every piece LANDED on t-eng-w3 | landed: the dark stop R-165.580 (44e0bbbdb), the tower R-165.594 (b) ae212a7f + (A) 74824212, the dark words + R-165.598 (47b7953e4), R-165.603 one zone (329b1672 via 9c01b3cc), R-165.601 + .597 (4c7712a9d), R-165.612 dyPx (67fafe60a via c020ffa31). **waits on R-165.604 (a) thorn bed, (b) hurt shelf; R-165.615, .609, .617** | `git merge-base --is-ancestor <h> origin/t-eng-w3` and `HEAD` | `ANCESTRY counts: 9/9 named hashes y on both` | the dyPx pass tree (ff839793e+) |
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
