# ENG-INTRO31-f: R-165.663 by way C: the standing fact, rulings (c)/(d) built test-first, the rim found and shown first

## EXACT NEXT STEP (stamped 5:11 PM ET, Thu 12/3)
STOPPED on the lead's ruling R-165.694 (12-03): engine work goes only to a defect on a LISTED layout or a gate. Dot's climb-down card is
on the kit (61cb9e1fb) and Matt plays it tonight. The rise work (t-kit-w3a-rise a1cace2f8, f023b92cd, this branch's cca4cf441) does NOT
land 12-04 UNLESS his play says the climb-down still does not read. R0/R3/R4 and T1 are moot (not edited). The rim is on the rise branch
only, not on Matt's link: A/B not built. The cost shards were killed by PID. Nothing is running and nothing is unpushed.
BRANCHES: engine side t-eng-intro31-f (from t-eng-intro31-e 3892f387). Code: f023b92cd + introduceMisses' full-rise lines (cca4cf441).
Kit side t-kit-w3a-rise a1cace2f8 unchanged.
WHAT STANDS, to resume ONLY if Matt's play asks for the rise:
 - The standing fact (§1): he stands on moss_stone block id 19 (x 978-1176, top 2671), feet = p.y 2671, grounded. p.x is his CENTRE.
 - The rim (§3): w3CapsArt.ts drawTrunkTop (kit side; engine.ts:7827 on the kit merge) draws topA's lit floor ring at a RISEN top, 85 px
   over the floor. It is draw only, and the engine has no solid there. Plan A (the lead's word on A vs B never came): on a risen trunk,
   draw the ring at the floor and the snapped top clipped to the bark. A toy first (the ring's dest y = the floor's top: RED now).
 - The two base breaks on f023b92cd, unedited: towerIntroduce.test.ts R0/R3/R4 (5/5 on 526e440c9 -> 2/5) and towerRise.test.ts T1 (4/4 ->
   3/4). Both need the lead's word before any edit (law 22, D151).
 - Way C's toys R5a/R5b: RED on f023b92cd, GREEN on cca4cf441 (§2).
 - !! A DEFECT IN cca4cf441, found at the stop (§2, the cost count): on EASY, 9 rolls are refused 'no full-rise lesson trunk' while the
   FINISHED stage has full rises AND an introduce on one. The line lists a different trunk set from the finished stage's (Easy seed 44's
   line, word for word, is Normal seed 44's: 'x 51 risen 101'). So the verdict ran on vines that were not the final ones, or a Normal
   pass's line was carried into the Easy roll. NOT CHECKED which. Normal: 0 such. cca4cf441 is NOT clean on Easy and must not land as is.
   FIRST STEP on resume: find where introduceMisses / towerMiss sees that vine set (read the Easy build path from the Normal roll; log
   the vine ids at the verdict on Easy seed 44 in a scratch copy). Plant a toy for it RED first, then fix, then re-count.
 - Way C's real cost (the shape: risen trunks, none at full rise; §2): NORMAL 11 of 200 (over 10), EASY 10 of 189 read (seeds 90-100 not
   read: the shard was killed).
THEN, if resumed: the lock on the fix (lockall --layouts 16, diff against d's lock-f023b92cd.json; expected 0 moved), the full unit suite,
d's step 1 still and steps 2-4.

## 1. The standing fact (brief (3))
Tree: kit merge a1cace2f8 + f023b92cd (scratch, never pushed). Dev page built with NODE_ENV=development (EXIT 0). d's exact set-and-settle
at 3-1 list index 1 Normal (roll 4), vine 6 at x 1202 risen 85, then 3 s of physics with no pin. Each orientation is its own fresh load.
| run | count line | log |
|---|---|---|
| standFact.mjs up | feet = p.y 2671, grounded true, vy 0, climbing false; p.x 1118 (his CENTRE), box x 1096-1140. UNDER HIM: platform id 19, solid, style moss_stone, x 978-1176, top 2671, height 258. Beside it: id 75, solid, style branch, x 1176-1280, top 2671, h 24 (the trunk's floor piece). page errors 0, EXIT 0 | logs/standFact-l1-normal-up.txt |
| standFact.mjs side | the same numbers, EXIT 0 | logs/standFact-l1-normal-side.txt |
He stands on real wood, within 0 px of its top: the tall moss_stone block left of the trunk's floor piece. NOT an engine finding.
Correction to the brief's numbers: p.x is his CENTRE (engine.ts onFloor reads p.x +/- p.width * STAND_SIDE; the wall code's half = 19).
So his box is 1096-1140, not 1118-1162. d's shotsCapped.mjs:60 subtracts width/2 as if p.x were his left edge, so it set him 22 px
further from the trunk than it meant.

## 2. Way C, rulings (c)/(d), test first (brief (1)+(2))
| file | function | change |
|---|---|---|
| src/game/gen2/pipeline.ts | `introduceMisses` (~4948) | Rulings (c)/(d) on way C. First lines: a tower whose way-down trunks rose but NONE at TOWER.rise, with no introduce marked, is named 'no full-rise lesson trunk: every risen way-down trunk is capped (...)'. An introduce left on a capped trunk is named 'no full-rise lesson trunk: ... on a capped rise'. Both feed towerMiss (the tower verdict block) and towerIntroduce, as R1-R4 do. No geometry change. |
| src/game/gen2/towerIntroduce.test.ts | R5a, R5b (new) | The (f) toys. Real down towers; trunks found by property (risen at TOWER.rise, D151); the plant caps each to TOWER.rise - 9 (Easy seed 21's 101), its top lowered by what it lost. R5a: no introduce -> refused by name. R5b: the introduce left on its capped trunk -> refused by name. |
Not touched: towerCatches and its call (ENG-EASY31-d's `, budget.difficulty`), tower.ts, introOf (it already hands introTrunk full rises
only, d's f023b92cd), BAND / seedlist / listRules (ENG-WALL31-f), protoArt.ts (ENG-PERCH-d).

| run | tree | count line | log |
|---|---|---|---|
| towerIntroduce.test.ts, unchanged file | 526e440c9 (clean worktree) | tests 5 pass 5 fail 0 EXIT 0 (c's green/R0-R4-towerIntroduce-fix.txt: 5/5) | logs/towerIntroduce-526e440c9.txt |
| towerIntroduce.test.ts, unchanged file | f023b92cd (my base) | tests 5 pass 2 fail 3 EXIT 1: R0 'Got unwanted exception: seed 2 ... the climb-down introduce (trunk x 44, floor 2456; its storey x 0-922): a tip socket "spider" within one view of it at x 475, y 2105'; R3/R4 throw that same line, not their own cause | logs/towerIntroduce-base-f023b92cd.txt |
| towerIntroduce.test.ts + R5a/R5b | f023b92cd | tests 7 pass 2 fail 5 EXIT 1: R5a 'Missing expected exception: seed 1: trunks 3, 4, 8, 20 capped to 101, no introduce marked'; R5b 'Missing expected exception: seed 1: the introduce stays on trunk 3, capped to 101': RED by behaviour | red/R5-towerIntroduce-f023b92cd.txt |
| towerIntroduce.test.ts + R5a/R5b | the fix (cca4cf441's src) | tests 7 pass 4 fail 3 EXIT 1: R5a ok, R5b ok (GREEN); R0/R3/R4 fail as on the base, unchanged | green/R5-towerIntroduce-fix.txt |
| D168 text-readers (c's d168.sh) | the fix (ab4d3f9c8 + the 2 src changes, clean worktree) | TOTAL tests=224 pass=224 fail=0, EXIT 0 (expected 224: LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-fix.txt |
| tsc --noEmit -p . | the fix | EXIT 0 | logs/tsc-fix.txt |
| fast gates (clean worktree) | 7e573b12b | knowncheck PASS EXIT 0; generalitycheck PASS EXIT 0; timecheck and roadmapcheck COULD NOT RUN (EXIT 2: this container's clone is shallow; they need full history, as CI has with fetch-depth 0). Not a pass: CI runs them | logs/fastgates-7e573b12b.txt |
| git merge-tree vs origin/t-eng-easy31-d, origin/t-eng-wall31-f | cca4cf441 | both clean, EXIT 0 | (run before the push) |
| towerRise.test.ts, alone | f023b92cd (base) | tests 4 pass 3 fail 1 EXIT 1: T1 'seed 1: the trunk at x 1073 rises out of its floor at y 6683 (top 6683, flush)' (526e440c9: 4/4, c's green/towerRise.test-526e440c9.txt): ANOTHER f023b92cd break, d never ran it; T1 asks every way-down trunk to rise TOWER.rise, and d's ruling (3) leaves a trunk flush by room | logs/towerRise-base-f023b92cd.txt |
| towerRise.test.ts, alone | the fix | tests 4 pass 3 fail 1 EXIT 1: the same T1 line; base = fix | logs/towerRise-fix.txt |
| towerRiseRoom.test.ts (L1), alone | the fix | tests 1 pass 1 fail 0 EXIT 0 (base 1/1: d's green/L1-towerRiseRoom-f023b92cd.txt) | logs/towerRiseRoom-fix.txt |
| w3.test.ts (src/game/gen2/worlds/), alone | the fix | tests 10 pass 10 fail 0 EXIT 0 (base 10/10: d's green/w3.test-f023b92cd.txt) | logs/w3-fix.txt |
| fullCost31.ts, 3-1 draft raw rolls, 4 shards | the fix | NORMAL 1-100: risen on 99, introduce on 95, shape (risen, none full) 4 [44,62,73,82], named 4 [same], threw 0, EXIT 0. NORMAL 101-200: risen 99, introduce 92, shape 7 [106,109,139,145,150,167,189], named 7 [same], EXIT 0. EASY 101-200: risen 100, introduce 94, shape 6 [106,114,162,174,180,185], NAMED 12 [106,109,114,139,145,150,162,167,174,180,185,189], EXIT 0. EASY 1-100: KILLED by PID at seed 89 (the lead's stop; EXIT 143, not a pass); named lines 21,27,44,62,73,82,89, of which shape 21,27,82,89. TOTALS: Normal shape 11 of 200 = named 11 (over the 10 bar). Easy shape 10 of 189 read; named 19, so 9 NAMED WITH A FULL RISE ON THE FINISHED STAGE (44, 62, 73, 109, 139, 145, 150, 167, 189): a defect of cca4cf441 (EXACT NEXT STEP) | logs/fullCost31-fix-*.txt |
| fullCost31.ts, both settings in one run | f023b92cd | CUT by PID at Normal seed 44, to re-run as 4 shards on the fix (so the named lines count on the fix tree itself). Read so far: Normal seed 44 'risen 101; intro none; named NO' (the base names nothing: the shape exists and is silent) | logs/fullCost31-base-f023b92cd-CUT-at-seed44.txt |
Most capped rises are 101 (the full 110 less 9). WHY 101 repeats is NOT checked. The only checked cause is e's split: the cap is mostly the
lay's own wood (Normal 50 of 62, Easy 91 of 120).
Why the R0 break: f023b92cd capped toy seed 2's first trunk by route. introOf, which takes full rises only, moved the introduce to the next
full rise (x 44), and that trunk's view holds a tip socket. The refusal follows the rules. The toy assumed seeds 1, 2 and 3 are all
quiet, which pins rolls by number (D151). d's REPORT listed this file in its step 2 readers, but never ran it.

## 3. The rim (brief (4)): found and shown first, nothing built
How it was found: the dev build of the kit merge, at d's spot. Every 2D draw call of one frame was wrapped, and the calls whose device box
meets the rim were kept (rimFind.mjs; logs/rimFind-l1-normal-up.txt, EXIT 0). The build is minified, so the call was named by its art
(sheet and source rect), not by a stack.
- The rim's device span, x 470-660, matches ONE call exactly: the w3caps sheet, source rect [364,204,272,175] (frame topA), device box
  x 468-661. Its caller then draws the 30x30 'lighter' glow, which is drawTrunkTop's own glow.
- THE FUNCTION: `drawTrunkTop`, src/game/w3CapsArt.ts:106 (kit side). Call site engine.ts:7827 on the kit merge
  (`drawTrunkTop(ctx, v.x, v.topY, ...)` behind `throughFloor(v)`). It moved there with a1cace2f8 (ENG-INTRO31-b): throughFloor reads a
  risen trunk's floor at topY + risen, so the art draws at the RISEN top. It is not protoArt.ts drawPerchArt.
- WHAT IT IS: the topA cut carries the lit floor-hole ring in the art itself (show/rim-art-topA.png): teal at cut rows 135-150 of 175,
  x 15-256 of 272. The art was cut for a trunk through a floor, with the ring lying on the floor. On a risen trunk it floats 85 px over
  the floor.
- DEST RECT vs THE TRUNK: topA dest x 1148-1257, y 2530-2600 (109 x 70). The ring spans about x 1154-1250 (96 px) at y 2584-2590. The
  kit trunk piece's dest is x 1160-1244 (84 px), with about 48 px of bark: the ring is about twice the bark, more to the left.
- THE ENGINE'S SOLIDS at that y: none. Everything from y 2531 to 2751 within 220 px is id 19 and id 75, both at top 2671. vineTop's
  intended ledge for a risen trunk is the floor, topY + risen = 2671 (vineTop.ts:48). So it is DRAW ONLY: it reads as a ledge, and he
  would fall through it.
- PLANNED AFTER (sent to the lead; kit side only): (A, my lean) on a risen trunk, draw the snapped top at v.topY with the ring rows clipped
  to the bark, and the ring, full width, at the FLOOR, where the trunk goes down through it. (B) clip the ring off. An unrisen trunk is
  unchanged either way. A toy first: on a risen trunk the ring's dest y equals the floor's top (RED now: 85 px over).

## Polish check
- show/stand-l1-normal-up.jpg, looked at as Matt will on a phone, upright: Pokey stands on the mossy stone top, feet on it, left of the
  trunk. The trunk's broken top is a head over him, going on down past the floor. ROUGH, named, not fixed (waiting on the lead's rim
  word): the thin teal bar across the cut top, wider than the trunk, reads as a floating ledge. Zoom: show/rim-before-up-zoom.jpg.
- show/stand-l1-normal-side.jpg, sideways: the same spot at the right of the frame, top and trunk in view. The same teal bar shows over
  the cut top, and it is the same rough spot.
- Nothing Matt sees was changed this box: the code change is a refusal only.

## Learned
- p.x is his CENTRE (engine.ts onFloor). A shooter that subtracts width/2 sets him half a body off. Print the piece the ENGINE's own
  standing test finds under him (feet = p.y, the STAND_SIDE span), not the piece the shooter meant: here he stood on a stone block next
  to the floor piece named.
- A draw is found in one run by wrapping every 2D call of one frame and keeping those that meet the spot's device box. In a minified build
  the call is named by its sheet and source rect, so no source maps are needed.
- An art cut for one placement carries that placement. topA's ring lies on a floor, so moving the cut to a risen top lifts the ring off
  the floor. When a piece's anchor moves, the parts of its art that belong to the ground must stay with the ground.
- A reader the lists missed broke silently for a box: towerIntroduce.test.ts is not a D168 text-reader, and d's readers step was not done.
  A box that changes a pipeline function runs every test that names it (grep the function names), not only the readFileSync readers.
- A refusal's count is checked BOTH ways: every roll with the shape is named, AND every named roll has the shape on the FINISHED stage.
  At the line I checked only the first ('0 silent, 0 extra'), and told the lead so. The second, read at the stop, found 9 Easy rolls
  named with a full rise standing. A verdict line that lists trunks the finished stage does not have is read against the finished stage,
  never trusted from its own text.
- e's proposed level.md rule, named as the lead asked: "a shape that changes a piece's top is decided where the piece under it is laid."
  The lead rules it at the 3-1 retro. My note for it: on way C the rise is decided AFTER the lay, so the rule as worded describes way A.

## Method update
Proposed for reference/methods/gates.md (D168 section; the lead decides): add "every test that names a changed exported function, each
alone", because D168's readFileSync grep did not list towerIntroduce.test.ts.

## Lessons applied
CI #127/#131 (the standing judged by its dump: feet = p.y, grounded, the piece named, within 2 px), law 3 (p.x read in onFloor, not
taken from the brief), D151 (R5's trunks found by property; R0-R4 not re-pinned, sent to the lead), law 22 (R0-R4 not loosened),
D168 (224 before the first src push), CI #93/#124 (each count with its log and base), c's Learned (every run in a clean worktree), the
brief's show-first (the rim found and sent, nothing built).
