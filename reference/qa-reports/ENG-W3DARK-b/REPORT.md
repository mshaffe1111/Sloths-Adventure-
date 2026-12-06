# ENG-W3DARK-b REPORT (t-eng-w3dark-b). Stamped Wed Dec 2 10:34 AM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (updated Wed Dec 2 10:37 AM ET, at the context line, NOT FROZEN; the lead: one successor freezes the main merge and
this work together as ONE landing):
1) DONE at the line: the :602 re-pin's run on this head, logs/darkBots-602-repin-HEAD.txt ('--test-name-pattern="noLevelRead|going
   down, a ledge"', 4 tests matched: '# tests 4 # pass 4 # fail 0', EXIT 0; ok 2 is the re-pinned RED, found by shape).
2) STILL RED, inherited (identical on the base 401f4fca2 alone, logs/darkBots-BASE-401f4fca2.txt), NOT re-pinned here:
   - :849 = darkBots #36 'the give-up taken on a WOKEN light too (noWokeWait): the child on Easy toy roll 23 gives up the run-off rim
     at x 876, y 5509': ENG-BOTS31-b's by-property hunk is the second hunk of `git diff 665b47ea0 e8784c668 -- src/game/gen2/darkBots.test.ts`
     (the wokeToy / wokeWake rim toy); take it by hash and run it.
   - #14 'on Normal roll 15 the expert stands at most 3 s at 367's lip and never stalls there' and #15, its plant (noLipEnd, 'the
     expert goes to and fro at 367's lip on Normal roll 15'): pinned to roll 15; no re-pin exists yet.
   - #18 'followed by the point over his head (noLandAhead): the middle climbs roll 26's trunk back up ... twice or more': pinned to
     roll 26; no re-pin exists yet.
3) If t-eng-main31 has moved past 401f4fca2, merge its tip BY HASH.
4) The freeze runs still missing, once, on the landing head: the 3 suite shards (each total names a file it holds, checked against
   the expected count), tierBots, paintcheck on every listed stage, drawcheck, ciTests.known on both trees (the landing head and
   401f4fca2). Nothing in src/ draws differently here (protoArt.ts, engine.ts, terrain.ts identical to 401f4fca2), so paintcheck and
   drawcheck are expected unchanged vs the base; run them anyway.
5) Message '@parent' with every count line in this REPORT plus those.

## Branch
t-eng-w3dark-b = origin/t-eng-main31 401f4fca2 + origin/t-eng-w3dark fc9ef4bc2 merged BY HASH (665b47ea0, clean), then:
the R-165.659 toy (src/game/towerGround.test.ts), the :602 re-pin (ENG-BOTS31-b's hunk from e8784c668, by property), probes,
stills and count logs here.

## 1. R-165.648 on the merged head (ENG-W3DARK-a's fix, by hash)
- Toys darkWalls + darkCaps: '# tests 7 # pass 7 # fail 0' (7 expected).
- darkBots.test.ts on THIS head before the re-pin: '# tests 38 # pass 33 # fail 5' (logs/darkBots-HEAD-before-repin.txt). On the BASE
  401f4fca2 alone: the SAME 5 reds, '# tests 38 # pass 33 # fail 5' (logs/darkBots-BASE-401f4fca2.txt): all INHERITED (main's
  walk-off rule, ENG-26g, moved the dark toy's rolls). The reds by name: #14 'on Normal roll 15 the expert stands at most 3 s at
  367's lip' and #15 its plant (noLipEnd), #18 'the middle climbs roll 26's trunk back up' (noLandAhead), #26 = :602 'at Normal roll
  2's dip the child reads a double' (noLevelRead), #36 = :849 'the child on Easy toy roll 23 gives up the run-off rim' (noWokeWait).
  Every one is pinned to a roll number.
- :602 re-pinned BY PROPERTY with ENG-BOTS31-b's own hunk (origin/t-eng-bots31 e8784c668; the bar unchanged: planted a double AND a
  stand in that dip, unplanted a single and no stand; the dip found by shape over child Normal rolls 1-40). On this head:
  '# tests 4 # pass 4 # fail 0' (the :602 RED and the three roll-19/shape tests the pattern matches; logs/darkBots-602-repin-HEAD.txt). #14, #15, #18 and #36 are NOT re-pinned here (the brief named :602 only): ENG-BOTS31-b's
  :849 hunk is on e8784c668 for the lead to send; #14/#15/#18 have no re-pin anywhere I know of. Named for the lead, not hidden.

## 2. 3-1's R1 (counts lines)
- The LINE's own row (DRAFT_TABLE '3-1', kit 'w3'; ENG-MAIN31/probe/r1n.mts on this head): 'R1n COUNTS: 16 rolls on the real row:
  16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat' (base 401f4fca2: 15/16, the red
  R-165.648). logs/r1n-line-row-HEAD.txt.
