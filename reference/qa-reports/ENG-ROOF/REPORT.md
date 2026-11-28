# ENG-ROOF: a down tower never roofs a bounce piece: his head room over it and its throw column kept, in the tower piece for every world (R-165.594)

## EXACT NEXT STEP (box 2 end; RULED: class A accepted; (a) land ba8f4b10, then (b) at once, the next B box if this one ends)
1. (a) LANDED: t-eng-w3 = dcccd1641ae661fe9ae07f1eec5b4334bce608af (= ba8f4b10 + 44e0bbbdb by hash; ls-remote equal; hash sent).
2. (b) THE MEND BESIDE THE COLUMN (3-1 READY needs 0 throw-column refusals at roll 0). tower.ts step 4 (dcccd164 :591; xs :615, the pick :630,
   the refusal :359): before it refuses, try a catch left or right of each bounce's column (span +-22), the nearest a plain walk-off or full jump
   lands with margin (D46: in the toy the fall line is IN the column, so beside is a jump's landing, never a mid-air steer), head room kept; SLIDE (out 60, back 30) and catchW 180 shut it out today. RED first: easy 3 roll 0 (end 500-660 @5720 on the base too, bounce
   470-540 @6044; base laid 386-590 @5896, 148 px over it: he lands on it); easy 9's end (737-917 @5761) is one the fix's pass laid. Then the kit's 48 rolls with
   box2/trace.mts + cmp.mjs + pdiff.mjs (ids dropped) and the probe patch (every roll's refusal), NEVER refusals.mts; every move traced;
   the lock; freeze; hash to the lead for tails. GEOMETRY (box2/classB-geometry.txt): 11 of 12 refused ends sit 293-350 px over a
   bounce whose column overlaps them: under the end a catch needs >= 84 (HEAD) and <= 63 (328 - 265): no height fits, only BESIDE. TOY
   RED on dcccd164 (box2/red-b-probe.mts, box 1's toy): gap 328 REFUSED, 293 needs none, 350 laid 266 over the cap: gaps 300-348 refuse.
## 1. Done-items with evidence (t-eng-w3 4f49571e0 by `git ls-remote` at 1:05 PM ET and unmoved at every check since)
1. TOY RED then GREEN, tower.test.ts 'towerCatches going down never roofs a bounce piece ... (ENG-ROOF, R-165.594)': the kit's shelf,
   cap and cap shelf as a toy. RED on 4f49571e0: `cap 569: the catch at x 744-924, y 501 lies 68 px over the bounce cap: his head room
   is 84` (red-toy-before-fix.txt, the kit's own 68 px case). GREEN on the fix (green-toy-after-fix.txt): 714-894 @298, 271 px over;
   cap 669 (base: 168 px over, head room kept, inside the throw) -> 714-894 @387, 282 px over (toy-probe-both-trees.txt).
   EACH HALF NEEDED: the head-room half alone (`|| thrown` out) is RED, `cap 569: the catch at x 744-924, y 387 lies 182 px over the
   bounce cap, inside the throw (265 px)` (planted-no-throw-column.txt); tower.ts restored, `cmp` equal.
2. KIT SEED: w3.test.ts whole on t-kit-w3a e42e28bc1 + this fix (scratch tree): pass 12 fail 0, the head-room test (7) GREEN, red there
   before ('normal 9: x 774-844, y 8434 lies 68 px under x 745-925, y 8366'), 1:10-1:14 PM ET (kit-w3-e42e28bc1-plus-fix.txt).
3. LOCK: 1-4 ALONE `1/1 stages unchanged`; the FULL lock `102/102 stages unchanged`, 0 of 3264 builds differ (next step 1).
   3-1 REFUSALS (the lead's ask; refusals.mts, seeds 1-24, both settings): t-eng-w3's draft: 0 of 48 refused on both trees, all 48
   builds identical (refusals-31.txt). The KIT's pool: 0 of 48 refused with or without the fix, 0 errors on every roll, but 38 of 48
   rolls MOVED (refusals-31-kit.txt): a draft, nothing shipped; next step 2.
4. GATES on ba8f4b10: tsc 0; generality PASS (26 literals, 26 known); PRE-FREEZE (D168), every test file importing tower.ts (tower,
   towerBots, towerMend, legs, legsLay, camRepick, cameraFollow, w3): tests 123 pass 123 fail 0, 1:14-1:18 PM ET (prefreeze-ba8f4b10.txt).
   Hash sent to the lead; shard tails TAIL-ROOF-a/b started by the lead. Base suite: running; its one red so far (seedListChunk.test.ts
   :38, EPERM on mkdtemp in src/) is the chattr freeze, not the code: that file alone on an UNFROZEN 4f49571e0 passes 2/2
   (seedListChunk-base-open.txt). The shards on a frozen ba8f4b10 will hit the same EPERM.
5. LANDED: see box 2 (box 1 did not land: the ruling waited on the kit 3-1 trace and the shards).
## The fix (tower.ts `cramped`, the catch's room rule, only)
- A bounce piece counts as wood for his head room (HEAD 84 px), both flows. Going down, `thrown`: no catch across a bounce piece's
  column (its span, 22 px either side) from its top up to the bounce's rise (bounceV^2 / 2 gravUp = 181 px) plus HEAD = 265 px. Wood
  thinner than a wall is no wall (engine.ts:2750), so a catch in the throw takes the bounce meant for the lip.
- Narrower than the kit's diff (it made `solid` itself count bouncy, which also feeds storeyAt, passes and slotted).
- Side effect: when every catch height under an open end over a cap lies in the throw, the lay refuses the roll by name (TowerRefusal)
  and the seed search rolls again. On the kit's 3-1 it fires on 13 of 24 seeds (box 2: the "0 of 48" tool read only the last roll).

## 2. Polish check: no drawing changed; moved rows are judged by castBots. ## 3. Pushback: none.
## 4. Suggestions: ENGINE (lead's call): the throw-column guard for UP towers too; not in this packet's objective ("a down tower"), so not laid here.

## 5. Unresolved: (b), the mend beside the column (next step 2). Box 1's base suite verdict goes to the lead from box 1.
## 6. Method update: start from the kit's proven diff, then narrow it to the one rule the packet's WRITE line names, and plant each half separately: the
  head-room half alone still left a catch 182 px over the cap, inside the throw.
## 7. Turnover note: engine-core.md is outside this packet's WRITE list; proposed line: "tower.ts cramped: bounce pieces count for head room; going down
`thrown` keeps a bounce's column (rise + HEAD = 265 px) clear of catches; toys in tower.test.ts (ENG-ROOF)."
## Learned: a 'roof' over a bounce piece is an intercept on one-way wood: size the guard by the throw (rise + body), not by the body alone.
LESSONS APPLIED: D115 (both trees frozen), D57 (queue read each step and push), D36, D30 (times from date), D52 (cites checked last).
## Box 2 (ENG-ROOF-b): trace, lock, gates, landing (full trace: box2/TRACE.md; files: box2/)
- Box 1's count tool was wrong (D15): length signature + last roll's repairs only. Full diff: 43 of 48 kit rolls moved, 5 unchanged.
- CLASS A, 17 rolls: same seed, same sections; every removed piece lay in a bounce's throw column and is re-laid outside it, with its
  bridge run and mend catches; vines, ropes, zones, foes and flags unchanged. n18 371-494@8748 -> 264-444@8657. The fix's intent.
- CLASS B, 26 rolls (seeds 2,3,4,6,7,9,10,15,19,20,22,23,24 x both): roll 0 REFUSED (unmendable blind drop), so the seed search lays a
  different stage (the 41-platform gap: n3 160->195, seed 3->10946). RED as the packet words it. What it bans: 98-150 px over the bounce
  (lands on it: refusal right) on 6 seeds; only 212-220 px (his feet top out 33 px under it: HEAD's margin) on 5; head room on 2.
- LOCK: box 1's 102/102 unchanged (no castBots owed); t-eng-w3's own 3-1 draft 48/48 identical by full hash. GATES on ba8f4b10: tool
  line 354/355 (0 fail, 1 todo), tipwalk, registrycheck PASS, tierBots 9/9, seedlist 1-4 PASS (100); on dcccd164: tsc 0, tower 8 123/123.
- LANDING: t-eng-w3 44e0bbbdb -> dcccd164 (fast-forward, ls-remote equal), after both tails GREEN (the lead's relays) and the ruling.
- Learned: count moved rolls by a full diff, ids dropped, and refusals from every roll's log. LESSONS: D15 D57 D36 D30 D52 D117.
