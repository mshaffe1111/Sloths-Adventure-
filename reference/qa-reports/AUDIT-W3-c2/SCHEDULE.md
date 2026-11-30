# AUDIT-W3-c2: 3-6, 3-7, 3-8, 3-9 rolled on the LANDED line (t-eng-w3 0060fbd26), next week's 2-hour schedule
Content member, measuring only: no game code or data changed (scratch tree only, `scratch.patch`). Written 10:24 AM ET Mon 11-30 (by `TZ=America/New_York date`).

## EXACT NEXT STEP
All four rolled (0/16 each, 11-30). NEXT (for the lead, not this lane): number the NO-R-ID pieces (finding 1 and 3: World 3's level
`f` and `b` bricks, lit and dark, with ocelot and find sockets; the rising/falling level climb and ground), size them, and put them
FIRST in KIT-W3b's order: they gate all four levels' R1. After any of them lands, re-roll: `go.sh 3-6 3-7 3-8 3-9` in the scratch tree
above (5 s, 3 s, 5 s, 83 s here). Levels not rolled: none.

## How it was rolled (so anyone can re-roll it)
- Scratch tree: `git worktree add --detach <s>/wt 0060fbd269270debbc506a39c517336cdb40d538` (BY HASH), node_modules linked, then
  AUDIT-W3's `scratch.patch` (0b8930e64) applied minus its stageTable hunk (stageTable moved), plus this lane's two scratch edits
  (all in `scratch.patch` here): DRAFT_TABLE rows 3-6..3-9 on kit 'w3-audit', and `AUDIT_REAL=1` in w3Audit.ts, which makes the pool
  **World 3's REAL landed bricks only** (`w3World().manifest.sections` = W3_DOWN + W3_LEVEL on 0060fbd26, caps lifted to 20) plus the
  audit's arrive/rest/exit ledges. No World 1-2 stand-ins (AUDIT-W3 finding 4: a level stage cannot borrow them), so every refusal
  below is a piece World 3 does not have yet.
- Code: `codes-rolled.txt` = AUDIT-W3's `codes/codes-trim.txt` (the builders' starting codes, 11-26; 3-6..3-9 lines PROPOSED, not
  ruled), unchanged: every ask kept (`#dark`, `#spore@puff`, `#thornvine@doze`, finds, `&ocelot`) because ENG-ASKS-b is landed.
