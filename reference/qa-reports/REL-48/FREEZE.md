# REL-48: the 0.10.16 freeze (4-8 "Her Cliff, Floor by Floor" + ENG-DOTQ, Dot's queue)

Written before the freeze head lands, 7:41 PM ET 12-19 (from `date`). The freeze's own section goes below when it is pushed.

## What the candidate holds (each line ONE commit, its only parent the head before it; no level-branch history, no report picture)
release-0.10.15 `15964ab45` (0.10.15 FREEZE 2 `fdf87b203` + report-only commits; CI 50535780640, 31 of 31) ->
- M1 `8bf7f7b4a`: ENG-DOTQ code `ec1c74a37` (report tip `7148a2036`), base `60e9d8e5a`, 0 conflicts. Dot's queue: a level's laid
  line not yet heard is said at its place; kit, lesson and repeat lines wait behind it.
- M2 `f58aa94ad`: 4-8 t-direct-48 code `76da216d5` (report tip `389ce333e`), base `da6d54f1d` (ENG-48A's base B, both parents
  already in the release), 21 files in conflict, each in REPORT.md. Gorge ends: A, the lead's final word (4:35 PM).
- `8f1557d5c`: the true day (12-17) beside four undated times in DIRECT-48's squashed report (timecheck).
- K `4a0d61ed1`: the vine-knot tests find their knot by property over every shipped stage (the lead 4:38 PM).
- N `977f3bde9`: paintcheck.known.json drops the old 4-8's fixed id `4-8|moss_stone|h87|ground` (the list only shrinks).
- E `15c7a2958`: the eaglets' road card retires whole (card, stages, frames, catalog rows, inventory re-emitted); a save holding
  'eaglet' still loads; the journal and the Naturalist medal count 18 cards (the lead 4:38 PM).
- VERSION `388604286`: 0.10.16, What's New "Five floors up her cliff" (approved 4:35 PM).
- W1 `a31f9fea6` then W2 `f0aef5788`: 4-8's collar say at x 3960 (STAIR.I - 370), where the second collared lookout first shows
  whole upright (the lead 5:43 PM); directLevel48.test pins it.
- B `ec9c0bfc7`: ENG-BOTS1 jobs 1-5 final `ffac882c8` (report tip `c23f1ec7f`), base `f0aef5788`, 0 conflicts, bot files only
  (firsttimer.ts, botsLikePerson.test.ts). Its darkBots alone 42/42, as base (the lead 7:34 PM).
- C `78d078115`: ENG-CARDLIFE jobs 1 and 3 final `39c14ac83` (report tip `7d24f2618`), base `f0aef5788`, 0 conflicts
  (dotGuide.ts + cardLife.test.ts + cardComeback.test.ts): a warm card ends by holdFor; a cut card comes back once only while its
  place is near.
- D1 `10633baa7`: ENG-47DRAW job 1, the backdrop's stop row (protoArt.ts groundCoverTop, scenery.ts setBackdropStop, engine.ts),
  its nine named commits in order, each clean; the drawcheck gate gains the 4-5-falls scenario (no limit moved).
- D4 `97a44a072`: ENG-47DRAW job 4, the knot toy (4-39, `9dc6eafdf`), 3 files in conflict (both sides kept; dotOutKnot.test the
  toy's version, the lead 6:47 PM).
- `26f20bee8`: ENG-CARDLIFE's report line 95 gives its budget's end "(7:48 PM)", which timecheck read as a stamp typed after the
  report's commit; written "(to 7:48 PM)", the plan time it is (found by timecheck on my first freeze try, never pushed).
- Report-only commits between (logs, stills, REPORT drafts), each `[skip ci]`.
Every squash's code outside reference/ has the same patch-id as its lane's own diff from its base (checked for M1, B, C).
OWNED: B `ec9c0bfc7` also holds three of REL-48's own report files (logs/clipcheck-ed4141ada.txt, logs/paintcheck-part2-ed4141ada.txt,
stills/whatsnew-clipcheck-ed4141ada.jpg, 116 KB): I staged the whole reference/qa-reports folder instead of the lane's own. Reference
only, my own report; pushed, so not rewritten. From C on, each squash stages only its lane's folder.

## Checked before the freeze
- On `ed4141ada` (W2 + report): clipcheck "PASS (83 known)"; paintcheck 0/3, 1/3, 2/3 PASS; slotcheck 0 slots; seedlist 1-1 PASS
  (161 seeds); coveragecheck, tsc, timecheck, knowncheck, generality, roadmap, artcheck PASS; BASE_PATH build + chunkcheck PASS;
  build:store PASS; kbdcheck PASS; buildcheck FAIL p95 152 ms vs 150 under full load (the whole suite was running beside it): it
  runs ALONE on the freeze. The whole unit suite there: stopped by me at 3,276 ok, 1 not ok (the known TODO R-165.312), 0 fails,
  when the head moved; CI runs the whole suite on the freeze.
- On C `78d078115`: tsc 0; the three new test files 18/18; every test file that uses dotGuide (67) 605/605.
- On D4 `97a44a072`: tsc 0; registrycheck PASS (15 hand-made sheets, 4-8 among them, 169 s); the 129 test files that import
  scenery, protoArt, threadFixtureStage or the knot toy 867/867.
