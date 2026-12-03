# READY-32: 3-2's REAL row re-applied on t-kit-w3a, rolled, played and shot (R-165.693)

READY-32 (Content, high), 12-03. Brief: the READY job on the 3-2 draft. REDIRECTED by the lead the same evening to the REAL row
(origin/t-kit-w3b-row32 33ccd1045), re-applied by hand onto origin/t-kit-w3a 498acd501 as **t-build-32**. Every number names its head.
Logs end `EXIT n`; scratch scripts used are in `scripts/` (.txt). The placeholder-row work from before the redirect was thrown away
(kept as one finding under "Found, not mine").

## EXACT NEXT STEP
See the bottom section "EXIT STATE" (written last).

## 1. The re-apply (t-build-32 e43388f51 on 498acd501)

| Carried from 33ccd1045 (row32) | Where on t-build-32 | Note |
|---|---|---|
| ROOT_UP, ROOT_RING, ROOT_IN, watcherAt, rootBrick, w3RootTeach/Dark/Prowl/Lit/Den, W3_ROOTS | w3.ts, before W3_LEVEL | word for word |
| W3_LEVEL gains `...W3_ROOTS` | w3.ts W3_LEVEL | APPENDED LAST (row32 put them before its shelves): every brick already in the pool keeps its place |
| STAGE_32, ARC_32, DEAL_32, BRIEF_32, kitLib32 | w3.ts, end | word for word |
| kit 'w3-32' in StageRow.kit; DRAFT_TABLE '3-2' -> 'w3-32' | stageTable.ts | |
| KITS / WORLD 'w3-32' | listed.ts | import kitLib32 |
| W3_ROOTS out of the prowl-brick loop; root patches off in the two unlit plants | w3Level.test.ts | onto the base's newer test (W3_FLOATS loop kept) |
| w3Root.test.ts, w3Row32.test.ts | new files | as on row32 |
| **NOT carried:** row32's `shelves()` / its SHELF | | the base already has its own NEWER w3Shelves, W3_FLOATS and w3Shelves.test (with the ocelot socket and the drop-in) |
| **NOT carried (could not, without a ruling):** w3Noise.test.ts:416 pins 3-2's draft row to kit 'w3' | | re-apply turns it red (13/1); base 14/0. Its fix is t-kit-w3b 2baea3ed2 (see §5) |

### Gates on e43388f51 (each test file ALONE, `tests/<name>.txt`)
- `npx tsc --noEmit -p .` EXIT 0 (tsc.txt); `generalitycheck` PASS, 26 literals, 26 known (generalitycheck.txt).
- `BASE_PATH=/Sloths-Adventure-/ npx vite build` EXIT 0 (vitebuild-e43388f51.txt).
- The five named: w3Row32 4/0, w3Root 3/0, w3Level 7/0, w3 13/0, w3Tower (see EXIT STATE).
- Every test that reads stageTable.ts: **23 on the base** (24 with w3Row32; list in scripts/stageTable-readers.txt). Results:
  dark 25/0, darkBots **1/39**, flagClear 2/0, judgedTable 6/0, listedWheelSheet 1/0, sporeBots **0/7**, standIn31 2/0, w2 10/0, w2Arc21 6/0,
  w2Arc22 8/0, w2Arc23 6/0, w2Arc24 6/0, w2Arc25 9/0, w2Arc27 9/0, w2Arc29 14/0, w3 13/0, w3Noise **13/1**, w3Row31 6/0, riverRaft 6/0,
  cageBot 4/0, sweeper 2/0, libstage.test and posted.test (see EXIT STATE).
