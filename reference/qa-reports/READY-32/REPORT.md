# READY-32: 3-2's REAL row on t-kit-w3a, re-applied, carried, rolled, played and shot (R-165.693)

READY-32 (Content, high), 12-03. Brief: the READY job on the 3-2 draft. REDIRECTED by the old lead to the REAL row
(origin/t-kit-w3b-row32 33ccd1045), re-applied by hand onto origin/t-kit-w3a 498acd501 as **t-build-32**; then, by the NEW lead's ruling
(YES), 3-2's later kit work from origin/t-kit-w3b f3ab61d16 carried on top. Every number names its head. Logs end `EXIT n`.
`tests/` = e43388f51 (the row32 re-apply), `carry/` = 2d846198e (the code head), `suite/` = the full unit suite on 2d846198e,
`PROBE-*` = a scratch tree only, `scripts/` = the scratch scripts used (.txt). The placeholder-row work from before the redirect was thrown away
(one finding kept under "Found, not mine").

## EXACT NEXT STEP
See "EXIT STATE" at the bottom (written last).

## 1. What is on t-build-32

| Commit | What | From |
|---|---|---|
| e43388f51 | w3.ts: ROOT_UP, ROOT_RING, ROOT_IN, watcherAt, rootBrick, w3RootTeach/Dark/Prowl/Lit/Den, W3_ROOTS (APPENDED LAST to W3_LEVEL, so every brick already in the pool keeps its place; row32 had them before its shelves), STAGE_32, ARC_32, DEAL_32, BRIEF_32, kitLib32. stageTable.ts: kit 'w3-32', DRAFT_TABLE '3-2' -> 'w3-32'. listed.ts: KITS/WORLD 'w3-32'. w3Level.test.ts: roots out of the prowl loop, patches off in the two unlit plants. New: w3Root.test.ts, w3Row32.test.ts | row32 33ccd1045 (12 commits; the src diff from merge-base 0060fbd26) |
| (not carried) | row32's own `shelves()`/SHELF | the base has its own NEWER w3Shelves, W3_FLOATS, w3Shelves.test |
| 2d846198e | w3.ts: W3_TIPS '3-2.teach.hang/.still/.glow' + '3-2.dot.note', W3_TEACH32, say32, w3Arrive32, w3Ledge32, climb32, rootLit32, W3_STILL32 'w3-hide-fern', climbFern32, noTwist, kitLib32 with props/emit; stillLay import. Story rows: stageClue.ts, dotLinesData.ts, finds.ts, journal.ts, pokeyJournal.ts, stagePlan.ts, wayside.ts. w3Noise.test.ts:416 pin 'w3' -> 'w3-32'. New: w3Fern32.test.ts, w3Teach32.test.ts, story32.test.ts | t-kit-w3b c70685f18, 2baea3ed2, 2e3b9d4e5, f3ab61d16 (ONE commit: the four share w3.ts hunks). Two context conflicts by hand: stageClue.ts and stagePlan.ts, the base's 3-1 rows kept, only the 3-2 rows taken |