- On D4 `97a44a072` (the freeze's tree outside reference/; logs/fz/): darkBots.test.ts ALONE "# tests 42 # pass 42 # fail 0"
  (7:40-8:09 PM; the lead's second condition); ENG-CARDLIFE's own darkBots on 39c14ac83 42/42 (STATUS 7:52 PM, the first);
  castBots 4-8 s1-40 both, every tier: 360/360 shrine, every line PASS 40/40, 0 rescues (the 3 floor-V bot rescues of the union
  are gone with ENG-BOTS1), 0 strands, none under 2:00 (quickest 131.7 s), 1 life (child N); live 4-1..4-6 s1-12 both: every line
  PASS 12/12; beside 0.10.15's own rows 4-3, 4-4, 4-5, 4-6 identical row for row, 4-1 differs in 2 runs and 4-2 in 7 (time and
  hits only), and with the pre-BOTS1 firsttimer.ts (f0aef5788's) put back on the same game 4-1 and 4-2 are 108/108 identical: the
  moves are ENG-BOTS1's bot, not the game; lock vs 0.10.15's own record "lock: 101/102 stages unchanged", only 4-8 (intended),
  EXIT 0; Play Store diff scan 15964ab45..97a44a072 -- src: 1 hit, in a test (w4Runtime.test restores its own storage), 0 in
  game code.

# FREEZE (the release head): committed on the lead's word (STATUS 7:41 PM: "FREEZE WORD GIVEN with two conditions"), both met
The freeze adds reference/ only: its tree outside reference/ is `97a44a072`'s. The full set runs on it once (drawcheck and
buildcheck alone).

## Carried, by the lead's word (named here, not fixed in this release)
- 8-2 kid Easy fails 7/12 on the base and on the head (carried from 0.10.15; the lead 2:43 PM: not this release's).
- 4-2's first updraft: hovering at its very top his head is in the HUD band (4-2's level height; carried from 0.10.15).
- The World 4 props sheet still holds the pixels of the retired frames (nestEmpty, eagletFly, nestEaglet) until the art lane
  re-packs it; their catalog rows and draws are gone.
- The climb-down lesson ("Slide your thumb down to climb down.") can come while he stands at the top of a vine he just came up (4-8
  upright x 14741; 4-6's first wind in 0.10.15): the lessons.ts item queued for an engine lane.
- 4-8 upright x 17786: the off-screen door's "Touch the door!" is clamped top right just under the menu leaf, legible, not
  covered (the labelSafe item).
- The spire say stays on the end card (no x shows the spire in both shapes and lands 2.5 s before the door clear of the flag lesson;
  the lead's 5:37 PM entry, ACCEPTED).
- 4-8's fern story card comes back +1,916 px (its find still ahead; the lead 7:13 PM).
- Inherited reds not in CI: validate.test 39/4 and world1.test 2/5, the same on the base (ENG-BOTS1's 91 files).

The full set on this freeze, every check by name: REPORT.md "THE FULL SET"; CI 50563798450 "completed success", 31 of 31 jobs.

NEXT (the lead, 8:41 PM ET 12-19): tomorrow main's merge `da950469e` (0.10.15, PR #92) goes into release-0.10.16 as a merge commit,
pushed with no skip word. Its tree must equal this freeze's outside reference/ (`git diff --quiet afe3ef320 <merge> -- .
':!reference'`); then every local check run on afe3ef320 stands for it, because the tree is the same, and that head's candidate run is
the CI of the head that ships. The test page is built from that pushed head.

# FREEZE 2 (the release head that ships): written 3:00 PM ET 12-20 (from `date`), on the lead's GO (his message stamped 3:03 PM, queued 2:58 PM by the server)
Over FREEZE `afe3ef320` (CI 50563798450, 31 of 31) and its report-only commits (`a67b89e1d`, `7f1839c39`):
- `3838f5a26`: main `da950469e` (0.10.15 as merged, PR #92) merged in as a merge commit (parents 7f1839c39, da950469e). Its tree is
  EXACTLY 7f1839c39's (28a822068), because main's tree is 15964ab45's (be3ae94f3), already inside this branch; `git diff da950469e
  3838f5a26` = `git diff 15964ab45 7f1839c39` (1107 files, the release's own changes, nothing else).
- S `ad0936804`: ENG-SLITCUE (4-5's tear), its three code commits 78d5e4a57, 7ae59b41e, 3a6b44868 cherry-picked in order, each clean;
  its src equals the lane's 3a6b44868 exactly; report folder from its final 8ea030537, 20 pictures left off main. On S: tsc 0;
  slitCue, slitCueDraw, netSlitRow, netKnotTeach, playerText, ciTests 116/116; timecheck PASS (25 commits); knowncheck PASS.
The game outside reference/ differs from FREEZE afe3ef320 ONLY by S (6 files: w4Net.ts, w4Play.ts, engine.ts, dotLinesData.ts and two
tests). So the full set runs again once, on this head, with 4-5 beside 4-8 (the lead's list).

The full set on FREEZE 2 `311950c38`, every check by name with its counts line: REPORT.md's top. CI 50673011713 "completed success",
31 of 31 jobs; the suite by name vs FREEZE 1's run: +16 / -0 (ENG-SLITCUE's new tests). Every local check ran on this exact head.
