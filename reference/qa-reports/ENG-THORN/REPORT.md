# ENG-THORN (R-165.604): box 5 (ENG-THORN-e), at the line 5:18 PM Sat 11/28 by `date`; head 3b1e4146a (src) = t-eng-thorn-d-fix b8b8c4256 + the hurt-line fix
**EXACT NEXT STEP (at the line):** (1) the gates on the FROZEN head 3b1e4146a (chattr'd scratch tree), all started 5:16 PM, RUNNING: the
3 suite shards, tsc + generalitycheck + the CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1, pipefail) + tierBots, and the full lock
(lockall --layouts 16, recorded on t-eng-w3 47b7953e, checked on the head). Wait for each; paste its counts line here. 0 fail wanted
(chaseBots.test.ts:110 is the named # TODO; mixer/support.test.ts:27 the one named inherited red if it shows; anything else is traced
alone on 47b7953e and 1d0dd578). (2) All green: FREEZE (a) = 3b1e4146a (this REPORT is reference only after it) -> '@parent'. (3) Land on
the lead's relay (merge t-eng-w3's then-tip by hash, re-check, ff t-eng-w3, ls-remote equal). (4) (b) on a NEW branch from the frozen head
(plan under Unresolved). Box 4's REPORT: `git show 1d0dd578:reference/qa-reports/ENG-THORN/REPORT.md`.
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
