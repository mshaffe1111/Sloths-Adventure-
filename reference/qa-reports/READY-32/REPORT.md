# READY-32: 3-2's REAL row on t-kit-w3a, re-applied, carried, rolled, played and shot (R-165.693)

READY-32 (Content, high), 12-03. Brief: the READY job on the 3-2 draft. REDIRECTED by the old lead to the REAL row
(origin/t-kit-w3b-row32 33ccd1045), re-applied by hand onto origin/t-kit-w3a 498acd501 as **t-build-32**; then, by the NEW lead's ruling
(YES), 3-2's later kit work from origin/t-kit-w3b f3ab61d16 carried on top. Every number names its head. Logs end `EXIT n`.
`tests/` = e43388f51 (the row32 re-apply), `carry/` = 2d846198e (the code head), `suite/` = the full unit suite on 2d846198e,
`PROBE-*` = a scratch tree only, `scripts/` = the scratch scripts used (.txt). The placeholder-row work from before the redirect was thrown away
(one finding kept under "Found, not mine").

## EXACT NEXT STEP (the lead, 12-03: 3-2 is NOT ready to build; READY-32 stops here)
Nothing is left for READY-32. 3-2 goes on Matt's link only after its pieces land. For the engine line, in this order:
1. **E2** (RULED: a creep along a root is a beat): a root edge in tools/inspect/route.ts (the `a === b` skip at :189-197), with a planted test;
   then re-measure 3-2's quiet line (scripts/quiet.mts.txt prints every stretch over 4 s by slot).
