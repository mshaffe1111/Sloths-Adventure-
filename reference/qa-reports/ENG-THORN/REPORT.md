# ENG-THORN (12-04): 3-1's thorn beds sit on painted ground and 3-1 Normal builds

Clock start: Fri Dec 4 12:13 PM ET 2026. Base origin/t-eng-dropair 8b9b7279a. Branch t-eng-thorn, code head 8ff568bf (pushed; the one REL-W3
merges). After it: 9b68ee55 changes ONE test file (w3HurtShelf.test.ts, the lead's ruling 1:30 PM); the rest is this report and logs. Every line below is CHECKED by ENG-THORN (the run named beside it) unless it says NOT RUN.
The 11-28 ENG-THORN report (R-165.604, boxes 1-4): `git show 8b9b7279a:reference/qa-reports/ENG-THORN/REPORT.md`.

## EXACT NEXT STEP
Nothing of mine is open. For the release session: merge 9b68ee55's test-only change after 8ff568bf; rebuild 3-1's layout list on this
head (3-1's rolls moved on purpose; seeds 1-24 are all listable, below); watch drawcheck's two tight 3-1 lines after the rebuild.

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

## Hours and cost
Clock 12:13 PM to 1:58 PM ET, Fri Dec 4: 1 h 45 min of a 3 h budget. Cost: get_session shows no cost field (model and effort only:
high); the lead's session list has it.
