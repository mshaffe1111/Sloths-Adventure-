# ENG-THORN (R-165.604): box 1 3:04 PM ET, box 2 3:41 PM, box 3 written 4:05 PM Sat 11/28 by `date`; base t-eng-w3 dcccd1641 + ae212a7f0 (3669b690c)
Branch t-eng-thorn-wip (safe-keep; NOT frozen, NOT landed). t-eng-w3 merged by hash: 5772463958 at e0e51b658 (box 2), e55091bca at 01aca27f (box 3).
## Box 1 (kept short; full text: git show 3a9ebccda:reference/qa-reports/ENG-THORN/REPORT.md)
- Painter keyed by art, no world number: src/game/hurtBeds.ts HURT_BEDS {'w1-thorn','w3-thorn','w3-moss'}; protoArt.ts draws it. World 3's
  row: w3.ts hurtFloor 'w3-thorn' (Normal), hurtLooks.easy 'w3-moss' (Easy, 3-1.md :30). World 1 names no HURT_BEDS row (pitPainter
  'w1Pits'): its pieces are as they were. Wall-less tower bed (bakeLone). dropsOf: a HURT_BEDS hurts-true bed reads 'hurt-art'.
- Art: W1's brambles; W3 thorn art W2-14-a/-15-d is the lead's job. Base suite dcccd1641 (lead): 4199, 4196 pass, 0 fail, 3 known todos.
## Box 2 (full text: git show 42cb40c36:reference/qa-reports/ENG-THORN/REPORT.md)
- drop.hurt-must-take (verdicts.ts mustTakeVerdicts): a heart drop under a descent off a storey ABOVE its lip (an end within 2 px of the
  bed's edge is the gap itself) is refused, in judgeRoll (JUDGED stages only) AND folded into the down tower's checks (pipeline.ts tower
  `falls` -> towerMiss: the 3-1 path; the lead's ruling keeps both). Descents: tower.ts towerDescents. Easy's moss in dropsOf: a
  HURT_BEDS hurts-false bed in a soft zone reads {putback take-off, 'pit-floor-art'}. Full lock 3669b690c vs 2421e97bb 102/102 unchanged.
- Architect-level (the lead approved, 11/28): verdicts.types.ts VerdictName += 'drop.hurt-must-take' (verdicts.test count 20 -> 21);
  verdicts.ts Judged11 += descents?: {x, end, y0, y1}[] (optional: every other caller unchanged).
## Box 3 (started 3:46 PM by `date`; the lead's rulings on box 2's pushbacks: keep both paths; THE EASY-MOSS LOOP fixed before the freeze)
1. **The Easy-moss loop, FIXED** (31db2ea4e; src identical to the frozen 4556b267a the runs read): mustTakeVerdicts refuses EVERY drop
   that sets him back (heart, put-back to the take-off, put-back to the last still ground) under a must-take descent, on both paths
   (judgeRoll and the tower fold). Why: engine.ts heartFall/soft put-back sends him to softAt, the last still ground = the shelf he walked
   off, so he fell in again forever. Ground below (`floor`) or a climb-out sets him back nowhere: never refused. The line says which:
   "the soft floor ... sets him back on the shelf he walked off, a loop". PLANTED RED on 663711e39 (both): w3Thorns test 5 (Easy put-backs
   to the take-off and the last still ground under the descent: accepted; plus clean twins: ground under a descent, the moss hollow's own
   lip) and test 6 now Normal + Easy on 3-1's real tower (Easy 1: the planted shelf over x 760..846 accepted). Green: w3Thorns + verdicts +
   tower 94/94, tsc 0. Not covered (named): a descent with no catch under it at all (towerDescents emits none) and a climb vine's bottom.
2. **Merged t-eng-w3 e55091bca by hash** (the lead's message): 01aca27f, clean, pushed. **Lock** (base e55091bca vs head 01aca27f, 16 layouts x both, per world, frozen trees): World 1 BYTE-IDENTICAL (320 builds, key sets equal, 0 moved). Before the base moved: base 5772463958 vs 4556b267a, Worlds 1-3
   byte-identical (960 builds). merged pair, per world: **FULL LOCK 102/102 stages, 3264 builds, all 10 worlds byte-identical, key sets equal, 0 moved** (every run exit 0).
3. tsc 0 on 01aca27f; knowncheck 0 (docs head). roadmapcheck PASS, timecheck PASS (after unshallow). UNRUN: w3Lure/w3Level/w3Noise (tried on the frozen 01aca27f at the line: over 95 s, cut, no result), the full suite (3 shards), pre-freeze (D168). (a) is NOT frozen.
## Polish check (box 3)
Stills (tools/engine/hurtshoot.mjs, new, proven by this run): 3-1 seed 1 + the thorn toy on a frozen scratch tree at 01aca27f, Pokey on
the lip beside the bed, 844x390 + 390x844, dsf 1. BUILT (printed by the game, D62): Normal bed 'w3-thorn' zone hard; Easy 'w3-moss' zone
soft; bed x 760..846 y 1275 (86 x 90), lip y 1121. Sheet: reference/qa-reports/ENG-THORN/shots/box3-3-1-thorn-moss-sheet.jpg.
**FAILS the polish bar, both settings (an art + geometry job, the lead's):** Normal: the brambles are a small tangle (~30 px, a third of
Pokey's 89.1) FLOATING mid-shaft, no bank, base or hollow walls under or beside them: it reads as a scribble in the air, not a thorn bed
he must not land in. Easy: the moss is a hard-edged dark rectangle floating in the same spot: reads as a tile, not soft moss. The danger
(Normal) and the safety (Easy) do not read; the brambles do not sit in the grotto. NOT fixed here (no new art; the bed's wall-less
geometry is the tower's lay). (a)'s code is right; its LOOK is not ready for Matt.
## Pushback (box 3)
1. Box 2's pushback 2 still holds: "must take" is EVERY walk-off end of a down storey (the route record has no leaving end), now on Easy
   too: stricter, never looser. An Easy move in the lock would be a spare end over a soft pit being refused: trace it per row.
2. The verdict keeps its approved name 'drop.hurt-must-take' for the soft (moss) case too: no new VerdictName (no Architect change);
   its line names which ("hurt floor ... costs a heart" / "soft floor ... a loop"). Architect may rename it 'drop.setback-must-take'.
## Unresolved / NEXT BOX (in order; deadline rule: (a) only, then (b))
1. Stills (if not judged above): a scratch tree at the head + the toy row (w3.ts `sections: [...W3_DOWN, ...W3_LEVEL, toy]`, the toy as
   w3Thorns test 4 builds it), frozen; `node tools/engine/hurtshoot.mjs <tree> <out> 3-1`; judge the 4 shots like Matt on a phone.
2. On the frozen head 01aca27f (or a newer merge): w3Lure/w3Level/w3Noise (UNRUN since box 2) and the full unit suite (3 shards).
3. Pre-freeze (D168: every test file importing verdicts.ts / tower.ts / pipeline.ts), FREEZE (a), hash to the lead for the shard
   tails; the CI tool line + tierBots; land on relay. The lead: the dark words and R-165.603 land next: merge t-eng-w3 again by hash.
4. (b) the hurt SHELF (box 2's packet ruling): planted, stills judged.
## Lessons applied: D59 (runs past the line named UNRUN, never "it will finish"), D62 (each still prints what the game BUILT: zone soft,
bed art), D41 (bed vs Pokey's 89.1), D57 (queue read at every push: the lead's t-eng-w3 move read at 4:00 PM, merged at once), D30.
## Learned: a lock that writes only at its end loses everything at a box line: run it one world per call (each world's file kept as it
lands; ~1 min a world here, the whole lock ~10 min a tree). And a moved base makes a running lock stale: merge first, then lock.
## Method update (gates.md, proposed): the lock is run per world (lockall --stages <one world>) with a key-set diff per world, so a box
line or a base move keeps every finished world. Turnover: engine-core.md at task end (ENG-THORN continues: (b)).