2. **E1** R-165.616 (growPlan), then **E3** R-165.638 (topUpFoes and the teach window), then **E4** R-165.640 (Easy's cut).
3. World 3 bricks: **B** (a floor under w3-prowl-climb-high's top), **A** (the dark shelves' far wall).
4. Then a 3-2 Content box from t-build-32 (it carries the real row and t-kit-w3b's kit work): **D1** (climb32 on every 'c' brick), **D2**
   (a lit unasked 'g'), the Easy counts in the root bricks (E4's data half), registrycheck's drawcheck/flown/sheets, re-roll x40 both settings
   and castBots x40, then the stills at every beat.

## 1. What is on t-build-32

| Commit | What | From |
|---|---|---|
| e43388f51 | w3.ts: ROOT_UP, ROOT_RING, ROOT_IN, watcherAt, rootBrick, w3RootTeach/Dark/Prowl/Lit/Den, W3_ROOTS (APPENDED LAST to W3_LEVEL, so every brick already in the pool keeps its place; row32 had them before its shelves), STAGE_32, ARC_32, DEAL_32, BRIEF_32, kitLib32. stageTable.ts: kit 'w3-32', DRAFT_TABLE '3-2' -> 'w3-32'. listed.ts: KITS/WORLD 'w3-32'. w3Level.test.ts: roots out of the prowl loop, patches off in the two unlit plants. New: w3Root.test.ts, w3Row32.test.ts | row32 33ccd1045 (12 commits; the src diff from merge-base 0060fbd26) |
| (not carried) | row32's own `shelves()`/SHELF | the base has its own NEWER w3Shelves, W3_FLOATS, w3Shelves.test |
| 2d846198e | w3.ts: W3_TIPS '3-2.teach.hang/.still/.glow' + '3-2.dot.note', W3_TEACH32, say32, w3Arrive32, w3Ledge32, climb32, rootLit32, W3_STILL32 'w3-hide-fern', climbFern32, noTwist, kitLib32 with props/emit; stillLay import. Story rows: stageClue.ts, dotLinesData.ts, finds.ts, journal.ts, pokeyJournal.ts, stagePlan.ts, wayside.ts. w3Noise.test.ts:416 pin 'w3' -> 'w3-32'. New: w3Fern32.test.ts, w3Teach32.test.ts, story32.test.ts | t-kit-w3b c70685f18, 2baea3ed2, 2e3b9d4e5, f3ab61d16 (ONE commit: the four share w3.ts hunks). Two context conflicts by hand: stageClue.ts and stagePlan.ts, the base's 3-1 rows kept, only the 3-2 rows taken |

### Gates
- tsc EXIT 0 on e43388f51 (tsc.txt) and 2d846198e (tsc-carry.txt); generalitycheck PASS 26/26 known on both.
- `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0 on e43388f51 (vitebuild-e43388f51.txt) and on 2d846198e (vitebuild-2d846198e.txt). knowncheck, roadmapcheck, timecheck PASS (knowncheck.txt, roadmapcheck.txt, timecheck.txt).
- Each test file ALONE on e43388f51 (tests/): w3Row32 4/0, w3Root 3/0, w3Level 7/0, w3 13/0, w3Tower 11/2, and the **23 base readers of
  stageTable.ts** (24 with w3Row32; scripts/stageTable-readers.txt): dark 25/0, darkBots 1/39, flagClear 2/0, judgedTable 6/0,
  listedWheelSheet 1/0, sporeBots 0/7, standIn31 2/0, w2 10/0, w2Arc21 6/0, w2Arc22 8/0, w2Arc23 6/0, w2Arc24 6/0, w2Arc25 9/0, w2Arc27 9/0,
  w2Arc29 14/0, w3Noise 13/1, w3Row31 6/0, riverRaft 6/0, cageBot 4/0, sweeper 2/0, posted 7/0, libstage.test 3/1.
- On 2d846198e (carry/): w3Row32 4/0, w3Fern32 2/0, story32 2/0, w3Noise 14/0 (the re-apply's one red fixed by 2baea3ed2's pin), w3Teach32 1/1.
- **Inherited, the same on the untouched base 498acd501 (tests/BASE-*):** darkBots 1/39 ('draft: 3-1 has no draft row': 3-1 was listed, the
  test still readies it as a draft), sporeBots 0/7 ('the draft's roll 1 has its dark drop at (846, 927), its landing's light asleep'), w3Tower
  11/2 (3-1's tests 4 and 5), libstage.test 3/1 ('3-1: clean on both = listed'). Base w3Noise 14/0 (so its red on e43388f51 was the re-apply's).
- w3Teach32's red on 2d846198e, two causes: '3-2.teach.still' on no laid tip socket on 10 of 16 rolls (NEW, §4 D1) and '3-2.teach.glow'
  has one hurting thing between, 6 of 16 (R-165.638, the top-up ocelot).
- **The full unit suite on 2d846198e** (CI's command, `--test-shard=i/6`, on a frozen worktree; suite/shardN-2d846198e.txt), counts lines copied:
  shard1 `# tests 757 # pass 745 # fail 11 # todo 1` EXIT 1; shard2 `# tests 832 # pass 825 # fail 6 # todo 1` EXIT 1; shard3 `# tests 759
  # pass 716 # fail 43 # todo 0` EXIT 1; shard4 `# tests 775 # pass 770 # fail 5 # todo 0` EXIT 1; shard5 `# tests 765 # pass 760 # fail 4
  # todo 1` EXIT 1; shard6 `# tests 783 # pass 781 # fail 2 # todo 0` EXIT 1 (the two: w3Teach31, inherited). Shard 6's first run was cut at 696 results by a container restart (kept as
  shard6-2d846198e-CUT-by-container-restart.txt, EXIT 137); re-run alone.
  **Every failing test's FILE was run alone on the untouched base 498acd501 and fails the same tests there (tests/BASE-*; HEAD-* where I
  compared the text too) EXCEPT w3Teach32, the carried test (§4 D1 and E3):** rootBots 2/1, sporeBots 0/7, towerBeds 1/1, w3Sig31 3/1,
  w3Sig31t 4/1, w3ThornGaps31 1/1, rollGuard 35/1 (3-1), stageModes 8/1 (same text on head), lureBots 0/1, w3HurtShelf 2/1, darkBots 1/39,
  w3Thorns 4/3, zones 19/1, artUse 0/1 (same text on head), w3Tower 11/2, stageQuality 22/2, darkHarness 2/1, w3Sky31 2/1, stageSheets 6/2 (same
  text on head), w3Teach31 1/2 (same text on head). Nearly all are 3-1's tests after its listing, red on the kit base itself: **not mine, and
  the kit base is not green** (Found, not mine).

## 2. The real row, rolled (libstage x12, both settings)
- **e43388f51 (row32 only): normal CLEAN 0 of 12, easy 0 of 12, thrown 0.** Refusals: W (n9 'Wm1&>') "content 'm' (cover): no hide laid" 12/12
  both settings; the quiet line 12/12 Normal.
- **2d846198e (with the carry): normal CLEAN 0 of 12, easy 0 of 12, thrown 0; 183-192 s; 8 ocelots on every roll, BOTH settings.** The ONE
  refusal left: **the quiet line, 12/12.** W lays its fern climb on 10/10 Normal rolls (w3-prowl-climb-dark-fern-3-2 7, -high-dark-fern-3-2 3).
- **The quiet line, two causes:**
  1. **R-165.616 (known): growPlan gives the length repair's slot to S.** Every node counts 1, but the repair adds 'one more section (typical
     166 s, fast 132 s ...)' (fast floor 142.9 s) and growPlan (pipeline.ts:5564) hands it to the LAST working node: S lays two dens on every
     roll; the copy holds 0 ocelots on 7/12 (the den's 3 split 2+1 on 5/12) and reads 11.4-15.9 s of nothing, always at slot 14 (e43388f51).
  2. **NEW: the measured route never takes a root.** quiet-all-3-2.txt lists every stretch over 4 s by slot (12 seeds Normal): with the copy
     gone, every root brick still reads quiet: teach root 5.4-7.2 s, root-dark 5.5-8.7 s, root-prowl 4.4-6.3 s, root-lit up to 8.5 s, den 4.8-6.6 s.
     The line is measured on the inspector's route; tools/inspect/route.ts:189-197 joins a rope's two END LEDGES, but a root's two ends hang
     over ONE floor (`a === b`, skipped), so the route walks the empty floor and the creep (beats.ts:142, 'V') never counts. Law 22: the
     measure is fixed, never the line loosened; which fix needs the lead's ruling (a creep is a beat, or every root floor needs beats).

## 3. Bots (castBots seeds 1-10, both settings, floor 120 s)
**e43388f51: castBots could not play it, and neither could the game.** castbots-3-2.txt EXIT 1: `no seed of 24 from 1 builds cleanly (... no
hide laid)` at pipeline.ts:5250 provenGen2Stage <- seedList.ts:251 <- stageGenerator.ts:2956 <- engine.ts:1112 <- realPlay.ts:156 <- castBots.ts:30
(:114). On a phone that row does not load. (A scratch PROBE with W's 'm' taken off played; PROBE-* files; its misses are the same two as below.)

**2d846198e (carry/castbots-3-2.txt EXIT 0):**

| bot | Normal | Easy | misses |
|---|---|---|---|
| kid | 6/10 (hits 81, lives 14) | 8/10 | N: rescued seeds 2, 8 (x1), 4, 5 (x2); E: 4, 5 |
| adult | 8/10 (hits 8, lives 8) | 8/10 | 4, 5 on both |
| child | 10/10 (median 417.5 s; hits 163, lives 23) | 10/10 (260.5 s) | none |
| middle | 9/10 | 10/10 | N: 5 |
| expert | 10/10 (172.6 s) | - | none |

Every miss traced (carry/castbots-3-2-rows.jsonl.txt + carry/slots-3-2.jsonl.txt map x to slot; two runs or more per cause):
- **A. The dark shelves' far wall (n8 'Pf1<', w3-shelves-dark):** kid N seed 2 x 12,513 'the way on is 240 px up'; kid N 4 x 12,266, kid N 5
  x 12,488, kid N 8 x 12,359, middle N 5 x 12,488: 'in a dip 240 px deep, the way on is 250-255 px up'. A missed shelf leaves him on the cave
  floor at its far end under the exit bank; the way up (shelf a) is about 900 px behind him, in the dark (turnBacks 0). The far bank is a sheer
  wall in stills/3-2-s2-*-x12100: a child reads a dead end.
- **B. No floor under the high climb's top (n9, W, w3-prowl-climb-high-dark-fern-3-2; the shared w3ProwlClimbHigh(Dark) under it):** traced on
  the BUILT stage (carry/under-s4-easy.txt, seed 4 Easy): floor y 628 to x 13,472; vine at 13,446; top shelf y 448 x 13,472-13,710; branch y 394
  x 13,710-13,927 (54 px UP); exit bank y 574 from 13,927; **nothing under 13,472-13,927 (455 px).** Walking right off the top shelf drops him
  into it: adult Easy seed 4 'no jump, ground 13720,448 -> PUT BACK' x3 then rescued; seed 5 at 14,028 x3 (carry/trace-adult-easy-s4/s5.txt);
  adult Normal 4 and 5 lose 3 lives each ('dark: went over the rim at x 13786, y 448 ... landing dark'); the same at 13,736 / 14,114 on the probe
  (seeds 1, 2).
- The kid's ocelot hits (81 N, 79 E) and the child's 163 / 23 lives on Normal pass the stage; Normal is not softened for the child (level.md
  rule 4), but the lead should see the count.

## 4. THE HAND-OFF: what 3-2 still needs to list (ranked; the lead, 12-03: 3-2 is NOT ready to build; nothing below is fixed on t-build-32)
'Other stages' is read from the kit: every World 3 level brick (W3_LEVEL: the prowl floors, W3_CLIMBS, w3LevelBricks, W3_FLOATS, W3_ROOTS)
has `feel: W3_LEVEL_STAGES` = 3-2, 3-3, 3-6, 3-7, 3-8, 3-9 (w3.ts W3_LEVEL_STAGES); the towers 3-1, 3-4, 3-5 never draw them. Only 3-1 has a
stage-table row today; the others will roll these bricks when they get theirs.

| # | Item | Where it bites | Evidence (file) | Rolls / seeds | Size | Other stages |
|---|---|---|---|---|---|---|
| E2 | **RULED by the lead 12-03: a creep along a root IS a beat, like any rope crossing; the `a === b` skip is a TOOL GAP: a route edge for every root stage (engine line).** The quiet line's route never takes a root | tools/inspect/route.ts:189-197 (`if (a === b) continue`: a root's two ends hang over ONE floor); beats.ts:142 never sees the 'V' | quiet-all-3-2.txt | 12/12 Normal seeds: teach root 5.4-7.2 s, root-dark 5.5-8.7, root-prowl 4.4-6.3, root-lit to 8.5, den 4.8-6.6 | S (the edge + a planted test) | every stage with a root: 3-2 now; any later stage that lays W3_ROOTS (3-3, 3-6..3-9 by feel) or a root in another world; and every list the quiet line judges (seedlist, libstage, yield) |
| E1 | **R-165.616** growPlan hands the length repair's slot to the LAST working node | pipeline.ts:5564 (growPlan `works = [...graph.nodes].reverse()`), called from the length repair (pipeline.ts:5423 `grow`) | count.mts (repairs: 'one more section (typical 166 s, fast 132 s ...)'), real-slots-3-2.jsonl.txt | S lays two dens 12/12 x both; the copy has 0 ocelots 7/12, a 2+1 split 5/12; 11.4-15.9 s quiet, slot 14, 12/12 | 1 h (roadmap) + D170 | EVERY rolled stage that grows, any world |
| E3 | **R-165.638** the top-up ocelot stands inside the glow line's teach window | pipeline.ts:4279 topUpFoes (main pieces only; no teach window) | carry/w3Teach32.test.txt | 6/16 rolls ('3-2.teach.glow' has 1 hurting thing between) | engine | every stage whose asks top up (3-3's purge count red has the same shape, R-165.638) |
| E4 | **R-165.640** Easy's count cut and the asks' top-up | pipeline.ts:4057 (the cut); the root watchers `easy: 'soften'` (w3.ts watcherAt) | carry/libstage-3-2.jsonl.txt | Easy 8 ocelots = Normal 8, 12/12; 3-2.md wants C one and S one on Easy | engine + S data | every stage whose nodes ask animals (all World 3 level stages) |
| B | **No floor under w3-prowl-climb-high(-dark)'s top**: shelf y 448 to a branch 54 px UP, nothing under x 13,472-13,927 (455 px) | brick w3ProwlClimbHigh / w3ProwlClimbHighDark (w3.ts prowlClimb(.., true)) and 3-2's fern copies | carry/under-s4-easy.txt, carry/trace-adult-easy-s4/s5.txt, PROBE-trace-adult-normal-s1/s2.txt | adult N seeds 4, 5: 3 lives each; adult/kid E 4, 5: put back x3 then rescued; probe seeds 1, 2 the same | S | 3-2, 3-3, 3-6, 3-7, 3-8, 3-9 (W3_CLIMBS, by feel) |
| A | **The dark shelves strand him at the far wall**: a miss lands on the cave floor under the 250 px exit bank, the way up 900 px behind in the dark | brick w3-shelves-dark (w3.ts shelves(true), W3_FLOATS) | carry/castbots-3-2-rows.jsonl.txt (stuck x 12,266-12,513) | kid N 2, 4, 5, 8; middle N 5 (5 runs, 4 seeds) | S-M (after a bot-or-brick trace) | 3-2, 3-3, 3-6, 3-7, 3-8, 3-9 (W3_FLOATS, by feel); its float look is R-165.646 |
| D1 | '3-2.teach.still' on no laid socket: n5 'Pc1>' rolls the kit's newer climbs, which climb32 does not copy | w3.ts kitLib32 (climb32 maps W3_CLIMBS only; w3LevelBricks.ts rise/fall climbs) | carry/w3Teach32.test.txt | 10/16 rolls | S | 3-2's pool only |
| D2 | 'Pg1>' (beat 2, lit 'moss floor, rests') lays a DARK, EMPTY ocelot floor | the pool: prowl floors' dark twins fill an unasked 'g' | real-slots-3-2.jsonl.txt | 10/12 Normal (prowl-pair-dark 8, prowl-floor-dark 2) | S (a plain lit 'g' brick) | every World 3 level stage with an unasked 'g' |
| D3 | The root's look: World 1's vine rope, bright when lit, no ends in the rock | rope look 'root' (types.ts Rope.look) drawn with the vine tile | stills x1960, x9500, x18050 | every root | S (art: tint + game/w7/vine-anchors) | every root stage |

### registrycheck --stage 3-2 (the lead's 6:03 PM ask), verbatim
`npx tsx tools/engine/registrycheck.ts --stage 3-2` on t-build-32 (registrycheck-3-2.txt, EXIT 1; the same with GEN2_DRAFT=3-2):
```
registrycheck 3-2: 1 missing
  row         3-2 has no row in src/game/gen2/worlds/stageTable.ts
```
The tool reads STAGE_TABLE only and stops at 'row' for a draft (registrycheck.ts:152), so it checks nothing else. Its OWN `stageMisses`
with the draft row handed in (scripts/reg.mts.txt; nothing else changed; registrycheck-3-2-draft.txt):
```
registrycheck 3-2 (draft row handed in): 4 missing
  drawcheck   tools/perf/limits.json "scenarios" does not list "3-2" (drawcheck never plays it; D51)
  seeds       no proven seed list (src/game/gen2/provenIndex.ts; write it: npx tsx tools/engine/seedlist.ts 3-2) and no standIn in its row
  flown       its row is not judged (no `judged` scope): it lays to the unflown reach (reach.unflown). Fly it: FLIGHT_STAGE=3-2 npx tsx reference/specs/sims/flight.ts normal all
  sheets      its rolls draw sheets its preload list (stageSheets.ts) lacks: foe:ocelot (seed 1 normal), foe:ocelot (seed 1 easy), foe:ocelot (seed 2 normal), foe:ocelot (seed 2 easy), foe:ocelot (seed 3 normal), foe:ocelot (seed 3 easy)
```
'row' and 'seeds' are the listing's own steps. **drawcheck and flown are the two 3-1 met** (as the lead expected); **sheets is a third: the
ocelot's sheet is not in 3-2's preload list**, so the first ocelot would load late on a phone. **One judged scope for all of World 3 (REL-0106's
question):** the flown rows are per stage and drift stage by stage (flownArcs.ts: double-hold 'any' 409 px at 1-1, 404 at 1-7, 393 at 2-6, 390
at 2-9; single-hold 'lastGround' 223 to 217), so one shared World 3 scope would be several px off by its far stages; whether that is inside the
judge's tolerance is the engine line's call. I did not fly anything.

## Found, not mine
- **The kit base 498acd501 is not green:** about 20 test files fail on it untouched (the list in §1 Gates; nearly all 3-1's after its listing:
  darkBots, sporeBots, w3Tower, libstage.test, rollGuard 3-1, w3Sig31/31t, w3Teach31, w3Sky31, w3Thorns, towerBeds, darkHarness, plus artUse,
  stageModes, stageSheets, stageQuality, zones, lureBots, rootBots, w3HurtShelf). Any branch from it inherits them; D135 says no red is
  'inherited' for a day without an owner.
- darkBots 1/39, sporeBots 0/7, w3Tower 11/2 and libstage.test 3/1 are RED on the kit base 498acd501 itself (tests/BASE-*): all about 3-1
  after its listing.
- The redirect named the PARKED branch: 3-2's work went on for six more boxes on origin/t-kit-w3b (f3ab61d16, with its own READY-32.md,
  reference/qa-reports/KIT-W3b/READY-32.md, and the lead's 11-30 W ruling). Found by grepping a Dot line on a still; carried by the new lead's YES.
- Before the redirect, on the placeholder row (kit 'w3', no graph): the old SPINE fills each node by the clock (pipeline.ts:2895
  `secs < want`) and its two rest nodes have only w3-ledge, so 4-5 plain ledges in a row on 40/40 seeds. Moot for 3-2 (it has a graph by
  count now), but 3-3 and 3-6..3-9 on the plain 'w3' kit would roll the same until each gets its own graph.

## Polish check (seed 2, Normal: the page built seed 2 with no saved setting; 390x844 and 844x390 at 2x; Pokey pinned feet ON the floor)
PROBE tree (stills/): the beats the carry did not change. 2d846198e (carry/stills/): the start, the teach root and W.
- **carry/stills land+port x760 (the start):** Dot says 3-2's own line, "Jump up, grab a root, and creep along!", a short box clear of the
  path. The arrival is dark; upright, two-thirds of the screen is black rock above him. ROUGH (framing).
- **carry/stills land+port x1960 / stills x1960 (the teach root):** reads as something to grab, lit, over a safe floor. No ends in the rock
  (D3). PASS on shape, ROUGH on art.
- **stills x3700 (n3):** dark and empty before the design's first dark beat (D2). ROUGH.
- **stills x9500 (X, the first ocelot):** sideways the root is a faint line under the HUD border and the ocelot sits at the far left edge;
  upright the ocelot is off screen. A first-timer cannot read "creep over its head" from here. ROUGH (D3; level.md rule 8).
- **stills x12100 (the dark shelves):** clear shelves and a petal that leads the eye up; floating stone (R-165.646) and a sheer far wall
  (A). ROUGH.
- **carry/stills x13380, x13560 (W, the fern):** the grotto fern is painted, full and taller than Pokey: it reads as a hiding place, both ways.
  NOT judged: the shooter pins him without holding still, so the hearts he loses there prove nothing about cover. PASS on art.
- **stills x18050 (C, the lit root):** the glow ring, the glowworm on the root and the ocelot below read together, both ways: the best frame.
  The rope look still says World 1 (D3).
- **stills x23000, x27500 (S and its copy):** the same root, floor and glowworm twice, the copy with nothing on it: copy-pasted and 11.4 s of
  nothing (E1). ROUGH.
- Dot's box stays up in the PROBE stills because the shooter never taps it; not a game fault.

## Learned
- **Find the newest work on a row before re-applying it.** The named branch was the parked copy; `git branch -r --contains` on the row's
  commit subjects, and the newest READY/REPORT file of every branch carrying the row, would have found t-kit-w3b in a minute. I found it 25
  minutes in by a Dot line on a still.
- **A tool's refusal on a draft can be the game's.** castBots' error was the game's own build (pipeline.ts:5250): name it 'the stage does not
  load', never 'a tool limit'.
- **A measure is only as true as its route.** On a stage built round a move the route cannot make (a root over its own floor) the quiet line
  reads 'nothing to do' where the design's whole action is. Before trusting a measure on a new move, check the route takes the move.
- **Two branches meeting move the pool under a test:** the carried w3Teach32 was green-ish on t-kit-w3b and lost a line on 10/16 here because the
  base's NEW climbs fill the same node. After a carry, re-run every pool-reading test of the stage, not only the carried ones.
- Proposed rule for level.md (for the lead): 'A brick whose route a bot or player walks off in the dark has ground under every walk-off, or the
  walk-off is the brick's declared drop' (cause B).

## Lessons applied
D125/D171 (bots at the start of the step; their refusal is the first finding), D163/D167 (facts from branches and files, each checked with
git), D173 (stills from a fresh dev server on a frozen worktree), D115 (nothing edited in a tree while it was read), D143 (20 minutes, then the
reversible recommendation; the new lead's YES came first), law 22 (no test loosened: w3Noise's red named and left until its real fix arrived).

## EXIT STATE
- t-build-32 pushed; code head **2d846198e** (on 498acd501: e43388f51 the row32 re-apply, 2d846198e the t-kit-w3b carry); later commits are
  this folder only. Scratch worktrees left: /tmp/claude-0/s/723066689997/scratchpad/suite and .../base2 (detached, nothing in them to keep).
- Nothing in E1-E4, A, B or D1-D3 is fixed on t-build-32 (the lead's order). No list, no stills run beyond §4's, no link build.
- Hours: about 2.5 (from the brief to this report), over the 2 h budget by the redirect, the carry and a container restart that cut shard 6.