- The KIT's row (scratch: origin/t-kit-w3a 47310da7f + this head 665b47ea0; only the kit-list unions in listed.ts / stageTable.ts):
  'R1n COUNTS: 16 rolls on the real row: 10 clean, 0 refused on FLAGS ONLY, 3 refused on something else, 3 threw; 13/16 lay every
  asked beat' (logs/r1n-kit-row-HEAD.txt). The same scratch on the BASE 401f4fca2: '5 clean, 8 refused on something else, 3 threw'
  (logs/r1n-kit-row-BASE-401f4fca2.txt). R-165.648 clears all 7 dark reds there (6 'a sleeping light no stop wakes', 1 'a gap with no
  light'). The 6 left are INHERITED, identical on the base, seeds 1, 2, 5 (each Normal refused because its Easy partner fails):
  tower.ts:1632 'a blind running walk-off' x2 and 'a blind drop' x1 (main's running walk-off rule), verdicts.ts:203 'the hurt floor ...
  lies under the descent: coming down costs a heart' x2. Kit-row data (KIT-W3a-ak), not the dark judge. NOT 16/16 on the kit's row.

## 3. R-165.659 (the lead's ruling after my interim: no new soil stop or line filter; prove it on the real draw)
- THE FACT (law 3): main's R-165.441 (FIX-SOIL-b soilHangs, protoArt.ts:1122) already stops a bank's soil at its own bottom over a
  painted underside wherever a lower bank lies under it with his height of room. It was NOT on 0cf2f2622, t-testlink-31 or kit
  47310da7f; it reached the World 3 line with the main merge. A per-square y filter on the ground line would now darken the tower's
  upper banks (every upper bank is hung and out of the line; a square near the top would have no tops in reach).
- The toy (src/game/towerGround.test.ts, the ground's own draw calls through groundStack.test.ts's recorder): a stacked tower shaped like
  3-1's (a storey, the lip 210 under it overlapping in x, the deep floor under both). GREEN here '# tests 3 # pass 3 # fail 0'
  (logs/towerGround-GREEN-HEAD.txt). RED on the pre-merge line 0cf2f2622 (same file): '# tests 3 # pass 2 # fail 1', the room over the
  lip covered at 29 points x 444-660 (logs/towerGround-RED-on-0cf2f2622.txt). The horizontal toy passes on both (unchanged).
- The REAL 3-1 rolls (probe/drawspy31.mts: every piece he stands on, banks and the kit's shelves, against the ground's draw, a 1280 x 900
  view stepped down the tower): line row seeds 1-2 both settings 'DRAWSPY COUNTS: 1 of 885 pieces covered' on this head vs '662 of 763'
  on 0cf2f2622; kit row seeds 97, 7, 1, 2, 5: '11 of 872' (Easy 97/1/2/5 threw, the inherited reds above). 0 lips covered from higher up
  on any roll. The 12 left are a bank's open end face bulging over a shelf laid hard against it (DEBUG: kit seed 7 #63 x 565-627 under
  #60's left face at x 627; the rest at 140 over, the top of a jump): the end face's own art, on every stage, not soil from above.
  Named for the lead (a new number if it is wanted), not fixed here.
- Stills from a FRESH load of the BUILT page (scratch 9a9f104f4 = KIT-W3a-ak's listing tip 6a9ee4d11 + this head; NODE_ENV=development
  vite build for the __engine hook, as boxaj pinShot.mjs; protoArt.ts identical to this head): stills/31-i1-{lip,deep}-{up,side}@9a9f104f4.jpg,
  layout index 1 (roll 34703) Normal, Pokey pinned on the lip (x 985-1196, y 9341, the bank 257 over it at 949-1150) and on the deep
  floor (y 10783). Page errors 0.

## Lock and fast gates
- Lock vs t-eng-main31 401f4fca2 (lockall --layouts 16 on both, compared with ENG-W3DARK-a's lockcmp.py): 'lock compare: 3264 builds
  base, 3264 builds mine, 0 builds differ; stages moved: []'.
- tsc: exit 0 (after the :602 hunk too). generalitycheck: PASS (26 literals, 26 known). knowncheck: PASS.
- NOT RUN (at the context line): the 3 suite shards, tierBots, paintcheck, drawcheck, ciTests.known on both trees. EXACT NEXT STEP 4.

## Polish check
- 31-i1-lip-side: Pokey stands on the lip's painted moss edge; the air over it and the storey over it are open; the kit shelf beside it
  is drawn. 31-i1-lip-up: the same, upright. 31-i1-deep-up / -side: Pokey on the deep floor's lip, roots under it; the hung storey over
  it shows its underside. No soil column anywhere in the four. The darkness under the lip is World 3's dark (intended).
- My first four stills were WRONG (my shooter pinned his top, not his feet, on the lip: Pokey 48 over the ground); deleted and shot
  again with the feet pin (the engine's player y is his feet, as boxaj pinShot.mjs stands him).

## Learned
- Before fixing a defect found on another line, run its probe on the head you land on: R-165.659's cause was already fixed by a
  shipped rule (D174's lesson again); the toy proves it RED on the old line and GREEN here.
- A draw spy judges a piece's lip by the region a fill can paint (its box cut by every clip), not its box: a bank's own soil is a
  view-tall rect clipped to its outline.
- pin y is the feet.
Lessons applied: D151 (toys by property; :602 re-pinned by shape), D168 (darkBots whole file on both trees), D170 (proved on 3-1's real
rolls, not only on the toy), D173 (stills from a fresh load of a build, hash named), D174 (the merged head checked before fixing).