### Gates
- tsc EXIT 0 on e43388f51 (tsc.txt) and 2d846198e (tsc-carry.txt); generalitycheck PASS 26/26 known on both.
- `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0 on e43388f51 (vitebuild-e43388f51.txt). Not re-run on 2d846198e (see EXIT STATE).
- Each test file ALONE on e43388f51 (tests/): w3Row32 4/0, w3Root 3/0, w3Level 7/0, w3 13/0, w3Tower 11/2, and the **23 base readers of
  stageTable.ts** (24 with w3Row32; scripts/stageTable-readers.txt): dark 25/0, darkBots 1/39, flagClear 2/0, judgedTable 6/0,
  listedWheelSheet 1/0, sporeBots 0/7, standIn31 2/0, w2 10/0, w2Arc21 6/0, w2Arc22 8/0, w2Arc23 6/0, w2Arc24 6/0, w2Arc25 9/0, w2Arc27 9/0,
  w2Arc29 14/0, w3Noise 13/1, w3Row31 6/0, riverRaft 6/0, cageBot 4/0, sweeper 2/0, posted 7/0, libstage.test 3/1.
- On 2d846198e (carry/): w3Row32 4/0, w3Fern32 2/0, story32 2/0, w3Noise 14/0 (the re-apply's one red fixed by 2baea3ed2's pin), w3Teach32 1/1.
- **Inherited, the same on the untouched base 498acd501 (tests/BASE-*):** darkBots 1/39 ('draft: 3-1 has no draft row': 3-1 was listed, the
  test still readies it as a draft), sporeBots 0/7 ('the draft's roll 1 has its dark drop at (846, 927), its landing's light asleep'), w3Tower
  11/2 (3-1's tests 4 and 5), libstage.test 3/1 ('3-1: clean on both = listed'). Base w3Noise 14/0 (so its red on e43388f51 was the re-apply's).
- w3Teach32's red on 2d846198e, two causes: '3-2.teach.still' on no laid tip socket on 10 of 16 rolls (NEW, §4 item 2) and '3-2.teach.glow'
  has one hurting thing between, 6 of 16 (R-165.638, the top-up ocelot).
- The full unit suite (CI's 6 shards): see EXIT STATE.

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

## 4. What 3-2 still needs to list (ranked; R-id where the roadmap has one, NEW = needs one; ENGINE = not for t-build-32)
1. **ENGINE, NEW: the quiet line's route takes no root** (§2 cause 2; route.ts:189-197). Every root brick, every seed, 4.2-8.7 s. FIRST the
   lead's ruling 'is a creep a beat'; then S (a root edge in the inspector's route + a planted test; every root stage, World 3 and later) or
   M (beats on every root floor: World-3-wide data).
2. **3-2 data, NEW: '3-2.teach.still' unsaid on 10/16 rolls** (w3Teach32): n5 'Pc1>' rolls the kit's newer climbs (w3-rise-climb*,
   w3-fall-climb*: w3LevelBricks.ts), and kitLib32's climb32 copies only W3_CLIMBS. S (every climb a 'c' node can roll carries the line).
3. **ENGINE, R-165.616: growPlan's empty second den** (§2 cause 1). Engine, 1 h; D170 lock + castBots on every shipped stage it moves.
4. **World 3 brick, NEW: no floor under w3-prowl-climb-high(-dark)'s top** (§3 B): 455 px open under the shelf and branch, a walk-off pit in the
   dark: 6 lives on Normal over 2 seeds, 4 rescues. S (a floor under the top, or the branch level with the shelf). World-3-wide (W3_CLIMBS).
5. **World 3 brick, NEW: the dark shelves strand him at the far wall** (§3 A, 5 runs on 4 seeds). S-M: a way up at the far end (a step, a root
   to the bank) after a trace that settles bot or brick. World-3-wide (w3Shelves is the shared 'f'). The slabs also float in mid-air (stills
   x12100 both ways): **R-165.646** (art).
6. **ENGINE, R-165.638: the top-up ocelot inside the glow teach window** (w3Teach32 6/16; topUpFoes pipeline.ts:4279 takes main pieces, sees
   no teach window).
7. **3-2 data + ENGINE R-165.640: Easy lays Normal's 8 ocelots** (12/12 both settings). 3-2.md asks C one and S one on Easy; the root bricks'
   watchers are `easy: 'soften'` (w3.ts watcherAt). S for the data; R-165.640 for the Easy cut that re-stands asked animals.
8. **World 3 data, NEW: 'Pg1>' (beat 2, the design's lit 'moss floor, rests') lays a DARK, EMPTY ocelot floor on 10/12 rolls**
   (prowl-pair-dark 8, prowl-floor-dark 2): dark before the first '#dark' beat, and an animal's floor with no animal. A plain lit World 3 'g'
   brick for unasked nodes; the dark twins kept to nodes that ask '#dark'. S, World-3-wide.
9. **Art, World-3-wide: the root's look** (stills x1960, x9500, x18050): World 1's twisted vine rope, bright yellow-green when lit, no ends in the
   rock (3-2.md: game/w7/vine-anchors, darkened). In the all-dark X root it is a faint line under the HUD's own vine border. S.

## Found, not mine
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
  (item 9). PASS on shape, ROUGH on art.
- **stills x3700 (n3):** dark and empty before the design's first dark beat (item 8). ROUGH.
- **stills x9500 (X, the first ocelot):** sideways the root is a faint line under the HUD border and the ocelot sits at the far left edge;
  upright the ocelot is off screen. A first-timer cannot read "creep over its head" from here. ROUGH (items 9; level.md rule 8).
- **stills x12100 (the dark shelves):** clear shelves and a petal that leads the eye up; floating stone (R-165.646) and a sheer far wall
  (item 5). ROUGH.
- **carry/stills x13380, x13560 (W, the fern):** the grotto fern is painted, full and taller than Pokey: it reads as a hiding place, both ways.
  NOT judged: the shooter pins him without holding still, so the hearts he loses there prove nothing about cover. PASS on art.
- **stills x18050 (C, the lit root):** the glow ring, the glowworm on the root and the ocelot below read together, both ways: the best frame.
  The rope look still says World 1 (item 9).
- **stills x23000, x27500 (S and its copy):** the same root, floor and glowworm twice, the copy with nothing on it: copy-pasted and 11.4 s of
  nothing (item 3). ROUGH.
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