- Roll: `go.sh <stage>` (one level at a time, alone on the CPUs): `tools/audit/raw.ts` = libstage.ts buildStage, the REAL pipeline
  (gen2.errors + the list judge's verdict lines + levelCheck), **8 seeds x Normal and Easy = 16 builds**. Raw lines: `rolls/<stage>-real.txt`;
  families summed by `fam.py`: `rolls/<stage>-families.txt` (numbers = refusal LINES across the 16 builds; a build refuses many nodes).
- Travel: 3-7 rolled LEFT (its design), the rest right; trend level.

## THE TABLE (one row per level; every count from its roll file)
| level | R1 now (counts line) | missing piece (R-id, owner, state, hours) | covered since 11-26 (LANDED hash on t-eng-w3) | ORDER to READY |
|---|---|---|---|---|
| 3-6 | **clean 0/16** (rolls/3-6-real.txt). Families (lines): pool short `f` 144, find (+) no find laid 120, +keepsake no find laid 120, V11 105 / V14 54 (realised), pool short `b` 48, `f` laid on ground/climb 72, `Pc1^` rise 24, relic quota 16/16, quiet line 16/16, `b` laid on ground/climb 24, Easy could not lay Normal 8, #dark no zone 3 | (a) level `f` brick, lit + dark: **NO R-ID** (not in R-165.505's list), content (KIT-W3b), not started, no estimate on the roadmap. (b) level `b` brick: **NO R-ID**, same. (c) find sockets on W3 bricks (+keepsake, relic quota): R-165.505 KIT-W3b, content, in progress (finds not yet built), 10 h for the whole KIT-W3b list. (d) a rising level climb (`Pc1^`): **NO R-ID** (KIT-W3b's level set). (e) signature, not code-visible: ENG-LIGHT R-165.508 (carried light + skills toss-light, set-down-to-climb), engine, open, 6 h | `#dark` asks: no refusal but 3 (R-165.521 line): ENG-ASKS-b 5196f738f + the dark ground/climb bricks 5035c191a, 57f5df034. ENG-DARK (lane 1 on 11-26) is in the line. | 1. (a)+(b)+(d) KIT-W3b level f/b/rising-c bricks, lit and dark (lead numbers them) -> 2. (c) find sockets on them and on the ground/climb bricks -> re-roll R1 here (expect clean) -> 3. ENG-LIGHT R-165.508 landed + its toys/bots (R6) -> 4. R3 lines (KEEPER-W3 R-165.506), R4 art (Grandma's lamp, R-165.507) -> READY |
| 3-7 | **clean 0/16** (rolls/3-7-real.txt, travel LEFT). Families: find (+) 168, +keepsake 144, pool short `f` 111, V11 75 / V14 45, `f` on ground/climb 69, pool short `b` 39, `#spore@puff`: no section in the pool lays #spore 24, `Pc1_` falling 24, +guarana no find 24, `b` on ground/climb 24, relic quota 16/16, quiet line 16/16, Easy/Normal 8 | (a)(b) level `f`, `b` bricks: NO R-ID (as 3-6). (c) find sockets incl. +guarana: R-165.505, in progress. (d) a falling level climb (`Pc1_`): NO R-ID (ENG-DROP R-165.562 lays a drop on the run, landed f7e76b765, but no W3 LEVEL brick asks `_`). (e) a level brick that lays a spore zone (`#spore@puff` on Xf): R-165.505 (KIT-W3b 'lure') / R-165.502 ENG-LURE, in progress, 4 h. (f) signature, not code-visible: ENG-FERN R-165.509 (singing ferns + `&eyes` row), engine, open, 3 h | `#dark` on Wg: no refusal (5196f738f + 5035c191a). `&ocelot*1` on Cc: no refusal (the climb out's ocelot socket, 57f5df034). `#spore@puff` is REGISTERED now (5196f738f): only its brick is missing. | 1. (a)(b)(d) KIT-W3b level bricks -> 2. (c) find sockets (+keepsake, +guarana) -> 3. (e) the spore-zone level brick (after ENG-LURE R-165.502 lands) -> re-roll R1 -> 4. ENG-FERN R-165.509 + toys/bots (R6) -> 5. R3/R4 (guarana art R-165.507) -> READY |
| 3-8 | **clean 0/16** (rolls/3-8-real.txt). Families: `#thornvine@doze`: not a registered hazard 144, pool short `f` 93, V11 84 / V14 48, `s` (swing): its emitter keyed by letter is not built 72, `f` on ground/climb 48, quiet line 16/16, `Pg1^` rise 15 | (a) ENG-VINE R-165.514 (thorn vine as a W3 sleeper; registers `#thornvine@doze`), engine, open, 5 h. (b) ENG-SLEEPER + the `s` swing emitter R-165.510, engine, open (after ENG-VINE), 7 h. (c) level `f` brick: NO R-ID (as 3-6). (d) a rising level ground (`Pg1^`): NO R-ID | nothing new covers 3-8: both of its 11-26 lanes (ENG-VINE, ENG-SLEEPER) are still open; `c` (Cc) lays with no refusal (57f5df034) | 1. ENG-VINE R-165.514 -> 2. ENG-SLEEPER + `s` emitter R-165.510 (needs 1) -> 3. KIT-W3b level `f` + rising `g` + swing bricks (needs 2) -> re-roll R1 -> 4. toys/bots for ride-the-sleeper (R6) -> 5. R3/R4 (holdable thorn-vine liana x3, R-165.507) -> READY. Longest chain of the four: about 12 h of engine before KIT can start |
| 3-9 | **clean 0/16** (rolls/3-9-real.txt). Families: pool short `f` 69, V11 54 / V14 48, pool short `b` 30, `f` on ground/climb 48, `#thornvine@doze` not registered 24, `Cc1^` rise 24, `b` on ground/climb 24, ocelot threat under-laid 34 (`*4` laid 3: 12, laid 2: 4; `*3` laid 1: 6, laid 2: 2; `*2` laid 1: 4), enemy quota 16/16, quiet line 16/16, Easy quick player under the floor 3 | (a)(b) level `f`, `b` bricks: NO R-ID (as 3-6), and they need ocelot sockets (3-9 asks `&ocelot` on every f/b node). (c) bricks holding 3-4 ocelots (`*3`, `*4` on Xg, Sg; enemy quota): R-165.505 KIT-W3b (ocelot ground), in progress: the floor holds 1, the pair 2. (d) a rising level climb (`Cc1^`): NO R-ID. (e) ENG-VINE R-165.514 (`#thornvine@doze` on Wc), open, 5 h. (f) signature, not code-visible: ENG-WAYS R-165.511 (the Great Ring, bait-and-slip), open, 4 h, after ENG-LIGHT R-165.508 (6 h) | `#dark` on six nodes: no refusal (5196f738f, 5035c191a, 57f5df034). `&ocelot*1`/`*2` lay (5035c191a, 57f5df034): the 11-26 "laid 0/5, no creature laid" lines are gone. | 1. (a)(b)(d) KIT-W3b level bricks WITH ocelot sockets, plus a 3-4 ocelot ground brick (c) -> 2. ENG-VINE R-165.514 (or trim Wc's `#thornvine@doze`: the lead's ruling) -> re-roll R1 -> 3. ENG-LIGHT R-165.508 -> 4. ENG-WAYS R-165.511 + toys/bots (R6) -> 5. R3/R4 -> READY. Last of the four: it needs 3-6's light and 3-8's vine |

## Cross-level findings
1. **World 3 has NO level floating (`f`) or bounce (`b`) brick.** W3_LEVEL on 0060fbd26 = the ocelot's floor/pair (ground, lit and
   dark) and the climb out (climb, lit and dark, low and high). Every level-stage code asks `f` (3-6 x3, 3-7 x3, 3-8 x2, 3-9 x2) and
   3-6, 3-7, 3-9 ask `b` (x1 each); each is "pool short ... no f section in the pool" (3-6 144 lines, 3-7 111, 3-8 93). R-165.505's list (KIT-W3b:
   ocelot ground, lure, root r, cover m, finds, fern, swing) **does not name a level f or b brick: NO R-ID, the lead to number it.**
