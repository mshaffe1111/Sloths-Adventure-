# ENG-PLACE-a: the pipeline's placement rules (R-165.616 / .638 / .640)

## EXACT NEXT STEP (stamped 12:30 PM ET Mon 11-30 by `TZ=America/New_York date`; late update of the 12:11 PM hand-over)
Code head **75c9b6771** on t-eng-place (base t-eng-w3 0060fbd26). It does NOT land: fault 1 turns 3 suite tests red. The successor, on 75c9b6771:
1. Fault 1 (growPlan, pipeline.ts:5334): insert the grown slot BEFORE its node's last slot when the node has 2+ (the cool-down stays
   last; only the new slot is chosen fresh), add the position to growSpread.test's plant, then re-run graph.test.ts:184,
   seedList.test.ts:49, yield.test.ts:67. Then rebuild the 1-1 proven list (seedlist.ts) and run release.md step 6's widened pin grep
   (D151); re-pin yield.test's plant by property with the lead's OK. Prove on 3-2's real row (t-kit-w3b): S once, no empty copy.
2. Fault 2 (R-165.638, topUpFoes :4127): pass the TEACH hints (`hints.filter(h => h.teach)`, :3575) in; refuse x in [h.x, end], end =
   max(h.x + 800 (level.md rule 6), the first standing socketed animal at or past h.x), capped at h.x + 2400 (the lead rules the cap);
   drop a candidate on a section's ENTRY or EXIT piece (the main piece under PlacedSection.entry / .exit, types.ts:825) while the section
   has a main piece that is neither. Plant: NOT the mixKit foe brick (its top-ups stand on a 2-main-piece section's far bank: probe2b);
   a toy brick with entry bank + middle floor + exit bank, and a toy teach tip.
3. Fault 4 (sectionSeconds :2154) needs a RULING: 'filled' is unknown at pass 3. Proposed: count a socket's fight only if a cast creature
   passes its `allow` and maxThreat AND (its node is dialled or its chance > 0). 3-3's shelves (`chance: 0`, 00ed7ea06) sidestep it.
4. NOT RUN: the CI tool line (gates.yml:157), tipwalk, registrycheck, tierBots, the 16 ciTests.known files on both trees, drawcheck.

## Done-items
| # | Item | State |
|---|---|---|
| 1 | R-165.616 growPlan by share, never the signature twice | NOT DONE: plant 3/3 (1/3 before), but 3 suite reds (below) |
| 2 | R-165.638 topUpFoes teach window + entry/exit | NOT STARTED (design above) |
| 3 | R-165.640 Easy's cut passes asked animals | DONE: easyAsk.test red seeds 1-4 before, green after; 1-9 castBots clean |
| 4 | sectionSeconds counts filled sockets only | NOT STARTED (needs a ruling) |
| 5 | Lock vs base, moved stages + castBots | DONE: only 1-9 moved; castBots below |
| 6 | Every gate once on the final head | NOT DONE (step 4) |

## The fixes (pipeline.ts)
- growPlan: the slot goes to the working node furthest under its share of the working slots ((held+1) x share / sum - its slots), a tie
  to the later node; never a `signature` while another working node can take it; the window rule kept. Appends at the node's END (the bug).
- Easy's cut: a socket animal laid under its node's count ask (threatLeft) is marked `stay`. A plain `&` ask does not hit the cut
  (probe3 'A Pg& Cg& R Xg& R S E': all on sockets), so it is left.

## GATES on 75c9b6771
- tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known).
- Plants: growSpread.test 3/3 (1/3 before), easyAsk.test 1/1 (red before) (plant-616.txt, plant-640.txt).
- Lock (--layouts 16; base --out, head --check): 'lock: 101/102 stages unchanged'; '1-9: enemies, gen2' (fault 3, expected); 2-5 unmoved.
  It replays stored plans, so it cannot see the search change below (lock-head.txt).
- castBots 1-9 seeds 1-40, head vs base: every tier PASS 40/40 both settings; Normal identical; Easy hits move a little (adult 222 vs
  213, middle 47 vs 56, child 99 vs 104, kid 287 vs 285); none under the floor.
- Suite shard 2/3: tests 1346, pass 1343, fail 2, todo 1: seedList.test.ts:49 ('1-1 seed 769 / 47629 normal+easy: replay differs from
  its search') and yield.test.ts:67 ('no refused roll among the 30: the planted case is gone'). MINE (fault 1). Not run on the base.
- Shard 3/3: graph.test.ts:184 MINE ('the cadence: a hard node climbs, then its last section cools': 3.50 vs 3.53, needs a 0.5 gap).
- SUITE FINAL (3 shards, 75c9b6771): shard 1 tests 1540 pass 1538 fail 0 todo 2 (w1Arc19:191, 4-3 real-engine: both # TODO, inherited);
  shard 2 tests 1346 pass 1343 fail 2 todo 1; shard 3 tests 1373 pass 1372 fail 1. Total fail 3, all MINE (fault 1), none inherited.

## Polish check
No drawing, screen or art changed; nothing to shoot. The changed placements are judged by counts (tests), the lock and castBots.

## Learned
- A placement plant must check WHERE, not only WHICH: growSpread checked the node, never the slot's place in it (the cadence red).
- The lock replays stored plans and cannot see a SEARCH change; seedList.test.ts can. Run it first on any growPlan/search change.
- `npm install --legacy-peer-deps` first: a symlink to a missing node_modules let `npx tsx` run while tsc failed on vite/client.

## Lessons applied
D59, D92 (plants first), D151, D153 (lock with its counts line), D168 (whole suite), D170 (castBots on 1-9), CI #93 (counts lines).