- **The three reds, each run on the untouched base 498acd501 (tests/BASE-*):** darkBots 1/39 on the base too ('draft: 3-1 has no draft row':
  3-1 moved to STAGE_TABLE, the bots test still readies it as a draft) and sporeBots 0/7 on the base too ("the draft's roll 1 has its dark drop at
  (846, 927), its landing's light asleep"): INHERITED, not mine. w3Noise 14/0 on the base: its one red is THE RE-APPLY'S (above).

## 2. The real row, rolled (libstage x12, both settings, e43388f51)
`GEN2_DRAFT=3-2 npx tsx tools/engine/libstage.ts --stage 3-2 --seeds 12 --json` (libstage-3-2.jsonl.txt, EXIT 0):
**COUNTS: normal CLEAN 0 of 12, thrown 0; easy CLEAN 0 of 12, thrown 0; seconds 186-193; width 29,244-30,402 px; 8 ocelots every roll, BOTH
settings.** Every roll fails the same two:
1. **W (n9, 'Wm1&>'): "content 'm' (cover): no hide laid" 12/12 both settings.** The pool has no hide; the node loosens to a climb
   (laid: prowl-climb-high-dark 4, fall-climb-hollow-dark 4, rise-climb-dark 3, prowl-climb-dark 1 of 12 Normal).
2. **The quiet line 12/12 Normal: 11.4-15.9 s, ALWAYS at slot 14, the SECOND w3-root-den in S (n14).** Cause, traced (count.mts):
   every node's count is 1, but the length repair adds "one more section (typical 166 s, fast 132 s ...)" (the fast floor 142.9 s), and
   growPlan (pipeline.ts:5559-5571) gives it to the LAST working node, S: S lays two dens on 24/24 rolls; the copy holds 0 ocelots on 7/12 and
   the den's 3 are split 2+1 across the two on 5/12. **This is R-165.616 (known).**
   **NEW, under it (quiet-all-3-2.txt, every stretch over 4 s by slot, 12 seeds Normal):** with the copy gone, EVERY root brick still has
   quiet stretches over 4 s: teach root 5.4-7.2 s (12/12), root-dark 5.5-8.7 s (12/12), root-prowl 4.4-6.3 s and 5.8 s (12/12), root-lit up to
   8.5 s, first den 4.8-6.6 s. **Root cause:** the quiet line is measured on the inspector's route, and that route never takes a root:
   tools/inspect/route.ts:189-197 links a rope's two end LEDGES, but a root's two ends hang over ONE floor (`a === b`, skipped), so the route
   walks the empty floor under it and the creep (beats.ts:142, 'V' shimmy) is never counted. Whether a creep is a beat is a ruling (law 22:
   the measure is fixed, never the line loosened): if YES, the route gains a root edge (tool, every World 3 root stage); if NO, every root
   brick needs something to do on its floor.

## 3. Bots (castBots seeds 1-10, both settings)
**On the real row (e43388f51): castBots cannot play it.** castbots-3-2.txt EXIT 1: `Error: gen2 3-2 (normal): no seed of 24 from 1 builds
cleanly (the first: ask: node n9 "Wc1>": content 'm' (cover): no hide laid)` at pipeline.ts:5250 provenGen2Stage, through
seedList.ts:251 buildPlayStage <- stageGenerator.ts:2956/2895 generateStage <- engine.ts:1112 <- realPlay.ts:156 <- castBots.ts:30 stageFloor
(:114). **The game's own build refuses it the same way: on a phone, 3-2 on this row does not load.**

**PROBE (scratch tree only, NOT on the branch; scripts/PROBE.diff.txt): W's 'm' taken off the string ('Wm1&>' -> 'W1&>'), so the game builds.**
libstage x4 on the probe: the only refusal left is the quiet line (which the game's build does not apply).
`PROBE-castbots-3-2.txt` EXIT 0, seeds 1-10, floor 120 s:

| bot | N | E | misses |
|---|---|---|---|
| kid | 7/10 | 8/10 | N: shrine rescued seeds 1, 8 (x1), 2 (x2); E: rescued seeds 1, 2 |
| adult | 8/10 | 8/10 | rescued seeds 1, 2 on both |
| child | 10/10 (median 416.8 s; hits 192, lives 29) | 10/10 (262.1 s; hits 106) | none, but 29 lives on Normal |
| middle | 9/10 | 10/10 | N: rescued seed 5 |
| expert | 10/10 | - | none |

Every miss traced (PROBE-castbots-3-2-rows.jsonl.txt; PROBE-slots-3-2.jsonl.txt maps x to slot; two runs per cause, level.md rule 28):
- **A. The dark shelves' far wall (n8 'Pf1<', w3-shelves-dark, slot 7): kid N seed 2 x 12,513 'the way on is 240 px up'; kid N seed 8
  x 12,359 'in a dip 240 px deep, the way on is 255 px up'; middle N seed 5 x 12,488 '... 250 px up'.** A missed shelf drops him on the
  cave floor at its FAR end, under an exit bank 250 px up; the only way back up is shelf a, about 900 px behind him in the dark. In
  stills/3-2-s2-land-x12100 the far bank is a sheer rock wall: a child reads it as a dead end. Bot or brick: not settled (the bot never
  turns back, turnBacks 0); a player stranded in the dark at a wall is the brick's to fix either way (rule 5, nothing strands him).
- **B. A dark walk-off on W's stand-in climb (n9, w3-prowl-climb-high-dark, slot 8): adult N seed 1 'no jump, ground 13736,448 -> LIFE
  LOST' x3 (75.0 s, 87.1 s, 99.1 s); adult N seed 2 ground 14114,448 x3 (74.1, 85.8, 97.5 s), with "dark: went over the rim at x 13847 ...
  its landing dark" (PROBE-trace-adult-normal-s1/s2.txt).** Walking off the climb's high shelf in the dark costs a life on Normal, three times,
  then a rescue. On the real row W becomes the fern climb (§5), but this brick is still in the pool for 'Pc1>' (n5 laid it 3/12).
- Not traced to a spot: kid's ocelot hits (81 N, 80 E) and the child's 192 on Normal. One heart per catch; they show 3-2 is hard for the
  younger bots on Normal, which Easy is for (level.md rule 4), but the child's 29 lives on Normal want a look by the lead.

## 4. The look (stills: seed 2, Normal (no saved setting: 'difficulty key null'), PROBE tree, 390x844 and 844x390 at 2x)
Pokey pinned with his feet ON the floor under each x (p.y = the platform's top, grounded, by the shooter's pin; scripts/shoot32.mjs.txt).
The build printed: seed 2, flow right, 8 ocelots at x 9531, 13514, 15648, 17002, 18092, 22085, 24038, 26566.
See "Polish check" below.

## 5. What 3-2 still needs to list (ranked; R-ids where the roadmap has one; NEW = needs a number from the lead)

1. **The W hide (and the teach lines and story rows) are BUILT on origin/t-kit-w3b and not on this line.** c70685f18 (the fern climb,
   W3_STILL32 'w3-hide-fern', climbFern32, w3Fern32.test), 2baea3ed2 + 2e3b9d4e5 (3-2's three TEACH lines, w3Teach32.test, w3Noise's pin to
   'w3-32'), f3ab61d16 (3-2's story rows, story32.test). Without the fern, 3-2 does not load (§3). **S (about 1 h: carried in scratch already,
   tsc 0, libstage x4: hide 0/8, quiet line 8/8; story32 2/0, w3Fern32 2/0, w3Noise 14/0; w3Teach32 1/1, see 2 and 6). 3-2's pool only.**
2. **NEW: '3-2.teach.still' is on no laid socket on 10/16 rolls once (1) is carried** (scratch run): n5 'Pc1>' now also rolls the kit's newer
   climbs (w3-rise-climb*, w3-fall-climb*, w3LevelBricks.ts), and kitLib32's climb32 copies only W3_CLIMBS (w3.ts kitLib32). Every climb a
   'c' node can roll must carry the line. **S, 3-2's pool.**
3. **The quiet line, part 1: R-165.616** (growPlan gives the grown slot to S; the empty second den, 11.4-15.9 s, 12/12). Engine, 1 h, open.
4. **NEW: the quiet line, part 2: the measure's route never takes a root** (route.ts:189-197; §2): 4.2-8.7 s on every root brick, every seed,
   even without part 1. Needs the ruling 'is a creep a beat' first; then **S (a root edge in route.ts + a planted test) if yes, M (beats on
   every root floor) if no. World-3-wide (every root stage).**
5. **NEW: the dark shelves strand him at their far wall** (§3 A, 3 runs, seeds 2, 5, 8): a way up at the far end (a step or a root
   to the bank) or the bot's turn-back, after a trace that settles which. **S-M, World-3-wide (w3Shelves is the shared 'f' brick).** The
   shelves also float as stone slabs in mid-air (stills x12100, both ways): **R-165.646** (art).
6. **R-165.638: the top-up ocelot inside the glow teach window** (w3Teach32 'glow has 1 hurting thing between' 6/16 on the scratch carry).
   Engine, open.
7. **NEW: the dark walk-off on w3-prowl-climb-high-dark costs a life three times in a row** (§3 B, 2 seeds, 6 lives): the walk-off off its high
   shelf lands where the dark judge did not light (the bot's 'unlit' line names the rim). **S-M; World-3-wide (W3_CLIMBS).**
8. **Easy lays Normal's 8 ocelots** (libstage 12/12 both settings: 8 and 8). 3-2.md asks C 'Easy one' and S 'Easy 1: normalOnly on two'; the
   root bricks' watchers are `easy: 'soften'` (w3.ts watcherAt via ocelotAt). Related: **R-165.640** (Easy's count cut). **S, the root bricks.**
9. **NEW: 'Pg1>' (beat 2, the design's lit 'moss floor, rests') lays a DARK ocelot floor with no ocelot on 10/12 rolls** (prowl-pair-dark 8,
   prowl-floor-dark 2): the stage goes dark before its first '#dark' beat, and the player walks an animal's floor with no animal. A plain lit
   World 3 ground brick for an unasked 'g' (no socket for an animal, no dark), and the dark twins kept to nodes that ask '#dark'. **S, World-3-wide.**
10. **The root's look** (stills x1960, x9500, x18050, both ways): World 1's twisted vine rope, bright yellow-green in a lit ring, no ends in the
    rock (3-2.md's art line: the W7 anchors set in rock, darkened in the grotto light). In the all-dark X root (x9500) it is a faint line under
    the HUD's own vine border: easy to miss on a phone. **S (tint + the inventory's game/w7/vine-anchors at both ends), World-3-wide.**

## Found, not mine
- darkBots 1/39 and sporeBots 0/7 are RED on the kit base 498acd501 itself (tests/BASE-*): darkBots readies 3-1 as a draft after 3-1 was listed.
- Before the redirect, on the placeholder row ('3-2': kit 'w3', no graph): the old SPINE fills each node by the clock (pipeline.ts:2895
  `secs < want`), and its two rest nodes (n4, n6) have only w3-ledge to fill with (the pool's only 'rest' phase), so 4-5 plain ledges in a row
  on 40/40 seeds. Moot for 3-2 (its row now has a graph by count), but every World 3 level stage still on the plain 'w3' kit (3-3, 3-6..3-9) would
  roll the same until it gets its own graph.
- The 3-1 Dot line 'So dark. Follow the fireflies.' (dotTips.ts:210, ZONE_LINE.dark) is said on 3-2 at its first dark zone (every still): 3-2's
  own lines (item 1) do not replace it; R-165.645 lists two retired 3-2 lines still in dotTips.ts.

## Polish check (seed 2, Normal, PROBE tree; judged as Matt on a phone)
- **land/port x850 (the start):** the arrival is dark; upright, the top two-thirds is empty black rock and Dot is half off the left edge. Nothing
  says what this stage is about. ROUGH.
- **land/port x1960 (the teach root):** the root reads as a rope you could grab, lit, over a safe floor. Dot says the 3-1 dark line here, not
  "Jump up, grab a root" (item 1 fixes the words). The root has no ends in the rock (item 10). PASS on shape, ROUGH on words and ends.
- **land/port x3700 (n3, the dark ocelot floor, no ocelot):** dark already, before the design's first dark beat; glowworms on threads; reads fine
  as a cave but it is an empty animal floor (item 9). ROUGH.
- **land/port x9500 (X, the first ocelot under its root):** sideways the root is a faint line just under the HUD's vine border and the ocelot is at
  the far left edge; upright the ocelot is off screen and the root barely visible. A first-timer cannot read "creep over its head" from here.
  ROUGH (item 10; rule 8 wants the stills at every beat measured by the build).
- **land/port x12100 (the dark shelves):** the shelves are clear and the petal draws the eye up; but they are stone slabs floating in mid-air
  (R-165.646) and the far bank is a sheer wall a child cannot climb (item 5). ROUGH.
- **land/port x18050 (C, the lit root):** the glow ring, the glowworm on the root and the ocelot below read well together, both ways: the best
  frame of the stage. The rope look (item 10) still says World 1. PASS on reading, ROUGH on the root's art.
- **land/port x23000 (S, the den):** the long root and the glow read; with no ocelot in the frame at this spot the den does not feel like a den.
- **land/port x27500 (the grown second den):** the same root, floor and glowworm as x23000 with nothing on it: it looks copy-pasted and is
  11.4 s of nothing (item 3). ROUGH.
- Dot's box stays up in every still because the shooter pins him and never taps it; not a game fault.

## Learned
- A redirect brief can still name the wrong branch: the row named (t-kit-w3b-row32) was the PARKED copy; the work went on for six more boxes on
  t-kit-w3b. Before re-applying a branch, `git branch -r --contains` its newest commit's subject words and read the newest READY/REPORT file on
  every branch that carries the row; I found it 25 minutes in, by grepping the Dot line on a still.
- A tool that refuses an unlisted draft may be the GAME refusing it: castBots' error came from the game's own build (pipeline.ts:5250). Name
  that as 'the stage does not load', not as a tool limit.
- A quiet line measured on the inspector's route is only as true as the route: on a stage built round a move the route cannot make (a root over
  its own floor), the measure says 'nothing to do' where the design's whole action is. Check the route takes each new move before trusting the
  line on a new kind of stage.

## Lessons applied (LESSONS.md)
D125/D171 (bots first: castBots ran at the start of step 2, and its refusal is the first finding), D163/D167 (facts from the branches and files,
each checked with git, not from the brief), D173 (stills from a fresh dev server on a frozen worktree), D115 (no edits while it shot), law 22
(no test loosened: w3Noise's red named, not changed).
