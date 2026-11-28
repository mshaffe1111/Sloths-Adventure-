# ENG-ROOF: a down tower never roofs a bounce piece: his head room over it and its throw column kept, in the tower piece for every world (R-165.594)

## EXACT NEXT STEP (box 4 end; (b) FROZEN at ae212a7f, step 1 ALL GREEN, sent to the lead; (A) in code at ef0f9d52, not frozen)
1. STEP 2 GREEN on frozen ae212a7f (sent): tool line 355, 354 pass, 0 fail, 1 todo (= box 2's); tipwalk PASS; registrycheck PASS; tierBots 9/9.
2. Relay 1 of 2 READ: TAIL-ROOFB-b (shards 4-6) GREEN. On relay 2 (TAIL-ROOFB-a, 1-3) green: t-eng-w3 is dcccd164 (ls-remote), an
   ancestor of ae212a7f, so fast-forward it to ae212a7f (if its tip moved: merge it by hash, tsc + the 8 tower files); ls-remote; hash.
3. (A) at ef0f9d52 (tower.ts 4c runOnto, ontoWood shared with 4b, steals in fair/unfair; toy 'ENG-ROOF (A)' RED/GREEN/planted done):
   KIT DONE: the kit's 48 rolls (e80ca0aa + (A) + probe patch, frozen): 0 refusals on 0 rolls ((b): 4 on 4), 0 errors; 8 of 48 moved
   vs (b) (kit-moves-b-to-A.txt): seeds 11, 19 both settings now lay the asked seed (intended); n21 e2 e6 e20 same seed: platform
   diff (samesed-moves-b-to-A-pdiff.txt, ids dropped): sections, vines, ropes, zones, pickups, foes, flags same; 1-4 catches each
   re-laid as one run-on piece (n21 359-539+261-359 -> 269-539@2614; e2 689-773 -> 619-773@9600), none near a bounce. Running past
   the line on a frozen tree of f8019a13 (src = HEAD's; seedlist 1-4 there PASS, 100 seeds, 0 refused): lockall --check vs lock-base +
   keyset.mjs (box4/lock-check-A.txt; a shipped stage that moves is traced with castBots vs MAIN, D170/D132). Then seedlist 1-4; freeze
   (tsc 0, generality PASS at ef0f9d52; 8 tower files 126/126); hash to the lead for tails; land by hash after (b) lands. Stills/castBots on the moved kit
   rolls when the lead rules (a draft; no drawing changed).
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
## Moved verbatim: box 1's 2-7 (polish, pushback, suggestions, method, turnover, learned) box1-sections.md; boxes 2-3 boxes2-3-sections.md.
## Box 4 (ENG-ROOF-d): (b) frozen; (A) the run-on onto wood (files: box4/)
- STEP 1 on a chattr-frozen ae212a7f (src = 1fa9eaa2's): lockall --check vs lock-base-4f49571e0: 102/102 unchanged, exit 0; keyset.mjs:
  3264 = 3264 keys, 0 only in base, 0 only in candidate, 0 differ; `cmp`: the two JSONs byte-identical (no castBots owed). w3.test.ts
  whole 10/10; seedlist 1-4 --check PASS (100, 0 refused). The tower-importing test files by an import grep: exactly 8; 7 at 115/115
  (box 3) + w3 10/10. ALL GREEN, sent to the lead at once: ae212a7f is the frozen head.
- (A)'s RED: box 3's dump was the lay's output, not its input; a toy from it lays (a bridge 145-254). The kit's real tower input
  (box4/dump-11, -19.jsonl, PROBE_DUMP at the TowerRefusal, scratch tree only) replays the refusal; cropped to y 3790-4700 with a
  floor (12 pieces, 2 vines) it is still the same line: the vine top at the wood's end bars the bridge (it starts a hop past the vine).
- THE CHANGE (tower.ts): 4c runOnto, after step 4 and 4b fail: the piece run on at its height, 10 px at a time to RUN_ON (120, 4b's
  12 steps), until its new fall line is LAND_IN inside sound wood and a full-speed walk off lands on that wood first with LAND_IN,
  both settings (ontoWood: 4b's 'needs no bough' branch, moved out unchanged, shared). steals (in fair and unfair): no later piece
  takes a run-on's walk-off landing with his middle under LAND_IN in (the toy found it: Easy 11's bridge 307-518@4216, laid after
  the run-on, took the walk-off at 15.9 px; with steals, a step-2 bridge 211-487 serving the end at x 397 takes the run-on's place).
- TOY tower.test.ts 'ENG-ROOF (A)' (Easy 11 and 19): RED on dcccd164 and on ae212a7f (11: 497 px, 19: 498 px, the kit's own lines);
  GREEN; planted: 4c out RED (497 px); steals out RED ('his middle lands at x 323, under 16 px inside x 307-518'); cmp restored.
  tsc 0; generality PASS; the 8 tower files 126/126 (frozen f8019a13). KIT: 0 of 48 rolls refused ((b) 4, base 56), 0 errors; 8 moved vs (b) (next step 3).
- Learned: dump the INPUT at the refusal, not the lay: a toy from the output lacks what barred the mend (here a vine top). A walk-off
  checked when a piece is laid is not the walk-off as laid: later puts can take it (steals). LESSONS: D15 D30 D36 D46 D52 D57 D59.
