# ENG-THORN (R-165.604): box 1 3:04 PM ET, box 2 written 3:41 PM Sat 11/28 by `date`; base t-eng-w3 dcccd1641 + ae212a7f0 (3669b690c)
Branch t-eng-thorn-wip (safe-keep; NOT frozen, NOT landed). t-eng-w3 5772463958 (the lure, the lead's message) merged by hash: e0e51b658 (clean).
## Box 1 (kept short; full text: git show 3a9ebccda:reference/qa-reports/ENG-THORN/REPORT.md)
- Painter keyed by art, no world number: src/game/hurtBeds.ts HURT_BEDS {'w1-thorn','w3-thorn','w3-moss'}; protoArt.ts draws it. World 3's
  row: w3.ts hurtFloor 'w3-thorn' (Normal), hurtLooks.easy 'w3-moss' (Easy, 3-1.md :30). World 1 names no HURT_BEDS row (pitPainter
  'w1Pits'): its pieces are as they were. Wall-less tower bed (bakeLone). dropsOf: a HURT_BEDS hurts-true bed reads 'hurt-art'.
- Art: W1's brambles; W3 thorn art W2-14-a/-15-d is the lead's job. Base suite dcccd1641 (lead): 4199, 4196 pass, 0 fail, 3 known todos.
## Box 2 done-items (lead's ruling (a))
1. **drop.hurt-must-take** (verdicts.ts mustTakeVerdicts, in judgeRoll): a heart drop whose column holds a descent off a storey ABOVE its
   lip (not the hollow's own lips: an end within 2 px of the bed's edge is the gap he jumps) is refused. Descents: tower.ts towerDescents
   (every walk-off end of a standable piece, an end at a wall none, a neighbour he walks onto none, with the first catch under it).
   judged11 (pipeline.ts) hands a down tower's descents to judgeRoll. PLANTED: w3Thorns test 5 RED on 3a9ebccda (accepted), green;
   verdicts.test planted('drop.hurt-must-take') + its clean twin (a lip's own fall accepted).
2. **It also refuses 3-1's rolls**: judgeRoll runs ONLY on JUDGED stages (reach.ts:99 judgedOnArcs; pipeline.ts applyVerdictsOn: every
   other stage gets NOT_JUDGED_ALL), so a judgeRoll-only verdict refuses nothing on 3-1. The same verdict is folded into the down tower's
   checks (pipeline.ts tower `falls` list -> towerMiss, every stage with a down column, legs included, shifted to the column's frame).
   Proof on 3-1's real tower (w3Thorns test 6, the thorn toy, seeds 1-3 Normal): its own descents never land in the bed (0), a shelf
   planted 400 px over the bed is refused. Test 4 (seeds 1-3 x both settings, errors []) shows the fold refuses none of the toy's rolls.
3. **Easy's moss in dropsOf**: a bed that hurts nothing (HURT_BEDS hurts false) in a soft zone reads {putback take-off, 'pit-floor-art'}.
   PLANTED: test 4 RED on 3a9ebccda (easy 1: ends heart, look 'ground'), green; dropVerdicts [] on both settings. World 1 by construction
   unchanged (its floors name no HURT_BEDS row); the lock below is the proof.
4. Checks on head 2421e97bb (engine code; a8a11f42b adds test 6 only): tsc 0 (also on a8a11f42b); w3Thorns 6/6, verdicts, tower, hurtFloor
   109/109 (fix3.log + t6); **lock Worlds 1+3**, 16 layouts x both, base 3669b690c vs head: 20/20 stages unchanged (640 builds each). The
   lock never hashes drops or verdicts (lockall.ts:17-18), so a direct diff (tools/engine/runs/dropsW1.mts <root> <out>): World 1's drop
   records and verdicts (notJudged less the new name) IDENTICAL, 120 builds (1-1..1-10 x both x layouts 1-6), 1818 drops, 534 heart.
   Suite shard 1/3 on 2421e97bb: 1579 tests, 1578 pass, 0 fail, 1 todo (shards 2-3 UNRUN). FULL lock (16 x both, 3669b690c vs
   2421e97bb): 102/102 stages unchanged, exit 0, after handover. On the merge e0e51b658: tsc 0, w3Thorns/w3/hurtFloor/verdicts/lureBots/lureLay 87/87 (w3Lure/w3Level/w3Noise UNRUN). Fast gates (236e16776): PASS.
## Architect-level changes (name them to the Architect; the verdict needs both)
- verdicts.types.ts VerdictName += 'drop.hurt-must-take' (ALL_VERDICTS follows; verdicts.test's count 20 -> 21: a name added, the test
  still reads the union off the file). verdicts.ts Judged11 += descents?: {x, end, y0, y1}[] (optional: every other caller unchanged).
## Polish check
NOT DONE (box 2 either): no stills of the bed. shoot.mjs shoots a stage's DESIGNED roll at 20/50/80% spots; the thorn bed exists only in
the toy row (no 3-1 section lays a hurt jump yet), so it cannot be shot as is. Unjudged: the wall-less bed (~41 px brambles vs Pokey's
89.1 on a bare 90 px moss_stone block in the shaft) may read as a smear or a gravestone. Landing (a) waits on these stills.
## Pushback
1. "it runs in judgeRoll" alone does not refuse a 3-1 roll (item 2's evidence); hence the tower fold. Lead: rule whether 3-1 gets a JUDGED
   row, or the tower fold stands as the 3-1 path.
2. "a drop he must take" is read as EVERY walk-off end of a down tower's storey: the route record (tower.ts routeOf) holds section entry
   and exit only, never which end he leaves by, so the verdict cannot tell a must-take end from a spare one; stricter, never looser.
   Not covered: a climb vine's bottom over a bed (towerDescents reads walk-off ends only).
3. FOUND, NOT FIXED: on Easy the moss hollow is a putback to the TAKE-OFF; under a must-take descent the take-off is the shelf he walked
   off, so he falls again: a loop. mustTakeVerdicts refuses heart drops only. Next box: plant an Easy putback-take-off drop under a
   descent (red), widen the verdict to every drop that sends him back to the take-off, re-run the lock (it may move other worlds' down
   towers if any soft pit sits under a descent: that would be a real softlock, traced per row). Not changed in box 2: the lock was running.
## Unresolved / NEXT BOX (in order; the DEADLINE RULE applies: (b) is NOT started, so the next box freezes (a) alone and lands it)
1. Stills of the bed at phone size, upright + sideways, Normal thorns + Easy moss: a scratch tree (never committed) adds the toy row to
   3-1's sections (w3Thorns test 4's `toy`, maxPerStage 1), runs shoot.mjs-style: __play('3-1', seed), find platforms pit 'hurt' via
   __engine(), pin Pokey on the lip beside it; print the BUILT setting from the game (D62). Judge; fix LONE_OVERHANG / bed scale or name it.
2. Suite shards 2-3 and w3Lure/w3Level/w3Noise on the frozen head (the full lock is done: 102/102 on 2421e97bb; re-run it after the merge).
3. Pre-freeze (D168), FREEZE, hash to the lead, CI tool line + tierBots, land on relay.
4. (b) the hurt SHELF after (a) lands: piece-level hurt mark (types.ts, approved), bed on the shelf top at Pokey's scale, verdicts (route
   never stands on it; every drop onto its storey has a safe shelf with margin, D46), Easy moss; planted; stills.
## Suggestions (Architect): hurtFloor.easyArt typed field; w1Pits' hollow geometry world-agnostic; the route's leaving end per storey.
## Lessons applied: D41 (Pokey 89.1), D43 (no world literal: the verdict reads drops and descents, keyed by data), D46 (landings with
margin: (b)'s verdict), D57 (queue read at each push: empty), D59 (unfinished runs named UNRUN), D30 (times from date), law 22 (my
comments broke hurtFloor's 'general by data' grep: fixed the comments, not the test).
## Learned: before trusting "the verdict runs in X", grep where X is CALLED: judgeRoll is gated by judgedOnArcs, so a new verdict there is
inert on every unjudged stage. Clock: `date` read 9 min in where feel said 20; plan from the clock.
## Method update: gates.md: a new verdict names every path that applies it (judgeRoll on JUDGED stages, the tower list elsewhere), one
planted test per path; the lock never hashes drops/verdicts: a drop change carries its own diff (dropsW1.mts). Turnover: engine-core.md at task end.
