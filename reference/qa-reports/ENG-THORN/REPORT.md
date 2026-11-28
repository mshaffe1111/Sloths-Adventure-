# ENG-THORN (R-165.604): box 5 (ENG-THORN-e) LATE COUNTS, 6:40 PM Sat 11/28 by `date` (t-eng-thorn-wip-late only; t-eng-thorn-wip is ENG-THORN-f's)
**(a) FROZEN = 3b1e4146a** (the lead, 11/28: the gate accepted on these counts). Every gate on 3b1e4146a, 0 fail each:
- Suite shard 1/3: tests 1420, pass 1420, fail 0, todo 0, exit 0 (frozen tree). Shard 3/3: tests 1333, pass 1332, fail 0, todo 1, exit 0
  (frozen). Shard 2/3 (re-run whole on an UNFROZEN tree at 3b1e4146a, the first run cut by the 60-min background cap): tests 1481, pass
  1479, fail 0, todo 2 (w1Arc19.test.ts:191 R-165.312; w4RealReach.test.ts:26 OPEN 4-3), exit 0.
- Named, not a code red: seedListChunk.test.ts:50 EPERM mkdtemp under src/game/gen2/proven on a chattr-frozen tree (red alike on frozen
  47b7953e and 1d0dd578; 2/2 pass on the same src unfrozen, and in shard 2's re-run).
- CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1, pipefail): tests 355, pass 354, fail 0, todo 1 (chaseBots.test.ts:110), exit 0.
  tierBots 9/9. Full lock vs t-eng-w3 47b7953e: 102/102 stages unchanged (3264 builds), exit 0. tsc 0. generalitycheck PASS (26/26).
**Learned (late):** freezing with chattr on src/ breaks any test that makes a temp dir in the tree: freeze, then run the suite on an
unfrozen copy at the same hash (or exempt the temp paths); and run each shard under the 2 h background cap, never 60 min.
(Box 5 at the line, unchanged below.)
## Box 5 done-items
1. **Merge by hash (step 3):** t-eng-w3 47b7953e (ls-remote first) into box 4's head 1d0dd578 = e94009cec (no file changed both sides:
   theirs dotTips/engine/dark/darkBots/darkHarness/playerText/protoStage/firsttimer, ours pipeline/tower/verdicts/w3/hurtBeds/protoArt/w1Pits).
   Then the lead's input: t-eng-thorn-d-fix b8b8c4256 (e94009cec + box 4's comment-only fix for hurtFloor.test.ts:334's grep; checked:
   no non-comment line changed) taken as a fast-forward; the fix cherry-picked on top: 3b1e4146a.
2. **THE HURT LINE IS AT THE BED (a red in (a), found pre-freeze; engine, general, rule 22).** engine.ts:2954 (base) read the hurt line as
   `p.x in zone && p.y >= z.y - 1`, no depth: a half-column. A mid-tower bed has storeys under it in its x range (probe: 47-67 standable
   pieces under each toy bed, 6/6 rolls). Real engine, 30 fps, toy seed 1 Normal: stood on the storey 669 px under the bed: 15 hearts
   lost in 0.5 s (hp 5 -> 1); Easy: set back with the hurt sound and blink every frame, on safe ground. **Fix:** engine.ts
   HURT_LINE_DEPTH = ceil(PHYS.maxFall x SIM_DTS[0]) = 32 px (one sim step's full-speed fall): the line fires within it under z.y, never
   lower. **The check** (src/game/gen2/worlds/w3HurtLine.test.ts, the real engine on the thorn toy row, seeds 1-3 x both settings):
   (i) stood on a storey under the bed, 0.5 s: hp, hearts lost and his spot unchanged; (ii) both ways, the lead's add: from the storey
   above, dropped onto the bed: Normal takes exactly one heart; Easy's moss sets him back, no heart. **Planted RED** on e94009cec (the
   test, engine.ts at base): "normal 1: stood on the storey at y 1944 (669 px under the bed x 760..846 y 1275), 0.5 s later: [hp 1,
   lost 15] vs [5, 0]". GREEN on the fix: 1/1 pass, 0 fail (63 s). engine.ts gains 0 'thorn' lines (hurtFloor.test.ts:334's grep).
3. **Shipped stages (D170):** World 1 is the only shipped world with hurt floors (w1Arc12/15/16; w3 is a draft). Every 1-1..1-9 build the
   game makes, seeds 1-3 x both settings (54 builds, 267 hurt zones): 0 zones with any piece more than 40 px under them in their x. So the
   fix changes no shipped stage's play; no castBots run owed. The lock (layouts) at (1) above.
4. **Runs so far:** tsc 0 and generalitycheck PASS (26 literals, 26 known) on e94009cec; on 3b1e4146a at (1). Superseded, stopped when the
   head moved (counts at the stop, 0 fail each): box 4's suite on 1d0dd578: shards 425 / 377 / 270 ok, 0 not ok; the CI tool line on
   1d0dd578: 311 ok, 1 not ok = chaseBots.test.ts:110 # TODO (measured 1 of 3, the named todo); the 98d5b89c9 runs (no b8b8 fix).
## Polish check
No drawing changed (engine.ts's hurt line only; hurtBeds/protoArt untouched since box 4's sheet the lead passed). Nothing to shoot (rule 29:
the stills wait for (b)'s green head).
## Pushback
1. Step 1 as written (box 4's shards on 1d0dd578, then a D168 set on the merge): both replaced by the full suite on the head that is frozen,
   because (a) itself changed (the fix); the base runs are kept for tracing any red alone. 2. The lead's Easy-moss look call (box 4) stands.
## Unresolved
Gates on 3b1e4146a, FREEZE, landing: RUNNING / NOT done (EXACT NEXT STEP). (b) NOT started: the box went to (a)'s red. (b)'s plan: a shaft
shelf place marked hurt in a W3_DOWN section (a shelf off the route carrying the bed: pit 'hurt', the world's shelf look, its lips, its
zone, Easy moss), red toy first on the thorn toy row; its verdict = drop.hurt-must-take's twin: a shelf any towerDescents fall line lands
on (y1 = its top) is never a hurt shelf (mustTakeVerdicts reads descents; tower.ts:300 skips hurt pieces as a take-off). Needs a PlaceRule
field (types.ts, the Architect's): ask the lead before. R-165.609 not sent.
## Lessons applied: D168 (merge-set named), D170 (shipped stages checked: none moves), D59 (gates past the line waited for), D62 (built
setting asserted from the zone), D57 (queue read at push), rule 22 (engine, every world), rule 29, law 22 (no test or rule changed to pass).
## Learned: a build-side check (zones, verdicts, NO BED FLOATS) cannot see an engine rule's shape: a hazard laid somewhere new gets a
RealPlay stand next to, under and on it. A toy row in RealPlay: ready the draft BEFORE importing listed.ts / realPlay.ts (else 'pool spent').
The set-back spot wants a piece 60 px wide: a bed's 40 px lips never are one.
## Method update (level.md / STAGE-RULES §4, proposed): "a hurt line hurts only at the bed: no ground under a bed in its x is hurt" with
w3HurtLine.test.ts as its check. Turnover: engine-core.md at task end (ENG-THORN continues).