2. **No World 3 brick carries a find socket.** The engine lays finds (pipeline.ts:3894, sockets role 'find'; World 1's arcs use them),
   but no W3 brick has one: 3-6 "find (+): no find laid" 120 + "+keepsake" 120 + "not enough relics for the quota" 16/16; 3-7 168 + 144
   + "+guarana" 24 + quota 16/16. R-165.505 names finds (KIT-W3b, in progress, 10 h for the whole list).
3. **Shaped climb nodes on a level stage**: `Pc1^` (3-6) "shape ^ (rising): its sections rise N px" 24; `Pc1_` (3-7) "shape _ (falling)"
   24; `Pg1^` (3-8, 3-9) rising 15. The level climb bricks neither rise nor fall by node shape. Part of KIT-W3b's level set; no R-id names
   the shaped level bricks (lead to number with finding 1).
4. Downstream lines, not pieces of their own (they go when 1-3 land): levelCheck's quiet line over 4 s (16/16 builds on every level so
   far), node code V11/V14 on the REALISED string (pool-short slots filled with the wrong letter), "Easy could not lay Normal's plan" 8,
   "#dark: no dark zone in its span" 3 (R-165.521: names the hazard, not the missing brick).
5. **What the code cannot see** (R1 clean will NOT mean READY): each level's signature piece is not a node-code ask, so R1 never refuses
   it; R6 (bots play the shape) does. 3-6 ENG-LIGHT R-165.508, 3-7 ENG-FERN R-165.509, 3-9 ENG-WAYS R-165.511 must be landed and toyed
   before the clock even when the roll is clean.

## Polish check
None: no screen is drawn by this lane (rolls only).

## Lessons applied
D148 (every piece a level needs found before its build, counted), D151/D153 (no result without its counts line; the roll is the real
buildStage with its verdicts, never 'it built'), D163/D167 (every hash read from t-eng-w3 itself the same hour), level.md rules 22-23.
