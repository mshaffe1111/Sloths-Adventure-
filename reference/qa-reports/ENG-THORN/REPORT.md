# ENG-THORN (12-04): 3-1's thorn beds sit on painted ground and 3-1 Normal builds

Clock start: Fri Dec 4 12:13 PM ET 2026. Base origin/t-eng-dropair 8b9b7279a. Branch t-eng-thorn. FINAL CODE HEAD 34861eb7; 86967f1c adds
one test. (REL-W3 merged 8ff568bf earlier: it needs 34861eb7's two tower commits and the tests after it, see PART 2.) Every line is
CHECKED by ENG-THORN (the run named beside it) unless it says NOT RUN or REPORTED.
The 11-28 ENG-THORN report (R-165.604, boxes 1-4): `git show 8b9b7279a:reference/qa-reports/ENG-THORN/REPORT.md`.

## EXACT NEXT STEP
Nothing of mine is open. For the release session: take t-eng-thorn's head (tower.ts fixes b08378bc + 34861eb7, the tests, 9b68ee55's
w3HurtShelf move); rebuild 3-1's layout list on it (the list builder keeps 87 of the 100 old seeds, below); watch drawcheck's one tight 3-1 line after
the rebuild (3-1-sky sideways drawImageScreens 7.47 of 7.5).

## PART 2 (2:00 PM on): the list builder's finish probe refused 3-1 on Easy. MY CHANGE; fixed in the tower's lay
MY ERROR: checkpoint (c) said seeds 1-24 were "listable (the finish probe held too)". `yield.ts --list` never runs the finish probe
(yield.ts:102-105 holds listRules.ts listJudge only; the probe is seedlist.ts:214-224, finishProbe.ts:325). I reported a check I had
not run. REL-W3 found it: 45 of the 100 old seeds kept on 8ff568bf.
- **The spot** (pocket-14-final.txt, seed 14 Easy): the RIGHT LIP of the thorn storey's second bed. My shelf form lays it 40 px wide
  (x 887..927 @2846). Easy's run-on (tower.ts rule 4d) carried it to x 1245, 35 px from the wall, under the turn's vine at x 1157; a
  vine stops on the first wood under it, so it ended on the lip instead of its storey (y 3127). He climbed down onto a shelf with the
  moss bed on one side (it sets him back) and the wall on the other. 38 of the 100 seeds on Easy; all the refusals I read end there.
- **Cause**: the lips (my pipeline.ts change), not the 90 px banks: wood with an open end beside the way down, which the tower's lay
  took for route wood, and a hand-on rule that read a hurt bed as wood to walk across (lip + bed + far lip had a free far end).
- **Fix 1, tower.ts:1657** handOn (b08378bc): a hurt bed is no wood he walks, and an end that meets one is no way off. The lay's own
  guarantee then re-lays or refuses by name.
- **Fix 2, tower.ts:880** (34861eb7): a hurt bed's lip is never the wood the lay runs on (rules 1, 2, 4c, 4d). Fix 1 alone left a
  near-miss: a run-on stopping 36-40 px from the wall counts the slot as a way off; Play's FIRST Easy layout (the stand-in) was one.
- The lead approved "lips laid after the tower's lay" at 2:06 PM; I did NOT build that (told the lead 2:21 PM): the stage's verdict
  reads every piece's ends, so it would refuse the same rolls for a blind drop off the lip. The rule belongs in the lay.

