# ENG-LINE31-a REPORT (t-eng-line31): the merged World 3 line, SHIPPED stages as on main, then ONE freeze. NOT FROZEN (draft)

EXACT NEXT STEP (Wed Dec 2 10:58 AM ET, `TZ=America/New_York date`; the successor, on t-eng-line31 cb7fbe6d6 or later):
1. Read castBots 1-4 vs main (logs/castBots-1-4-{HEAD-cb7fbe6d6,MAIN-d64312fb2}.txt, child/middle/expert, seeds 1-40, both settings):
   not worse for any of the three on either setting, or name each worse seed (D170). Then the same for 2-6.
2. The metadata proof for 1-8 / 2-7 / 2-9: lockpart.mts on this head and on main (wt of d64312fb2), then
   `node reference/qa-reports/ENG-LINE31/probe/metaonly.cjs <mainDir> <headDir> <stage>`: only gen2 moves, only at gen2.graph paths.
3. Wait for the lead's hash of ENG-LINE31-b, merge it BY HASH, then THE FREEZE (brief step 5) on the final head.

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
