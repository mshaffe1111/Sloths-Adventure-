# ENG-LINE31-a REPORT (t-eng-line31): the merged World 3 line, SHIPPED stages as on main, then ONE freeze. NOT FROZEN (draft)

EXACT NEXT STEP (Wed Dec 2 11:11 AM ET; t-eng-line31 = 4b12008e8 = ENG-LINE31-b fast-forwarded, it held 2679bfadf; src change
since 2679bfadf: dark.test.ts + darkBots.test.ts only, so no stage moves):
1. THE FREEZE IS RUNNING on 4b12008e8 since 11:10 AM ET, detached (setsid): the driver is in this REPORT's probe folder
   (probe/freeze.sh; scratch copy). Two lanes: (1) suite shards 1/3, 2/3, 3/3, the CI tool line (gates.yml:157), ciTests.known HEAD;
   (2) the lock vs main (--intended 1-4,2-6,1-8,2-7,2-9,3-1..3-9; lock-main.json from d64312fb2), the 17 registry lists' seedlist
   --check (registrycheck --lists: 1-1..1-9, 2-1..2-7, 2-9; 2-8 has no list in the registry), tierBots, paintcheck 0/3 1/3 2/3,
   drawcheck. Each gate's log ends 'EXIT n'; lane1.done / lane2.done mark the end. Read each log's totals; check each suite shard's
   '# tests' against the expected (prior freeze 33eb12372: 1566, 1380, 1381 on the old tree) and name one file it holds.
   tsc 0 and generality PASS (26/26) on 4b12008e8 already.
2. Four reds are OWNED BY ENG-LINE31-c (test files only): darkBots #14/#15 (:382/:391, roll 15), #18 (:434, roll 26), moonBots.test.ts:80.
   When the lead sends its hash: merge it by hash, re-run darkBots.test.ts and moonBots.test.ts alone; every other total stands.
3. ciTests.known: main d64312fb2 '# tests 114 # pass 100 # fail 14' (logs/ciknown-MAIN-d64312fb2.txt); compare HEAD's red set to it.
4. Push, message '@parent' the hash + every count line + log paths; on 'your turn' fast-forward t-eng-w3 (one push, ls-remote).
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
