# ENG-FLAGFB: lane B box 5, R-165.617 (the tower flag placer falls back inside its own check's window). Opus 5.5 xhigh. Branch t-eng-flagfb.

## EXACT NEXT STEP (written Sat 11/28 07:56 PM ET by `TZ=America/New_York date`; STOPPED FOR THE NIGHT by the lead; t-eng-w3 c020ffa3 by ls-remote)
NOT FROZEN. Code head 803ddd42 = t-eng-w3 68bd86b2 merged by hash into the fix; vs 68bd86b2 only tower.ts + tower.test.ts. NOT pushed to
t-eng-w3 (the lead's order). Counts so far on 803ddd42 (files on t-eng-flagfb-late, ENG-FLAGFB/late/):
- tsc 0; the toy green; the CI tool line (gates.yml:157, CI=1 FORCE_COLOR=1 pipefail) pass 354 fail 0 todo 1 EXIT 0.
- 3-1 on the REAL merged code (kit c21d2c28 + 68bd86b2 = c6cbf584 before; + 803ddd42 = 59240897 after), 16 rolls (seeds 1-5 then 6-8):
  BEFORE pool short 99, flags 22 (16/16 rolls, all 'none before the hard node n11'), ask 48; AFTER pool short 99, ask 48, flags 0 (0/16).
- The lock vs 68bd86b2: 102/102 unchanged, 3264 builds, the JSONs byte-identical (md5 ffe18cdb...). 1-4 unmoved: no castBots owed.
- The D168 set (614 files), KILLED at the stop: shard 1 ok 744 / 0, shard 2 ok 404 / 0, shard 3 ok 918 / 1 not ok:
  src/game/mixer/support.test.ts:42 (test at :27) 'no seated island-earth stone in gen2 1-1 seeds 1-24'. UNTRIAGED (not run alone: the
  stop). Likely inherited: 1-1 is a run stage, towerFlags runs only on towers, and 1-1's 32 lock builds are byte-identical to 68bd86b2's.
LEFT, in order: 1. `npx tsx --test src/game/mixer/support.test.ts` ALONE on a worktree of 68bd86b2 and of 803ddd42: inherited (same red
on both: name it, file:line, to '@parent') or mine (fix). 2. The D168 set again, whole, 3 shards, each its own background job with a 2 h
timeout (a single wrapper hits the 30 min cap). 3. FREEZE 803ddd42 -> '@parent' with the hash; HOLD. 4. At the lead's 'your turn' (queue:
the thorn beds, R-165.609, this, the time model): merge the then-tip by hash (c020ffa3 or newer: dyPx in pipeline.ts + types.ts), re-check
only files changed on BOTH sides + their tests (tsc, tower.test incl. the toy, the flag verdict tests, dyPx.test), ff t-eng-w3, ls-remote equal.
Scratch trees (r1a, r1b with r1count.mts) are NOT committed; rebuild them from the hashes above.

## Done-items
1. RED TOY FIRST (tower.test.ts `towerFlags falls back inside its own check's window`, cases a-d; TOY.md). RED on the base 4c7712a9
   (toy-red-4c7712a9.txt: "a flag inside the check's window before the hard node at 10300: 3500,4500,7400,11300,12600,14580"), GREEN
   with the fix (pass 1 fail 0), PLANT (the `?? bestIn` removed) RED with the same message (toy-plant.txt).
2. THE FIX (tower.ts): `export const HARD_REACH = 150` (:1462), read by the placer (:1484 `bestIn(h - rule.before, h - rule.clear) ??
   bestIn(h - rule.before, h + HARD_REACH)`) and the verdict (:1515, was the literal 150). Keep-clear: blocked spots never enter
   `cands` (:1470). The rule's numbers unchanged. No stage id, seed or x.

## Counts
- 3-1's REAL ROW (KIT-W3a's r1count.mts, ENG-FLAG's probe, FAMILIES=1, seeds 1-8 x both settings = 16 rolls). Scratch trees ONLY (never
  committed): t-kit-w3a c21d2c28 + t-eng-flag-b c076b8d2 (the glow marker) + the tip 4c7712a9 = f3900242 (BEFORE); the same + this fix
  032c75c2 = 33e20153 (AFTER). r1/r1count-*.txt.
  BEFORE: FAMILIES pool short 99/16; flags 22/16; ask 48/16; FLAGS 16 of 16 rolls carry a flag error, all 22 'flags: none before the
  hard node n11'. AFTER: FAMILIES pool short 99/16; ask 48/16; FLAGS 0 of 16. 'none before n11' 22 -> 0; every other family unchanged.
  The rolls still refuse 16/16 on the kit's own families (n13 signature 'pool short' g: 6 in the pool, 6 laid; 'ask': n9 Pb1<->Pb<,
  n12 Sf1_<->Sg1_<): KIT-W3a's data, not this box's (counted apart).
- THE LOCK vs 4c7712a9: lockall --layouts 16 --out on the base and on 032c75c2: 3264 builds of 102 stages each; 102/102 unchanged, the
  two JSONs byte-identical (md5 5ded36cf...; lock-vs-4c7712a9.txt, lockdiff.py). 1-4 (a tower) did not move: no castBots owed (D170).
- tsc 0. generalitycheck PASS (26 literals, 26 known). knowncheck 0. roadmapcheck PASS, timecheck PASS (full history fetched).

## Polish check: engine placer only; no screen changed; 3-1 is not on Matt's link: no stills owed.

## Pushback
None. (The toy's red needed one shim line, `export const HARD_REACH = 150`, on the base so the test imports; the base placer's code path otherwise.)

## Suggestions (ready packet, the lead to rule: law 10's spread)
- The RUN placer's twin: pipeline.ts:3611-3612 places a hard node's flag only in [x0 - before, x0 - clear]; its check :2071 accepts up to
  x0 + 150 (a literal). Same fallback, one shared constant; moves shipped run stages: red toy, plant, lock, castBots 1-40 each (D170). xhigh, 1 box.

## Unresolved
- Not frozen, not landed: EXACT NEXT STEP (support.test.ts:42 untriaged; the D168 set to re-run whole).
- R-165.617's run-placer twin (Suggestions): not done, outside the ruling.
- 3-1 still refuses 16/16 on KIT-W3a's own families (pool short n13 'g', ask n9/n12): the kit's, not the placer's.

## Method update
- dispatch-packet.md's toy line: "a placer toy reproduces the real case's neighbours (the passes before and after it)": my first toy (a lone
  hard node) was green on the base, the span pass's 2,000 px `last` steps landing in the window by luck; 3-1 needs `max` spans round it.

## Turnover note: engine-core.md §0zr-FLAGFB (kept beside §0zr-FLAG at the merge).
Learned: the tower flag rule has three passes (hard, min, span); a fix to one is only proven when the toy shows the other two cannot
rescue or undo it. Lessons applied: D15 (probe before blaming), D19 (the verdict and placer read one constant), D168, D170, rule 22.
