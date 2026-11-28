# ENG-THORN (R-165.604), box 1: written 3:04 PM ET Sat 11/28 by `date`; base t-eng-w3 dcccd1641 + ae212a7f0 (merged by hash, 3669b690c)
Branch t-eng-thorn-wip (safe-keep; NOT frozen, NOT for landing yet). Lead rulings this box: BOTH (a) then (b); (b) is a type field (Architect-level, approved).
## Done-items (box 1)
1. Painter, world-agnostic, keyed by art: src/game/hurtBeds.ts HURT_BEDS {'w1-thorn','w3-thorn','w3-moss'}; drawHurtBeds draws a hurt floor by its
   piece's floorArt (no world number; protoArt.ts calls it after the ground, every world). World 1's look untouched BY CONSTRUCTION: the lay
   stamps floorArt only where WorldManifest.pitPainter is absent (pipeline.ts hurt branch); World 1's manifests all spread w1World()'s
   pitPainter 'w1Pits' (w1Arc12:274, w1Arc15:433, w1Arc16:460), and the one floorArt World 1 lays ('w15-creek') has no HURT_BEDS row. w1Pits.ts:
   only `export` added to hurtPits and bakeThorns. **The lock is NOT yet run** (next box, item 1): by construction is not proof.
2. World 3's row: w3.ts w3Manifest hurtFloor {thorns, 'w3-thorn', depth 150-170, clearStart 1300}; hurtLooks.easy {'w3-moss'}: Easy's soft
   hollow draws moss (3-1.md :30). Lay: easy -> hurtLooks.easy ?? hurtFloor (pipeline.ts).
3. Tower: a hurt floor with no wall to it (a tower's lips are 24 px branches) is found and drawn on its own width (hurtBeds bakeLone).
4. Tests, src/game/gen2/worlds/w3Thorns.test.ts 4/4 green. Planted: tests 1-3 RED on dcccd1641 (3/3); the painter's draw removed -> test 3
   RED; test 4 (3-1's real draft row, down tower, a hurt 80-89 px jump, seeds 1-3 x both) RED on 4bcf06739 ("drew nothing"), green on 1eb7af0c9.
5. Probe tools/engine/runs/thornTower.ts (3-1 draft, w3Drops' b jump marked hurt): 24/24 laid, 0 errors. Native 8-20 px gaps -> 9-20 px
   hollows (no bramble fits; he can't fall in): thorns in the shaft need the kit's wide gaps. WIDE=1 (80-89 px): 12/12 laid, 82-89 px hollows,
   heart on Normal / soft on Easy, the storey under the floor 83 px+ below its bottom where present.
6. Verdict honesty (part of the lead's (a)): dropsOf (pipeline.ts) read World 3's tower thorn drop as look 'ground' (planted RED on
   7de2da268, test 4); a hurt floor whose art HURT_BEDS draws as hurting now reads 'hurt-art'. World 1 unchanged (its floors name no row).
7. Near suites on head 546d2540 + comment fix: hurtFloor, verdicts, w3, w3Thorns, briefPits: 66/66 green (box 1 log near2.log). Caught on
   the way: hurtFloor.test 'general by data' (no engine line names what a floor IS: 0 'thorn' lines in pipeline.ts): my comments broke it;
   fixed the comments, not the test.
## Art (catalogue, src/game/art/inventory/w3.json)
- w3-props#thorn0-15 is a HANGING thorn vine (bud frames, footing "hangs", never drawn): not a floor bed. World 1's grounded brambles
  w1-thorn-bramble-long/-b (the bed's two shipped files) are tagged for worlds [3,6,10,1], grounded, scale 0.63: 'w3-thorn' draws them.
- Unshipped World 3 thorn hazards in the catalogue (world 3 first): W2-14-a (1134x611), W2-15-d (977x539), grounded, ready, on
  art-raw-2026-11-07 only. If the grotto stills say the W1 brambles do not fit, packing these is the lead's art job (no new art made here).
## Polish check
NOT DONE this box: no stills yet (thorn gap / tower thorn floor / Easy moss, upright + sideways). The wall-less bed's size is unjudged:
an 82-89 px floor gives brambles ~41 px tall (vs Pokey's 89.1) on a bare 90 px moss_stone block hanging in the shaft: may read as a smear
or a gravestone. Judge on stills before any landing; fix or name.
## Unresolved / NEXT BOX (exact steps, in order)
1. Lock on FROZEN trees: base `npx tsx tools/engine/lockall.ts --layouts 16 --out lock-base.json` (wt-base, dcccd1641 + ae212a7f0), branch
   `--intended <none> --check`; World 1 must be byte-identical; trace any row. castBots vs MAIN only if a shipped stage moves.
2. The verdict the lead ruled for (a), planted, STILL OPEN: REFUSE a hurt floor in the column of a drop he must take (tower route falls,
   pipeline towerFalls / st.gen2.tower.route). AND close the gap found: dropsOf (pipeline.ts:4736) never saw the tower's hurt floor (0
   errors while drawn as bare ground): Normal's half DONE (item 6 above); CORRECTION: my probe read only buildGen2Stage's errors; drop.look-lies
   is judged in judgeRoll (verdicts.ts:186, the roll/seed-list path), so 'no verdict refused it' is UNPROVEN: judge the toy through judgeRoll.
3. Stills (tools/art/kitaudit/shoot.mjs) of beat 4's thorn gap (a run row: 3-2's ALONG draft) and the tower floor, Normal + Easy, upright
   + sideways, at phone size; judge; fix the bed's scale/overhang (LONE_OVERHANG 6) or name it.
4. (b) the hurt SHELF: piece-level hurt mark (types.ts, Architect-level, approved), bed on the shelf top at Pokey's scale, verdicts (route
   never needs to stand on it; every drop onto that storey has a safe shelf with margin, D46), Easy moss; planted; stills. If (b) is not
   done when box 3 starts: freeze (a) alone and land it.
5. Full unit suite on the branch head. Base suite (step 0, wt-base dcccd1641, 2 shards): UNRUN to the end at handover (3:14 PM ET): 1354 ok,
   0 not ok so far; re-run it in box 2 if the container is gone.
6. Easy's moss in dropsOf: its drop still reads ends 'heart' (Easy waives the heart, the look rule says hurt-art); with 'w3-moss' (hurts false)
   it must read as the soft drop it is (a soft look, 3-1.md :30): plant it (test 4's Easy rows), then fix.
## Pushback: none on the packet; the facts it listed held (types.ts:133-136; no hurtFloor in w3.ts).
## Suggestions: Architect: make the Easy look a typed field (hurtFloor.easyArt) in place of the 'easy' key in hurtLooks; and rename
w1Pits.ts' shared hollow geometry (hurtPits, bakeThorns, hollowSpan) into a world-agnostic module.
## Lessons applied: D41 (Pokey 89.1 drawn height), D43 (no world literal: keyed by art), D57 (queue read at every push), D30 (times from date).
## Learned: a tower's hollow has no walls (lips are branches), so any finder that needs a wall to the floor goes blind in a tower; probe
the real row (3-1's draft) before trusting a place flag's meaning there. Also: clock the box with `date`, not by feel.
## Method update: level/engine toy probes: keep a runs/ probe that copies a REAL world section test-side with one flag changed (thornTower.ts).
## Turnover note: engine-core.md not yet rewritten (the task is not ended; the last box rewrites it).
