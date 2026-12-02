# ENG-LINE31-a REPORT (t-eng-line31): the merged World 3 line, SHIPPED stages as on main, then ONE freeze. FROZEN on 4b12008e8 tree; ENG-LINE31-c merged after (e0fd4249a)

EXACT NEXT STEP (Wed Dec 2 1:23 PM ET): the freeze is DONE (totals below). The lead reads them and fast-forwards t-eng-w3 (the lead's
step, not this member's). Open, owned elsewhere: darkBots #18 :484 and #22 :546 (ENG-LINE31-d). Untraced (no runs alone on main,
short reads only): rootBots :78 :83, lureBots :104 :118 :171, towerMend :69 :105, w1Arc19 :191, w3Thorns :57 :123, w4RealReach :26,
wheelStepOff :70 (CI tool line).

## FREEZE TOTALS (driver probe/freeze.sh on 4b12008e8's tree, 11:10 AM - 1:22 PM ET; logs/freeze-4b12008e8/, suite logs trimmed to
## totals + reds; ENG-LINE31-c's ddffa62a1 merged after by hash = e0fd4249a, test files only)
- tsc 0; generality PASS (26 literals, 26 known).
- lock vs main d64312fb2 (16 layouts): 'lock: 89/102 stages unchanged', EXIT 0. Moved: 1-4, 2-6 (ruled keep), 1-8 / 2-7 / 2-9 (gen2
  only, proven metadata), 3-1..3-9 but 3-4 (zones; 3-1, 3-2 proto.hints).
- seedlist --check, the 17 registry lists, each 'refuse 0', PASS, EXIT 0: 1-1 161, 1-2 100, 1-3 100, 1-4 100, 1-5 150, 1-6 100, 1-7 100,
  1-8 100, 1-9 100, 2-1 100, 2-2 100, 2-3 100, 2-4 100, 2-5 100, 2-6 100, 2-7 100, 2-9 100. (2-8 has no list in the registry.)