| Bar (the lead, 2:06 PM) | Head | Counts line | Log |
|---|---|---|---|
| 1 RED first: the finish-probe test on seed 14 | scratch 8ff568bf | not ok: "easy: the vine at x 1157 stops at y 2846 on the wood x 887..1245, which touches the hurt bed at x 785" | red-tg-probe-8ff568bf.txt |
| 1 RED first: towerBeds (3) | scratch 8ff568bf | not ok: 'a catch between a hurt bed and the wall was read as handing him on' | red-towerBeds3-8ff568bf.txt |
| 2 `seedlist 3-1 --merge <100 old seeds> --in-order --part`, 3 parts | 34861eb7 | 31 kept of 34 + 28 of 33 + 28 of 33 = **87 kept of 100**; 13 refused, all by the finish probe | merge-34861eb7-0/1/2.txt |
| 2 each refusal's reason (my runner: the builder's lay + finishVerdict) | 34861eb7 | 'introduce' (NOT MINE): 1, 86, 112, 176, 212, 260, 272 on both settings, 143 Easy. 'no way to the exit': 143 N (lowest y 4459), 200 N (10224), 207 N (10246) and E (6976), 220 E (10176), 225 E (6852), 233 N (8842). None level with a bed | finish-refused-34861eb7.txt |
| 2 baseline, the same 100 on t-ready-31 | b14816cd | kept on both 77 of 100: Easy 'no way' 16, Normal 'no way' 3, 'introduce' 6 N + 5 E. 11 of my 13 refused seeds are refused there too (all but 200, 225) | finish100-r31-TALLY.txt |
| 2 the same runner in between | 8ff568bf / b08378bc | 58 of 100 (Easy 'no way' 38, Normal 6) / 86 of 100 | finish100-8ff568bf-TALLY.txt, finish100-b08378bc-TALLY.txt |
| 3 lock, 4 layouts x both, every stage but 3-1 | 8b9b7279a vs 34861eb7 | 392 identical + 400 identical = 792 builds, CHANGED 0, missing 0 | lockdiff-34861eb7-A.txt, -B.txt |
| 4 test files | 86967f1c | w3Thorns 7/7; w3HurtShelf 3/3; hurtFloor 17/17; w3ThornGaps31 6/6; paintFall 20/20; towerBeds '# tests 3 # pass 2 # fail 1' (test (2) 'draft: 3-1 has no draft row': INHERITED, the same on base run alone; my new (3) passes) | final2-*.txt |
| 4 tsc / generalitycheck | 86967f1c | EXIT 0 / PASS | g-tsc.txt, g-generality.txt |
| drawcheck, 3-1 alone (the scratch-copy way, below) | 34861eb7 | ✓ 3-1 port, ✓ 3-1-sky port, ✓ 3-1 land, ✓ 3-1-sky land; PASS (161 s) EXIT 0. Margins: 3-1 sideways shrunkOver2_5x 23.00 (limit 32; it was 31.00 on 8ff568bf), 3-1-sky sideways drawImageScreens 7.47 (limit 7.5, unchanged) | drawcheck-3-1-34861eb7.txt |
| 3-1 yield, seeds 1-24 (CLEAN at the lay only: this is not the finish probe) | 34861eb7 | NORMAL: clean 24 of 24 (100%); EASY: clean 24 of 24 (100%); EASY ONLY 0 rolls | yield-3-1-34861eb7.txt |
| 5 stills, before and after | 8ff568bf / 34861eb7 builds | stills-1204/standin-easy-vine-BEFORE-up/-side.jpg, -AFTER-up/-side.jpg: Play's first layout (the stand-in, seed 4), Easy. Before: the vine at x 1154 ends on wood x 882..1242 between the moss bed and the wall. After: the lip is 882..922 and the vine runs on to a catch at y 2958 | pocketfind-before.txt, -after.txt |

