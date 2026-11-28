# ENG-ROOF: a down tower never roofs a bounce piece: his head room over it and its throw column kept, in the tower piece for every world (R-165.594)

## EXACT NEXT STEP (hand-over 1:30 PM ET Sat 11-28; candidate ba8f4b10 FROZEN, base 4f49571e0 = t-eng-w3, both chattr +i worktrees)
1. THE FULL LOCK: DONE. Base `lock: wrote 3264 builds of 102 stages` (1:18-1:29 PM ET); candidate check `lock: 102/102 stages
   unchanged`, exit 0 (1:29-1:39 PM ET). Key sets 3264 = 3264, none only on one side, 0 builds differ, the two JSONs byte-identical
   (cmp). NO moved row: no rule-28 trace and no castBots owed. Files: lock-*.json.gz, lock-check-ba8f4b10.txt.
2. Trace one of the kit's 38 moved 3-1 rolls (normal 9) to its first moved part (rule 28) for the lead's ruling.
3. On ba8f4b10: `seedlist.ts 1-4 --check`; the CI 'rolled' lines (gates.yml:157, 160, 164); `tierBots.test.ts` (gates.yml:168).
4. If R-165.580 (t-eng-slide 44e0bbbdb) lands on t-eng-w3 first: merge its tip by hash, tsc + the 8 tower-importing files, then land.
5. Step 0's base suite: DONE (item 4). Shards: the lead's TAIL-ROOF-a/b on ba8f4b10.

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
   Hash sent to the lead; shard tails TAIL-ROOF-a/b started by the lead. BASE SUITE (step 0, frozen 4f49571e0, 1:06-2:00 PM ET): tests 4196 pass 4192
   fail 1 todo 3 (suite-base-4f49571e0-summary.txt). The 1 fail, seedListChunk.test.ts:38, is EPERM on mkdtemp in src/ (the chattr
   freeze, not the code): alone on an UNFROZEN 4f49571e0 it passes 2/2 (seedListChunk-base-open.txt). The shards on a frozen ba8f4b10 will hit the same EPERM.
5. LANDED: NO (the lead: do not land; the lock moved no row, so the ruling is on the kit 3-1 trace and the shards).

## The fix (tower.ts `cramped`, the catch's room rule, only)
- A bounce piece counts as wood for his head room (HEAD 84 px), both flows. Going down, `thrown`: no catch across a bounce piece's
  column (its span, 22 px either side) from its top up to the bounce's rise (bounceV^2 / 2 gravUp = 181 px) plus HEAD = 265 px. Wood
  thinner than a wall is no wall (engine.ts:2750), so a catch in the throw takes the bounce meant for the lip.
- Narrower than the kit's diff (it made `solid` itself count bouncy, which also feeds storeyAt, passes and slotted).
- Side effect: when every catch height under an open end over a cap lies in the throw, the lay refuses the roll by name (TowerRefusal)
  and the seed search rolls again (the toy with the cap 335 px under the shelf). On 3-1 it fired 0 of 48 times on either pool.

## 2. Polish check: no drawing changed; moved rows are judged by castBots. ## 3. Pushback: none.

## 4. Suggestions
- ENGINE (lead's call): the throw-column guard for UP towers too; not in this packet's objective ("a down tower"), so not laid here.

## 5. Unresolved
- UNRUN: seedlist 1-4, the CI rolled lines, tierBots (box 2, ENG-ROOF-b).
- WHY a room rule reshapes 38 of 48 kit 3-1 rolls whole (platform counts move by up to 41) is untraced: next step 2.

## 6. Method update
- Start from the kit's proven diff, then narrow it to the one rule the packet's WRITE line names, and plant each half separately: the
  head-room half alone still left a catch 182 px over the cap, inside the throw.

## 7. Turnover note
engine-core.md is outside this packet's WRITE list; proposed line: "tower.ts cramped: bounce pieces count for head room; going down
`thrown` keeps a bounce's column (rise + HEAD = 265 px) clear of catches; toys in tower.test.ts (ENG-ROOF)."

## Learned
- A 'roof' over a bounce piece is an intercept on one-way wood: size the guard by the throw (rise + body), not by the body alone.
LESSONS APPLIED: D115 (both trees frozen), D57 (queue read each step and push), D36, D30 (times from date), D52 (cites checked last).