- suite (--test-shard i/3, the CI glob, 704 files): 1/3 (holds gen2/rootBots.test.ts) '# tests 1579 # pass 1576 # fail 2 # todo 1';
  2/3 (holds gen2/lureBots.test.ts) '# tests 1478 # pass 1470 # fail 7 # todo 1'; 3/3 (holds w4RealReach.test.ts) '# tests 1510 # pass
  1504 # fail 5 # todo 1'. Total 4567 tests (ecf6a3fdb: 4556), 14 fail (ecf6a3fdb: 26).
  Reds: rootBots :78 :83 (new vs the lead's list); lureBots :104 :118 (still) :171 (new); towerMend :69 :105; w1Arc19 :191; w3Thorns :57
  :123; w4RealReach :26 (all still); darkBots :382 :391 :434 :496 and moonBots :80 on 4b12008e8's test files, superseded by e0fd4249a.
  GONE vs ecf6a3fdb: tower.test x9 (this member's fix + refit), darkBots :602 :849 (ENG-LINE31-b), towerBots :22 :98, lureBots :90.
- darkBots.test.ts ALONE on e0fd4249a: '# tests 39 # pass 37 # fail 2' (39 is its count: grep -c '^test('): :484 #18 and :546 #22, OWNED
  by ENG-LINE31-d. moonBots.test.ts ALONE on e0fd4249a: '# tests 1 # pass 1 # fail 0'.
- tierBots '# tests 9 # pass 9 # fail 0'.
- CI tool line (gates.yml:157) '# tests 465 # pass 463 # fail 1': tools/inspect/wheelStepOff.test.ts:70 (as on ecf6a3fdb).
- ciTests.known (16 files): HEAD '# tests 114 # pass 100 # fail 14'; main d64312fb2 the same; red sets IDENTICAL by test name.
- paintcheck 0/3, 1/3, 2/3: 'PASS, no new painted style falls through to code terrain' (0 new ids), EXIT 0 each.
- drawcheck: 'PASS (990 s)', EXIT 0.

RULED by the lead (12-02): 2-6 KEEP 'no wood laid twice' (4 conditions held, below); 1-4 KEEP (castBots 40/40 all rows both trees);
1-8 / 2-7 / 2-9 metadata only (proven). If the merge of ENG-LINE31-b moves 1-4 / 2-6 / 3-1 again, re-run their proofs and tell the lead.

## Done
- t-eng-line31 = 5557440e3 (t-eng-w3dark-b) + ecf6a3fdb (t-eng-main31) merged by hash: 7ab85507e (engine-core.md conflict only:
  both sections kept).
- tower.test.ts run alone on three trees: HEAD 7ab85507e '# tests 60 # pass 51 # fail 9' (:61 :199 :300 :556 :580 :1008 :1076
  :1088 :1174); main d64312fb2 '# tests 34 # pass 34 # fail 0'; 0cf2f2622 '# tests 57 # pass 57 # fail 0'. All 9 the merge's own.
- ROOT CAUSE (7 of 9, and shipped 2-6's Easy): W3's overlap trim (tower.ts put -> fit, ENG-CATCH-g) keeps the open span under the
  STEP's fall line (serving.x = e.x); main's running walk-off (ENG-26g) lays its catch where the run's ARC lands (runX), so every such
  catch was trimmed off its landing or refused ('overlap ... no open span of 60 px is left under its fall line'). FIX 14a4230ca: for a
  run end, fit reads the run's landing at that height (serving.at = exAt); a step end unchanged. tower.test 9 -> 2 reds.
- :1076 / :1088 (the lead ruled: refit the SETUP, assertions unchanged, with a plant): cb7fbe6d6. Under main's rule a run off the
  shelf (and off any catch ending over the mat/shelf end) carries him 100-145 px past it: the old wood had no lay at all. Refit: + a
  ledge 840-1280 @1300 catching the runs; keep-out :1076 y0 1100 -> 1000, :1088 x0 832 -> 815, y0 1210 -> 1190. PLANT: reLay AND mend
  off -> both RED with the old messages (logs/toys-refit-PLANT-relay-mend-off-RED.txt). tower.test.ts '# tests 60 # pass 60 # fail 0'
  (logs/tower-FIX2.txt). Finding: on 0cf2f2622 the ORIGINAL toys stay green with reLay off alone or mend off alone.
- tsc 0; generality PASS (26 literals, 26 known) on 14a4230ca.
- 3-1 (this line's draft row, probe/roll31.mts, seeds 1-3 both settings) 7ab85507e -> 14a4230ca: 4 of 6 rolls move platforms (normal
  1: 215 -> 216 pieces; easy 1: 232 -> 231 and vines; normal 2: 225 -> 224; normal 3 moved), easy 2/3 identical; berries unchanged;
  0 errors on all 6 before and after. cb7fbe6d6 is test-only: 3-1 does not move again.

## 2-6 (traced; the lead's 3 PM call)
- On 7ab85507e, 32/32 builds moved (lockpart.mts). (A) 5 Easy builds (v1, 8, 10, 12, 15) took ANOTHER SEED: Play replays the proven
  plan (seedList.ts buildPlayStage) and the Easy replay failed 'tower: a running walk-off off the piece at x 664-725, y 4032 drops 590
  px' (v8 seed 9; v1 seed 2 twice), so Play fell back to the search (v8: 9 -> 24919). Easy was not Normal's stage. = the root cause
  above. On 14a4230ca all 10 replays clean (logs/replay-2-6-*; probe/replay.mts), every Easy build takes main's seed.
- (B) the rest, RULED KEEP by the lead (W3's 'no wood laid twice'): 27 builds platforms + collectibles (+1 proto.dress): main lays two
  planks one wholly inside the other (normal v1: 24-104 and 0-104 at y 5280), here one; 5 Easy builds also the merged piece's vine
  (Easy v1 y 4315: catch 472-652 over 599-859 -> one 472-859; turn vine x 573 -> 599) and gen2.tower / proto.decor.
- Collectibles by type: 32/32 builds the same count (32 moved any): condition 2 of the lead's keep ruling holds for 2-6.
- The lead's 4 conditions for the keep (castBots 2-6 and 1-4 not worse for child/middle/expert; collectible count unchanged; seedlist
  --check 2-6 and 1-4 PASS; before/after stills of the plank spot from a built page, upright + sideways) are freeze items.

## Probes (reference/qa-reports/ENG-LINE31/probe/)
roll26.mts (a stage as the game builds it: seed, rerolls), replay.mts (the proven plan replayed per setting, errors printed),
roll31.mts (3-1 rolls hashed), toys1076.mts (the toys' arcs and lays), metaonly.cjs (which gen2 paths moved).

## Proofs since the draft (all on src 14a4230ca)
- seedlist 2-6 --check 'PASS (100 seeds, each clean on both settings)', 1-4 the same (logs/seedlist-*-HEAD-e5d33f097.txt). On ecf6a3fdb's
  code 2-6 FAILED (ENG-MAIN31-a's loop): that was the root cause fixed in 14a4230ca, not ruling (B). No shipped list is rebuilt.
- castBots vs main (child/middle/expert, seeds 1-40, both settings; logs/castBots-*): 1-4 every row PASS 40/40 both trees (head | main:
  child N lives 6 | 5, middle N hits 54 | 63 lives 0 | 1, expert N hits 54 | 47; the lead: noise, KEEP). 2-6 every row PASS 40/40 both
  trees, 0 hits 0 lives both; only child E median 181.4 | 184.9 s and middle E min 132.4 | 132.2 differ.
- 1-8 / 2-7 / 2-9 metadata only: lockpart head vs main, 32/32 builds each move ONLY gen2, ONLY at gen2.graph.nodes[].content
  (logs/metaonly-*; probe/metaonly.cjs).
- 2-6 stills (stills/): fresh loads of dev-hooks BUILT pages, main d64312fb2 vs this line, Normal layouts 1/2, upright + sideways,
  Pokey on the plank at y 5280: no visible change (main's inner plank drew wholly under the wider one).

## Polish check
- 2-6 plank spot, upright and sideways, both layouts (stills/2-6-plank-v{1,2}-{up,side}-MAIN-vs-HEAD.jpg; crop
  stills/2-6-plank-v1-up-CROP-main-top-head-bottom.jpg): identical to main; no seam, no end cap mid-plank. Pokey reads dimmer on
  main's upright still: the tool's invincible blink, not the stage.
- No other screen changed by my hand. 3-1's rolls moved (14a4230ca): stills of 3-1 belong to the kit lane's list run.

## Learned
- A merge of two rules into one lay (W3's overlap trim + main's running walk-off) needs every 'where he comes down' read from ONE
  function: fit read the step line while the run's catch was placed by the arc. When two lanes add a placement rule and a trim rule,
  grep every reader of the old 'fall line' (serving.x, served[].x) and check each against the new kind of end.
- A toy pinned to one rule can become geometrically impossible under a later rule: prove it (the arcs, the boxes) before refitting,
  and find the plant first: on 0cf2f2622 the ENG-CATCH toys stayed green with reLay OR mend off alone (each guarded the other).
- Lessons applied: D15, D151, D168 (pre-freeze = whole files), D170 (castBots on both moved shipped stages vs main, first box), D171,
  D173 (stills from built pages), D174.