**The two seeds refused on my head and kept on t-ready-31 (the lead's question, 2:38 PM): NOT a bed, NOT a lip. Another hole in the
lay, named, NOT fixed (no GO): the tower's own catches close a signature brick's way down** (deadend-225-easy.txt, deadend-200-normal.txt):
- 225 Easy: the floor at y 6851/6852 runs WALL TO WALL: the lay's catches #195 x 0..59, #182 59..588, #155 588..691 (@6851) lie level
  with the storey's own #51 691..900, #50 900..1243, #108 1243..1280 (@6852). The curtain-drop brick's own drop, off #51's left end
  down 282 px to #52 (x 373..680 @7134), is gone: he walks onto the catches instead. No vine goes through. 108 pieces reached, none lower.
- 200 Normal: a run of the lay's catches x 311..1280 @10224 (#172, #163, #164, #189, #203, to the right wall) lies under the
  spray-drop brick's shelf #68 (224..368 @10114) and over its landing #69 (424..699 @10347). He steps off #68 onto the run; the storey
  at y 10347 (x 0..915), 123 px under it, is never reached. The run's one end not at a wall is its left end at x 311, under the shelf
  he came off; why the probe's step, walk and jump off that end reach nothing on the real engine is NOT traced.
- t-ready-31 has the same family (its 'no way' verdicts at y 4528, 8908 and others have no bed near either).

Named plainly: (a) the stills are the stand-in's spot, not seed 14's: I could not make the page build seed 14 by layout number; seed
14 is held by the test instead. (b) The residual 'no way to the exit' (7 verdicts on 6 seeds) is NOT traced: deep spots with no bed
level with them; t-ready-31 has the kind too (19 verdicts). It is an engine-line item of its own. (c) NOT RUN on the final head:
w3Tower/w3Sig31, the full suite. (d) w3Sig31's green on 8ff568bf (Found 4) may have moved again.

## The two causes (traced on a raw build before any edit: logs-1204/trace.mts.txt, toy.mts.txt, banks.mts.txt)
- **Fault B, no clean Normal roll.** `hazard.untaught` measured by x. 3-1 is a way DOWN 1,280 px wide (spawn x 140), so every x is
  under 140 + 1300 and every thorn bed read "within 1300 px of the spawn" however deep (lips at y 2668 and 6311, spawn y 580). And 3-1
  laid no thorns showing piece, which the same rule refuses on its own. Both halves had to go.
- **Fault A, beds float.** 3-1's beds lie between 90 px stone banks. The lay took any gap with a bank beside it as a walled hollow:
  the banks stretched to 240-260 px pillars and the floor a bare 90 px block marked pit 'hurt'. The ground painter skips a hurt floor
  (a pit painter paints it whole, protoArt.ts drawGround) and World 3 has no pit painter, so nothing drew the floor: brambles in an
  unpainted slot. All 6 beds of raw roll 1 (3 Normal, 3 Easy) failed the NO BED FLOATS rule. (READY-31 said "a bank on ONE side": on
  the rolls I built both banks reach; the outcome is the same.)

## What changed (file:line at 8ff568bf)
1. `src/game/gen2/promises11.ts:156-183` hazard.untaught: on a stage laid as a tower, "within clearStart of the spawn" and "after
   the showing piece's end" are measured ALONG THE WAY (tower.ts routeAt, what the flags and clock read). A drop starts at its end
   nearer along the way; the showing piece ends at its end further along. A run's measure is x, exactly as before (same lines).
2. `src/game/gen2/pipeline.ts:4991` hurtMeta + `types.ts:997`: a tower's hurt record carries the showing piece's span and top (`show`).
3. `src/game/gen2/worlds/w3.ts:402-411` (kit): 3-1's thorn-gaps brick RE-SHOWS the thorns, as 1-5's test brick does
   (w1Arc15.ts `reshows`): `teaches: 'thorns'`, its first bank keyed `show` (the bank with the flag, where a stop lights both beds).
4. `src/game/gen2/pipeline.ts:3131-3143`: in a world with no pit painter EVERY hurt floor is the painted shelf with a 40 px lip each
   side (box 4's approved form), banks or no banks: `shelf = !M.pitPainter`. Its banks are no longer stretched. A world with a pit
   painter (World 1) is laid as it was.
5. `src/game/protoArt.ts:1849, 1865-1872` bankOpen (found on my first still, kept by the lead 1:03 PM): A HUNG BANK IS NO WALL. The
   painter called a bank a wall when any lower bank's right end met its left end, however far below; on list 1 a bank 7,500 px down
   the shaft shares the middle thorn bank's x, and with the bed a shelf the root-wall picture was drawn stretched down the whole
   shaft (stills-1204/FOUND-wall-smear-before-fix.jpg). A bank whose soil hangs over open space (the painter's own R-165.441 rule)
   is never a wall.
Tests: `hurtFloor.test.ts:127` (tower case), `w3ThornGaps31.test.ts:52, :69` (showing bank; beds on painted shelves under 90 px
banks), `tools/engine/paintFall.test.ts:187` (hung bank), `w3Thorns.test.ts:121` (the plant, below).

## Proof table (each counts line copied from its log in logs-1204/; frozen worktrees, `chattr +i src tools`)
| Bar | Head | Counts line | Log |
|---|---|---|---|
| RED first: hurtFloor tower case | 8b9b7279a | # tests 3 # pass 2 # fail 1 | red-hurtFloor-base.txt |
| RED first: paintFall hung bank | 8b9b7279a | # tests 20 # pass 19 # fail 1 | red-paintFall-base.txt |
| base: w3Thorns | 8b9b7279a | # tests 7 # pass 4 # fail 3 (:57, :121, :150) | base-w3Thorns.txt |
| base: w3HurtShelf | 8b9b7279a | # tests 3 # pass 1 # fail 2 (:10, :59, both 'no seed of 24 ... hazard.untaught'; 29 min) | base-w3HurtShelf.txt |
| 1 w3Thorns | 8ff568bf | # tests 7 # pass 7 # fail 0, EXIT 0 | final-w3Thorns.txt |
| 1 w3HurtShelf | 8ff568bf | # tests 3 # pass 2 # fail 1, EXIT 1 (:59 green now; :10 'the toy's hurt shelf was laid with no bed or no zone': NOT the lay root, its toy was laid on no roll, Found 1) | final-w3HurtShelf.txt, shelftoy-final.txt |
| 1 w3HurtShelf, :10's toy laid (test only) | 9b68ee55 | # tests 3 # pass 3 # fail 0, EXIT 0; tsc EXIT 0 | d-w3HurtShelf.txt, d-tsc.txt |
| :10 is not loosened: RED with the hurt-shelf lay switched off | 9b68ee55's test on a scratch 8ff568bf | # tests 1 # pass 0 # fail 1: "normal 1: the toy's hurt shelf was laid with no bed or no zone at its top" (the toy laid) | red-w3HurtShelf-shelflay-off.txt |
| 2 3-1 yield, seeds 1-24, listable (the list's judge and the finish probe too) | 8ff568bf | NORMAL: clean 24 of 24 (100%); EASY: clean 24 of 24 (100%); EASY ONLY 0 rolls. First clean seed 1. No refusal. | yield-list-3-1-final.txt |
| 2 the same, plain | 411f3f59 | NORMAL: clean 24 of 24; EASY: clean 24 of 24 | yield-3-1-411f3f59.txt |
| 3 lock, 4 layouts x both settings, every stage but 3-1, per build | 8b9b7279a vs 8ff568bf | lockdiff: 392 builds of 49 stages: identical 392 ... CHANGED 0, missing 0 + lockdiff: 400 builds of 50 stages: identical 400 ... CHANGED 0, missing 0 = 792 builds, CHANGED 0 | lockdiff-final-A.txt, -B.txt (and 411f3f59: lockdiff-A.txt, -B.txt, the same) |
| 4 tsc | 8ff568bf | EXIT 0 | tsc-final.txt |
| 4 generalitycheck | 8ff568bf | 26 literals, 26 known PASS | generality-final.txt |
| 4 hurtFloor (whole file) | 8ff568bf | # tests 17 # pass 17 # fail 0 | final-hurtFloor.txt |
| 4 w3ThornGaps31 | 8ff568bf | # tests 4 # pass 4 # fail 0 | final-w3ThornGaps31.txt |
| 4 paintFall | 8ff568bf | # tests 20 # pass 20 # fail 0 | final-paintFall.txt |
| 4 verdicts / w3ShaftDrops31 / w3Row31 | 8ff568bf | 35/35, 2/2, 6/6 | final-verdicts.txt, final-w3ShaftDrops31.txt, final-w3Row31.txt |
| 4 drawcheck, 3-1 alone | 8ff568bf | ✓ 3-1 port, ✓ 3-1-sky port, ✓ 3-1 land, ✓ 3-1-sky land; PASS (176 s) EXIT 0 | drawcheck-3-1-8ff568bf.txt |
| the wall rule changes no other stage's picture | 8b9b7279a | all 16 layouts x both settings, every stage but 3-1, each stage's real stacked-leg ceilings: 3 x 'wallscan: 1056 builds of 33 stages': 1603 + 3446 + 2505 = 7,554 wall banks, 0 with hanging soil | wallscan16-base-0/1/2.txt |
| :121's plant is not loosened | 411f3f59 scratch | with mustTakeVerdicts' hollow rule switched off: 'not ok 1 ... normal 1: the planted shelf over x 581..677 at y 2606 ... [] vs [drop.hurt-must-take]' | plant-checkoff-w3Thorns.txt |

411f3f59 to 8ff568bf is four comment lines in pipeline.ts and promises11.ts (my comments said what the floor IS, which hurtFloor.test's
"general by data" forbids: my miss, caught by the whole-file run). The lock, tests and yield were run again on 8ff568bf.

How drawcheck was run (the lead's approval, 1:03 PM): a scratch copy of 8ff568bf (/home/user/wt-scratch) with `tools/perf/limits.json`,
`run.mjs` and `srclog.js` taken from origin/t-ready-31 (this base lists no 3-1 scenario) and limits.json's scenarios cut to '3-1' and
'3-1-sky'. Named plainly: it passes with little room on two lines. 3-1 sideways `shrunkOver2_5x 31.00 (limit 32)` (top: zoneArt.ts:205
drawCloud 6.50 a frame, protoArt.ts:977 drawBranchArt 2.25) and 3-1-sky sideways `drawImageScreens 7.47 (limit 7.5)`. Its spots sit at
fixed x on a layout that moved; the list rebuild will move them again.

## Pictures (stills-1204/; dev build of the committed game code, list 1 = seed 4, fresh load; opened by me)
- `thornbed-list1-normal-up.jpg` (390x844), `thornbed-list1-normal-side.jpg` (844x390): brambles on a painted mossy shelf with a
  lip each side, under the gap between two 90 px stone banks. Sideways shows both beds of the brick.
- `mossbed-list1-easy-up.jpg`: Easy's moss on the same shelf. `thornbed3-list1-normal-up.jpg`: the shaft-drops bed.
- Before: origin/t-ready-31 `reference/qa-reports/READY-31-a/stills/thornbed-list1-normal-up.jpg`.
- `FOUND-wall-smear-before-fix.jpg`: change 5's cause, before its fix.
Polish check: the bed reads as thorns on a ledge he can see before he jumps; no smear; nothing cut off upright or sideways. Rough,
named: the shelf under a bed is three pieces (lip, bed, lip), their joins show as faint seams and a wide neighbour shelf is drawn
thicker than the bed's own piece (the world's shelf painter), as on box 4's approved toy. In
thornbed3 a Dot line is up because the shooter sets him down on a tip; not a fault. The stills were shot on the build of 411f3f59's
game code; 8ff568bf differs by comments only.

## Found, not mine
1. `w3HurtShelf.test.ts:10`: its toy ('w3-shelf-toy', a copy of w3-drops, untyped, appended to the pool) was laid on NO roll: 'toy laid
   false; source brick laid false' on raw seeds 1-3, both settings, 6 of 6 (shelftoy-final.txt): 3-1's row lays its design string's
   bricks and no node asks an untyped one. FIXED in 9b68ee55 on the lead's ruling (test only): the toy takes the place of the one
   floating brick 3-1's row lays (w3-shelf-hops), typed as that brick is, on 3-1's REAL code (a toy code makes rolls the real engine
   will not build: w3Sig31's toy rolls carry pool-short lines). Laid 1x on 6 of 6 rolls, errors [] (shelftoy2.mts.txt). Its assertions
   are as they were, plus one that the toy is laid.
   `:59` (the second toy, 'w3-shelf-under') has the same hole and is NOT changed: its toy is laid on no roll, so it passes reading
   nothing. Laid the same way it would still pass, but on 12 of 12 raw rolls no walk-off lands on its shelf and none is refused
   (shelftoy3-final.txt), so "is REFUSED" would still not be exercised. The kit line's to rule.
2. w3Thorns tests 4, 6, 7 build "the thorn toy", which no roll lays either; they now read 3-1's own beds (the lead agreed, 12:25 PM).
3. The ground painter's `stepDownTo` has the same no-limit reach as the wall rule had: 3-1's banks carry a "step" to a bank thousands
   of px below (`leftStep 10183` on a bank at y 2671). It draws nothing wrong on the stills I shot; not touched.
4. **w3Sig31.test.ts: GREEN on 8ff568bf** ('# tests 4 # pass 4 # fail 0', final-w3Sig31.txt); red on base 8b9b7279a ('# tests 4 # pass 3
   # fail 1', base-w3Sig31.txt: 'normal: without them the signature short 4 vs 5 with them'). Nothing in the test or its bricks
   changed. Why it turned (sigshort-wt-base.txt, -final.txt, the test's own toy roll, Normal 1): the roll's lay moved with the
   un-stretched banks, so the signature node asks 3 slots past its pool with box s's bricks (5 on base) and 4 without. The plant
   compares those two counts, so it rides on how many filler slots a roll asks and can flip again on any lay change: fragile, the
   lead's to judge. w3Sig31t.test.ts (the same plant for box t, READY-31 row 12): NOT RUN.
5. **w3Tower.test.ts: unchanged by this work.** 8ff568bf: '# tests 13 # pass 11 # fail 2' (final-w3Tower.txt), :109 "w3-root-down is laid
   by no roll of 3-1's trimmed code (w3-still-dark 0, w3-root-down 0, w3-two-roots 10, w3-cap-down 14, w3-cap-steps 14, w3-shelf-hops
   50)" and :123, the counts and words READY-31 REPORTED on 0721eec5e (its row 11; not run on my base: the file takes about 30 min).
   One look: w3-root-down is still in 3-1's pool on purpose (its windowed copy w3.ts:809, kept by kitLib31 w3.ts:878) and shares the
   first 22% of the way with w3-two-roots, which takes that beat on every counted roll (10 to 0). Whether the brick leaves the pool
   or the test's code asks a second early climb is the kit line's call.
6. w3Sig31's toy drops the thorn-gaps brick, which is now the showing piece, so its toy rolls carry "hazard.untaught ... (no showing
   piece is laid)" for the signature's own thorn bed. That is the rule working on a toy with the show taken out; the test does not
   read that line. On the real row the thorn-gaps brick is beat 4, before every other bed (yield 24 of 24 clean).

## Learned
- A rule that reads x is wrong on a tower. `routeAt` is the one measure of "how far along"; anything new that asks "before" or
  "near" should read it. The lock cannot see drawing: a draw change needs its own scan (wallscan3.mts.txt is one).
- Run the WHOLE test file before the commit, not a name pattern: the pattern run hid "general by data".
- "Listable" is only what the list builder itself says (`seedlist --merge`): yield.ts --list is not the finish probe. And new wood
  in a tower (a lip, a shelf) is route wood to the lay until a rule says otherwise: probe the finish before calling a lay change done.

## Hours and cost
Clock 12:13 PM to 2:50 PM ET, Fri Dec 4: 2 h 41 min of a 3 h budget (part 1 done at 1:58 PM; part 2 from the lead's 1:52 PM message).
Cost: get_session shows no cost field (model and effort only: high); the lead's session list has it.
