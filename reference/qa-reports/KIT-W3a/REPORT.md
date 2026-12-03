# KIT-W3a: World 3's TOWER bricks (R-165.504; content/kit, Opus 5.5 high). Branch t-kit-w3a, cut from t-eng-w3 13135bf6b

## EXACT NEXT STEP (box au, KIT-W3a-au, closing; written 5:11 PM Thu 12-03 ET by `date`; branch t-kit-w3a-at)
NOTHING LEFT for this lane's brief. t-kit-w3a = 498acd501 (box at's fast-forward on its own PASS; it holds 61cb9e1fb, at's two PASS logs
and au's stills 118e904ac). au pushed nothing to t-kit-w3a (the lead's race rule: at saw PASS first). The lead plays 3-1 to the exit
and publishes Matt's link. KNOWN RED, NOT OURS: tools/engine/finishProbe.test.ts 6/7 (test 2, seed 3's Easy blind walk-off,
R-165.668; red on 70878980 too); ENG-EASY31-d's fix brings it in the 12-04 batch.
DONE (box au):
 - Both builds of 61cb9e1fb rebuilt in au's container from a clean worktree: shipping (BASE_PATH=/Sloths-Adventure-/) EXIT 0,
   development (--mode development) EXIT 0 (boxau/build-ship-61cb9e1fb.txt, build-dev-61cb9e1fb.txt).
 - Job 3, the proof stills (boxau/stills/31-61cb9e1fb-<ship|dev>-<up|side>-<start|firstClimbDown|exit>.jpg, 6 of 6, each a fresh load of
   the built page, every shooter run EXIT 0, page errors 0; dumps boxau/shots-61cb9e1fb.txt). The shooter is box at's shots31at.mjs
   unchanged: set down ONCE at p.y = top - 2, settled by physics, no pin.
   firstClimbDown (roll 4; first trunk-down x 1077 y 580-753, floor 640-1051 log): up and side, feet (player.y) 580 = floor top 580,
   grounded, STANDS ON IT: yes; Dot's card 'Slide your thumb down to climb down.' first in the page at +7.07 s (up) / +7.1 s (side)
   after he was grounded at the top; still at 8.57 s / 8.63 s; card box 16,624 319x90 (up), 110,88 289x85 (side), opacity 1.00, in view.
   exit (totem 1225,11194; floor 0-1280 log): up and side, feet 11194 = top 11194, grounded, STANDS ON IT: yes.
   start (shipping build, unmoved, 8 s): hearts els 6, lives badge 'x3', up and side.
 - au's own `seedlist 3-1 --check` on 61cb9e1fb (clean worktree, started 4:52 PM ET) printed NO verdict: STOPPED by PID after 18 min
   because box at's run on the same commit printed 'PASS (100 seeds, each clean on both settings)', EXIT 0 first (boxat/job2/seedlist31.txt,
   498acd501). It is a duplicate, not a pass of au's (boxau/seedlist31-61cb9e1fb.txt, 'EXIT 143').
POLISH CHECK (each still looked at at phone size, the whole screen, not only the job):
 - ship-up-start: Pokey whole, on model (satchel strap, wraps), on the lit shelf; hearts and the x3 badge read clearly over World 3's
   dark. ROUGH, NAMED: below his shelf about 60% of the upright screen is near-black down to one dim ledge at the bottom: dark as the
   stage means it (light from sources), but a lot of empty screen (polish bar 6).
 - ship-side-start: clean: Pokey lit at left, the petals glow ahead, the first trunk and a glowworm at the right edge lead the eye.
 - dev-up-firstClimbDown: clean: Pokey on the log beside the trunk's top, the trunk standing on the lower ledge reads as the way down,
   Dot beside him; the card sits low, whole, under 10 words, not over Pokey, the trunk or its landing.
 - dev-side-firstClimbDown: clean: the card at the top left over the empty dark, Pokey at the floor's end by the trunk, the landing in view.
 - dev-up-exit: the door and 'Touch the door!' read; Pokey on the lit floor before it. ROUGH, NAMED: the door piece's base plate ends in a
   hard straight vertical cut on its left, a square edge standing on the floor beside Pokey (reads as a pasted rectangle, bar 2).
 - dev-side-exit: the same hard left edge of the door's base; and the door sits at the screen's right edge with the menu leaf over the
   top right of its roof (bar 6). Both filed by the lead (its message: 'the three rough items filed by the lead').
LESSONS APPLIED: D173 (stills only from fresh loads of BUILT pages, build hash in every file name, the dev build named); D167 (box at's
 seedlist logs were not on its branch, so absence was not read as a pass: the check was run here); D90 (stills judged cropped where a
 detail mattered: the door's base); D162 (the inherited finishProbe red named with its R-number and owner).
LEARNED: (1) Two boxes running the same 12-20 min check in a race wastes one container; when a box hands over mid-check, the next box
 should first ask the lead whether the old container is still alive before starting its own copy. (2) The exit still's 'seconds since
 grounded' read 0.5-0.7 s of game time for 4 s of wall clock while the seedlist shared the 4 CPUs: game time, not wall time, is the
 figure to quote, and a still that needs a settled wait should not share CPUs with a check.

## EXACT NEXT STEP (box at, KIT-W3a-at, at the line; written 4:46 PM Thu 12-03 ET by `date`; branch t-kit-w3a-at)
HEAD: the last '@parent' message's hash. THE GAME on it: 61cb9e1fb = t-kit-w3a 70878980 + as 263dbff0b (Dot's climb-down tip, merge
25d7ec975, clean) + t-eng-w3 d3f5c2137 (the 12-03 batch, merge 61cb9e1fb). No layout moved (the batch: hud.css, seeThrough.ts, two tools).
LEFT:
 1. `seedlist 3-1 --check` on 25d7ec975 (job 1) and on 61cb9e1fb (job 2) were STARTED in box at's container; if their logs
    (boxat/job1/seedlist31.txt, boxat/job2/seedlist31.txt) do not end 'EXIT 0' with 'PASS (100 seeds ...)', re-run on 61cb9e1fb alone.
 2. On that PASS: `git push origin t-kit-w3a-at:t-kit-w3a` (a fast-forward of 70878980482653343f74693965cf45ad4d558ce9; NEVER force),
    unless box at's last message says it was done.
 3. Job 3, NOT SHOT (the box ended): the proof stills. The builds of 61cb9e1fb exist only in box at's container; rebuild both:
    `BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <S>/dist-ship` and `NODE_ENV=development BASE_PATH=/Sloths-Adventure-/ npx
    vite build --mode development --outDir <S>/dist-dev`; then, list index 1 (the stand-in, roll 4), normal, up and side:
    `node reference/qa-reports/KIT-W3a/boxat/shots31at.mjs <S>/dist-ship 1 normal <up|side> start <out>` and
    `... <S>/dist-dev 1 normal <up|side> <firstClimbDown|exit> <out>`; file names carry 61cb9e1fb. The shooter sets him down ONCE and
    lets physics settle him (no pin, CI #127), waits for 'grounded', prints feet, grounded, the floor's top, the card's text, box and
    opacity, and the seconds since he was grounded at the top. TRIAL (box at, a dev build of 25d7ec975, up/normal, not a proof still):
    feet 580 = floor top 580, grounded; 'Slide your thumb down to climb down.' first in the page at about +6.9 s, card whole at the
    bottom (16,624 319x90 CSS px), opacity 1, in view; hearts and the x3 badge read over the dark.
 4. (The lead's correction, received at the line, applied: shots31at.mjs sets him down at p.y = top - 2, prints feet = p.y, and says
    'STANDS ON IT: yes' only for feet within 2 px of the floor's top and grounded. The one trial dump above was read from the raw p.y
    (580 = 580); no proof still was taken with the old formula.)
 4. FOR THE LEAD (law 3, the fact checked): the brief's feet formula 'player.y + player.height' does NOT match the engine: a landing sets
    p.y = plat.y (engine.ts:2985; also 2678, 2867, 2926), so player.y IS his feet, and y + height is 48 px under the floor. engine.ts:3391
    on 61cb9e1fb is the pass-tips loop, not a feet line. The shooter prints both and names player.y as feet.
DONE (each file alone; base files named):
 - Job 1, merge 25d7ec975 (clean): tsc EXIT 0; climbDownLesson 2/2, climbDownWait 4/4; the 29 test files that import dotGuide.ts or
   lessons.ts (boxat/job1/readers-list.txt, grep of imports) each IDENTICAL to as's base (KIT-W3a-as/readers-a1f0fd44c.txt), lessons 15/15;
   31 files 266 pass 0 fail (boxat/job1/readers-vs-base.txt). tipwalk --layouts 4 PASS EXIT 0; storyTipScan --check 0 dropped over 18
   stages, 164 lines, EXIT 0 (as: same); teachFirstScan --check --seeds 20 0 misses over 720 rolls of 18 stages, EXIT 0 (as: same).
   seedlist 3-1 --check on 25d7ec975: 'PASS (100 seeds, each clean on both settings)', finish probe 0 of 100 refused (695 s), climb-down
   100 of 100 normal, 100 of 100 easy, EXIT 0 (boxat/job1/seedlist31.txt; = aq's list-check-new.txt on 91128d24).
 - Job 2, merge 61cb9e1fb: ONE conflict, gates.yml's `tsx --test tools/` line, resolved by keeping both: kit side 50 files, batch side 51,
   resolved 52 = the union, 0 duplicates (boxat/job2/gates-union.txt). Nothing removed by either side; the batch brings exactly its 8
   files. tsc EXIT 0; seeThrough 4/4, roadmapcheck.test 2/2, knowncheck.test 3/3, ciTests 4/4 (each = the tests the file declares).
   seedlist 3-1 --check on 61cb9e1fb: 'PASS (100 seeds, each clean on both settings)', finish probe 0 of 100 refused (756 s), climb-down
   100 of 100 normal, 100 of 100 easy, EXIT 0 (boxat/job2/seedlist31.txt). LEFT 1 is DONE; LEFT 2 is done by box at (see its last message).
 - finishProbe.test.ts 6/7, RED, an OLD KIT RED, not the merge's: test 2 'RED: 3-1 seed 3 (normal) has no way...' fails at 'seed 3
   lays cleanly' with 'on Easy: tower: unmendable miss: ... blind running walk-off off the piece at x 911-1091, y 2560: 305 px to its
   landing (in view: within 300)'. Same 6/7, same message on 25d7ec975 and on t-kit-w3a's own tip 70878980 (boxat/job1/finishProbe-*.txt).
   Not re-pinned (the brief). It is on CI's tools line, so CI's gates go red on it until it is fixed: the lead's call.

## EXACT NEXT STEP (box aq, closing, KIT-W3a-aq; written 7:16 PM Wed 12-02 ET by `date`; branch t-kit-w3a-aq)
HEAD: the last '@parent' message's hash. THE GAME: 8d46cf1f3 = the merge 1dd114e4e (a956466090 + the 12-02 batch e93f25a1a) + 3-1's list
REBUILT ONCE on it (version d9430556 -> 91128d24). Every later commit is logs, stills and the shooter.
LEFT: ONE STEP, on the lead's 'NOT A STOP' with t-eng-w3's landed hash: `git merge --no-ff origin/t-eng-w3` into t-kit-w3a-aq (first
 `git diff --stat e93f25a1a origin/t-eng-w3 -- src tools` must be EMPTY; if not, stop and message '@parent'), then
 `git push origin t-kit-w3a-aq:t-kit-w3a` (a fast-forward of a956466090a09; NEVER force). If the lead says the batch did NOT land:
 nothing of this reaches t-kit-w3a. The lead plays 3-1 to the exit and publishes Matt's link.
DONE (each file alone; base files named):
 - Merge clean; tsc EXIT 0; D168 text-readers 229/229 (224 batch base + 5 kit playerText) (boxaq/d168-text-readers.txt).
 - dd6455a52 on the merge: --check EXIT 1 by a throw at Easy 181 (index 61); Normal 226, Easy 181, Easy 209 each throw BY NAME (R-165.677),
   'LISTEDTHROWS counts: 3 throws over 3 listed seeds x 2 settings' (boxaq/listedThrows-181-209-226.txt).
 - REBUILD (boxaq/list/): workers 100 kept of 266 tried (25 each, 1242-1339 s), union 100, max 296; merge parts 4 x '25 kept of 25',
   finish probe 0, climb-down 25/25 both; 'combined 100 of 100 ... left out 0'. 98 of dd6455a52's 100 stayed (gone 209, 226; new 245,
   246; 181 kept on the search's fresh roll).
 - `seedlist 3-1 --check` on 91128d24: 'PASS (100 seeds, each clean on both settings)', finish probe '0 of 100 listed seeds refused',
   climb-down '100 of 100 (normal), 100 of 100 (easy)', EXIT 0 (list-check-new.txt).
 - Stand-in: 'list index 1, seed 4 (its own roll), 1381 bytes of plan' (standIn31.ts unchanged). Its Normal lay: the TRIM 717-897 ->
   725-897 @2407 (trace-standin-seed4.txt; scratch tracer, never in the game).
 - w3.test 13/13 (head room GREEN; base boxan 12/13); 'HEADROOM counts: 0 of 200 listed rolls breach' (base boxan 9 of 200);
   standIn31 2/2, w3Dark31 2/2, w3Descent31 1/1, w3Row31 6/6, w3ShaftDrops31 2/2, worldVerdicts 3/3; tsc EXIT 0.
POLISH CHECK (boxaq/stills/31-8d46cf1f3-<ship|dev>-<up|side>-<spot>.jpg; 14 of 14, page errors 0; fresh loads of built pages: 'start'
 from the SHIPPING build, the pinned spots from the development build of the same commit, every one 'roll 4'):
 - ship-up/side-start: Pokey on the lit ground at the top of the grotto; dark as the stage means it, his shelf lit.
 - dev-up/side-trunk0: the first climb-down's stump top lit (topA glow), Pokey on the shelf beside it, whole.
 - dev-up/side-wall: R-165.669: Pokey whole beside the right wall's stump trunk, the trunk whole on screen, both ways up. Clean.
 - dev-up/side-bedend: R-165.677: the 17 px stacked double ledge is GONE; the slab's trimmed left end is clean, a 43 px gap to the small
   ledge beside it reads as a separate step; clear room over his head. Clean.
 - dev-up/side-skybefore, skyafter: the wake fills the screen with sparkles. ROUGH, NAMED, NOT FIXED (HUD / draw order, the lead's
   call, same as box an): upright skyafter, the lives badge 'x3' and the first heart wash out under a petal glow at the top left; Pokey
   stands at the screen's left edge (whole). Sideways clean.
 - dev-up/side-exit: the door with 'Touch the door!' reads, Pokey on the lit floor before it.
 - Shooter fault fixed: box an's trunk0 rule pinned him at 1298 past the wall at 1260 (cut at the screen edge upright); re-shot inside.
LESSONS APPLIED: D167 (the check's EXIT 1 read to its line, then each entry alone), D168 (each file alone, the count's base named and the
 +5 traced to its file), D173 (stills only from fresh loads of built pages; the dev build named), law 22 (no list hand-edit, no filter
 by seed, no test touched).
LEARNED: (1) `seedlist --check` crashes on the first refused entry (box an's Learned 1, again); boxaq/listedThrows.mts names every one
 in minutes: the check should do it itself (engine lane). (2) A fresh search roll and the list's stored roll differ (181 Easy: stored
 throws, fresh builds): judge a list by its stored rolls. (3) A still that pins Pokey must keep the pin inside the tower walls, or it
 shows a camera fault that is the shooter's (trunk0, 1298 > 1260). (4) The rebuild ran 22 min for workers + 9 min merge parts + 12 min
 check with 4 CPUs: one box of 28 min cannot hold it; start it at minute 1 and dry-run the shooter meanwhile.

## EXACT NEXT STEP (box aq, KIT-W3a-aq; written 6:26 PM Wed 12-02 ET by `date`; branch t-kit-w3a-aq; t-kit-w3a NOT pushed, waits on the lead's t-eng-w3 landing word)
HEAD: the last '@parent' message's hash. The game is the MERGE 1dd114e4e (a956466090 + the 12-02 batch e93f25a1a, --no-ff, clean).
DONE: tsc EXIT 0 (boxaq/tsc.txt); D168 text-readers each alone 'TOTAL tests=229 pass=229 fail=0' (224 batch base LAND-1202-a/logs/
 p03-d168-text-readers.txt + 5 = the kit's own playerText tests, file unchanged by the merge; boxaq/d168-text-readers.txt).
 `seedlist 3-1 --check` on dd6455a52 on the merge: EXIT 1 by a THROW at Easy 181 (index 61), R-165.677's head-room refusal by name;
 each expected entry alone: Normal 226, Easy 181, Easy 209 throw by name, 'LISTEDTHROWS counts: 3 throws over 3 listed seeds x 2
 settings' (boxaq/list-check-dd6455a52-on-merge.txt, listedThrows-181-209-226.txt). Entries after 61 not reached by that check.
LEFT (in this order):
 1. THE REBUILD, RUNNING in box aq's container since 6:04 PM ET (4 workers on 087869e6f, the same game as the merge):
    `for i in 0 1 2 3; do npx tsx tools/engine/seedlist.ts 3-1 --count 100 --worker $i/4 --from 1 --to 90000 --part $S/list31/p$i.json & done`
    (S = /tmp/claude-0/-home-user-Sloths-Adventure-/7e583671-8a54-5bea-9b2d-f6135a0aafe3/scratchpad; logs list31/w0..w3.log, 'DONE' in list31/workers.log). If the container is gone, start it again exactly so.
    THEN exactly box an's steps (its first section below): union of p0..p3 (100), sorted, c0..c3.json of 25 + order.json; 4 merge parts
    `--merge cI.json --in-order --part qI.json` (each '25 kept of 25', finish probe refusing 0, climb-down 25/25 both settings);
    `--combine q0..q3,order.json` ('combined 100 of 100'); `seedlist 3-1 --check` PASS. Say how many of dd6455a52's 100 stayed
    (181, 209, 226 must be gone or re-rolled). Never hand-edit; never filter by seed.
 2. Stand-in: `npx tsx reference/qa-reports/KIT-W3a/boxaj/run/pickStandIn.mts`; standIn31.test, tsc, then each alone: w3.test.ts (13/13,
    :193 head room GREEN), w3Dark31, w3Descent31, w3Row31, w3ShaftDrops31, worldVerdicts; then boxan/headroomAll.mts: expected 'HEADROOM
    counts: 0 of 200' (base boxan/list/headroomAll-dd6455a52.txt, 9 of 200). Push; '@parent' with every counts line.
 3. Stills: shipping build (BASE_PATH=/Sloths-Adventure-/ npx vite build; boxaq/shipStart.mjs for 'start') + a development build of the
    same commit for the pinned spots: `node reference/qa-reports/KIT-W3a/boxaq/shots31.mjs <devdist> <100 + stand-in list index> normal
    <up|side> <trunk0|wall|bedend|skybefore|skyafter|exit> <out>` (box aq added 'wall' and 'bedend'; dry run boxaq/dry-shots.txt 2/2,
    page errors 0). For the TRIMMED bed end: run boxaq/trace.mts <stand-in seed> in a scratch worktree with
    boxaq/trace-recording-line.diff.txt applied (never in the game; re-proven = ENG-HEAD31-a seed 4, boxaq/trace-seed4-proof.txt); if
    the stand-in has a 'trim', pin with 'bedend@X,Y' at its end; else name that the stand-in has no trim and shoot 'bedend' (the
    nearest wood-over-wood by a bed). Build hash in every file name.
NOT DONE here: everything after step 2a. Old kit reds (box am/ao/ap) untouched; none turned red on the merge in the text-readers.
POLISH CHECK: no proof stills on a new list yet. Dry-run stills (old list, layout 100 = roll 24766, dev build of 087869e6f, sideways):
 wall: Pokey whole at the right wall, the wall's stump beside him, nothing cut; bedend: Pokey whole under a ledge 133 px over his piece,
 clear head room. Not for the link.
LESSONS APPLIED: D167 (the check's EXIT 1 read to its line: a throw, then each entry built alone), D168 (text-readers each alone, the
 count's base named, the +5 traced to its file), D173 (stills only from built pages; the dev build named as such).
LEARNED: (1) `seedlist --check` still crashes on the first refused entry (box an's Learned 1, again): a listed-entry builder
 (boxaq/listedThrows.mts) names every refused entry in minutes; it should be the check's own behaviour (engine lane). (2) The search's
 own roll and the list's stored roll differ: whichThrows (fresh search) built 181/209 Easy while the stored rolls throw; judge a list
 by its stored rolls.

## EXACT NEXT STEP (box an, closing, KIT-W3a-an; written 5:06 PM Wed 12-02 ET by `date`; branch t-kit-w3a)
HEAD: the last '@parent' message's hash. THE LIST FOR TONIGHT'S LINK is dd6455a52 (version d9430556, 100 seeds, stand-in list index 1 =
seed 4), the lead's ruling 12-02.
 - `seedlist 3-1 --check` on dd6455a52: 'seedlist 3-1: PASS (100 seeds, each clean on both settings)', EXIT 0; the finish probe '0 of
   100 listed seeds refused', 816 s; 'a closed floor whose only way down is a climb down: 100 of 100 (normal), 100 of 100 (easy)'
   (boxan/list/list-check-dd6455a52.txt). Nothing thrown.
 - RED, STAYS RED AND NAMED: w3.test.ts:193 head room ('# tests 13 # pass 12 # fail 1'), 9 of 200 listed rolls (Normal 4, 14, 112, 142,
   151, 220, 226; Easy 181, 209), the stand-in seed 4 among them. OWNER: R-165.677 (engine lane: the landed line's R-165.670 bed rules
   widened a tower piece under a section's piece, d9109fb91..c8a6ee28d; facts in the section below). NO list filter, NO rebuild, NO hand
   edit now (the lead's ruling, D40). AFTER R-165.677 lands on this branch: rebuild 3-1's list ONCE exactly as this box did (the commands
   in box an's first section below), re-pick the stand-in, w3.test head room green on all 24 + headroomAll.mts '0 of 200', then stills.
 - Not done here, still open from earlier boxes: box am's items 1-2 and 5 (the hurt-shelf toy row, darkHarness/sporeBots/darkBots re-pins,
   the Easy-only no-way plant); the polish item (the upright lives badge washed out after the wake).

## EXACT NEXT STEP (box an, its second window, KIT-W3a-an; written 4:39 PM Wed 12-02 ET by `date`; branch t-kit-w3a)
HEAD: the last '@parent' message's hash. THE NEW LIST is dd6455a52 (version d9430556, 100 seeds, stand-in list index 1 = seed 4).
LEFT (in this order):
 1. `seedlist 3-1 --check` on dd6455a52: RUNNING when this was written (boxan/list/check-new.txt once it lands); its counts line goes to
    '@parent' the moment it lands. Expected PASS on 100, finish probe refusing 0, climb-down 100 of 100 both settings, nothing thrown.
 2. A RED for the lead: w3.test.ts:193 'head room on the way down' (24 listed rolls, both settings) FAILS on list index 1 = seed 4 = THE
    STAND-IN, Normal: 'x 589-897, y 2407 lies 17 px under x 597-682, y 2390' ('# tests 13 # pass 12 # fail 1', boxan/list/w3.tap.txt).
    On screen (boxan/stills/31-dd6455a52-dev-side-headroom.jpg, -up-headroom.jpg): a short stone slab stacked 17 px proud on the left end
    of a long shelf: a double ledge, rough. The list search has no head-room filter (it is a w3.test rule only), so it was listed. The
    test stops at the first breach: other listed rolls are NOT known clean. NOT the kit's to fix by hand (never hand-edit a list): the
    lead rules: (a) the head-room rule joins the list search's filters (listRules / the tower), list rebuilt; or (b) the engine stops
    laying the stacked slab. The bar does not move (law 22).
    THE LEAD'S FACTS (asked after the red; NO ruling yet, stand-in stays):
    FACT 1: headRoomHits (w3.test.ts's own judge, copied verbatim; boxan/headroomAll.mts) over ALL 100 listed seeds, both settings:
    'HEADROOM counts: 9 of 200 listed rolls breach (normal 7 of 100, easy 2 of 100); 9 pairs' (boxan/list/headroomAll-dd6455a52.txt):
    Normal seeds 4 (17 px), 14, 112, 142, 151, 220 (44 px each), 226 (78 px); Easy seeds 181, 209 (70 px each).
    FACT 2 (boxan/list/slabWho-seed4-old-vs-new.txt): the UPPER piece (id 16, x 597-682, y 2390, branch) is laid the SAME on the old line
    (d9109fb91, seed 4 Normal) and the merged line; it is a section's piece (low id). What MOVED is the LOWER piece, id 73 (y 2407, a
    180 px piece like its neighbour id 70, a high id: laid after the sections, i.e. by the tower): old line x 717-897 (clear of id 16),
    merged line x 589-897 (308 px: right end unchanged, run 128 px LEFT under id 16). Between d9109fb91 and c8a6ee28d tower.ts gained
    151 lines, all R-165.670's bed rules (bedColumns, mendBedEnds: slide or trim a catch end over a hurt bed) + pipeline.ts 6 lines.
    WHICH RULE widened id 73 is NOT TRACED (no source tag on a piece; 128 px is more than one 4c run-on, RUN_ON 120): whether it is main's
    tower rule 2 or R-165.671's family is NOT ANSWERED; the next step is a trace of id 73 through layCatches/mendBedEnds on seed 4 Normal.
 3. The other readers, each alone, on dd6455a52: w3Dark31 2/2, w3Descent31 1/1, w3Row31 6/6, w3ShaftDrops31 2/2, worldVerdicts 3/3,
    standIn31 2/2, tsc EXIT 0 (counts match box am's).
WHAT THIS WINDOW DID:
 - THE LIST: 4 workers on bbc1c4c12: 100 kept of 264 tried (74/61/61/68; finish probe refused 29+21+21+25 = 96), 1348-1497 s each;
   UNION 100 distinct, max seed 296; 4 merge parts (--in-order): 25 of 25 kept each, finish probe refused 0, climb-down 25/25 both
   settings, 551-597 s; '--combine': 'combined 100 of 100 ordered seeds (16315 bytes); left out: 0'. Version d5efbf02 -> d9430556.
   OLD -> NEW: 80 of the old 100 stayed; gone 20: 17 tried and refused on the new line (30,119,146,172,214,245,246,248,249,250,253,257,
   258,266,275,277,293), 3 never tried (300,316,320: past the search's end at 296). New 20: 1,14,50,56,73,87,93,102,112,122,129,133,
   138,142,177,182,200,219,220,240. Logs: boxan/list/.
 - STAND-IN: pickStandIn.mts: 'list index 1, seed 4 (its own roll), 1381 bytes of plan'. Index 0 (seed 1) is a reroll, so the rule
   (the first listed seed whose plan is its own first roll) skips it; the brief expected index 0: the tool's rule decides.
 - PROOF STILLS on dd6455a52, upright 390x844 and sideways 844x390, DPR 2, fresh load each: 'start' from the SHIPPING build
   (BASE_PATH=/Sloths-Adventure-/ npx vite build, layout 0; boxan/shipStart.mjs, page errors 0); the six spots from the DEVELOPMENT build
   of the same commit (NODE_ENV=development, for the page hook; boxan/shots31.mjs): 12 of 12, every one 'roll 4', page errors 0
   (boxan/stills/log.txt). Plus the head-room spot, both orientations.
POLISH CHECK (each still in boxan/stills/, named 31-dd6455a52-<ship|dev>-<up|side>-<spot>.jpg):
 - ship-up/side-start: reads: Pokey on the lit ground, three petals lead right to the trunk going down.
 - dev-up/side-trunk0: the first climb-down's trunk top (topA) lit, Pokey beside it on the shelf.
 - dev-up/side-thorn: the brambles in the hollow read clearly as danger from the lip above.
 - dev-up/side-skybefore and skyafter: the wake's sparkles fill the screen; Pokey cheers. ROUGH (upright only): the lives badge ('x3')
   and the first heart wash out under a petal's glow and the stump art at the top left: on a phone it does NOT read. Sideways is clean.
   Named, not fixed (the lead's call: a HUD / draw-order item). Also upright: Pokey sits at the screen's left edge on the sky lip
   (R-165.669's camera clamp, engine's, already open).
 - dev-up/side-exit: the door with 'Touch the door!' reads.
 - dev-up/side-headroom: ROUGH: the stacked slab (item 2).
LESSONS APPLIED: D173 (stills from fresh built loads; the dev build named as such), D167 (w3.test's red read to its line, not
 assumed a test pin), law 22 (no list hand-edit, no test loosened).
LEARNED: (1) A list's --check proves only the list's own filters: run the stage's list readers (w3.test's head room) BEFORE the list goes
 to the link: here it caught the stand-in itself. (2) The search kept 34-41% (box al's 32%): the landed line did not cut 3-1's yield.
PROPOSED RULE (level.md, the lead's call): "every rule a listed stage's tests hold every listed roll to (head room) is a filter of its
 list search, so the search cannot list a roll its own tests refuse."

## EXACT NEXT STEP (box an, KIT-W3a-an; written 4:01 PM Wed 12-02 ET by `date`; branch t-kit-w3a)
HEAD: the last '@parent' message's hash. The game on t-kit-w3a is the MERGE 3c2afb81e (d9109fb91 + the landed line c8a6ee28d, --no-ff);
every later box-an commit is logs, a probe and a still tool. THE LIST IN THE TREE IS STILL 870d23dcd's AND IT DOES NOT PASS on this game.
LEFT (in this order):
 1. THE 3-1 LIST REBUILD, RUNNING in box an's container (if it is gone, start it again exactly so, in the background, log to a file):
    4 workers on bbc1c4c12 (same game as the merge), started 3:50 PM ET:
    `for i in 0 1 2 3; do npx tsx tools/engine/seedlist.ts 3-1 --count 100 --worker $i/4 --from 1 --to 90000 --part $S/list31/p$i.json & done`
    (S = /tmp/claude-0/-home-user-Sloths-Adventure-/1bc3d68c-ceb9-53ee-acbc-91bcedb4244e/scratchpad; logs list31/w0..w3.log, all four into list31/workers.log, then 'DONE'). Box al's took ~44 min per worker.
    THEN, as box al did (boxal/list-workers-fdec67a47.txt, boxal/list-merge-3e1dc9a67.txt): the UNION of p0..p3 (must be 100 seeds),
    sorted, split into 4 files of 25 (c0..c3.json) and the sorted union as order.json; 4 merge parts in parallel:
    `npx tsx tools/engine/seedlist.ts 3-1 --merge $S/list31/cI.json --in-order --part $S/list31/qI.json` (I = 0..3; each must print
    '25 kept of 25 tried' and 'the finish probe ... 0 tried seeds refused' and the climb-down line 25 of 25 both settings), then
    `npx tsx tools/engine/seedlist.ts 3-1 --combine $S/list31/q0.json,$S/list31/q1.json,$S/list31/q2.json,$S/list31/q3.json,$S/list31/order.json`
    ('combined 100 of 100'), then `seedlist 3-1 --check` (PASS, finish probe refusing 0, the climb-down count both settings), log each.
    Say how many of the old 100 seeds stayed (old list: 4,7,8,9,11,... ; 119 must be gone). Never hand-edit a list.
 2. STAND-IN: `npx tsx reference/qa-reports/KIT-W3a/boxaj/run/pickStandIn.mts` (list index 0; writes src/game/gen2/worlds/standIn31.ts),
    then standIn31.test.ts alone, tsc, then the files that read the list (box am's set: w3.test, w3Dark31, w3Descent31, w3Row31,
    w3ShaftDrops31, worldVerdicts), each alone, with counts. Push; message '@parent' the hash and every count line.
 3. PROOF STILLS on the new stand-in: build BOTH (a) `BASE_PATH=/Sloths-Adventure-/ npx vite build` (the shipping build: its hash in the
    'start' stills) and (b) `NODE_ENV=development BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dir>` (the same commit; only a
    development build has the page hook the pinned spots need, box al's Learned (2)). Then, per orientation up/side, per spot:
    `node reference/qa-reports/KIT-W3a/boxan/shots31.mjs <dist> 100 normal <up|side> <start|trunk0|thorn|skybefore|skyafter|exit> <out>`
    (listIndex 100 = layout 99 = list index 0 on a 100-seed list: box al's Learned (3); the log line prints the roll: it must be the
    stand-in's seed). Name each file with the build hash. Look at each the way Matt will on a phone.
WHAT BOX AN FOUND:
 - `seedlist 3-1 --check` on the merged tip with the OLD list: EXIT 1 by a THROW, not a named breach: seed 119 (list index 35), Normal,
   'every roll refused: tower: unmendable miss: tower: a blind running walk-off off the piece at x 684-838, y 5716: 466 px to its landing
   (in view: within 300)' (pipeline.ts:5550 via seedList.ts:276). The check stops there: the 64 seeds after index 35 were never checked.
   boxan/whichThrows.mts: seed 119 throws on BOTH settings, same line ('WHICHTHROWS counts: 2 throws over 1 seeds x 2 settings').
   FOR THE ENGINE LANE (named, not touched): seedListBreaches lets one throwing build crash the whole --check.
 - Merge 3c2afb81e: exactly the two ruled conflicts (level.md both blocks, the kit's first; darkBots.test.ts the line's side, 5 hunks).
   The lead's branch level.md has NO World 3 notes section, so the merged file carries both blocks. tsc EXIT 0. D168 text-readers, each
   alone: hurtFloor 16/16, sfxGame 5/5, bossTells 12/12, bounceAura 3/3, chasePiece 19/19, dotTips 14/14, judgedTable 6/6,
   seedListChunk 2/2, verdicts 35/35, movesJournal 5/5, pacerBehindBanks 5/5, pieceHook 8/8, playerText 82/82 (line's log 77: the kit's
   added tests), w5QA5 10/10, weatherDrift 4/4; fail 0 in all (boxan/d168-*.txt).
 - Still shooter DRY RUN (old list index 0 = roll 4, dev build of bbc1c4c12, upright 390x844, DPR 2): 6 of 6 spots shot, page errors 0
   (boxan/dry/; plus sideways 844x390 trunk0 and skyafter, 2 of 2, page errors 0; the trunk0 upright still was shot before the switch to the first by height, so it is a different trunk). Not proof for Matt's link (old list). Seen: the first climb-down's topA trunk top lit at the shelf's left end; the thorn
   bed's brambles read clearly from the lip above; the wake's sparkles; the exit door with 'Touch the door!'. ONE THING TO CHECK on the
   real stills: in dry-bbc1c4c12-up-skyafter.jpg the lives plaque (top left, 'x3') draws faint/ghosted under a petal glow.
POLISH CHECK: no proof stills on the new list yet (item 3). Dry-run stills named above, judged only as a test of the shooter.
NOT RUN: timecheck (this clone is shallow: 'couldn't run ... blame needs the full history'); the REPORT stamp came from `date` before its commit.
LESSONS APPLIED: D173 (stills only from a fresh built load; the dev build named as such), D167 (a check's EXIT 1 read to its line: a
 throw, not a named refusal), law 5 (no run cut by a timeout counted: the list runs have none).
LEARNED: (1) `seedlist --check` throws on a listed seed whose every roll is refused, so 'seed N refused' arrives as a crash that hides
 every seed after it; read the check's last lines, never only its exit code. (2) A shooter is dry-run on the old list while the list
 rebuilds: the stills step then costs only its run time.

## EXACT NEXT STEP (box am, KIT-W3a-am; written 1:10 PM Wed 12-02 ET by `date`, at the line; branch t-kit-w3a)
HEAD for Matt's link: unchanged game (the list is 870d23dcd's); every box-am commit is tests, a test tool and logs. Newest hash: the last
'@parent' message.
LEFT (in this order, nothing else first):
 1. THE LEAD RULED (12-02): re-home THE HURT SHELF toy on a toy row of its own (the dark's toy row), assertions unchanged, test 2
    judging the toy's hollow too, its plant still RED. DRAFTED, NOT COMMITTED AS A TEST: boxam/w3HurtShelf-toyrow-DRAFT.test.ts.txt (both
    tests on darkHarness.ts darkKit + the toy from the FROZEN w3-drops; test 2 logs 'HURTSHELF2 <d> <seed>: toy laid ...'). Its first
    run lays the toy ('HURTSHELF2 normal 1: toy laid true; hurt beds 1') but did not finish inside my 300 s limit (EXIT 124,
    boxam/w3HurtShelf-toyrow.tap.txt): copy it over the test, run it ALONE with no limit under 15 min, read every count; if test 2's
    toy is never laid on rolls 1-3 (the refusal rerolls it away), add the 'judges the toy' count the lead asked for; plant RED; commit.
    Was: w3HurtShelf.test.ts test 1 (THE HURT SHELF toy) is RED on ANY roll: 3-1's row lays its design string's bricks
    and the toy's source brick (w3-drops) is not in it, so the toy is laid on NO roll, by number or listed (normal 1, 2, 3, 4, 7: 'toy laid
    false', boxam/hurtshelf-toyprobe.txt, script boxam/toyprobe.mts). Test 2 is green but never sees the toy (it judges the 3 real
    hollows). Re-home the toy on a brick the string lays, or on a drafted row: the lead rules. '# tests 3 # pass 2 # fail 1'.
 2. (B) LEFT, the kit lane's (green alone on 5557440e3), each to re-pin BY SHAPE (the bar never moves):
    darkHarness.test.ts:36: the toy's 12 roll fingerprints moved ('seed 1 normal' got adbcc1e76f6754f3, want 2fd3ad18cb14453f;
    boxam/wv-dh-head.tap.txt). darkHarness.ts already rolls by number (rollByNumber at :22), so the toy roll itself moved on the kit lane;
    its header says a landing that moves the pipeline's clock rewrites the 12 from ITS OWN BASE'S draft in the same commit: find what
    moved it (the line merge fdec67a47 or box ak's beat-2 change, b0901083c) before rewriting a hash.
    sporeBots.test.ts:71/:157 (tests 74-80) and darkBots.test.ts:482 (Normal roll 22's catch at 833, 8384): NOT RUN this box.
 3. (C) the DARK lane's, named only: dark.test.ts:355; darkBots.test.ts:370 + its plant (roll 15's lip), roll 26's trunk (noLandAhead
    plant), :856 (toy roll 23's give-up). The line re-pinned these on t-eng-line31; they clear when the kit merges the line.
 4. PROOF STILLS (fresh load of the BUILT page, build hash in each name; upright 390x844 and sideways 844x390): the start, the first
    climb-down (topA lit), the sky lip before and after the wake, the exit. NOT TAKEN this box.
 5. finishProbe.test's seed-36 Easy-only plant: NOT re-added: seed 36 now FINISHES on Easy too ('Easy has no way: true !== false',
    boxam/finishProbe-plant36.tap.txt): find another Easy-only no-way seed (box ak's survey method) or the lead drops the plant.
DONE (t-kit-w3a), each with its count:
 - aef405a08 + fbef1f204: (A)(i), the lead's ruling: tools/engine/libstage.ts listedEntries(id, n) (the list file read on the spot, not
   through seedList's memory, so a by-number process can read it) and buildListed(id, i, d) (the i-th entry's proven plan replayed with the
   list's judge, no fall-back to the search). Moved, each bar unchanged: w3.test.ts :167 (list's first 6) :176 :188 (first 24) :218
   :245 (first 12) and the finish check (entry 0): '# tests 13 # pass 13 # fail 0'; w3Dark31.test.ts :57 :68 (first 8; the plant on the
   first 2, plans replayed on the planted kit): '# tests 2 # pass 2 # fail 0', 'DARK31 counts: 16/16 rolls on the bar', 'DARK31 PLANT
   counts: 4/4 caught'; w3Descent31.test.ts:36 (first 8): '# tests 1 # pass 1 # fail 0', 16 rolls; w3Row31.test.ts :38 :54 :70 :89 (first
   2): '# tests 6 # pass 6 # fail 0'; w3ShaftDrops31.test.ts:25 (first 2): '# tests 2 # pass 2 # fail 0' (one hurt hollow each, thorn
   Normal, moss Easy); w3HurtShelf test 2 (list's first 3 seeds, searched with the toy): green.
 - 2f315ad11: (B) worldVerdicts.test.ts:31 re-pinned BY SHAPE: the plant lifted lights only in NEW zones; on the kit lane darkToGlow
   adds its lights to the zone darkFrom opened (probe: fired 18 times on entry 0, the one dark zone 149 lights;
   boxam/worldVerdicts-glowprobe.txt), so it lifted none. It now lifts every light darkToGlow adds; plus (A)(i) entry 0 for raw seed 1.
   '# tests 3 # pass 3 # fail 0'. tsc EXIT 0 (boxam/tsc.txt); generalitycheck PASS.
 - clipcheck on 2f315ad11, ALONE: NOT A PASS. The walk reached every screen on all six runs (fresh/old/done, upright and sideways;
   the 6 planted never-opening screens FAILED as they must; 83 breach lines printed, every one 'known'; none new printed), then MY
   590 s timeout killed it while it wrote the contact sheet (EXIT 124, 'page.setContent: Target page ... has been closed', clipcheck.mjs
   :994), before its verdict line: boxam/clipcheck-2f315ad11.txt. Re-run it ALONE with no timeout under 900 s.
ROUGH SPOTS: none newly seen on screen (no stills this box). Al's two stand: the trunk top at the sideways screen's edge (R-165.669,
 engine), the tapes' 82-96 s expert runs (w3.test's 'two minutes or more for a quick player' is GREEN on the list's first 6, both settings).
POLISH CHECK: nothing claimed on screen this box: no proof stills (item 4). Every claim above is a test or gate count.
LESSONS APPLIED: D173 (stills only from a fresh built load: none faked), D167 (silence is not a pass: the hurt-shelf toy's 'laid' was
 probed, not assumed), D175 (the bar never moved to clear a red).
LEARNED: (1) A listed stage's test reads its list from the FILE (libstage listedEntries), never through seedList's memory: rollByNumber
 keeps the memory away on purpose, and both can then live in one process. (2) A plant that edits an emitter's output must lift what the
 emitter ADDS, not what it adds as new zones: a later merge of zones made the old plant toothless and its test red for a reason that was
 not the judge. (3) A toy section added to a kit whose row lays a fixed design string is never laid: check 'toy laid' before reading a toy
 test's red as a seed's. (4) Two boxes' pushes cross: fetch before the first push (al pushed the classification after this brief).
PROPOSED RULE (level.md, the lead's call): "A listed stage's 'every roll' tests read its list's entries through libstage buildListed;
 a toy test first asserts its toy is laid."

## EXACT NEXT STEP (box al, KIT-W3a-al; written 12:16 PM Wed 12-02 ET by `date`, at the line (the lead: short actions only); branch t-kit-w3a)
HEAD for Matt's link: the hash in the last '@parent' message (the list is 870d23dcd's; later commits are tests, tools and logs only).
LEFT (in this order, nothing else first):
 1. DONE: `seedlist 3-1 --check` PASS ('100 seeds, each clean on both settings'; the finish probe '0 of 100 listed seeds refused', 753 s;
    'a closed floor whose only way down is a climb down: 100 of 100' both settings): boxal/list-check-870d23dcd.txt (d4ec69018).
    THE LEAD'S RULING ASKED (12:41 PM ET message) on item 2 (A).
 2. NAMED REDS so far on f1ddd2d3d (the run was still going at the line: re-run these files on the head and read every count):
    (A) 'every roll' tests walking RAW rolls by number reach raw seed 1, which throws on Easy (R-165.669 family, 'Normal's plan refused on
    Easy: ... a blind drop off the piece at x 882-1242, y 2826'); the list refuses seed 1 (it starts at 4), so Play never plays it:
    w3.test.ts:167/:176/:188/:218/:245, w3Dark31.test.ts:57/:68, w3Descent31.test.ts:36, w3HurtShelf (THE HURT SHELF),
    w3Row31.test.ts:38/:54/:70/:89 (buildStage seeds 1-2), w3ShaftDrops31.test.ts:25. The lead's
    ruling: list indices (the rolls Play plays; pins stay by number) or by number until R-165.669 lands. (B) pins moved on the KIT lane:
    worldVerdicts.test.ts:31 and darkHarness.test.ts:36 are green alone on the dark lane's 5557440e3 ('# tests 4 # pass 4 # fail 0');
    so are sporeBots.test.ts:71/:157 (tests 74-80; sporeBots GREEN alone on 5557440e3) and darkBots.test.ts:482 ('the route comes down
    the vine onto the catch (833, 8384)', Normal roll 22). (C) the DARK lane's, red alone on 5557440e3: dark.test.ts:355; darkBots.test.ts
    :370 and its plant (Normal roll 15 at 367's lip), roll 26's trunk (noLandAhead plant), :856 toy roll 23's give-up (darkBots + sporeBots
    alone there: '# tests 45 # pass 41 # fail 4'; boxal/darkspore-on-5557440e3.tap.txt, wv-dh-on-5557440e3.tap.txt).
    The run on f1ddd2d3d (29 files: standIn31, dark, darkBots, darkHarness, sporeBots, worldVerdicts,
    every w3*31/w3Hurt*/w3Thorns/w3Noise/w3.test, towerTipPass, qaW123, w3Stages, playerText, artDress, finishProbe.test) was RUNNING
    at the line; read its counts (boxal/units-moved-*.tap.txt if copied, else re-run). Known INHERITED red: dark.test.ts:355 (red alone
    on the dark lane's 5557440e3, boxal/dark355-on-5557440e3.tap.txt; owner the dark lane). w3Tower.test: NOT RUN (8 min+ alone).
 3. clipcheck on the head (killed at my 30-min limit under the list's load: boxal/clipcheck-f03a0acdf-KILLED-at-30min-PARTIAL.txt).
    drawcheck PASSED on f03a0acdf (boxal/drawcheck-f03a0acdf.txt) but its fixed set has NO 3-1: box ak's caps and trunk tops are not
    judged by it (named; the lead's call whether 3-1 joins drawcheck's set).
 4. PROOF STILLS (rule 29: from a FRESH load of the BUILT page, upright and sideways): NOT TAKEN this box. runTape.mjs's own stills
    are in the scratchpad (gone with the container). Shoot on the link's head.
 5. finishProbe.test: box aj's Easy-only no-way plant (seed 36) NOT re-added (box ak step 4).
DONE (t-kit-w3a), each with its count:
 - b3eea5fba: (b) readyDraft of 3-1 removed from 20 reader files; w3.test's draft pin, w3Row31 and w3Noise's draftRow reads moved to the
   listed row (stageRow + the game's level list); no check loosened.
 - fdec67a47: origin/t-eng-line31 14a4230ca merged by hash: tsc 0, generality PASS (boxal/tsc-*, generality-*).
 - (a) the hurt floor under the descent: NOT 3-1 data: every case (seeds 1, 5, 14, 48, 67) a tower CATCH bough's end 1-7 px short of a
   thorn hollow's fall line (towerCatches, tower.ts:487, has no hurt-bed term); R-165.670 (the lead), the engine's; the list refuses it.
   boxal/hurt-floor-trace.txt.
 - bc132b13a: the lead's ruling NEW REPLACES OLD: the hand-built 3-1 deleted with its tests (protoStage plan + firstWater, StagePlan,
   w3Sections rows, qaW123 x2, artDress, w3Stages, playerText, tools/art/w3/chk.ts); 9 touched files '# tests 156 # pass 155 # fail 1'
   then artDress '# tests 7 # pass 7 # fail 0'. Left for the story keeper: dotLinesData.ts:180-181, dotTips.ts:36 (orphan rows).
 - 3e1dc9a67 + f1ddd2d3d: tools/engine/byNumber.ts: listed, the game's build plays the stand-in (no list) or the list's n-th seed (list
   in, read on the spot under Node) for every layout number, so roll-pinned tests and 'every roll 1-40' checks through the game path read
   one roll or other rolls; rollByNumber holds the list and the stand-in away in the test process (the draft's state). w3.test test +
   PLANT '# tests 1 # pass 1 # fail 0' (with the list in the tree).
 - THE LIST, 870d23dcd: 4 workers on fdec67a47: 100 kept of 290 tried (finish probe refused 85 'no way to the exit'; the introduce
   check 57 lines, normal 31 / easy 26); re-laid on 3e1dc9a67 in 4 merge parts: 100 kept of 100, finish probe refused 0, every kept
   roll's closed floor left by a climb down (both settings); 'combined 100 of 100 ordered seeds (16239 bytes)'; version d5efbf02.
   STAND-IN re-picked: list index 0, seed 4 (was seed 3, not on the list).
 - R1 on 870d23dcd seeds 1-16: 'R1n COUNTS: 32 rolls on the real row: 18 clean, 0 refused on FLAGS ONLY, 8 refused on something else,
   6 threw; 26/32 lay every asked beat' (Easy blind walk-off 5, R-165.669; hurt floor 4, R-165.670; Easy blind drop 1).
 - paintcheck --stages 3-1 on f1ddd2d3d: '200 builds ... PASS' (boxal/paintcheck-3-1-f1ddd2d3d.txt).
 - THE RUNS TO THE EXIT on the BUILT page (development build of f1ddd2d3d, NODE_ENV=development: a plain --mode development build has
   no __engine hook): see boxal/runs-f1ddd2d3d.txt (every EXIT REACHED line: seed, setting, orientation, page errors).
ROUGH SPOTS, named: (1) the trunk top at the wall sits at the sideways screen's edge: the camera x is clamped to [0, levelWidth - view]
 (engine.ts:6997 on this head) while he is held in the mode's walls (engine.ts:1032 set, :2841 applied): R-165.669, the engine's; no
 kit work. (2) the tapes reach the exit in 2468-2873 frames (82-96 s at 30 fps): an expert's probe path, under the 2-minute bar for a
 quick player; the time model's (w3.test 'two minutes or more for a quick player') is in the unit run above: read it.
POLISH CHECK: no proof stills this box (item 4). Nothing claimed on screen beyond the runs' EXIT REACHED lines.
LEARNED: (1) LISTING CHANGES WHAT THE GAME PATH BUILDS: a draft rolls the layout number; a listed stage plays its stand-in (no list) or
 its list's n-th seed (list in; Node reads it on the spot), so every test that builds through generateStage/RealPlay by number quietly
 reads ONE roll or OTHER rolls. A listing moves those tests to rollByNumber (or to list indices) in the same commit. (2) A dev build for
 a page hook needs NODE_ENV=development (vite 8: --mode alone leaves import.meta.env.DEV false). (3) runTape's layout is the list index
 minus one and wraps by the list's length: index 0 is layout 99 on a 100-seed list. (4) Count from the logs before writing a number in
 a commit message (52 vs 57).
METHOD UPDATE (proposed, level.md): 'a listing commit runs every test file that builds the stage through the game path, and moves each
 to rollByNumber or to list indices, before the list is written'.
LESSONS APPLIED: D15, D151, D153 (counts lines), D167 (classified on real trees: dark.test on b3eea5fba and 5557440e3; the old-3-1
 reds on main), D168 (whole files), D171, D173 (no proof stills from a dev build), D174, D175 (every listed seed finishes: the probe).

## EXACT NEXT STEP (box ak, KIT-W3a-ak; UPDATED 10:44 AM Wed 12-02 ET by `date` after the lead's rulings; branch t-kit-w3a, merge 2c8cc066d)
0. RULINGS RECEIVED (the lead, 12-02): (1) origin/t-eng-w3dark-b 5557440e3 MERGED by hash (2c8cc066d; tsc 0, generality PASS; seeds 7 and 4
   pass the finish probe + introduce both settings, seed 4 was a dark refusal before); re-merge its FROZEN tip when the lead sends it.
   (2) Easy's blind running walk-off at the thorn exit (tower.ts ~826, wall+40) is ENGINE-worthy, the engine lane's, NOT tonight's
   blocker: the list refuses those rolls by name. (3) LIST NOW.
1. NOW: `seedlist 3-1` write (4 workers, the role card's command, past the yield: ~20% clean before the dark fix) under the finish probe
   + introduceMiss, both settings, every miss refused by name, to 100; then `--check` PASS; re-pick the stand-in (boxaj/run/
   pickStandIn.mts -> standIn31.ts; standIn31.test green). WHILE IT RUNS: trace 'the hurt floor under the descent' x4 (seeds 10, 14, 48;
   verdicts.ts:203; boxak/r1n-b0901083c.txt): if 3-1 data, fix at the root before the list finishes (then re-run the list), else the list
   refuses it by name. Then R1 again on the head (boxak/r1n.mts, SEEDS 1-16).
2. Then the runs to the exit on the BUILT page (boxaj/run/runTape.mjs) on 3 listed + the stand-in, Normal and Easy, upright and sideways.
3. STEP 7's units (boxak/units-listing.tap.txt, COMPLETE on b0901083c's tree, before the dark merge: '# tests 318, pass 258, fail 60', 7m28s; the 12 red files below, no others): the draft-reading files throw 'draft: 3-1 has no draft row'
   (draftReady.ts:21, by design: a listed stage is no draft) and must move to the LISTED row in this branch: dark.test, darkBots.test,
   darkHarness.test, w3Dark31, w3Descent31, w3Noise, w3Row31, w3ShaftDrops31, w3Sky31, w3Teach31, w3ThornGaps31 (+ w3.test.ts's draft-state
   cases 34-43, w3Hurt*'s 46-48, w3Puff's 69-72, the signature bricks' 77-82: read each assertion against the listed row; never loosen).
   standIn31.test: red until step 6 (no 3-1 list yet; and seed 3, the old stand-in, now has NO way to the exit on Normal: re-pick).
   artDress 'the dressing adds pictures only': the base's known red (box aj), run alone on the base before claiming it.
4. STEP 6 then (after 1-2): seedlist 3-1 write under the finish probe (it now refuses 'no way to the exit' AND 'the first climb-down is
   not an introduce' by name, both settings), 4 workers past the yield (~20% clean today, more after the dark fix), --check; re-pick the
   stand-in (pickStandIn.mts); re-add box aj's Easy-only no-way plant to finishProbe.test with seed 36 (Normal ok, Easy 'no way'; boxak/
   introduce-survey-1-80.txt, re-check on the final head); runTape.mjs on 3 listed + the stand-in, both settings, both ways; stills.
DONE (t-kit-w3a), each with its count:
 - 1f9d31163 merge t-eng-main31 401f4fca2 by hash (listed.ts, stageTable kit union, level.md unioned); tsc 0; generality PASS.
 - 3b027c7e7 the finish probe (66e18c0f1); 10b3ecc97 the stand-in mechanism from aa630119b; ff503a690/f9231a0d6/4379c1ac0 = 092c259d5,
   70b9a1307, ed403fa9d (lessons.ts conflict unioned); 771cfa5ca 3-1 LISTED early (9e3319b28's three lines + standIn: seedlist and the
   probe test need the listed row); f73597bb3 t-art-w3cap 5cc8e4ff6 merged (inventory re-emitted by catalog_master.py --emit; the
   not-packed count 226 = 217 + 9; src/game/art tests 16/16).
 - 43c6bc402 STEP 3: tools/art/w3caps/pack.py -> src/assets/kits/w3caps.webp (1300x863, 105 KB) + w3CapsData.ts; w3CapsArt.ts: topA at
   every trunk that goes down THROUGH a floor (wayDownTrunk + 16 px inside the floor) on a down stage, a teal glow in its hollow, and the
   dark's light at the hole; 3-1's shelf hops (w3ShelfHops31, same id and geometry) drawn as capS/capM/capW with 3-slice stalks to the
   first surface under them. artcheck PASS; seed 7's hop shelves unchanged in x/y.
 - 76c67f415 ENGINE PIECE R-165.664: on a tower a rolled tip goes once he stands past its section's band (engine.ts passTips);
   towerTipPass.test 1/1, RED on the engine without it.
 - b0901083c STEP 4 (the lead's GO, amended by the probe): beat 2's foot a moss_stone bank and its second root removed: the foot storey
   runs wall to wall and its turn trunk is the first forced climb-down, no hurt place (seeds 2, 5, 7, 8, 9, 18, 28, 39, 45, 46, 53, 55
   both settings). finishProbe introduceMiss (a refusal by name); finishProbe.test 7/7 (boxak/finishProbe.test.txt).
POLISH CHECK (scratch looks, a dev build of 43c6bc402's tree, NOT proofs; rule 29: no proof stills while the bots are red):
 - caps (boxak/look/look-caps-43c6bc402-hooks-side.jpg): flat lit tops he stands on, stalks to the floor below, no seam: GOOD.
 - trunk top (boxak/look/look-trunktop-43c6bc402-hooks-side.jpg): the snapped hollow trunk with its teal glow beside Pokey: reads as a
   way down. ROUGH, named: pinned at the wall the camera puts the trunk top at the screen's edge sideways; judge again on the real
   proofs, upright and sideways, with the introduce's storey.
LEARNED: (1) a bank alone does not close a tower storey: a bank's body is 90 px (W3 bankH); the thorn banks are deep only because of
 their hollows. What closed beat 2's storey was removing the second root: the lay keeps a hop's gap from a vine's foot, and that gap was
 the leak. Probe the shape on the real pipeline before sending the plan (my STEP 0 named the bank as the cause; it was not).
 (2) buildGen2Stage(difficulty 'easy') rolls Easy's OWN plan; the game's Easy plays Normal's plan: probe Easy through the finish probe
 (the game's path), never a direct Easy build. (3) The probe's view check must judge the trunk's own width, not the cut's root box
 (55 px each side ran past the wall the camera stops at).
METHOD UPDATE (proposed, level.md): a beat meant to force a move is proven by the finish probe's verdict on 8+ seeds both settings
 before the plan goes to the lead.
LESSONS APPLIED: D15, D151, D168 (the listing's units named by file), D171 (the probe and R1 ran before any still), D173 (no proof stills
 from a dev build: the looks are named scratch), D174 (main's line merged first), D175 (every listed roll must finish: the probe refuses).

## EXACT NEXT STEP (box ah, KIT-W3a-ah; written 10:37 AM Tue 12-01 ET by `date`, at the line)
THE LEAD'S ORDER (10:19 AM ET, Matt 10:16 AM: 3-1 on his test link TODAY as a playable draft; hash + stills to the lead BY 1:15 PM ET;
a blocker the moment it is hit, never held for the line). Nothing else comes before it.
 (1) DONE: the line merged. (2) DONE: the sky lip named. (3) NEXT, FIRST: LIST 3-1 FOR THE TEST LINK on t-testlink-31 (cut and pushed
 at 38adc917c, the lane head; NEVER main or t-eng-w3). (4) push t-testlink-31, '@parent' the hash + upright and sideways stills.
 STARTED in box ah: t-testlink-31 = 9e3319b28 (WIP, NOT green, tsc 0): (a) the STAGE_TABLE row, out of DRAFT_TABLE; (b) HAND_STAGES lifts
 '3-1'; (c) STAGE_PLAN 3-1 travel 'down'. OPEN: (d) the seed list; (e) the draft readers. (e) IS WIDER than 16 files: w3.test.ts
 (:101-126, readies DRAFT and tests 'the way DOWN: readied'), w3Noise.test.ts (:39-40, :227 'readied: the draft travels down'),
 w3Tower, w3Thorns (:58-169), w3HurtLine/w3HurtShelf (dynamic imports), thornTower.ts; worldVerdicts.test.ts:20 already takes a
 listed row (listedStage first). ASK THE LEAD FIRST (sent): either each reader takes the listed row as worldVerdicts.test.ts:20 does
 (tests' checks unchanged), or readyDraft treats a listed stage with no draft row as readied (a tool rule: the lead's ruling).
 DROPPED for now (later today): w3Tower, w3Thorns, READY-31.
STEP 3's WORK, SCOPED (read, not yet changed): listing = what tools/engine/draftReady.ts readyDraft does in a process, made permanent:
 (a) stageTable.ts: '3-1' leaves DRAFT_TABLE and joins STAGE_TABLE { kit: 'w3-31' } ('a draft leaves this table in the commit that
 lists it'); (b) protoStage.ts:62 HAND_STAGES loses '3-1' (the hand-built 3-1, plan '3-1' at protoStage.ts:2307, is then unreached;
 'new replaces old' deletes it in the RELEASE, not on a test-link draft: the lead's call); (c) stagePlan.ts STAGE_PLAN[3][0] gets
 travel 'down'; (d) 3-1's proven seed list (src/game/gen2/seedList.ts, tools/engine/seedlist.ts) from R1-CLEAN rolls only: on
 38adc917c seeds 1-8 Normal all clean, Easy all clean BUT easy 2 (R-165.648, the engine's: leave it out) (boxah/r1n-lip.txt);
 (e) 16 files ready the draft (`git grep -l "readyDraft(STAGE_31)"`: 15 w3*.test.ts + tools/engine/runs/thornTower.ts), and readyDraft
 THROWS once 3-1 is listed (draftReady.ts:22): each needs `if (draftRow(STAGE_31) && readied !== STAGE_31)` or the import dropped,
 never a test's check moved; then tsc, the w3 test files, `BASE_PATH=/Sloths-Adventure-/ npx vite build`, the browser smoke (3-1 from
 the menu, played to the sky lip, the sky wakes), stills upright + sideways.
STEP 1 DONE (bb9d582da: t-eng-w3 0cf2f2622 merged BY HASH; ONE conflict, w3.ts's imports, kept both sides: the kit's 3-1 signature
 imports and the line's w3LevelBricks): tsc 0 (boxah/tsc-merge.txt); generality PASS 26/26 (boxah/generality-merge.txt); 'R1n COUNTS: 16
 rolls on the real row: 15 clean, 0 refused on FLAGS ONLY, 1 refused on something else, 0 threw; 16/16 lay every asked beat'
 (boxah/r1n-merge.txt): the one red is easy 2, R-165.648 (the engine's), laid lines IDENTICAL to box ag's boxag/r1n-moon.txt.
STEP 2 DONE (38adc917c): skyLip on each of the nine w3-31-sig-* bricks, on the rim over its longest drop (thorn a, puff a, curtain a,
 pool b, fungus a, roots a, spray b, lip-fall c, ledge-leap c); DARK_SKY_PROPS in kitLib31 ALONE (World 3's shared kit unchanged: 3-2/3-3
 never move). 'SSEC COUNTS: 16 rolls; ... rolls with a sky: 16/16' (was 0/16: boxah/ssec-before.txt -> ssec-lip.txt, probe/ssec.mts).
 R1 unchanged: 'R1n COUNTS: 16 rolls on the real row: 15 clean, 0 refused on FLAGS ONLY, 1 refused on something else, 0 threw; 16/16 lay
 every asked beat', laid lines identical (boxah/r1n-lip.txt). NEW src/game/gen2/worlds/w3Sky31.test.ts '# tests 3 # pass 3 # fail 0',
 'SKY31 counts: 16 rolls, 0 misses' (boxah/w3Sky31-green.txt); PLANT on the merge's data '# tests 3 # pass 0 # fail 3' (boxah/
 w3Sky31-PLANT-no-lips.txt). w3Sig31 + t + v + w '# tests 17 # pass 17 # fail 0'; w3Teach31 '# tests 3 # pass 3 # fail 0'; tsc 0;
 generality PASS.
A FINDING (the engine's; NOT coded around; R-number the lead's): 3-1's signature lays 4-6 bricks into ONE glow dark (on normal 1 the
 dark spans y 260-11565), and skyOn (gen2/dark.ts:311-316) gives the dark the sky of EVERY lip in turn, so the LAST lip laid wins: the sky
 wakes on the signature's last brick (normal 1: lip y 10723, ~930 px above the floor y 11652), not its first. 3-1.md beat 9 asks the
 wake at the top, THEN the long way down. The fix is the engine's (the first lip along the route keeps the sky) or the lead's ruling.
w3Tower: started on bb9d582da, KILLED by the lead's order at 10:19 AM ET (no totals: boxah/w3Tower-merge.txt).
POLISH CHECK: no stills this box (step 4's stills come from the test-link smoke). Nothing claimed on screen.
LEARNED: (1) A signature laid as a CHAIN of bricks in one union dark lays one lip per brick; any per-zone 'one of X' the engine keeps
 (z.sky) then goes to the last laid, so 'every brick names its lip' must be read with which lip the union keeps. (2) Listing a draft
 is more than the table row: readyDraft's four moves (row, hand-built shadow, plan travel) plus every test that readies the draft.
LESSONS APPLIED: D15, D40, D151, D153 (counts lines), D168, law 22 (the lip finding named, not coded around), rule 23 (the real row only).

## EXACT NEXT STEP (box ag, KIT-W3a-ag; written 12:56 PM Mon 11-30 ET by `date`, at the line)
Lane head: t-kit-w3a = e9ee431b4 + this commit. Chain: b2c26cd37 -> 2a515bb39 (ruling (b) BY HASH from d868293cc: w3.ts and w3Descent31.test
 checked out from it, the net of 09c9619be + d868293cc; the first reading is NOT on the lane, side branch only, the engine's repro for
 R-165.642; the test title's 'one root' wording fixed to the ruled introduce, no check moved) -> 2bff0be5d (merge of LANDED t-eng-w3
 b3c361eee, the moonlight stair) -> e9ee431b4 (the finding's proofs).
STEP 2 DONE on 2a515bb39: 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw;
 16/16 lay every asked beat' (boxag/r1n-b-lane.txt; laid lines identical to the side's boxaf/r1n-b-SIDE.txt); w3Teach31 '# tests 3 # pass 3
 # fail 0', 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 0 misses'; w3Descent31 '# tests 1 # pass 1 # fail 0'; tsc 0; generality PASS.
STEP 3 DONE, A FINDING (R-165.648, the lead's number; owner the engine lane, after the sky): on 2bff0be5d tsc 0, generality PASS (26/26),
 w3Teach31 3/3, BUT 'R1n COUNTS: 16 rolls on the real row: 15 clean, 0 refused on FLAGS ONLY, 1 refused on something else, 0 threw; 16/16
 lay every asked beat' (boxag/r1n-moon.txt; laid lines unchanged). b3c361eee wires World 3's verdicts (darkGaps, darkLandings, darkFlags,
 moon) into every roll (w3.ts:665); easy 2 gets dark.ts:385 'a sleeping light no stop wakes' x3. Base check: b2c26cd37 + b3c361eee WITHOUT
 (b): '8 clean, 0 refused on FLAGS ONLY, 8 refused on something else' (boxag/r1n-base-b2c26cd37+moon.txt): (b) cures 7 of 8. REPRO:
 probe/rimsec.mts -> boxag/rimsec-e2.txt: darkRims (dark.ts:209-235) reads rims at x 1256 (w3-ledge@n12 914-1256 y 6846) and x 24
 (sig-ledge-leap@n13 24-196 y 7193), within TOWER.wall 70 (tower.ts:41) of the 1280 px tower's sides, landing them 1379 / 1205 px down on
 the wall run-ons (tower.ts:341 rule 1); and the left end of 196-383 y 7270, 77 px under the 24-196 ledge, 1128 px down. Not coded around.
STEP 4: w3Thorns on the head '# tests 7 # pass 4 # fail 3' (boxag/w3Thorns-head.txt): w3Thorns.test.ts:57 (test 4) = R-165.648's three lines
 (green on b2c26cd37 and on the side d868293cc, red on b2c26cd37 + moon: boxag/w3Thorns-on-*.txt). :150 (test 6, 'easy 1: the planted shelf
 over x 437..533 at y 2369', expected ['drop.hurt-must-take'], got []) and :189 (test 7, 'normal 1: the w3-thorn bed x 581..677 y 2766
 floats: painted shelf under it from 541 to 581 (want 541..717)') are INHERITED: red ALONE on b2c26cd37 with the same messages
 ('# tests 7 # pass 5 # fail 2', boxag/w3Thorns-alone-on-b2c26cd37.txt) and on the side; born before box af (w3Thorns was NOT RUN in
 boxes ae/af), R-number and owner the lead's (the thorn shelves landing may be their fix). w3Tower NOT RUN: killed by this box's own
 'timeout 500' with no totals (it needs more than 8 minutes alone; run it first next box, in the background, with no timeout).
NEXT, FIRST: w3Tower on the head (background, no timeout). Then HOLD for the lead's landed hashes, in the lead's order: the shared bricks,
 the thorn shelves (then re-run w3Thorns :150/:189), the sky ENG-W3LOOK-e (step 6: skyLip on every S brick + test + plant; R1), the caps'
 SECOND pass (NOT dfc3c2f9b, the lead's word: the first cut reads as hovering saucers sideways). R1 is NOT MET until R-165.648 lands.
GATES: tsc 0 (boxag/tsc-b.txt, tsc-moon.txt); generality PASS (boxag/generality-*.txt). knowncheck not re-run (no known list touched).
POLISH CHECK: no stills (rule 29: bots red R-165.643 and R1 15/16; the caps not wired: the lead held the first cut).
LEARNED: (1) A landing that adds a JUDGE to every roll moves rolls without moving a brick: R1 counts verdict lines, so 'the laid lines are
 unchanged' is not 'the roll is unchanged'. (2) Classify a moved roll on the base + the landing alone (8/16 here) before blaming the
 lane's own change. (3) A judge borrowed into a tower must share the tower's wall line; the rims within TOWER.wall of a side are not
 walk-offs. (4) w3Tower is longer than 8 minutes: start it in the background first.
LESSONS APPLIED: D135 (every red named with file:line and an R-number asked), D151, D153 (counts lines), D167 (base classified on real
 trees), D168 (whole test files), law 22 (no code-around).

## EXACT NEXT STEP (box af, KIT-W3a-af; rewritten 12:25 PM Mon 11-30 ET at the line; first written 12:17 PM Mon 11-30 ET by `date`, at the line)
Lane head: t-kit-w3a = a406a4462 + this commit (TEST PINS + proofs only; 3-1's data UNCHANGED, R1 16/16 as box ae). Side: t-kit-w3a-af-beat5 09c9619be.
STEP 2 (first reading, beat 2 one root / beat 5 two roots, windowed copies [0,0.22]/[0.22,1] in kitLib31): w3Descent31 extended, PLANT on
 a406a4462 '# tests 1 # pass 0 # fail 1'; BUT 'R1n COUNTS: 16 rolls on the real row: 11 clean, 0 refused on FLAGS ONLY, 4 refused on
 something else, 1 threw' (boxaf/r1n-windows-SIDE.txt). PARKED on the side branch (the lead's word: the engine's reproduction case).
 TRACE (ENGINE-WORTHY, R-number the lead's): n1/e1 verdicts.ts:199 drop.hurt-must-take: hurt floor x 400..490 under the walk-off at x 485
 off y 2258; n5: x 483..576 under x 570 off y 2237, and on Easy tower.ts:1441 (UNMENDABLE, :382) a blind drop off x 786-1034 y 2364, 509 px
 (e5 THREW the same); the walk-offs are judged by tower.ts:297 towerDescents and placed by pipeline.ts:2314 towerJoin (storey joins, no
 look at a later section's hurt floor). e8 is NOT the tower: '3-1.teach.drop' said 1047 px before its socket, past TIP_NEAR 1026 (rule 6).
THE LEAD'S RULING (b), LAID ON THE SIDE BRANCH (t-kit-w3a-af-beat5, on top of 09c9619be): beat 2 keeps w3-two-roots; beat 5 takes 3-1's
 NEW w3-31-three-roots (w3.ts: three 235 px roots, shelves narrowed to fit the 1026 px tower bar: at most 960 px; exitDy 705), windows:
 one/two roots [0,0.22], three roots [0.22,1]. 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on
 something else, 0 threw; 16/16 lay every asked beat' (boxaf/r1n-b-SIDE.txt). RUNNING at the line (counts to t-kit-w3a-late):
 w3Descent31 (b) on the side head, its PLANT on a406a4462, w3Teach31 on the side head. When all three are green: the lead's word to move
 the side head onto the lane (a fast-forward of t-kit-w3a onto t-kit-w3a-af-beat5 needs 09c9619be's first reading folded: its w3.ts is
 replaced by (b) in the same file). Then stills of beat 5 upright and sideways once bots are green (rule 29).
NEXT, FIRST: LANDED t-eng-w3 b3c361eee (moonlight stair, the lead's note): merge BY HASH into t-kit-w3a, tsc, generality, R1 (16), w3Teach31;
 the lock read 102/102 and no 3-1 piece uses the moon, so a moved roll is a FINDING. NOT started (line reached).
STEP 3 DONE: w3Noise.test.ts:221 INHERITED (alone on 4d649195f '# tests 14 # pass 13 # fail 1', expected 'w3' actual 'w3-31', boxaf/
 w3Noise-alone-on-4d649195f.txt): the stale pin of box n's ruling (1), c9df31ba7, moved to 'w3-31' (intent unchanged): on the lane head
 '# tests 14 # pass 14 # fail 0'. w3Sig31t.test.ts:133 INHERITED (alone on 4d649195f '# tests 5 # pass 4 # fail 1'): TRACED (boxaf/
 sigpeek-base.txt): seed 1 normal, a freed signature slot was loosely filled by w3-drops (another job's brick), so 'short' rose 5 -> 6 while
 the signature's own bricks fell 9 -> 7; n2 4->6, e1 10->12, e2 8->12 held. RE-PROVEN BY PROPERTY (not loosened): own bricks fall by >= 2 AND
 slots not its own (short + loose fills) rise by >= 2: lane head '# tests 5 # pass 5 # fail 0' (own 9 vs 7, not its own 10 vs 12 / 15 vs 18);
 the same on 4d649195f '# tests 5 # pass 5 # fail 0'.
STEP 4: w3Sig31v '# tests 4 # pass 4 # fail 0', w3ThornGaps31 '# tests 2 # pass 2 # fail 0' (lane head src). w3Thorns, w3Tower NOT RUN.
STEP 5: no LANDED hash and no ENG-W3LOOK-c sky reached this box.
GATES: tsc 0; generality PASS; knowncheck 0 (boxaf/).
POLISH CHECK: no stills (rule 29: bots red, R-165.637; 3-1's lay unchanged on the lane head).
LEARNED: (1) A brick that shortens an early storey moves every later storey: a beat change is proven by R1's verdicts, not only its
 own test (11/16 here). (2) Size a new tower brick against the bar (1026 px) BEFORE laying it. (3) A 'short' count misses loosely filled
 slots; count what the slot holds.
LESSONS APPLIED: D151 (plant by property), D153 (counts lines), D168, law 22 (no code-around: parked), rule 26 (ENGINE-WORTHY).

## EXACT NEXT STEP (box ae, KIT-W3a-ae; written 11:42 AM Mon 11-30 ET by `date`, at the line)
Heads: t-kit-w3a 28cebd143 (beat 2) + this note's commit (docs/proofs only). Base 4d649195f.
STEP 1 DONE: dark.test whole on 4d649195f (= 55eacd2cc's src; it was NOT on -late) '# tests 25 # pass 25 # fail 0' (boxae/dark-4d649195f.txt).
STEP 2 DONE (the lead's third ruling): ARC_31 beat 2 'D_' -> 'Dc1_' (w3.ts:701), 3-1.md :24 (cites the ruling) and its node string (:33,
 which w3Row31 reads). V11 on the string: clean (c = 2 of 8; the probe's only line is V3 Pb1, the same on the base: it passes no `known`).
 Laid: beat 2 = w3-two-roots 16/16; beat 7 = w3-cap-down/w3-cap-steps (boxae/dphase-beat2-c1.txt). NEW w3Descent31.test (every R1 roll,
 both settings: beat 2 a short-root climb; no section before the Pb node carries a bouncy piece; BUILT bouncy count = the count laid
 from beat 7 on) '# tests 1 # pass 1 # fail 0'; PLANT (the test on 4d649195f, beat 2 = D_) '# pass 0 # fail 1' (cap-down at beat 2 on
 seed 2: all three checks fire; cap-steps on seed 3). 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused
 on something else, 0 threw; 16/16 lay every asked beat'. w3Teach31 '# tests 3 # pass 3 # fail 0', 'TEACH31 DISTANCE counts: 16 rolls x
 3 lines, 0 misses'. w3Row31 '# tests 6 # pass 6 # fail 0'. tsc 0; generality PASS (26/26 known); knowncheck 0.
STEP 3 (part) on 28cebd143: w3.test '# tests 12 # pass 11 # fail 1': w3.test.ts:94 (:95) INHERITED, red alone on 4d649195f too
 (boxae/w3test95-alone-on-4d649195f.txt), born c9df31ba7 (11-28, box n moved 3-1's row to kit 'w3-31' by the lead's ruling (1)); its pin
 still said 'w3' and contradicted w3Row31.test:31. FIXED the stale pin to the ruled row (no rule moved): alone '# tests 1 # pass 1 # fail 0'.
 w3Dark31 2/2, w3Level 7/7, darkHarness 3/3, w3HazardAsks 7/7, playerText 82/82 (all '# fail 0', boxae/*-28cebd143.txt).
MORE on 28cebd143 (whole files): dark.test 25/25, w3HurtLine 1/1, w3Lure 6/6, w3Puff31 4/4, w3ShaftDrops31 2/2 (all '# fail 0').
 RED w3Noise.test.ts:220 ('# tests 14 # pass 13 # fail 1'): expects kit 'w3' for 3-1's row: the same stale pin as w3.test:94, NOT fixed
 (classifying alone on 4d649195f RUNNING at the line). RED w3Sig31t.test.ts:133 ('# tests 5 # pass 4 # fail 1'): the PLANT 'box t's two
 bricks dropped -> the signature goes 2 slots MORE short': beat 2 now always takes w3-two-roots, which may move the pool's count; alone on
 4d649195f RUNNING at the line: green there = MINE (trace the plant's premise vs the new deal; never loosen it), red there = inherited.
 RUNNING at the line on 28cebd143: darkBots, w3Sig31, w3Sig31w. NOT RUN (not started at the line): w3Sig31v, w3ThornGaps31, w3Thorns,
 w3Tower. All counts to t-kit-w3a-late.
OLD LINE (box ae's first draft): step 3, the other w3*.test files + dark, darkBots, darkHarness,
 w3HazardAsks, playerText (every importer of w3.ts) on 28cebd143. timecheck, roadmapcheck: not run (shallow clone, box ad). Step 4: no
 LANDED hash was sent to this box. No stills (rule 29: the bots are red, R-165.637).
OPEN FOR THE LEAD (a design finding, not changed): beat 5 'Dc1_' lays w3-root-down (ONE root, 235 px) on 12/16 rolls, right after beat
 2's w3-two-roots (TWO roots, 470 px): the develop beat is SMALLER than the introduce, and no long root curtain lays at beat 5 (its pool
 is the same two climb bricks). Proposal: in 3-1's own data, beat 2 = w3-root-down only (introduce: one root) and beat 5 = w3-two-roots
 or a long-curtain brick of 3-1's own (develop); each by a 3-1 copy with its own phase/job, proven by w3Descent31 + R1.
NEXT, in order: 1. Read -late's counts; trace any red with file:line (run alone on 4d649195f). 2. The lead's word on beat 5. 3. Each
 LANDED hash: merge by hash, tsc, generality, R1 (16), w3Teach31, w3Descent31. 4. KIT-W3-SHARED-a: darkHarness onto it, delete darkToyPool.json.
POLISH CHECK: no stills: rule 29 (bots red); beat 2 is now two hanging roots on screen: shoot it on the GREEN head (upright and sideways).
LEARNED: (1) A content letter on a letterless node is the cheapest ruling to enforce: it moves the choice from the deal's dice to the
 string, and a test over the laid sections + the BUILT count catches it. (2) Typing one beat moves the next same-type beat's pick:
 check the develop beat is bigger than the introduce on every roll, not only the beat changed. (3) A run started before an edit holds
 the old src: name the hash it loaded, re-run on the new head.
LESSONS APPLIED: D15, D40 (beat 5 not patched before a ruling), D151, D153 (every claim has its counts line), D168, D171, law 22.

## EXACT NEXT STEP (box ad, KIT-W3a-ad; written 11:24 AM Mon 11-30 ET by `date`, at the line)
Heads: t-kit-w3a 55eacd2cc (pushed, ls-remote = HEAD): ab7069797 + 55eacd2cc on box ac's 2b4fcafcf. 3-1's src unchanged (tests and harness only).
STEP 4 DONE, the 8 reds' ROOT (the lead accepted the pushback): the dark toy was not frozen. darkHarness imported W3_DOWN/W3_LEVEL live;
 3-1's dark ends on w3-ledge/w3-walk (box l, ruling 11-28) moved every toy roll (probe, the toy's 11 bricks as JSON, 0060fbd26 vs
 462ba590b: 'CHANGED w3-ledge sockets; CHANGED w3-walk sockets', nothing else). FIX: darkToyPool.json = the 11 bricks as on 0060fbd26
 (0 functions in them: exact). Toy rolls 1-6 x2 (sha256 of the built stage) vs the base's draft: frozen 12/12 equal, live 12/12 differ.
 Two pinned tests never played the toy: darkBots:427 (roll 26's GREEN half; its plant :434 did) -> onDarkToy; dark:150 split: its GREEN
 half stays on 3-1's REAL roll 1 (the ONLY real-row darkFlags check anywhere), its pinned plant on the toy. darkHarness.test:25 now
 compares the toy with the landing base's 12 fingerprints (the live draft is 3-1's own string since kitLib31); + the lead's plant
 (live w3-ledge's sockets emptied: toy roll identical; read live: moves). COUNTS: darkBots on ab7069797's src '# tests 38 # pass 38
 # fail 0' (= the base); dark.test on it '# tests 25 # pass 24 # fail 1' (:150, fixed in 55eacd2cc: alone '# tests 1 # pass 1 # fail 0');
 darkHarness.test on 55eacd2cc '# pass 3 # fail 0' (plant tree 462ba590b: '# pass 1 # fail 1'); tsc 0; generality 26/26 PASS.
NOT RUN: dark.test whole on 55eacd2cc (RUNNING at the line; counts to t-kit-w3a-late); the other w3 files (step 5); timecheck and
 roadmapcheck (this clone is shallow and `git fetch --unshallow` did not finish in 170 s: both refuse, exit 2); knowncheck exit 0.
NEXT, in order: 1. BEAT 2, the lead's THIRD ruling (11-30; B withdrawn: its cushion cap does not exist, A was a label lie): beat 2 is a
 CLIMB-typed descent of SHORT roots (w3-two-roots / w3-root-down), introducing the descent that Dc1_'s long curtain develops; NEVER
 w3-cap-down at beat 2 (its springy w3Cap, w3.ts:249, before Pb1< teaches the bounce: 6/16 rolls today). First V11 on ARC_31 (w3.ts:699)
 with D_ typed c (c would be 2: D and Dc1). In 3-1's own data only (kitLib31 w3.ts:725; own copies if a pool needs them). Test: every
 roll x both settings, no bouncy piece before beat 7 (Pb1) and beat 2 lays a short-root climb; plant: cap-down back -> red. 3-1.md:24
 rewritten citing the ruling. Then R1 (16, full counts) and w3Teach31 (the drop line's thing moves). 2. When KIT-W3-SHARED-a lands (one
 frozen World 3 toy pool as DATA): merge by hash, point darkHarness at it, delete darkToyPool.json. 3. Step 5 (D168: the w3 files).
 4. Step 6: merge each LANDED engine hash the lead sends (tsc, generality, R1 16, w3Teach31).
POLISH CHECK: no stills: nothing on screen changed (tests and a test harness only), and rule 29 (bots red).
LEARNED: (1) A 'frozen' fixture that imports live data is not frozen: hold it as data and prove it by fingerprints of the BUILT output on
 three trees (base, fix, live). (2) A GREEN half and its plant must play the same row: the 11-28 move missed two tests that pin a roll
 without onDarkToy (:427, :150); grep for them when a draft row changes kit. (3) After `git checkout` in a side tree, read its HEAD
 before starting a run (an untracked file blocked it and a run started on the old tree; stopped). (4) Never `pkill -f` a pattern the
 calling command contains (gates.md pitfall; it survived by luck).
SUGGESTION (ENGINE-WORTHY): darkFlags is judged by no pipeline verdict (git grep: dark.ts, dark.test, a w3.ts comment only), so 3-1's
 real rolls are checked for a dark flag on roll 1 alone; make it a verdict R1 reads on every roll (engine lane, with a plant).
LESSONS APPLIED: D15, D40 (beat 2 not patched before its ruling), D143, D151, D153, D168, law 22 (no label lie; no test loosened).

## EXACT NEXT STEP (box ac, KIT-W3a-ac; written 11:02 AM Mon 11-30 ET by `date`, at the line)
Heads: t-kit-w3a = this note's commit, src unchanged from 8d71a746a (= a3521c9a2, R1 16/16 clean). Side: t-kit-w3a-soft 7a455ebe2 (NOT for merge).
STEP 2 (design check) FOUND, NOT FIXED: BEAT 2 'D_' (3-1.md:24): own ground brick w3-31-soft-shelves (w3Soft31.ts: 4 moss_stone shelves,
 3 drops 160-200 dyPx, glow ends) + 3-1's climb/bounce copies without 'descent' -> D_ lays it 14/16 (boxac/dphase-soft*.txt; seed 5 lays
 untyped w3-drops), built drops 160-199 (w3Beats31 'BEATS31 counts: 16 rolls, 14 misses': 2 wrong brick, 12 my test's x/y band catching
 other storeys and Easy pads: the test's shelf read needs the section's own pieces). R1: 'R1n COUNTS: 16 rolls on the real row: 0 clean,
 0 refused on FLAGS ONLY, 16 refused on something else' (boxac/r1n-soft.txt): V11 (4 of 8 content 'g', cap 3; 'g' beside T) + Dc1_ pool
 short (boxac/v11-errors.txt). The STRING refuses a ground beat 2; never loosen V11 (law 22). RULING ASKED of the lead (11:01 AM ET).
 BEAT 3 'Pf1' (3-1.md:25): shape OK (w3-shelf-hops); look = art 'needs fix' (w1-fungus-shelf-big, R4, art lane); always lit = ENGINE-WORTHY.
NEXT, in order: 0. the lead's ruling on beat 2 -> lay it from t-kit-w3a-soft (bounce-typed or climb-typed brick per the ruling), fix
 w3Beats31's shelf read (the section's own built pieces, not an x/y band), plant (copies back -> red), R1 16, w3Teach31. 1. STEP 4 the 8
 reds, all 3-1's OWN (lead 11-30): darkBots :198 :391 :427 :602 :849, dark.test :44 :150 :300: trace each (roll pin -> BY PROPERTY, D151;
 real fault -> 3-1 data); 90-min timeouts, 2 at a time. 2. STEP 5 thorn ruling (lead 11-30): every hurt landing inside a light that wakes
 before he decides, per roll, plant. 3. w3Sig31's result (-late) and the whole w3 test files (D168).
NOT RUN: the D168 set, dark.test, darkBots (step 4), w3Sig31 (running at the line).
POLISH CHECK: no stills (rule 29: bots red). Nothing changed on screen this box.
LEARNED: (1) Before laying a brick for a letterless node, run checkCode's V11 on the string with that node typed: the design's prose can
 ask a type its own string forbids. (2) An x/y band on a down tower catches other storeys and Easy pads: read a brick's shelves from its
 own placed pieces. (3) difficulty filters a descent's pick: at 2 the node passed the brick over for untyped w3-drops.
PROPOSED RULE (level.md 23): READY reads each beat's PROSE against its token's dealt type (V11 with the node typed), not only the string.
LESSONS APPLIED: D15, D40, D143, D151, D153, D168 (named NOT RUN), law 22 (V11 not loosened).

## EXACT NEXT STEP (box ab, KIT-W3a-ab; written 10:41 AM Mon 11-30 ET by `date`, at the line)
Heads: t-kit-w3a = this note's commit, after a3521c9a2 (B) and b64e88040 (the first clean real head); pushed, ls-remote = HEAD.
STEP 1 DONE (b64e88040): t-eng-w3 0060fbd26 merged BY HASH (no conflict) + the try tree's hurt commits cherry-picked clean (1e9307634,
 215b8b6d6, f2892276a, 1613f7653). tsc 0 (boxab/tsc.txt); generality '26 literals, 26 known' PASS. R1 alone (boxab/r1n.txt): 'R1n COUNTS:
 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat'. Sent to
 the lead at once (the tail's stills/bots base).
STEP 2 DONE (a3521c9a2), the puff line by the lead's ruling 11-30 on my PUSHBACK (option B): D's bricks (boxab/dsec.txt: w3-root-down 6/16,
 w3-two-roots 10/16) ALSO lay at the beat-2 descent (boxab/dphase.txt: both nodes job 'descent', phase 'sho'), and the tip fill says a line
 at the FIRST socket allowing it (pipeline.ts:3784-3786, tipsSaid; tips read no socket phases). Option A as ruled (side branch
 t-kit-w3a-puff 66283da42, NOT pushed, NOT for merge; boxab/teachat-A.txt): puff said 7164-7752 px before W on 8/16 rolls (at beat 2, the
 thorn gaps between) and 2428-2767 on 8/16. Option B: '3-1.teach.puff' on w3Ledge31 (3-1's rest+goal copy of w3-ledge, kitLib31 only);
 the first rest on the route is the R directly before Dc1_. w3Teach31 (R-165.626 added): '# tests 3 # pass 3 # fail 0'; 'TEACH31 counts:
 16 rolls x 3 lines, 0 misses'; 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 0 misses' (boxab/teach31.txt: each line said 800+ px before
 its built thing, no hurt hollow between, in order; puff on the rest at index W-2). teachat on B (boxab/teachat-B.txt): puff said
 1938-3727 px before W's first rim 16/16. NO OTHER LINE MOVED: still, drop and T's rim per roll 16/16 identical to b64e88040
 (teachat-base-b64e8804.txt vs teachat-B.txt, diff empty). R1 on a3521c9a2 (boxab/r1n-a3521c9a2.txt, 10:38-10:40 AM ET): 'R1n COUNTS: 16
 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat'. tsc 0,
 generality 26/26 PASS. PLANT (puff socket on w3StillDark31 'a' in place of w3Ledge31, side worktree off a3521c9a2, done 10:42 AM ET):
 RED: '# tests 3 # pass 2 # fail 1', 'TEACH31 DISTANCE counts: 16 rolls x 3 lines, 48 misses' (per roll: 2 hurt hollows between, said
 not after the drop line, on section 1 not the rest before D; boxab/teach31-plant.txt). The distance test is proven.
NEXT, in order: 0. THE LEAD'S NEW ASK (10:42 AM ET, from TAIL-31-a's first look, origin/t-tail-31a 529bd0e8f STILLS.md): READ ONLY at
 the line, not started. Against reference/design/3-1.md's beat table: (1) beat 3 'P f1' (3-1.md:25) asks "Glowing caps, always lit
 (sleep: false), as stepping stones over dark water; hops cap to cap"; the kit lays w3-shelf-hops (stone shelves) at the practise node
 (boxab/dphase.txt index 3, both rolls): THE WRONG BRICK. (2) beat 2 'D_' (3-1.md:24) asks "Three shelves down a wall, 160-200 px
 each, every one soft"; the kit lays w3-two-roots (roll 1) / w3-cap-down (roll 2) there (dphase index 2): roots and caps, not soft
 shelves: THE WRONG BRICK. Fix in 3-1's data (pool order or own copies, kitLib31 only) with a test that each beat lays what the design
 asks + a plant; then R1 (16, full counts); then re-run w3Teach31 (the drop line's thing is 'the next section's first rim': it moves
 with beat 2's brick). Option B's puff line does not depend on beat 2's brick (it sits on the first rest).
 1. Step 3: the whole w3 test files on a3521c9a2 (D168; one at a time, 90-min timeouts) and w3Sig31 (box s's, never run); dark.test and
 darkBots only if the tail has not taken them (ask '@parent'). 2. Step 5: READY-31.md, R1-R7 each with its proof or its owner.
 (C) a tip socket that honours its node gate: ENGINE-WORTHY, the lead puts it on the roadmap after READY (its ruling 11-30).
NOT RUN this box: the D168 set (every w3 test file, playerText.test, the text readers) on either head; w3Sig31; dark.test; darkBots.
POLISH CHECK: no stills this box (rule 29: the tail shoots on the head that goes to Matt). The line's words on screen, at the rest before
 the roots, are NOT yet seen in a still: the tail's stills on a3521c9a2 should show 'Puffs light up too! Don't land in the cloud!' at
 the rest after the thorn gaps, upright and sideways.
LEARNED: (1) A socket on a brick says its line wherever that brick FIRST lays: before choosing the brick, list every node it can lay at
 (dphase) and every roll's first occurrence. (2) In a tower, tipReach's band says a line before its socket (option A on rolls 2/3/5/7:
 said ~850 px before D's own leg); measure 'said', never the socket. (3) A rest copy is a fixed place by the arc: the first R is always
 the same beat.
PROPOSED RULE CHANGE (level.md rule 6): a teach line's socket goes on a brick whose FIRST lay on the route is its beat on every roll (the
 arc's fixed rest before the thing, or a brick only that node takes); the distance test checks the said point's section index.
METHOD UPDATE: probe/dsec.mts (D's brick per roll + W's rim), probe/dphase.mts (each section's node job/phase), teachat.mts on t-kit-w3a.
LESSONS APPLIED: D15 (test with its plant), D143 (pushback sent; the lead answered in minutes), D151 (rolls found by property: jobs, not
 indices), D153 (every claim with its counts line; NOT RUN named), D168 (named NOT RUN), D171 (R1 first on the head), level.md 6, 22, 23, 27, 29.

## EXACT NEXT STEP (box aa, KIT-W3a-aa; written 8:15 PM Sun 11-29 ET by `date`, at the line)
Heads: t-kit-w3a = this note's commit, after 2eba7e6cc (pushed, ls-remote = HEAD). TRY TREE t-kit-w3a-try 4a2307369 (pushed, ls-remote = HEAD).
On t-kit-w3a (R-165.623, the lead's rulings 11-29): 015982f24 kitLib31 lays w3StillDark31 for the shared T (3-2 keeps the shared one);
 w3Row31.test.ts teach pin -> 'w3-still-dark-3-1' BY RULING; new src/game/gen2/worlds/w3Teach31.test.ts (every W3_TEACH id on a laid tip
 socket, said, TEACH; seeds 1-8 x both). 7d1288892 w3Arrive31 at A (the 3-1 pool's w3Ledge copy keeps rest+goal only, same id) + a puff
 socket on w3-31-puff-shelves; 2eba7e6cc that puff socket taken back OFF (ruled: rule 6's 800 px; W gave 273-518). tsc 0 (boxaa/tsc3.txt),
 generality 26/26 PASS. The real row refuses on t-kit-w3a until the engine lands: every count below is the TRY tree's.
COUNTS (try tree, the same changes cherry-picked; files in boxaa/ on t-kit-w3a-try):
 w3Teach31, drop only (45517266f): 'TEACH31 counts: 16 rolls x 3 lines, 32 misses' (drop 16/16; still, puff on no socket); PLANT shared
 T back: '48 misses' (drop missing 16/16). All three laid (f681984a2): '16 rolls x 3 lines, 0 misses', # pass 2 # fail 0.
 R1 on f681984a2: 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16
 lay every asked beat'. NOTE: f681984a2 has the puff on W (since withdrawn); R1 with the puff on D's copies is NOT RUN.
 probe/teachat.mts (tipReach, built platforms): A = w3-arrive-3-1 16/16; R, E the shared w3-ledge 16/16; still said 900-982 px before
 T's rim 16/16. DROP per roll (dropc-try.txt): still said r565-584, drop r928-1023, gap 363-439; drop to the NEXT section's first rim
 1813-1977 (that section is w3-two-roots / w3-cap-down / w3-cap-steps / w3-drops by roll: NOT all soft drops; the lead rules which
 drop is "T's first soft drop" and whether 'nothing that hurts between' holds). PUFF on W: 273-518 px (0/16 at 800).
THE COMBINE'S GAP (step 2): try 215b8b6d6 + f2892276a, 'hurt: true' on w3-31-shaft-drops' level jump b->c + w3ShaftDrops31.test.ts:
 # pass 2 # fail 0, 1 hurt hollow each (w3-thorn Normal, w3-moss Easy, seeds 1-2); PLANT '# pass 0 # fail 2'. w3ThornGaps31.test now
 scoped to the brick's own storey (route leg i = section i: its x span held a hollow 2,800 px lower once the combine was hurt):
 # pass 2 # fail 0; its PLANT # pass 0 # fail 2. Combine per roll, built: thorned gaps Normal 1 (8/8), Easy 0 thorns + 1 moss (8/8);
 its 'shelves' read 5-8 by the storey scope (more than its 4 banks: the scope also takes pads/neighbours: NOT a clean shelf count).
 Design 3-1.md:30 asks 2 of 7 thorned: brick NOT changed (ruled); the lead rules from these counts.
NEXT, in order: 1. THE PUFF MOVE (ruled): 3-1's own copy of EVERY brick that can lay at D (beat 5, 'Dc1_', directly before W: by
 dropc-try.txt's rolls the D node laid the shared tower bricks; list them per roll first), each with { role 'tip', allow
 ['3-1.teach.puff'] } placed 800+ px of route (tipReach) before W's first rim, nothing that hurts between; swapped in kitLib31's list only.
 Counts per roll; any roll under 800 -> per-roll numbers to the lead. 2. ONE R1 + w3Teach31 on the try tree (expect 0 misses). 3. Box
 z's list: when (a) lands, merge BY HASH, bring the hurt commits (1e9307634, 215b8b6d6, f2892276a) onto t-kit-w3a, the D168 set.
 4. w3Sig31 (box s's), alone. NOT RUN this box: the D168 set (every w3 test file + playerText.test + text-readers) on any head; w3Puff31.
POLISH CHECK: no stills: t-kit-w3a has no clean roll (rule 29); the try tree is scratch.
LEARNED: (1) all three 3-1 teach lines sat on copies no pool read; a test over W3_TEACH on the built row found the other two in one run.
 (2) In a DOWN tower a section's x span is not its place: scope by its route leg (leg i = section i), or another storey's piece counts.
 (3) A socket on the beat it teaches can sit too late for rule 6 (W: 273-518 px): measure with tipReach before choosing the brick.
PROPOSED RULE CHANGE (level.md): every world's teachTips id is held by a built-row test (socketed, said, TEACH, every roll), as w3Teach31.
METHOD UPDATE: probe/teachat.mts reads A/R/E/T/W per roll and every 'said' point from tipReach; probe/hurtin.mts lists hollows with y.
LESSONS APPLIED: D15 (each test with its plant, re-run after the scoping), D40 (the hurt commits on the try tree only), D151 (rolls
 found by property), D153 (every claim with its counts line, NOT RUN named), D168 (named NOT RUN), level.md 6, 22, 23, 27, 29.

## EXACT NEXT STEP (box z, KIT-W3a-z; written 7:49 PM Sun 11-29 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 5e14db124 (this note; pushed, ls-remote = HEAD). 250225909 = the merge of t-eng-w3 7004f61b9 BY HASH
(R-165.609 the soft dip, LANDED; auto-merged, no conflict). tsc exit 0 (boxz/tsc.txt); generalitycheck '26 literals, 26 known' PASS.
Only LANDED engine code is on t-kit-w3a. This note's commit (docs + probe only): tsc 0, knowncheck PASS; roadmapcheck and timecheck
NOT RUN (a shallow clone: both refuse; `git fetch --unshallow` cut at 150 s): CI runs them. THE TRY TREE (scratch, never merged here): t-kit-w3a-try 936215450 (pushed, ls-remote = HEAD).
1 THE EARLY-WARNING MERGES (t-kit-w3a-try from 5e14db124), BY HASH, in order; THREE conflicts, none in logic:
 03b7c2f39 thorn beds (R-165.604 (a)) -> pipeline.ts:26 the verdicts import: HEAD (609) adds fallHazard, (a) adds mustTakeVerdicts;
 one line with both (commit after 5e14db124). 018c391e7 flag fallback (R-165.617, NOT landed) -> reference/handoffs/engine-core.md:5
 only (0zr-DYPX vs 0zr-FLAGFB at one spot; both kept, DYPX first). 3db4b1181 the clock (R-165.615, NOT landed) -> pipeline.ts:28 the
 tower import: (a) adds towerDescents, the clock adds 'type Route'; one line with both (259e18741). tsc 0, generalitycheck 26/26 PASS.
2 THE HURT COMMIT (1e9307634 on the try tree; ONE commit; it moves to t-kit-w3a when (a) lands): 'hurt: true' on w3-31-thorn-gaps'
 gaps b and c (try-tree w3.ts:399-400; the brick's note at :382-383 rewritten) + src/game/gen2/worlds/w3ThornGaps31.test.ts (real row, buildStage,
 seeds 1-2 x both): '# tests 2 # pass 2 # fail 0', 'THORNGAPS31 counts: 4 builds', 2 hurt hollows each, w3-thorn on Normal, w3-moss +
 a soft zone on Easy (boxz/thorngaps.txt). PLANT (gap c unhurt): '# pass 0 # fail 2' (boxz/thorngaps-plant.txt). NOT RUN on that
 commit: the D168 set (every w3 test file and the text-reading tests); scratch until (a) lands, then run with the move.
3 R1 ALONE on the try tree 1e9307634 (boxz/r1n-try.txt, 7:31-7:33 PM ET): 'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on
 FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every asked beat'. FAMILIES: none. So no refusal names the thorn gaps (no
 must-take verdict, no Easy moss loop, no hurt floor line), and the gaps DID roll hurt: dydrops 'thorn gaps with 2 hurt hollows: 16/16'.
 realbuild.mts (the game's way, boxz/realbuild-try.txt): 'normal seed 1: 6.3 s; BUILT on seed 1, 1 tries, 193 platforms', 'easy seed 1:
 7.0 s; BUILT on seed 1, 1 tries, 167 platforms' (the file's 'exit 0' lines are tail's, not the probe's; the counts lines are the proof).
 THE FIRST CLEAN 3-1: the three heads + (a) + the hurt gaps, rolls 1-8 both settings. No new gap at R1 for LANDER-e.
4 THE DROPS LEFT ON dy, BUILT (probe/dydrops.mts, boxz/dydrops-try.txt: 'DYDROPS COUNTS: 16 rolls on the real row 3-1; 36 laid sections
 of the three; 1 ambiguous; sight 300 px'): w3-drops (w3.ts:148-149, dy [110, 150]) 6 drops (laid on seeds 4-5 only; Normal 4 ambiguous,
 2 runs) 122-154 px; w3-shelf-hops (:324-326, dy [60, 80]) 48 drops 62-79 px; w3-still-dark (:354, dy [90, 110]) 16 drops 90-108 px.
 0 past 300 (worst 154, 146 px inside). Rows served (LISTED pools, 15 rows): all three 3-1 only; 3-2 (unlisted) reads w3-still-dark per
 w3.ts:345. The lead rules. A FIND, NOT CHASED: w3StillDark31 (w3.ts:369, the copy with the 3-1.teach.drop socket) is in NO pool
 (git grep: never used); the teach node lays w3-still-dark 16/16. Whether 'Then drop!' reaches the screen by teachTips (W3_TEACH :86)
 is NOT CHECKED (no tip text is in the built stage; it needs a still on a clean roll).
5 THE WIP TOYS on t-kit-w3a (5e14db124's src), one file at a time: w3Sig31v '# tests 4 # pass 4 # fail 0' (5m56s, boxz/toy-w3Sig31v.txt;
 box v's drops built 115/237 on normal 1, inside 300). w3Sig31w '# tests 4 # pass 4 # fail 0' (5m22s, boxz/toy-w3Sig31w.txt). w3Puff31 RUNNING at the line (started 7:49 PM ET; its counts go to t-kit-w3a-late). NOT RUN: box s's w3Sig31.
THE LEAD'S RULINGS (sent 7:39 PM ET, READ 7:52 PM ET, at the line: I ran the toys first, the miss is mine): (1) the dy drops STAY on
 dy (closed). (2) R-165.623, a READY defect, goes BEFORE the WIP toys: on t-kit-w3a, 3-1's teach node lays w3StillDark31 in place of the
 shared w3-still-dark (3-1's own data; the shared one stays for 3-2), ONE commit with a test: for every id in W3_TEACH (w3.ts:86) the
 built stage carries a tip socket allowing it, every roll, both settings; PLANT: the shared section back = red. Then bring it onto the try
 tree, R1 again (16 rolls, full counts), and say whether the socket lands where w3.ts:78 says (start of T's second shelf, 800+ px before
 T's first soft drop). The class (no check proves teach lines are laid) is R-165.624, engine, not ours. NOT STARTED in this box.
 WHERE IT STARTS: kitLib31 (w3.ts:711) builds its pool as [...M.sections, ...W3_31_GROUND, ...] (:719); M.sections holds W3_DOWN_TOWER
 (w3.ts:464), whose first entry is the shared w3StillDark. The swap is in kitLib31's list only (map w3StillDark -> w3StillDark31), so
 3-2's pool keeps the shared one. w3Row31.test.ts:51-60 asserts the teach node's sections are ['w3-still-dark']: the lead's ruling moves
 that pin to 'w3-still-dark-3-1' in the same commit (a ruled data change, not a loosened test; say so in the commit).
NEXT, in order: 0. R-165.623 as above (FIRST). 1. w3Puff31 (late counts, t-kit-w3a-late) then w3Sig31 on t-kit-w3a, one at a time, each red traced to file:line. 2. when (a) lands: merge BY HASH,
 cherry-pick 1e9307634's w3.ts + w3ThornGaps31.test.ts (one commit), run the D168 set. 3. when all three land: R1 again on t-kit-w3a
 (expect the try tree's 16/16), then castBots 3-1 x40 FIRST (D171), then darkBots, dark.test (one at a time, 90 min). 4. the lead's
 ruling on the dy drops and on the orphaned w3StillDark31. 5. NOT IN THIS PACKET, FOR THE LEAD: w3.ts:412-415 (the COMBINE w3-31-shaft-drops) says its gap also takes `hurt: true` in the commit that merges (a) (3-1.md :30 "2 of 7 dark shelves have thorns"); this box put it on the thorn gaps only, as packeted.
POLISH CHECK: NO stills: t-kit-w3a has no clean roll (rule 29); the try tree is clean but scratch, not the head going to Matt.
LEARNED: (1) the three engine heads clash only on the named-import lines of pipeline.ts (:26 verdicts, :28 tower) and one handoff spot:
 a lander can resolve them by union. (2) undoing a plant with `git checkout <file>` also throws away the uncommitted fix in that file; I
 restored it from a backup. Plant on a committed tree, or copy the file first. (3) a section probe by id finds orphaned copies: a brick
 copied for one stage (w3StillDark31) went unused when a ruling moved the pool, and nothing failed.
PROPOSED RULE CHANGE (level.md, for the lead): every exported SectionTemplate in worlds/*.ts sits in some kit's pool or says why, held
 by a test (w3StillDark31 carried an approved teach line for a day with no road to the screen).
METHOD UPDATE: probe/dydrops.mts reads a section's built drops by piecesOf's run method (x span, consecutive ids, width bands, stepping
 down) and prints AMBIGUOUS instead of guessing; it also counts the hurt hollows per roll, so R1's '0 refusals' is proven to include them.
LESSONS APPLIED: D15 (the hurt test with its plant), D40 (the hurt commit only on the scratch tree until (a) lands), D153 (every result
 with its counts line; NOT RUN named), D168 (the hurt commit's set named NOT RUN), D171 (bots first once t-kit-w3a is clean), level.md
 22 (no rule, bar or test loosened), 23 (the real row only), 27 (drops from the built platforms), 29 (no stills).

## EXACT NEXT STEP (box y, KIT-W3a-y; written 7:57 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 9fdbc5653 (this note; pushed, ls-remote = HEAD). 4db97ab4b = the two merges BY HASH: t-kit-w3a-sig2 84d005d2f (KIT-W3a-w's
lip-fall + ledge-leap) then t-eng-w3 c020ffa31 (R-165.612 dyPx landed; holds the glow marker). tsc exit 0 (boxy/tsc.txt), generalitycheck
26 literals, 26 known, PASS (boxy/generality.txt); both again after every commit below (boxy/tsc-dypx.txt, generality-dypx.txt).
1 R1 ON THE MERGE 4db97ab4b, ALONE, the FIXED comparator (boxy/r1n-dypx.txt, 7:39-7:52 PM ET): `R1n COUNTS: 16 rolls on the real row: 0
 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 16/16 lay every asked beat`. FAMILIES: '#soft laid hurt' on T
 16/16 (R-165.609; Easy carries it twice: Normal's + its own); FLAGS 14/16, every one 'none before the hard node n11 (within 2400 px)'
 (R-165.617; seed 3 0 both settings); S pool short 4/16 (seeds 1, 7 both: no ENG-TIME clock on this tree, R-165.615); S 'g' laid
 untyped 2/16, bounce 2/16 (seeds 1, 7: the swell's extra slots). SEED 3's ONLY refusal is R-165.609 on both settings: the first roll
 to go clean when it lands. S's laid count per roll (probe/slots.mts, boxy/slots-dypx.txt): STOPPED by the lead's stop at 4 of 16 rolls, NO counts line: n13 signature/g laid 10 (seed 1 Normal and Easy), 8 (seed 2 both) (4 SLOTS lines).
2 THE dyPx PASS (ff839793e): every 3-1 brick drop sized in pixels declares dyPx, never dy and dyPx: 21 places (w3Puff31's two shelves,
 the combine's two shaft-drops w3.ts:444/:446, the nine signature bricks' drops and the lip's hop up); level [0, 0] gaps keep dy (0 is
 tempo-free). Each brick's stale 'the roll's tempo scales dy' note rewritten. NOT converted (shared World 3 sections, every W3 stage's
 roll would move: the lead's call): w3-drops w3.ts:148-149, w3-shelf-hops :324-326, w3-still-dark :354 (3-1's teach), all dy.
 TOYS on the pass tree (worktree = ff839793e + the toy edits): w3Sig31t (box t's) `# pass 5 # fail 0` (was 3/2 red on R-165.612):
 puff drop built 252/101 seed 1, 259/110 seed 2 (asked 240-260/100-120; seed 1 built 334 before), thorn 188/167, 197/178.
 NOT RUN (killed by the stop before they finished, no counts): w3Sig31v, w3Sig31w, w3Puff31, and box s's w3Sig31 after its fix.
3 THE LEAD'S ADDENDUM (4): (a) w3Puff31.test's PLANT now drops EVERY section in the pool that lays a spore zone (read from the pool,
 not a list: W3_31_PUFF, the combine's, the signature puff's); ':78 rim y undefined' (box q's file) TRACED: box q's own trace (boxq/REPORT.md:10 on t-kit-w3a-late): the shelf drop BUILT 330 px (tempo-scaled, R-165.612), past the test's 300 px rim window, so no rim was found; with dyPx the drop lays 230-250: NOT RUN on the pass tree (the stop). (b) w3Sig31.test (box s's):
 box t's measure ported (each piece's built width inside its declared band, Easy's pad, 2 px) and its plant made box w's (with them S
 holds both; without them neither is laid and S goes short): 'no g section in the pool' can never show with nine bricks in the pool.
 Before the fix, on the pass tree: `# pass 1 # fail 3` (boxy/toy-w3Sig31.txt: pool-drop '4 runs of 3' x2, the plant's wording). (c)
 w3Sig31t's puff-lit on Normal 2: GREEN on the pass tree (test 5 ok, seeds 1-2 x both: a clocked light inside shelf b's patch); the
 earlier miss is NOT reproduced, so its cause is NOT traced to a dark.ts line (the lay moved with every drop exact).
 The toy edits for v and w: their shape checks and w's up() read `place.dy` only; with dyPx they compared nothing, so each reads
 'dy, or its dyPx twin' (same intent; w's up() takes a dyPx rise exactly, x1, a dy one x1.5 as before: tighter, not looser).
4 THE PRIORITY ITEM (d6ae2cca2): darkHarness.ts darkKit freezes graphs too (none, as on dcccd1641) behind toyGuard (a frozen pool that
 carries a graph throws 'dark toy: the frozen pool carries a graph it was never built to fill (w3-31-arc)', never a hang).
 darkHarness.test's new test, run first (boxy/darkHarness-guard.txt): `# tests 1 # pass 1 # fail 0`; `DARKTOY counts: toy roll 1 normal
 built in 10.0 s, 202 platforms` (the engine tip's 202); PLANT (kitLib31's graph kept) refused by name. NOT RUN: the file's first test
 (toy == the real draft: on the kit head the real draft is a new stage, so it is red by design; R-165.615 behind it).
5 darkBots + dark.test: HELD, the lead's order (TAIL-DARKSLOW's late note): their file loads build the REAL row, which refuses every
 roll, so the seed walk retries 24 times. probe/realbuild.mts (one real-row build the game's way, timed, with its seed tries) is committed and NOT RUN (it was queued after slots; the stop).
6 No new engine hash in this box: (a) thorn beds, R-165.609, .617, .615 NOT merged.
STOPPED FOR THE NIGHT (the lead's order: the week's usage at 80%): every roll and test killed; nothing running.
THE WIP COMMIT (named 'WIP, NOT RUN'): the four toy edits of (4a), (4b) and the v/w field reads; complete, but unrun.
NEXT, in order: 1. run the WIP toys, one file at a time: w3Sig31v, w3Sig31w, w3Puff31 (its plant and :78 on the pass tree), box s's
 w3Sig31 (after its fix); each red traced with its file:line. 2. alone on the CPUs: slots.mts (S laid per roll, 16 rolls), puffz.mts
 (LIT per zone), R1 on the pass tree (16 rolls, full counts), realbuild.mts (one real-row build, seconds + tries). 3. each LANDED
 hash the lead sends: merge BY HASH, tsc, generality, R1 (16 rolls, full counts); with (a): 'hurt: true' on w3-31-thorn-gaps' gaps + test
 in the SAME commit. 3. after R-165.609: seed 3 should be clean both settings: then darkBots, then dark.test (one at a time, 90 min).
POLISH CHECK: NO stills (rule 29: no roll is clean; nothing judged on screen).
LEARNED: (1) moving a data field (dy -> dyPx) breaks every test that reads the old field by name: grep `place.dy` before the move and
 read both fields in the same commit (3 toy checks here would have compared nothing). (2) a frozen toy must freeze EVERY manifest field
 its source kit can add (graphs here), behind a guard that fails by name: a hang is the worst way for a test to fail. (3) a new probe
 that counts LIT per roll hides one zone behind another: count per owning section (probe/puffz.mts).
PROPOSED RULE CHANGE (level.md, for the lead): 'a toy or harness built from a real kit freezes the whole manifest or guards each field
 it does not freeze, with a plant' (darkHarness's hang cost two boxes and a tail).
LESSONS APPLIED: D15 (each fix with its plant), D151/D168 (whole toy files re-run), D153 (every result with its counts line; NOT RUN
 named), D40 (no thorn work before (a)), D171 (no bots: no clean roll), level.md 22 (no rule or bar changed: measures and plants fixed
 to read what the data now says), 26, 27 (drops read from the built platforms), 29.

## EXACT NEXT STEP (box x, KIT-W3a-x; written 7:34 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 3af4c9866 (this note; pushed, ls-remote = HEAD). 3af4c9866 = the merge of t-kit-w3a-sig2
2ddefae5a BY HASH (not its tip 3f400e120); its message names the trailer error (2ddefae5a's Claude-Session is ENG-TIME's). tsc exit 0
(boxx/tsc.txt, boxx/tsc2.txt after the probe edits); generalitycheck 26 literals, 26 known, PASS (boxx/generality.txt).
1 R1 ON THE SIG2 MERGE (boxx/r1n-sig2.txt, the OLD comparator): `R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS
 ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat`. FAMILIES: FLAGS 16/16; '#soft laid hurt' 16/16 (R-165.609);
 signature pool short 14/16 (R-165.615; 16/16 before sig2: v's bricks fill 2 rolls without the clock); S content 'g' laid climb 4/16,
 untyped/bounce/floating mixes 2/16 x5. S's LAID count per roll (probe/slots.mts): NOT RUN in this box.
2 n9 TRACED (probe/n9.mts, boxx/n9.txt: 15 per-roll lines, NO counts line: the 10-min cap cut Easy 8): NOT a dropped tempo digit. In
 'Pb1<' the '1' is the MOVE digit (NODES.md :304-308; tempo is the '<', kept). The engine writes no move digit on a bounce with no
 double, by design: pipeline.ts:1114 `const move = dbl ? '2' : content === 'b' ? undefined : '1';` (doc :1098-1100, NODES.md
 examples 'Tb', 'F[..|Pb]'). The ask IS served: askServes (pipeline.ts:1082) admits only no-double sections for move '1', and every
 n9 section laid is a no-double bounce (w3-cap-steps / w3-cap-down, 15/15). The miss was the KIT PROBE's comparator (r1n.mts `same`):
 FIXED there (moveOf: a bounce with no digit reads as '1') with 7 plants checked at start ('Pb1<' vs 'Pb2<' and 'Pg1<' vs 'Pg<' still
 miss). Offline recount on the recorded laid strings (probe/recount.mts, boxx/recount.txt): `RECOUNT COUNTS: 16 recorded rolls;
 16/16 lay every asked beat with the fixed comparator`. No engine change, no ask change (writing 'Pb<' in ARC_31 would LOOSEN the ask).
3 EASY'S SECOND FLAG TRACED (probe/flag2.mts, boxx/flag2.txt, easy 1-2): the SAME kind as Normal's, `flags: none before the hard
 node n11 ... (within 2400 px)` (tower.ts:1510 towerFlagBreaches), counted twice on Easy: (i) NORMAL's error folded into Easy
 (pipeline.ts:5017, by design: 'Easy carries every error Normal has'; same px as Normal's on all 8 seeds in r1n-sig2.txt) and (ii) EASY's
 OWN judgement of its own lay (judged pipeline.ts:4822-4824, pushed at :4700 by rollErrors at :4925); easy 1: own 12720 px vs Normal's
 12417. easy 2: only Normal's (its own flagMiss []). ENGINE, the n11 family = R-165.617; not a kit fault and not a new kind.
4 No engine landing hash arrived in this box: (a) thorn beds, R-165.615, .617, .609, .612 all NOT merged here.
NEXT, in order: 1. re-roll R1 with the FIXED probe on 3af4c9866's head (SEEDS=1..8, ALONE on the CPUs: two rolls at once ran 10 min and
 cut n9.mts), full counts + family table; then probe/slots.mts for S's laid count per roll. 2. merge KIT-W3a-w's hash when the lead sends
 it (BY HASH; tsc; generalitycheck), re-roll. 3. each LANDED engine hash the lead sends: merge BY HASH, re-roll R1 (16 rolls, full counts);
 with (a): 'hurt: true' on w3-31-thorn-gaps' gaps in the SAME commit + a test that they are hurt places. 4. late counts (box t/u) from
 t-kit-w3a-late: it did NOT exist at START (git fetch: couldn't find remote ref); at 7:34 PM ET ls-remote shows it at 429927af1
 (NOT read in this box). t-kit-w3a-sig2's tip is now 84d005d2f (KIT-W3a-w's, not merged: wait for the lead's hash).
POLISH CHECK: NO stills: every roll still refuses on engine families (rule 29); nothing to shoot. Nothing judged on screen.
LEARNED: (1) read the GRAMMAR before calling a token 'dropped': the '1' in 'Pb1<' is the move digit, and the engine's spelling of a
 no-double bounce is 'Pb' (pipeline.ts:1114). A comparator that checks asks against laid tokens must know the writer's spelling, and it
 needs plants for both directions (a real '2' still misses). (2) never run two 16-roll probes at once on this container: each took
 about 10 minutes and the cap cut one (n9.mts lost Easy 8 and its counts line). (3) Easy's flag count is Normal's + its own by design
 (pipeline.ts:5017 + :4925): read Easy's flag count as 'Normal's miss' + 'Easy's own', never as a second kind.
PROPOSED RULE CHANGE (level.md, for the lead): R1's 'every beat PROVEN' tool compares the ask with the laid token through ONE comparator
 that reads the engine's spelling (an engine helper in nodeCode.ts, e.g. tokenServes(asked, laid), with plants), not each probe's own.
LESSONS APPLIED: D15 (plants prove the comparator), D19 (buildStage), D40 (no thorn work before (a) lands), D151 (no list rebuilt),
 D153 (every result carries its counts line; n9's missing one named), D171 (no bots: no clean roll), level.md 22 (no rule, ask or engine
 test changed), 27 (n9 read from the built sections), 29.

## EXACT NEXT STEP (box u, KIT-W3a-u; written 7:13 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 258f2b93c (this note; pushed, ls-remote = HEAD). b4476d144 = the merge of t-eng-w3 4c7712a9d (R-165.601 + .597) BY HASH, made and pushed at 6:49 PM ET by
KIT-W3a-t past its line (the lead's 6:50 PM message saying so reached me at 7:02 PM); my own merge e8ee1bae2 was tree-identical (git diff 0 lines), so my
commits sit on b4476d144. tsc exit 0 (boxu/tsc.txt); generalitycheck PASS (26 literals, 26 known).
1 DARK SET on b4476d144's src: darkHarness 0 pass / 1 fail (boxu/darkHarness-b4476.txt): darkHarness.test.ts:31's real-draft roll
 throws at pipeline.ts:4957 'no seed of 24 builds cleanly' (n13 signature pool short = R-165.615, ENGINE; not a pin, not my test).
 dark.test + darkBots RUNNING at the line in the main checkout (tracked). Their counts and the trace of
 each red (its assert, its expected value: fixture pin, the draft, or a real fault) go to the lead and to t-kit-w3a-late ONLY.
2 DARK COVERAGE, a kit test with its plant: src/game/gen2/worlds/w3Dark31.test.ts (real row, buildStage, seeds 1-8 x both): ONE dark
 zone; the descent (MOUTH 600 px under the top piece, box l's measure, down to the last landing above the grotto floor) 100% in its y
 band, every piece there inside its x band; the floor = the shrine's lit pocket (3-1.md :32), not counted. On b4476d144's src (0f8fd82c4):
 `# tests 2 # pass 2 # fail 0`, `DARK31 counts: 16/16 rolls on the bar`, `DARK31 PLANT counts: 4/4 caught` (shaft w/o darkEnds: 2 zones,
 95%) (boxu/w3Dark31.txt). Re-run on the glow merge: RUNNING at the line (boxu/w3Dark31-glow.txt; late counts to t-kit-w3a-late).
3 R3 WORDS: playerText + teachTips `# tests 84 # pass 84 # fail 0` (boxu/words.txt). Every approved line of lines-3-1.md (t-story
 3557af5c :15-24) checked in src by grep -F of its text: 9/10 in the data word for word (.still, .drop as moved 11-28, .puff, .dot.sky,
 .mission, .page, .clue, glowworms .tip and .lore); 3-1.way the KNOWN GAP (waits on a stage-1 slot in wayside.ts). THE LEAD RULED:
 the keeper's RETIRE rows (dotLinesData.ts:186 float.dark, :187 hint.3-1.open, :188 hint.3-1.spores, dotTips.ts:38) RETIRE AT SHIP.
4 R4 ART: probe/art31.mts (boxu/art31.txt): the real row lays solid/branch x696, solid/log x28, solid/moss_stone x72, bouncy/moss_stone
 x16 (seeds 1-2 x both). W3 kit rows (w3.ts:13, w3.webp): w3#branch 0.61 Pokey, w3#bank 1.5, w3#mossStrip 0.52 (tiled: no verdict),
 w3#boulder and w3#stump 0.82 (in scale); w3#perch 4.11 OUT (not seen laid by style). Scale gate inventory.test `# tests 10 # pass 10
 # fail 0`, `out of scale: 228 rows (W1 file 50); Pokey 89.1 units`. NOT CHECKED: the glowworm / cap / puff props by row; thorn/moss
 beds wait on 604 (a)/(b).
5 READY-31.md (reference/qa-reports/KIT-W3a/READY-31.md): R1-R7 rows; 3-1 NOT READY (R1 waits on R-165.615, .609, .617, .612; R2 on
 604 (a)/(b); R5-R6 on R1). R1 re-rolled on the glow merge (6 below).
6 THE GLOW MARKER (the lead's order): 68bd86b2 merged BY HASH in a worktree -> 331ecdabf (tsc 0, generality PASS), then my docs + test
 -> 659de76f8 = t-kit-w3a. R1 on 331ecdabf (probe/r1n.mts SEEDS=1..8; boxu/r1n-glow.txt): `R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something else, 0 threw; 0/16 lay every asked beat`; FAMILIES: signature pool short 16/16 (R-165.615), FLAGS 16/16, '#soft laid hurt' on T 16/16 (R-165.609), S content 'g' laid untyped/climb/bounce/floating 2/16 each (the swell's extra slots); beats 13/14 every roll (n9 'Pb1<' laid 'Pb<', 'Pb_<' on 7, 'Pb^<' on 8: the tempo digit dropped). FLAGS by roll: Normal 1 each, every printed one 'none before the hard node n11 (within 2400 px)' = the n11 residue (R-165.617); Easy 2 on 6 of 8 rolls: the SECOND Easy flag's kind NOT traced in box u.
 (a) thorn beds: no landed hash arrived in the box.
NEXT, in order (the lead's 7:13 PM ET order, received at the line, comes FIRST): 0a. MERGE t-kit-w3a-sig2 2ddefae5a25a932d77b10f0d5be0fd87fc411e1d
 BY HASH, that hash, not the branch tip (at 7:15 PM the tip was 3f400e120) (KIT-W3a-v's three signature bricks: fungus-steps, root-gap,
 spray-drop); the merge message adds the correct trailer line (its commit names ENG-TIME's session by mistake: say so). 0b. TRACE n9:
 every roll lays 'Pb1<' as 'Pb<' (boxu/r1n-glow.txt: 16/16, 'Pb_<' on 7, 'Pb^<' on 8): the file:line where the laid code string drops
 the tempo digit; kit brick or engine (an R1 'every beat PROVEN' failure). 0c. R1 after the merge (probe/r1n.mts SEEDS=1..8, full
 counts, family table) and S's LAID count per roll (probe/slots.mts). Two more signature bricks come from the K2 lane for seed 6.
 1. read t-kit-w3a-late (box t's and box u's late counts: dark.test, darkBots, w3Dark31 on the glow merge); trace
 each red (assert + expected value). 1b. R1's SECOND Easy flag (Easy 2 on 6 of 8 rolls): its kind from boxu/r1n-glow.txt, engine or kit. 2. when the lead sends (a)'s landed hash: merge BY HASH;
 add `hurt: true` to w3-31-thorn-gaps' gaps in the SAME commit with a test that they are hurt places; re-roll R1 (probe/r1n.mts,
 SEEDS=1..8, full counts) and send the table; re-run w3Dark31 on it. 3. the props' inventory rows (R4's open part).
POLISH CHECK: NO stills: every roll still refuses (engine families), nothing accepted to shoot (rule 29). Nothing judged.
LEARNED: (1) re-read `git ls-remote` of the branch right before a merge, not only at START: box t pushed the same merge a minute
 before mine; a tree-identical diff (0 lines) made it a rebase, not a fight. (2b) run long gates in a worktree: the glow merge and R1 ran
 there while the dark set kept its own tree. (2) R3 is a count of LINES, not test totals: playerText green held while 3 retired
 rows still sit in the data (grep -F every approved line, and every RETIRE row, by its text).
LESSONS APPLIED: D15 (the plant proves the measure), D19 (buildStage: the game's lay), D40 (no thorn work before (a) lands), D151 (no
 list rebuilt), D153 (every result here carries its counts line), D171 (bots: R6 cites ENG-DARKW's x40 on 4c7712a9d; my own x40 waits on
 a clean roll), level.md 22 (no rule or test changed), 23, 29.
METHOD UPDATE (two-hour-level.md §3 R3, for the lead): R3's tool = playerText + teachTips AND a grep -F of every approved and every
 RETIRE row of the lines file in src (the test held the new lines, not the old ones' removal).

## EXACT NEXT STEP (box t, KIT-W3a-t; written 6:45 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after c21d2c287 (this note; pushed, ls-remote = HEAD). Commits: 0288a6496 merge t-eng-w3 9c01b3cc BY HASH (tsc 0, boxt/tsc.txt);
05533834a my two SIGNATURE bricks + toy + the combine's span back to [0, 0.7]; c21d2c287 merge t-kit-w3a-puff 0ba7ae97 BY HASH (clean).
1 (9c01b3cc's dark counts, on 0288a6496): dark.test + darkHarness and darkBots IN FLIGHT at the line (27 min: 4 runs on 4 CPUs);
 their counts and the trace of box m's 13 darkBots reds go to the lead and to t-kit-w3a-late ONLY (dispatch-packet.md, the lead's branch).
2 SIGNATURE (the lead's split; each its own file, ONE pool line: w3.ts W3_31_GROUND `...W3_31_SIG_THORN, ...W3_31_SIG_PUFF`):
 - w3Sig31Thorn.ts 'w3-31-sig-thorn-drop': a JUMP DOWN over the thorn shelf's gap (88-96, dy 180-200: a walk-off from the lip lands
   in the gap, 3-1.md :8), then a soft walk-off (160-180). Gap PLAIN until R-165.604 (a) (D40, as X's and C's). Declared widest 896.
 - w3Sig31PuffLit.ts 'w3-31-sig-puff-drop': the BIG drop first (240-260 > SPORE_BOX 220: the rim above the cloud) onto a wide puff shelf
   b (spore zone span [0, 0.7], 3-1's PUFF clock), then a soft step (100-120) off its clear far end. Declared widest 844.
 - both moss_stone (inventory w3.json 'landing/platforms solid moss_stone', 0.48 Pokey of 89.1 px), darkEnds 'glow', pieces 200 px+.
 - TOY w3Sig31t.test.ts on 05533834a (boxt/toy3.txt): 3 pass / 2 fail. GREEN: S holds both, no refusal names either, both fall;
   widths <= 1026; PLANT (both dropped: S short 13 -> 15 Normal, 26 -> 30 Easy). RED, both seed 1 only, both R-165.612 (pipeline.ts
   :1430 `dy *= T.rise`): the puff drop BUILT 334 (declared 240-260; past TOWER.see 300), and on exactly those rolls its landing takes
   no clocked light; seed 2 builds it 245 and is LIT both settings (clocked 788 / 359 inside the patch). Thorn drop built 259/222
   (seed 1) and 192/172 (seed 2). Nothing loosened (law 22): they re-roll when dyPx lands.
 - my toy's measure was red 3/4 first (toy.txt, toy2.txt): my two bricks chain storey after storey into overlapping stepping-down runs;
   fixed by matching each piece to its declared width band (Easy's pad on Easy only) and re-run (D15). The plant's wording fixed too:
   'no g section in the pool' never shows on this row (the pool keeps a ground signature: '(1 in the pool, 1 laid)'), so it counts slots.
 - combine span [0, 0.7] (the lead's correction): puffc (boxt/puffc-span07.txt, 05533834a's tree) prints 15/16, but its LIT reads ANY
   spore zone and my puff brick adds one (D15: the tool, named). Read per zone (C's is the first, y 5290-5724): C's own landing LIT
   10/16 (Easy 7/8: not 2; Normal 2/8: 2, 7); NOT LIT Normal 1, 3, 4, 5, 6, 8 and Easy 2, named :1430's (R-165.612, the lead's
   ruling; box r: Normal 1's c->d built 328 vs 230-250). C@puff errs 0/16. puffc wants a per-zone count (Suggestions).
3 THE SIGNATURE'S SWELL (PUSHBACK ACCEPTED: no row length): StageRow has no length (stageTable.ts:17-31); the budget is stageTime.ts:94
 targetSeconds = 153 s, every node count 1 (round(153/60) < 14 nodes); S LAYS 10 (boxt/slots-before.txt, seed 1 Normal): the clock,
 pipeline.ts:5186 short -> grow -> growPlan :5261-5277 gives every new section to the last working node. The lead's new engine box
 fixes the time model (the glow stops). slots.mts not re-run on c21d2c287 (S laid with all four bricks: next).
R1 on 05533834a (boxt/r1n-t.txt): 16 rolls: 0 clean, 0 flags-only, 16 refused-other, 0 threw. Families: signature pool short 16 (x141
 short slots: the swell); #soft laid hurt 16 (engine, R-165.609); FLAGS 15 (engine); content 'g' laid untyped/climb/bounce/floating 2
 each (S node only, the swell's extra slots); '#dark@puff' 0 (box r's W 2/16 gone).
MERGE c21d2c287: tsc 0 (boxt/tsc-puffmerge.txt). w3Sig31t + w3Sig31 + w3Puff31 + w3Row31 IN FLIGHT (late counts). EXPECT s's plant
 (w3Sig31.test.ts) RED: it drops only s's two and asks 'no g section in the pool', but my two now fill S (s's file: widen to all four).
NEXT, in order: 1. read t-kit-w3a-late (the late counts); merge t-eng-w3 4c7712a9d645412f1efd024a5d2e82dc6592b7a8 (R-165.601 + .597,
 LANDED, contains 9c01b3cc) BY HASH; tsc; dark.test + darkBots on it: traced counts to the lead (each red: its assert + expected value). 2. the time-model fix's hash (the lead): merge BY HASH; probe/slots.mts (S laid per roll) + R1 + both toys.
 3. dyPx (R-165.612): declare drops as dyPx; puffc + both toys (easy 2 / seed 1 lit is the bar). 4. hurt on X's, C's and sig-thorn's gaps
 in the commit that merges 604 (a). 5. stills once a roll builds (rule 29).
PUSHBACK: the length ruling (row length for S's swell): disproved with the code (above); the lead ACCEPTED it (its message queued 6:23 PM ET, by `date -d`).
SUGGESTIONS (ready packets, outside my walls): (a) probe/puffc.mts LIT per zone (the combine's own zone, by its section's span), not
 any zone: a stage with two puff bricks reads lit when C is not. (b) s's w3Sig31.test.ts plant: drop all four signature bricks.
 (c) w3Tower's width gate (w3Tower.test.ts:23/63) to read 3-1's ground and signature bricks too (all hand-counted today).
METHOD UPDATE (level.md, for the lead): before sizing a slot-short brick, read the node's LAID count vs its `count` (probe/slots.mts).
TURNOVER: this section is KIT-W3a's turnover (as boxes n-r).
POLISH CHECK: NO stills: every roll still refuses (S swell, #soft, FLAGS: engine), no accepted lay to shoot (rule 29). Nothing judged.
LEARNED: (1) a node's slot count is what it LAID, not its `count`: the clock grows the last working node (pipeline.ts:5261), so a
 slot-short line can be a length fault, not a brick shortage; (2) a toy's 'one run of N stepping-down pieces' breaks when two measured
 bricks chain storey after storey: match each piece to its declared band (D15: test the measuring tool first).
LESSONS APPLIED: D15, D19 (the toy builds through buildGen2Stage, the game's lay), D40 (plain gaps until 604 (a)), D57 (queue read at
 each push), D59, level.md 22/26 (no engine line; the swell and dy both ENGINE), 23, 27. D151/D153/D171: not in reference/LESSONS.md or
 CONTINUOUS-IMPROVEMENT.md (grep), so not applied by name.

## EXACT NEXT STEP (box r, KIT-W3a-r; written 6:09 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after ff5cb4b27 (ruling (b) + this note). Nothing merged (q not ready: no hash sent). Signature bricks NOT started
(cut for the box: scope, not checks). tsc 0 (boxr/tsc.txt; the first try's TS2688 was npm ci failing ERESOLVE: use --legacy-peer-deps).
PUFF CHECK at span [0, 0.9] (probe/puffc.mts, boxr/puffc-span09.txt): 15/16 LIT; easy 2 NOT LIT (spore 978-1187@5667, no clocked light),
C's @puff errs 0 in 16/16. So the new w3Row31 test 6 (seeds 1-2 x both) is RED on easy 2: MINE (the patch misses that landing), committed
as written, NOT RUN in the box, never to be loosened (law 22): fix the brick (wider d, below), not the test.
(b) BUILT (w3.ts w3ShaftDrops31): its OWN spore zone on the last bank d (`zones: [{ kind: 'spore', on: 'd', span: SHAFT_PUFF_SPAN_31 }]`,
 span [0, 0.9] from d's near end; pipeline.ts:3074 flips it on a leftward storey); d's drop 180-200 -> 230-250 (the cloud's box rises 220,
 zones.ts:342 SPORE_BOX, so c's rim stands above it); exitDy 360 -> 410. Widths unchanged (1020 declared, bar 1026).
 FIND: the REAL drops are NOT the declared dy: seed 1 Normal a@4849, b,c@5069, d@5397 (a->b 220, c->d 328, not 160-180 / 230-250): the
 lay scales a brick's dy by tempo (pipeline.ts:1430 `dy *= T.rise`; the lead's message, read late at the line: I missed my queue at
 the push, D57). c->d builds at 328, PAST the 300 px sight (TOWER.see): NAMED; it re-rolls when the engine's unscaled dyPx band lands. At span [0, 0.7] the Normal landing (x 430, 159 px into d = 0.84)
 missed the patch (456-589) and took a glowworm, not the puff (Easy lit: 233 in 149-316). So [0, 0.9]: the clear far end is only 10%
 (19 px): ROUGH. AND span 0.9 is sized to the SCALED landing: that codes around pipeline.ts:1430 (rule 26). RETRACTED: the wider-d fix.
 The next box puts the span back to [0, 0.7] (the design's landing, as q's), measures puffc at 0.7, and names every unlit roll as the
 :1430 scale's until dyPx lands (test 6 stays as written, red on those rolls, never loosened).
R1 AFTER (b) at span [0, 0.7] (boxr/r1n-b.txt): 16 rolls: 0 clean, 0 flags-only, 16 refused-other, 0 threw. FAMILIES: signature pool short g
 16; FLAGS 16 (was 15: engine, ENG-FLAG; the moved drop); #soft laid hurt 16 (engine, R-165.609); #dark@puff 'no section in the pool lays
 @puff' 16 -> 0 (the pool check, nodeAsks.ts:244, is pool-wide, so W's goes too); NEW 2/16 '#dark@puff: no spore zone in its span (laid
 dark)' on "Wf#_>" (W's own lay: q's shelf fills it on merge). C's @puff lines: 0. content 'g' laid untyped/climb/bounce 2 each, S node only.
NEXT, in order: 0. MERGE 9c01b3ccdee09b9f72f49bb06982badb0133882c (t-eng-w3: R-165.603 + the dark words 47b7953e) BY HASH; re-run dark.test
 and darkBots on the merge; trace each of box n's 13 darkBots reds left through the test's own assert and expected value; counts to the lead.
 1. span back to [0, 0.7]; puffc.mts; w3Row31.test; R1 again; PLANT: drop the zone ->
 C's '#dark@puff' line + no clocked light (red), restore by the inverse edit. 2. SIGNATURE split set by the lead: q builds w3-31-sig-curtain-drop and
 w3-31-sig-pool-drop; I build the drop past the thorn shelves and the drop lit by a puff (3-1.md :32), drops declared as the design asks, each toy + plant + R1. 3. merge t-kit-w3a-puff by hash when sent. 4. the dy finding to the lead.
POLISH CHECK: NO stills: every roll still refuses (S pool short 16/16), no accepted lay to shoot (rule 29). The 10% clear end is rough.
LEARNED: a brick's declared dy is not the drop the tower lays (pipeline.ts:1430): read the built platforms, but size to the design, never
 to the scale (rule 26). Read the queue at EVERY push (D57): the answer was there 15 min before I guessed around it.
LESSONS APPLIED: D15 (plant waits, named), D40, D59 (runs named UNRUN), level.md 22 (no engine line), 23 (real row).

## EXACT NEXT STEP (box p, KIT-W3a-p; written 5:46 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a 0d5478dfe (pushed; ls-remote = HEAD). Commits: b85cd8165 ruling (1), 0d5478dfe ruling (2) beat 10. Nothing merged (no
landed hash sent; t-kit-w3a-puff not merged: not yet ready). No run left in the background (D59). Beat 12's brick NOT started (cut for the box).
(1) DONE b85cd8165: w3ThornGaps31's gaps PLAIN (`hurt` dropped; the comment says it returns in the commit that merges 604 (a), with a test).
 w3Row31 4/0 (boxp/w3Row31-plain.txt). R1 16 rolls: 0 clean, 16 refused-other, 0 threw; pool short TEST 0 (boxp/r1n-a-plain.txt).
(2) DONE 0d5478dfe: beat 10 'Cg1>' w3ShaftDrops31 'w3-31-shaft-drops': 4 moss_stone banks stepping DOWN: walk-off 160-180, plain level jump
 88-96 (hurt with 604 (a)), walk-off 180-200; landings 180+; declared 752+124+3x48 = 1020 (bar 1026, a HAND count: w3Tower's width gate
 reads W3_DOWN_TOWER only, w3Tower.test.ts:23/63, not W3_31_GROUND). jobs ['combine'], cap 1, feel 3-1 own, darkEnds a..d 'glow'.
 TOY w3Row31 test 5 (X node = w3-31-thorn-gaps, C node = w3-31-shaft-drops, neither short; seeds 1-2 x both): 1/0, file 5/0. PLANT (dropped
 from W3_31_GROUND): 0/1 'pool short at slot 11 (n11 combine ...)' (boxp/plant-c-dropped.txt). w3Tower 13/0, tsc 0, generality PASS.
R1 AFTER (2), real row, 16 rolls (boxp/r1n-c.txt): 0 clean, 0 flags-only, 16 refused-other, 0 threw; families: signature pool short g 16;
 #soft laid hurt 16 (engine, R-165.609); #dark@puff no section 16 (W and C: box q's); FLAGS 15 (engine); content 'g' laid
 climb/bounce/floating/untyped 2 each, ALL on the S node now. GONE: combine pool short 16->0, V14 'g' deal 6->0, V11 'b' 4->0. The new
 brick is named in 0 refusals.
FOR THE LEAD (two calls before beat 12 and the puff merge):
 (a) S 'Sg1_<' holds FOUR slots every roll (slots 13-16; pipeline.ts:738-749's chunk count by share) and asks falling (exitDyOf > 0,
     pipeline.ts:2571). A cap-1 brick fills 1 of 4. Build it as one 300-400 px drop with no cap (4 copies = 3-1.md :31's "winding drop of
     4 shelves", but one brick 4x), or as 4-shelf brick + 3 more different falling ground bricks? Rule 10-30 says pieces, not repeats.
 (b) C is 'g' every slot (R-165.541, pipeline.ts:752): a puff shelf of content 'f' cannot fill C's @puff. C's @puff needs a GROUND
     section with a spore zone: box q's shelf as 'g', or q's zone on w3-31-shaft-drops (q's lane, so I have not done it).
NEXT, in order: 1. the lead's (a)/(b). 2. beat 12's brick, toy+plant, R1. 3. merge t-kit-w3a-puff by hash when sent. 4. hurt on X's and C's gaps
 in the commit that merges 604 (a). 5. extend w3Tower's width gate to W3_31_GROUND (a check, not a rule change). 6. stills of each brick.
POLISH CHECK: NO stills: every roll still refuses (S pool short 16/16), so no accepted lay to shoot (rule 29). Nothing judged on a screen.
LEARNED: a plant restored with `git checkout <file>` wipes the uncommitted brick too (it did; re-added the same text and re-proved 5/0):
 restore a plant with the inverse edit, never checkout. A node's slot count comes from its share, not its letter: read the slot numbers in
 the pool-short lines before sizing a brick's cap.
LESSONS APPLIED: D15 (plant both ways), D40 (plain gaps before 604 (a)), D59, level.md 22 (no pipeline line), 23 (real row).

## EXACT NEXT STEP (box o, KIT-W3a-o; written 5:21 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 4cbbaea91 (beat 4's brick + boxo/ evidence + this note). Nothing merged (no landed hash sent). No run left
in the background (D59). DONE 1 of 4 bricks; (B), beat 10's, beat 12's NOT started (cut for the box, scope not checks).
(A1) BUILT, w3.ts w3ThornGaps31 'w3-31-thorn-gaps' (beat 4 'Xg1>', 3-1.md :26): 3 moss_stone banks level, 2 plain-jump gaps 88-96 / 96-104 px,
 each `hurt: true` (the lead's ruling); jobs ['test'], content ground, cap 1, feel ['3-1'] own; darkEnds a..c 'glow'; flag on a (before the
 gaps), petal on b. Declared 860 px widths+gaps, 956 with Easy's 2 pads (bar 1026). Joins 3-1's pool ONLY: kitLib31 sections
 [...M.sections, ...W3_31_GROUND], so no other kit's roll moves. tsc 0.
R1 ON THE REAL ROW, committed form (hurt): 16 rolls: 0 clean, 0 flags-only, 0 refused-other, 16 THREW, all one line: pipeline.ts:3006 "section
 w3-31-thorn-gaps lays a hurt place and the world's manifest has no hurtFloor row" (boxo/r1n-a-hurt.txt). So X takes the brick in 16/16,
 and NO roll reaches the other families until R-165.604 (a) gives World 3 its hurtFloor. PUSHBACK for the lead: keep `hurt` (rolls throw
 until (a) lands; the lead's ruling, as built), or lay plain gaps now and flip them in the commit that merges (a)'s hash.
RED IT CAUSES (named): w3Row31.test.ts was 4/0 on 797fbc25e (box n); now 2 pass / 2 fail: test 3 (the design string as the plan) and
 test 4 (the teach node) both throw the same :3006 line (boxo/w3Row31-test.txt). Mine, from the ruled `hurt`; no test touched (law 22).
SCRATCH (not committed; the same brick, gaps plain): 16 rolls: 0 clean, 16 refused-other, 0 threw (boxo/r1n-a-plain-SCRATCH.txt). Families:
 pool short n# TEST 0 (was 16); combine 16; signature 16 (now "no g section LEFT (# in the pool, # laid already)": cap 1, X takes it);
 FLAGS 16 (was 15); #soft laid hurt 16; #dark@puff no section 16; V14 'g' deal 6 (was 12); V11 'b' 4 (was 8); content g laid
 untyped 10, climb/floating/bounce mixes 2-4 each.
PLANT PROVEN (boxo/plant-a-dropped.txt): w3ThornGaps31 dropped from W3_31_GROUND -> 16 rolls: 0 threw, 16 refused, 'pool short
 (n# test: no g section in the pool)' 16/16 again (the base's red); restored -> 16/16 reach its hurt place. A trap: `jobs: []` is NOT a
 removal: 16/16 still threw (boxo/plant-a-nojob.txt). No suite test committed yet: a test of the real row cannot read the brick's lay while
 the roll throws at :3006 (it would have to assert the throw: an expected-fail, law 5). The toy test waits for the lead's answer above.
NEXT, in order: 1. the lead's answer (hurt now / plain now). 2. the toy test (w3Row31.test: the X node lays w3-31-thorn-gaps; its plant as above). 3. (B) the dark shelf with a spore zone (beats 6, 10:
 spore.ts sporeZoneOn, pipeline.ts:3074, w3.ts PUFF) 4. beat 10 'Cg1>' brick 5. beat 12 'Sg1_<' brick, each its toy+plant, R1 after each.
 6. a still of each brick upright and sideways (none yet: every roll throws or refuses, rule 29).
POLISH CHECK: no stills: the real row throws 16/16 on the committed form; nothing judged on a screen, nothing passed by label.
LEARNED: a `hurt` place in a world with no hurtFloor THROWS the whole roll (pipeline.ts:3006), not a red line: one brick hides every
 other family. A world's hurt floor lands before any brick lays a hurt place. jobs [] is not 'no job'.
 TOOL CHECK (the lead's ask, ENG-FLAG-b's find on probe/r1.mts:54 errs.slice(0, 4)): probe/r1n.mts counts EVERY error: the families
 (:37, `new Set(errs.map(fam))`) and the other-kinds (:36) read the whole list (gen2.errors + every levelCheck error, :30-31); the only
 slice of the list is the per-roll PRINT (:39, errs.slice(0, 5), display only). Its family key is cut to 110 chars (:24): two families
 sharing a 110-char prefix would merge (an undercount of kinds, never a hidden error). Box n's and box o's tables are full counts; r1.mts's
 (box m) are not to be trusted for families. A thrown roll counts no family at all (box o's committed form: 16/16 threw).
LESSONS APPLIED: D15 (the plant proven both ways), D19, D40 (no thorn patch before 604 (a)), D59, level.md rules 22 (no pipeline line), 23 (real row).

## EXACT NEXT STEP (box n, KIT-W3a-n; written 5:02 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after 797fbc25e (this note; game code = 797fbc25e) (pushed; ls-remote = HEAD). Commits: c9df31ba7 ruling (1), 797fbc25e ruling (3). Nothing merged in box n (no landed
hash was sent). No run left in the background at hand-over (D59).
(1) DONE, c9df31ba7: 3-1's REAL row carries 3-1.md's string. DRAFT_TABLE '3-1' (stageTable.ts) -> kit 'w3-31' = w3.ts kitLib31: ARC_31
 (3-1.md 98a419dd9 "THE NODE STRING", word for word: `A Tg1:#soft D_ Pf1<:#dark Xg1>:#dark R Dc1_ Wf1>:#dark@puff R Pb1< Cg1>:#dark@puff
 R Sg1_<:#dark E`) + BRIEF_31 (box m's probe brief: quiet, level, no forks, teaches still; deal read from the string). Registered in
 listed.ts KITS/WORLD + StageRow.kit. There is NO 2-9 row on t-kit-w3a, t-eng-w3 or main: the pattern followed is 2-5's (w2Arc25.ts
 kitLib25). The graph is 3-1's kit only, so 3-2/3-3 on 'w3' fit as before (types.ts:599). reference/design/3-1.md taken by hash as the
 test's source. w3Row31.test.ts tests 1-3: 3/0; PLANT (ARC_31 D_ -> X_) 1/2 (boxn/plant-row31.txt). tsc 0; generality PASS 26/26.
 NOTE: 3-1.md's string is NOT box m's probe string (S is g not f; dials :#soft :#dark @puff). Every roll now lays the 14 beats.
(3) DONE, 797fbc25e: the teach node. HOW SLOTS ARE SIZED: with `graphs.chunkSeconds` a working node holds a COUNT (pipeline.ts:738-749);
 without it, sections until its share of the clock is filled (pipeline.ts:2780-2787, `secs < want`). W3 had no chunkSeconds, so Tg1 asked
 2 slots (3, 4) of the one cap-1 brick. THE SHIPPED PATTERN: no shipped teach node holds two sections; their kits set chunkSeconds (World 2
 60, w2.ts:183, read by kitLib22/24/25; 1-6/1-7/1-9 60, w1Arc16.ts:474, w1Arc17.ts:403, w1Arc19.ts:414), so a teach node is ONE section, the
 one teach brick: 2-5 'one-stone' (w2Arc25.ts:245, jobs ['teach']), 1-6 'w1-16-first-liana' (w1Arc16.ts:360, jobs ['teach'], cap 1). FIX
 (kit data, no pipeline change, no second brick, no cap 2): kitLib31 graphs.chunkSeconds 60. Test 4 (teach node = ['w3-still-dark'], no
 teach pool-short, seeds 1-2 both): 4 pass / 0 fail (boxn/row31-teach-green.txt); PLANT (chunkSeconds dropped): 0 pass / 1 fail, "pool short at slot 3 (n2 teach: asks g: no g section in the pool)" (boxn/plant-teach31.txt).
R1 ON THE REAL ROW (probe/r1n.mts: real row only, reds counted FLAGS apart from others; its first line names the row):
 c9df31ba7 (string, no chunkSeconds), 16 rolls: 0 clean, 0 flags-only, 16 refused on OTHER, 0 threw, 0/16 every beat
 (boxn/r1n-real-row-c9df31ba7.txt). 797fbc25e (string + chunkSeconds), 16 rolls: 0 clean, 0 flags-only, 16 refused on OTHER, 0 threw,
 0/16 every beat (boxn/r1n-real-row-797fbc25e.txt). Families (rolls of 16): pool short g n# test 16, combine 16, signature 16 (n2 TEACH 0,
 was in every roll before (3)); #soft laid hurt 16; #dark@puff no section 16; FLAGS 15; V14 'g' deal 12; V-neighbour 'b' 8 / 'c' 6 / 'f' 2;
 content g laid climb/bounce/untyped 8 each. Flags are counted apart (ENG-FLAG's lane).
THE NEW REDS (the string asks what 3-1's pool lacks; boxn/pool-w3-31.txt lists the pool):
 (a) GROUND for test/combine/signature (raised pipeline.ts:2518, pushed :4694): X, C and S ask 'g'; in 3-1's pool the ONLY ground section is w3-still-dark (teach only). The tower
     bricks are climb (w3-root-down, w3-two-roots), bounce (w3-cap-down, w3-cap-steps), floating (w3-shelf-hops); W3_DOWN's three are
     untyped and jobless; the ground prowl rows are 3-2..3-9 by feel. -> 'pool short (n test / combine / signature: no g section)'. KIT
     WORK: new, DIFFERENT ground bricks for test, combine, signature (Matt 10-30: more pieces), each its own art and scale vs Pokey 89.1 px.
     THE LEAD'S CALL before any is built (which beats, how many, or the design's letters).
 (b) '#dark@puff: no section in the pool lays @puff' (W, C; raised nodeAsks.ts:244): (k). What landed lays it: the spore zone brick
     (spore.ts sporeZoneOn, laid from a section's SectionZone 'spore' at pipeline.ts:3074; t-eng-w3 5772463958 is in HEAD) and W3's
     registry reads @puff as a 'spore' zone (w3.ts:518 PUFF, :531). No brick in 3-1's pool has a spore zone. KIT OWES: a dark shelf brick
     with a puff (3-1.md beat 6 'Wf1>:#dark@puff' and beat 10 'Cg1>:#dark@puff'), its own art and scale.
 (c) '#soft: laid hurt' on T (raised nodeAsks.ts:247): (e) R-165.609, the SAME line: the falls it reads are typed at pipeline.ts:4387 on
     this head (`d.ends.kind === 'putback' ? 'soft' : ... : 'hurt'`), the lead's :4377 on another head. T's drop ends are not 'putback'.
 (d) 'V14: # g nodes for a deal of #' (nodeCode.ts:351) and "content 'g': # of # sections are climb/..." (nodeAsks.ts:186): downstream
     of (a): a ground node with no ground section left is loosened to another type (pipeline.ts:2500-2518), so the realised string's
     counts miss the deal; so do V11 'b'/'c'/'f' on two neighbouring content nodes (nodeCode.ts:343) and 'c' over its cap (:337).
     (k), the same bricks as (a).
NEXT, in order: A. the lead's rulings on (a)-(d). B. R1 again on the real row (probe/r1n.mts) after each. C. merge landed hashes (dark
 words 47b7953e, R-165.603, ENG-FLAG, 604 a/b, .597/.601) only when SENT, then darkBots' 13 (each assert + expected value first) and box
 m's packet steps 4-10. The other W3 tests (w3.test, dark.test, darkBots, w3Tower) roll this row too: NOT re-run in box n (UNRUN): their
 counts on the commit after 797fbc25e (this note; game code = 797fbc25e) are owed before anything is called GREEN.
POLISH CHECK: no stills (rule 29: R1 is red). Nothing judged on a screen, nothing passed by label.
PROPOSED RULE (level.md, under 23): 'A stage's own kit carries its design string AND the chunk count its shipped siblings use
 (graphs.chunkSeconds): without it a node fills by clock and a cap-1 teach brick runs short.' Evidence: box n's test 4 plant.
LEARNED: the real row with the design's string asks a different pool than the probe configs: probe rows (w3t-drops ground ALL jobs, cap 20)
 hid a missing ground brick for three beats. A probe's pool is never evidence for the kit's.
LESSONS APPLIED: D15 (each test proven by its plant), D19, D40 (no dark/thorn patch before 603/604), D59, D151/D153/D171 (as named in the
 packet), level.md rules 22 (no pipeline line), 23 (the real row), 28 (read before fixing: (c)/(d) untraced, not guessed).


## EXACT NEXT STEP (box m, KIT-W3a-m; written 4:35 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = the commit after d3ab80548 (this note); game code = b136926d7 (the merge of origin/t-eng-w3 e55091bca, by hash, no rebase) + boxm/ evidence + probe/r1.mts.
STEP 1 DONE: w3ids 223 ours / 135 theirs / 225 merged, nothing lost; manifest 17 sections (theirs' 11 in). tsc exit 0. generalitycheck
PASS (26 literals, 26 known). W3 tests on b136926d7 (one file at a time, boxm/w3tests.txt): dark.test 16 pass / 4 fail
(box l's dark draft, RED by design until R-165.603), darkBots 20 / 13 (attributed below), w3HazardAsks 7 / 0, w3.test 10 / 2 (the flags,
below), w3Level 7 / 0, w3Lure 6 / 0, w3Noise 14 / 0, w3Tower 13 / 0 (finished 4:38 PM ET, past the line; started inside the box)
STEP 2 (R1) RED, 16 rolls (1-8 x both), 7 clean, 9 refused, 0/16 with 3-1's string laid (boxm/r1-real-row-b136926d7.txt, probe/r1.mts,
GEN2_DRAFT=3-1, libstage buildStage = the real row + listJudge):
 (1) the REAL row (stageTable.ts:96 DRAFT_TABLE '3-1') carries NO node string: gen2.codeString undefined on all 16. 3-1.md's string
     'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E' lives only in probe configs. (k): the row needs the graph + brief.
 (2) all 9 refusals are FLAGS (tower.ts:1497-1510 towerFlagBreaches): spans 4087-5863 px (rule 900-4000), 'the last 2505-3297 px from the
     exit (within 2000)'. towerFlags (tower.ts:1459-1494) stands flags only on wide main pieces' clear runs and gives up at :1491
     (`if (!c) break`). Kit or engine: SENT, the lead rules (rule 22). Base 842bfa2f7 seed 3: both REFUSED on flags too (5448-5690 px);
     on the merge seed 3 is clean both: the tower fix moved it.
 (3) the design string forced in (PROBE_CFG=1, thorns.mts's section list): every roll REFUSED 'pool short at slot 3/4 (n2 teach: no
     section for the job left)', on the merge AND on base: box 7's missing TEACH brick (no W3 section sets `teaches`; pipeline.ts:813-814).
     (k), inherited, still waiting on the lead's call. Box l's thorns.mts printed only THROWS, never gen2.errors: its '15/16 build' was
     never '15/16 clean' (corrected here). Easy 3's blind drop (box l, part b x 521-663 y 9285): GONE on its own
     config after (b)+(A): no throw, no blind drop; still refused on pool short + flags (boxm/r1-probecfg-seed3-b136926d7.txt). On that
     config 13/14 beats laid as asked; n9 'Pb1<' is laid 'Pb<' (the tempo digit dropped) on both settings.
STEP 6 (R3) TESTS ONLY: playerText.test 80 pass / 0 fail, gen2/teachTips.test 2 pass / 0 fail on b136926d7. NOT done: the line-by-line
     check that every 3-1 line (still/puff/sky, the drop tip on T, the glowworm card) is in the data and keeper-approved.
STEP 3 (R2) PIECES LANDED (each `git merge-base --is-ancestor <h> HEAD` = yes on b136926d7):
 | piece | landing hash on t-eng-w3 | laid by (3-1's row, w3.ts) |
 | R-165.580 the dark stop | 44e0bbbdb (in dcccd164) | darkEnds 'glow' on w3-ledge :102, w3-drops :144, w3-walk :163, w3-root-down :208, w3-two-roots :232, w3-cap-down :269, w3-cap-steps :295, w3-shelf-hops :321, w3-still-dark :348 |
 | R-165.594 (b) tower fix | ae212a7f (e7ed8c2f) | W3_DOWN_TOWER bricks (the down tower) |
 | R-165.594 (A) | 74824212 | the same |
 | the lure (3-3's) | 57724639 -> e55091bca | not on 3-1 |
 | the dark words (ENG-DARKW-e) | NOT LANDED | - |
 | R-165.603 dark zones merge | NOT LANDED (329b1672 frozen) | - |
 | R-165.604 (a) thorn bed / (b) hurt shelf | NOT LANDED | - |
THE LEAD'S RULINGS ON R1 (box m, received at 4:26 PM ET): (1) KIT NOW: put 3-1.md's string on the REAL row (stageTable DRAFT_TABLE
 '3-1') the way shipped rows carry graph + brief (2-9's row is the pattern), so buildStage's gen2.codeString IS that string on every roll;
 a test that the row's codeString equals the design string, with its plant (rule 23: R1 is the real row, never a probe config).
 (3) KIT NOW: the teach slot. Make the teach SECTION declare what it teaches in the field pipeline.ts:813-814 reads so the pool fills
 the teach node (Tg1); plant: drop the field -> 'pool short at slot 3/4' red. If it needs more than W3's own data (a pipeline change):
 STOP and send the lead the file:line. (2) THE FLAGS ARE ENGINE (rule 22): a new engine lane makes towerFlags fall back to a standable
 piece in each window (tower.ts:1491); the flag rules do NOT change; do NOT widen bricks to dodge it; merge its landed hash when sent,
 then R1 again on the real row. Then darkBots' 13 attributed, then the dark/thorn steps (dark words and R-165.603 land next, LANDER-c).
 WHAT BOX m FOUND ON (3), NOT YET FIXED: w3-still-dark ALREADY declares `teaches: W3_LESSON.still` (w3.ts:338) and `jobs: ['teach']`,
 with `maxPerStage: 1` (w3.ts:340). The teach node's lesson comes from the brief's `teaches: ['still']` (pipeline.ts:642-646), and
 pipeline.ts:813 takes a teach section only when t.teaches === n.teaches. The error names ONE node over TWO slots (slot 3 AND 4, 'n2
 teach'): so the likely root is the teach node asking more slots than the one cap-1 teach brick fills, not a missing field. CHECK FIRST:
 (a) how many slots the teach node gets on a roll (gen2.plan, node n2) and (b) whether `teaches` reaches the PROBE's copy (thorns.mts
 spreads W3_DOWN_TOWER: it does). If it is the slot count, the kit fix is a second 'still' teach brick (box 7's recommendation: a dark
 shelf walk, content 'ground', no drop under it, lines-3-1.md:15) or the cap; either is the LEAD's call before it is built (send it).
NEXT, in order: A. rulings (1) and (3) above, each with its test and plant, then R1 on the real row (flags stay red until the engine lane). B. merge R-165.603 by hash when sent,
then darkboxes + darkcover (box l's A). C. 604 (a) then (b) by hash, thorns (box l's B). D. R3-R7 (steps 6-10 of the packet). DARKBOTS' 13 ATTRIBUTED (each file run ALONE on each parent): merge b136926d7 20 pass / 13 fail; kit base 842bfa2f7 20 / 13 (12
     of the 13 the same tests: 3 7 8 10 12 14 15 16 22 24 25 26; base 17 where the merge has 18); engine side e55091bca 33 / 0. So the
     13 are the KIT's, inherited, NOT the merge's: the kit's dark draft and roll pins (box l's fixtures). Next: read each one's failing
     assert (rule 28) after R-165.603 lands; a pinned roll/x is a fixture (law 22: never re-pinned to pass). boxm/darkBots-*.txt.
     w3.test's 2 reds (5 every roll clean, 6 the last flag within 2000 px) are on base 842bfa2f7 too: the same flags verdicts (engine lane).
NOT DONE in box m (no landed hash yet, or behind R1): steps 4-10. No run left in the background at hand-over (D59).
POLISH CHECK: no stills shot in box m (the stage stills, rule 29, wait on a GREEN R1 and the dark/thorn landings). Nothing judged, nothing
     passed by label.
PROPOSED RULE (level.md, under rule 28): 'A roll tool prints gen2.errors and levelCheck, not only throws, and names on its first line
     whether it rolls the REAL row or a probe list; a row that lays no node string is R1 RED, not 0 beats.' Evidence: box l's '15/16
     build' (thorns.mts) hid 15 refusals.
LESSONS APPLIED: D15 (my probe proven against the base and the old config before calling it), D19, D40 (no dark/thorn patch before
603/604), D59, level.md rules 22-23 (row, not fixture), 28 (read the assert first: 'beats 0/14' was the row having no string, not 14 misses).
LEARNED: a probe that catches only throws reads 'builds' as 'clean'. Every roll tool prints gen2.errors AND validateStage, and says
which config it rolls (the real row or a probe list) on its first line.

## EXACT NEXT STEP (box l, KIT-W3a-l; written 2:49 PM Sat 11-28 ET by `date`, at the line)
Head: t-kit-w3a = 0c33cb343 (box k's late commit) + box l's evidence (boxl/), the probe probe/darkcover.mts, the DARK DRAFT (w3.ts: the 7 bricks'
own darkEnds, the lead's ruling: kept on this branch, NOT landed until R-165.603 lands; dark.test's loop is RED on it until then) and
this REPORT. The lead's id is `@parent`. THE LEAD'S RULINGS (box l): (1) the 7 dark reds go onto the dark toy in the E1 freeze; dark 16's
fault is R-165.601 (E1); we touch none of them. (2) DARK COVERAGE and (3) THORNS are (k), DO THEM NOW, not after the tower fix (a brick's
own dark and thorns are its content; D40 does not apply); measure again after (b) and (A); each with a plant.
NEXT, in order:
A. DARK COVERAGE (bar: the whole descent past the mouth in dark boxes, except designed lit pockets; target 100%, every gap named with its
   brick). ROOT: in 3-1's draft row only w3-drops and T (w3-still-dark) lay a dark. w3-ledge, w3-walk, w3-root-down, w3-two-roots,
   w3-cap-down, w3-cap-steps and w3-shelf-hops lay none (w3.ts). THE DRAFT, COMMITTED AS DRAFT (boxl/dark-draft.diff) gives each of the 7
   its own `...darkEnds(entry, exit, 'glow')`. tsc 0. probe/darkcover.mts on it: 99% on 16/16 rolls (boxl/darkcover-draft.txt), the only
   gap the last 87 px, the shrine floor (beat 10's glowing pool, a designed lit pocket?). The probe is PROVEN: PLANT=1 CAUGHT 4/4
   (boxl/darkcover-plant-7173810db.txt). ALONE THE DRAFT IS RED: dark.test's loop on it is RED on seed 1 Normal, "a glowworm
   dark still (some light sleeps)" (boxl/d2-draft.txt). Each brick's own box (22-24 boxes a roll) is entered from OUTSIDE, so every box
   is a cave mouth: entryPieces / awakeLights (dark.ts:230, :249) wake its lights, and the stand-still game is gone. THE FIX IS ONE DARK
   over the descent, never a box per brick. Either (k) the kit lays ONE stretch (darkFrom on the first brick past the mouth, darkToGlow
   on the last; dark.ts:58 OPEN pairs ends across sections; check that glowZone's x0-x1 box from those two points covers a zig-zag tower,
   which it may not), or (e) the dark piece MERGES touching or overlapping boxes into one zone, so only the first is a mouth: likely
   ENGINE-WORTHY (E1). THE LEAD RULED (e): R-165.603 (E1 lane) merges touching boxes; keep this draft on the branch, merge (e) by
   hash when it lands, re-measure (darkcover 100% but the lit shrine floor; the dark loop GREEN), then put the bar in a kit test with
   its plant. The 87 px shrine floor IS a lit pocket: 3-1.md :32 beat 10 "The shrine by the glowing pool" (and :16).
   FOR R-165.603's SPEC (probe/darkboxes.mts on the draft): touching boxes merged give ONE zone on Normal 1, Easy 1 and Normal 6, but TWO
   on Easy 6: box 24-697 y 7777-8357 touches none above it in x AND y (a y-overlap at another x). Send the E1 lane this case: the merge
   must join what the way down joins, or that brick's box must reach across; re-run darkboxes + darkcover after (e).
B. THORNS (3-1.md :26 beat 4's gaps, :30 2 of 7 shaft shelves; Easy: moss). The path exists in gen2: WorldManifest.hurtFloor plus the
   brief's `pits: 'lesson'` (types.ts:752-758) and a brick's `uses: ['thorns']` (1-2: w1Arc12.ts:276 hurtFloor THORN_ROW). World 3's
   manifest (w3.ts:539 w3Manifest(), `pit: 'soft'` at :545) has NO hurtFloor and NO pitPainter. The art exists in the W3 inventory (w3-props#thorn0-15; w1-thorn-row/-bramble tagged W3): check its scale
   against Pokey (89.1). ENGINE-WORTHY, CHECKED (sent): WorldManifest.pitPainter is `'w1Pits'` only (types.ts:133-136: "today only World 1's ...
   Absent, nothing paints a pit floor"), so a World 3 thorn bed has no painter; giving World 3 'w1Pits' would paint World 1's floors in
   the grotto. The PLACE exists by data: a jump/double/pit place takes `hurt: true` (types.ts:303-305), e.g. w3ShelfHops' b, c, d
   jumps (dy 60-80, gap 80-89 px); still to check: whether a hollow fits a DOWN tower, where the next storey lies under the gap. Rule 26:
   never coded around. Plant: thorns on a landing must
   be caught (probe/thorns.mts PLANT=1).
C. (b) then (A) BY HASH when the lead sends them; then R1 (8 x both, 0 refusals, beats PROVEN), castBots x40 both (trace adult Normal roll
   7's 200 s 'time' if it repeats), the coverage and thorns again, then the stage stills (rule 29).
1. THE 7 DARK REDS: TRACED, SENT, RULED. Each traced through the test's OWN code: throwaway copies of dark.test / darkBots.test with only
   the red line turned into a print (boxl/zz*.test.ts.txt), run on frozen 7173810db. 0 are (k). 6 are FIXTURES (the old draft's pins):
   dark 11: the as-laid Easy 30 is GREEN (dark.test.ts:259 passes). It fails at :266, the PLANT's pinned name 'x 175, y 2190'. The plant
   still bites: it names 861/961,1162 onto 795,1449. Normal 30: 0 breaches (boxl/d11.txt, t30.txt). Box k's probe was right (0/17);
   "the probe misses what the test sees" is WITHDRAWN.
   dark 2: only :49 'stretches >= 3' fails (20/80 rolls lay 2). Every other line is GREEN on 1-40 x both: cave mouth lit, sleep rule,
   ids, darkGaps, darkFlags, darkLandings (boxl/d2.txt).
   dark 4: roll 1 Normal has 2 flags in the dark (:125). darkFlags is GREEN 80/80.
   darkBots 21/29/31: only the 'crossed >= N' counts fail. All six runs (the test's roll and one more for each) have unlit [], loop 1:
   r1 2, r2 2; r6 5 (shrine 132.4 s), r7 7 ('time' 200 s); r29 9 (shrine 180.3 s), r30 4 (shrine 188.3 s) (boxl/bots.txt).
   dark 16 is (e), latent: dark.ts:215-217 gives a rim the NEAREST light that covers its landing, not one its stop reaches. The toy (roll 1,
   x 190, y 7003) takes rim x 294's light, +470. The next rim (x 70, y 1162) is +420, GREEN (boxl/d16*.txt). darkGaps is GREEN on all 80
   real rolls. THE LEAD RULED: all 7 go onto the dark toy in the E1 freeze; dark 16's fault is R-165.601 (E1). We touch none of them.
   DARK 2 FOLLOW-UP (the lead's check): 3-1.md (origin/t-design-31-32 98a419dd9) gives no count. It tags 6 of 14 nodes dark (:33) and asks
   for the whole grotto past the mouth dark (:17-18): a FIXTURE. A REAL GAP instead: the draft row's dark covers 16-33% of the descent
   (r1 19%, r6 17%, r3/5/8 32-33%; boxl/cover.txt): (k), sent, not patched before (b)+(A) (D40).
2. THORNS: 0 hurt sources on T's landings over the 15 rolls that build. No hurt source anywhere on the stage on any of them. PLANT 45/45
   CAUGHT. Easy 3 is REFUSED (part b's blind drop, x 521-663, y 9285) (boxl/thorn-16.txt, thorn-plant-16.txt on 7173810db; it agrees with
   box k's 8cd8747d2). 3-1.md :26 and :30 design thorns in beat 4's gaps and on 2 of 7 shaft shelves; the draft row lays none (sent, the
   lead's call). generateStage BUILDS Easy 3 where buildGen2Stage refuses it (boxl/cover.txt): named, not chased.
3. STILLS (R4 + R7, the page; boxl/cards.mjs.txt, vite on 7173810db): see the Polish check. Stage stills HELD (rule 29, the lead's ruling).
4. R1/R6: not reached; no hash from the lead in this box. 5. DARK COVERAGE draft (A above): 99% on 16/16; plant 4/4 CAUGHT.
POLISH CHECK (judged at 1x, boxl/sheet-up.jpg, sheet-side.jpg):
- card-done-up / card-done-side: the Glowworms card is MET: the lit glowworm reads, "Baby gnats that glow to catch supper. Stand still to
  see them.", World 3, the tick, nothing cut. PASS.
- card-old-up / card-old-side: the same card met beside River King's Guard. PASS. card-fresh-up / card-fresh-side: every card is '???'
  'Not met yet. Keep exploring.' PASS.
- naturalist-done-up / naturalist-done-side: Silver, 40 points, "Meet all 19 creatures in the journal", Earned. PASS.
- naturalist-old-up (zoom-nat-old-up.jpg): ROUGH. The count "4 of 19" is pale gold on cream, hard to read on a phone.
  naturalist-old-side (zoom-nat-old-side.jpg): ROUGH. The count sits on the card's bottom edge and "Not earned yet" is below the fold.
  Not mine to fix (src/components, the medal close-up shared by EVERY medal): Suggestion 1.
PUSHBACK: none on the packet. Box k's D15 call on its own probe was wrong; corrected above.
SUGGESTIONS: 1. (UI, src/components, the medal close-up) Make the progress count read: darker ink, 4.5:1 or better on the card.
Sideways, the count and "Not earned yet" fit without a scroll. Proof: stills of the old save, upright and sideways, and clipcheck.
2. (E1) R-165.601 as the lead ruled.
UNRESOLVED: R1, R6, castBots x40, the stage stills (each waits on (b)+(A)). The dark coverage and the designed thorns wait on the lead's
call. The scoped gates were not run: no code changed (reference only; roadmapcheck and knowncheck run before the push).
METHOD UPDATE (proposed, level.md rule 28 / gates.md): before tracing a red, read WHICH assert failed (the stack line) and its expected
value. Box k spent a box chasing "the probe misses dark 11" because the red was the plant's pinned NAME (:266), not the as-laid verdict.
LESSONS APPLIED: D15 (the tool proven: the probe agreed with the test's own code once the failing line was read), D19 (the test's own
built()), D40 (no patch before (b)+(A)), D59 (no run left in the background at hand-over), level.md rules 27-29.
TURNOVER NOTE: art-director.md / tester-page.md untouched (no art cut, no page copy changed).
LEARNED (for the next builder): a fixture red names an old roll's numbers. Grep the assertion for a literal x/y/count before you trace
the lay.
Also: a dark box entered from outside is a cave mouth (its lights are laid awake), so a 'whole grotto dark' is ONE zone, never a box per
brick (box l's draft went RED on exactly that). Measure coverage AND run the dark loop before you call a dark fix done.
MY MISS: commit 3e9db6c3e's Claude-Session trailer drops a letter (session_01FhBbKV... for session_01FhBbYKV...). Not rewritten (pushed
history); the next commit carries the right one. Countermeasure: paste the trailer from the reminder, never retype it.


## EXACT NEXT STEP (box k, KIT-W3a-k; written 2:16 PM Sat 11-28 ET by `date`)
Head: t-kit-w3a = 8a472086d + 9b2c9f0e7 (t-eng-w3 dcccd1641 MERGED BY HASH, R-165.594 a; clean; tsc 0) + e80ca0aaa (step 3 DRAFT: 3-1.teach.drop
on 3-1's own T) + 632362774 (probes read shelves off the leg) + this REPORT. The lead's id is `@parent`. Outputs: boxk/.
DONE: 1. MERGE (9b2c9f0e7), tsc 0 (on e80ca0aaa's tree too). 2. THE RED TABLE, SENT to the lead (World 3's 12 files):
t-eng-w3 dcccd1641 ALONE 238/238 GREEN (boxk/w3set-dcccd1641.txt; w3Tower is kit-only): class (ii) = NONE. Merge head 9b2c9f0e7
(boxk/w3set-9b2c9f0e7.txt, FINISHED 234/259): 25 red. THE KIT'S OWN w3Tower.test:220 is NEW and REAL: "easy 3: Normal's plan refused on
Easy: tower: unmendable miss: a blind drop off the piece at x 521-663", which dcccd1641 (part a) brought in; part (b) (the mend tries a catch
beside a bounce's throw) is what fixes it, so R1 waits on (b) (sent to the lead). The other 24 = box j's 25 less 2 GONE (i: w3.test 'head room on the way down'; darkBots 'landed ahead, Normal r26')
plus 1 NEW ('the way down a trunk he stands beside MID-WAY, r33 Easy': 'the draft has a trunk that runs past a ledge mid-way', moved).
ALL 24 are (iii), the kit's: w3.ts puts W3_DOWN_TOWER in the draft manifest's sections, so 3-1's draft row rolls a new stage. No
engine-owned expectation edited (D70). (iii-a) FIXTURE MOVED (17): dark 12, 13, 18, 23, 27, 28, 30, 32, 34, 35, 36, 38, 40, 42, 44, 45, 46
(each names a roll/x/y or a shape the new rolls lack, or a plant that no longer bites): ENG-DARK re-pins on kit rolls, engine work.
(iii-b) MAY BE REAL, UNTRACED (7): dark 2 '(2 stretches)' (T's own darkEnds: by design; its verdicts below unread), 4 "flags stand in
the glowworms' dark (2)", 11 darkLandings Easy r30 'step off lands 90 px from a dark rim, under 149, light asleep (861,1162 -> 795,1449)',
16 'its light 470 px under the rim'; darkBots 21 'over dark rims in his first minute (2)', 29 '(5)', 31 '(9)'.
3. DOT'S QUEUE SHOWS TWO TIPS THAT CLOSE (probe scratch twotips, both settings): the second teach line comes 5.6 s after the first
(its 5 s read + the breath), never held by Tips' 30 s gap: a stage teach line is `soon` (dotLines.ts engineGuideLine; dotGuide.ts:627-634
exempt). NOT engine work. WIRED (e80ca0aaa, DRAFT): W3_TIPS '3-1.teach.drop' = "Then drop! Little drops don't hurt." (the keeper's words,
id kept), in W3_TEACH; w3StillDark31 (w3.ts) = w3StillDark + ONE tip on shelf b at t 0.1, feel 3-1, own, not in the draft manifest; the
shared w3StillDark holds no tip. playerText.test "3-1's T" + the teach list updated: playerText + teachTips 82/82 on 632362774
(boxk/playerText-632362774.txt).
THE LEAD RULED (its two messages, box k): (1) the 17 (iii-a) go onto a frozen dark TOY draft (the old 3-1 manifest) in ENG-DARKW-b's
E1 change: NOT ours, do not touch. (2) The 7 (iii-b) are OURS, traced FIRST: two runs or rolls each, one line each (seed, setting, x, what
fails) and whose fix: (k) the kit's bricks (T's darkEnds, the teach brick, the tower bricks) or (e) the dark piece (file:line to the lead,
E1 lane). Start with dark 11 and 16 (they read as real fairness faults). (3) The 25th red (easy 3 refused) is part (b)'s, in ENG-ROOF-c.
(4) THE LEFT-T TIP: KEEP the socket, do not code around it. Said 5.6 s after the still line and 1,441+ px before the first soft drop, it
fits the keeper's ruling. The engine fault is R-165.600 (engine lane). The REPORT gives BOTH measures (a right-running and a left-running T:
where each line is said against T's rim and the first soft drop), so the fix can be checked against them later.
NEXT, in order:
FINISHED PAST THE LINE (2:29 PM ET, frozen 8cd8747d2, boxk/droptip-8x2.txt, thorn-8x2.txt, thorn-plant-8x2.txt): 15 of 16 rolls built,
Easy 3 REFUSED (part b's). STEP 4 THORNS: 0 hurt sources on T's landings over 15 rolls, and 0 on the whole stage on each. PLANT=1: 45/45
CAUGHT (thornVine, hurtFloor, enemy x 15). The keeper's condition holds on every built roll. Re-count on the R1 roll once part (b) lands.
STEP 3 TIP: T runs LEFT on all 15 (no right-running T on seeds 1-8). Said r928-1,022, 530-550 px BEFORE T's rim, 1,422-2,002 px before
the first soft drop (800+ on 15/15), a TEACH hint, tipMisses 0. Kept per the lead's ruling (R-165.600). A right-running T: none to measure
on these seeds (c below).
MEASURED AT THE LINE: (A) DARKFAIR (boxk/darkfair-5743b5d3c.txt, FINISHED): darkLandings + darkGaps + darkFlags on 3-1's REAL draft row,
seeds 1-8 x both + Easy 30: 0 BREACHES over 17 rolls, Easy 30 included. So dark 11's red on Easy 30 (in the file run on 9b2c9f0e7) does
NOT reproduce standalone. Either the head differs (9b2c9f0e7 vs 5743b5d3c: only w3.ts tips/teach list + the unpooled copy) or an earlier
test in dark.test.ts leaves state behind. ALONE on 9b2c9f0e7 (--test-name-pattern, boxk/dark-11-16-alone-9b2c9f0e7.txt): dark 2, 11 and 16 are
STILL red with the same words. Test order is NOT ruled out (my mistake: the pattern also matched test 1, 'the brick on a real World 3 row
... the cave mouth is lit', which ran first). Left open: the head, or the probe differs from the test's built() (D15: the probe is
unproven until it reproduces). probe/darkfair.mts SEEDS=30 ON 9b2c9f0e7 (boxk/darkfair-30-9b2c.txt): 0 breaches on Easy 30 while the
test there is red. So the PROBE MISSES WHAT THE TEST SEES (D15): its 0/17 counts nothing yet. FIRST NEXT: make the probe reproduce dark 11
on 9b2c9f0e7. The test file also imports realPlay.ts and worlds/w6Swing.ts (dark.test.ts:16, :21) before built(), and the probe does not: a
registration side effect may change the lay. TRIED (8b9786059, boxk/darkfair-30-9b2c-imports.txt): with both imports, still 0, so that is not it.
DARK 11 ALONE by an exact pattern on 9b2c9f0e7 (boxk/dark-11-only-9b2c9f0e7.txt): RED, the same breach. So test order IS ruled out, and the
probe's build differs from the test's built(). NEXT: call built() from a throwaway test until Easy 30's breach (rim 861,1162
onto 795,1449) prints. Then re-run the 17 and trace dark 11/16/2/4 and darkBots 21/29/31 on the PROVEN probe.
(B) THORNS (probe/thorns.mts ST31=1, on 632362774, first chain): 0 hurt sources on T's landings on the 5 rolls before the refusal, and
0 hurt sources ON THE WHOLE STAGE (no thorn vine, hurt floor, heart fall or enemy anywhere); PLANT=1: 15/15 CAUGHT (thornVine,
hurtFloor and enemy on each of the 5). All three probes STOPPED at Easy 3 (the arc config's Easy 3 is REFUSED, the same blind drop
x 521-663 as the w3Tower red, part b's). Fixed (8cd8747d2: a refused roll is named, then skipped); the 16 RE-RUNNING on frozen 8cd8747d2
(boxk/droptip-8x2.txt, thorn-8x2.txt, thorn-plant-8x2.txt). The thorn count to the lead = the finished 16 minus the refused.
0. THE 7 TRACES: (darkfair above, FINISHED 0/17; probe/darkfair.mts on frozen 5743b5d3c: darkLandings, darkGaps and darkFlags on
   3-1's REAL draft row, dark.test's built(): seeds 1-8 x both + Easy 30). For dark 11: is Easy 30's breach (rim 861,1162 outside the dark
   onto 795,1449, light asleep, landing 90 px from the rim) also on the R1 eight? Which section lays 528-861 and 795-975 (sections line)?
   Mouth lights are dark.ts mouthLights (ruling ii): a landing reached from OUTSIDE the dark should be awake. If the outside rim is a kit
   brick's exit into the dark, (k); if mouthLights misses it, (e) with file:line. FIRST LINES (seeds 1-5 x both): 0 breaches of all three
   verdicts on each, and the REAL draft row lays NO w3-still-dark (its sections line: the draft row has no teach brief; T is the arc's).
   So T's own glow is NOT the cause on this row. For dark 16: deepDrop takes roll 1's FIRST sleeping drop rim of the draft row (a W3_DOWN_TOWER
   brick's: w3-root-down, w3-drops, w3-two-roots...); find which, and why its light hangs 470 px under the rim (past GLOW_REACH.down):
   (k) if a brick's prop light or shape puts it there, (e) if the dark lay's hang rule does (dark.ts, file:line).
   Then 2, 4, 21, 29, 31 the same way, one line each. Send the lead the 7 lines.
a. MEASURED SO FAR (boxk/droptip-8x2.txt, probe/droptip.mts on 632362774, RUNNING at the line; 3 of 16 rolls): T runs LEFT on all 3;
   the socket IS at the start of shelf b (x 719-769) but the ENGINE says it as his feet enter T's band, r928-969, 531-537 px BEFORE
   T's rim (before the stop), 1,441-1,899 px before the first soft drop (800+ OK). BAD on the packet's "start of T's second shelf, after
   the stop". ENGINE-WORTHY (sent to the lead): a tip is due once p.x >= h.x (engine.ts:3300 `p.x < h.x`), so on a storey that runs left
   it is due everywhere right of its x; gen2 pushes x and band only (pipeline.ts:3726), no beforeX for a left leg. Not coded around.
   Finish the 16 (RUNNING past the line; the box commits it when done): read boxk/droptip-8x2.txt (per roll T's direction (seed 1 normal runs LEFT:
   entry x 1011, exit x 500), where the ENGINE says the line (tipReach `at`), T's rim and the first soft drop; OK = said at/after the rim,
   800+ px before the drop, a TEACH hint. On a LEFT T the band rule says it as he enters T's band (p.x >= h.x everywhere right of it):
   if so it is said BEFORE the stop; say so to the lead (moving t does not fix a left storey; a direction-aware tip x is ENGINE-WORTHY,
   pipeline.ts:3726 pushes x only). The lead is asked: said early on a left T for now, or wait for the engine fix.
b. (after 0) Read boxk/thorn-8x2.txt and thorn-plant-8x2.txt (probe/thorns.mts ST31=1, and PLANT=1: a thorn vine, a hurt floor and an enemy on
   T's first landing, each must be CAUGHT). Send the lead the count (16 rolls) and the plant line. A hit = a red for the brick.
c. BOTH TIP MEASURES (the lead's (4)): rolls 1-3 so far are all LEFT T's; if none of the 16 runs RIGHT, find a seed whose T runs right
   (SEEDS=9,10,... on probe/droptip.mts) and give its line next to a left one.
d. Step 5 (R4 + R7 stills) and step 6 (R1 roll when the lead sends part (b)'s hash), as the packet.
Polish check: no still this box (step 5 not reached). Learned: a built gen2 section carries no pieces (uid, template, node, x0, x1 only):
read shelves off the tower leg and st.platforms; a probe that reads s.pieces crashes (box k's first run, fixed 632362774).

## EXACT NEXT STEP (box j, KIT-W3a-j; written 1:34 PM Sat 11-28 ET by `date`)
Head: t-kit-w3a = a6cd839d6 + 7f6bde26a (the words) + d78497ef3 (3-1's arrival) + report/probe commits + 0e16218b6 (t-eng-w3 44e0bbbdb
MERGED BY HASH, the lead's order: R-165.580, clean, tsc 0) + the drop words withdrawn (this commit). The lead's id is `@parent`.
FIRST, at 1:43 PM ET: (i) THE KEEPER RULED (t-story 71d7c56b, its message): 3-1.teach.drop's old words are WITHDRAWN (removed from W3_TIPS and
W3_TEACH in this commit; playerText holds them gone, 79/79); the drop line becomes the SECOND line (`then`) of 3-1.teach.still, the same
moment, 800+ px before T: "Then drop! Little drops don't hurt." (6). NOT WIRED: a kit tip is one string (W3_TIPS id -> text; the hint
pipeline.ts:3726 has no `then`): find how a kit tip carries a second line (grep `then` in the hint and guide code); if none, ENGINE-WORTHY
to the lead, never coded around. The KEEPER'S CONDITION, NOT PROVEN: T's two w3t-drops never land on thorns on the 16 rolls. Box j's
try (probe/tips.mts THORN=1, boxj/thorn-8x2.txt) found NO top-level thorn/spike/hazard array on the built stage, so its "0 in the band"
counts nothing (D15: the tool is unproven). Find where a built gen2 stage keeps thorns (grep the World 3 hazard lay, W3_HAZARDS, and the
stage fields a thorn test reads), plant one under T's drops to prove the tool sees it, then count the 16 rolls and send the count. Fetch t-story 71d7c56b first (not
fetched in box j). (ii) dark.test.ts REDS: World 3's set on d78497ef3 is 79/104 (boxj/w3set-d78497ef3.txt), 25 reds, most in
dark.test.ts; 'the cave mouth is lit' is red on the BASE a6cd839d too (a clean worktree, without box j's change): it predates box j.
RE-RUN ON THE MERGE HEAD (09d2786da, frozen worktree, the right w3HazardAsks path; boxj/w3set-09d2786da.txt): 160/185, the SAME 25
reds: dark.test.ts and darkBots.test.ts (the dark lay, the cave mouth, the dark skill's plants) plus w3.test's head room (the known
tower.ts:447 roof, R-165.594, engine fix pending). w3Tower, w3Level, w3Noise, teachTips, w3HazardAsks, playerText: no red. Only ONE red
('the cave mouth is lit') was checked on the base a6cd839d (red there too); trace the other 24 the same way (each on a6cd839d) before
the roll: if a6cd839d holds them, they came in with an earlier merge, not box j's words.
DONE (R3, part):
1. WORDS IN THE DATA (7f6bde26a; .drop WITHDRAWN since, see FIRST): W3_TIPS (w3.ts) holds 3-1.teach.still, .puff and 3-1.dot.sky word for word from
   lines-3-1.md (t-story 3557af5c); W3_TEACH (the three teaches) is the manifest's teachTips (w3.ts w3Manifest `teachTips: W3_TEACH`).
   RETIRED: hint.3-1.dark, eng.glow.woke, hint.3-2.dark (dotLinesData.ts, were :187/:190/:191) and their FIRST_OF links (dotTips.ts, were
   :38/:40/:144). playerText.test "3-1's Dot lines" holds the four words, the teach list and the three retirements. tsc 0; playerText,
   dotLines, writtenKeys, dotGuide x3, teachTips: 139/139 (on 7f6bde26a's tree, before the arrival).
2. 3-1'S OWN ARRIVAL (d78497ef3): w3Arrive31 (w3.ts, after w3Ledge): w3Ledge's ledge, start only, feel ['3-1'], own, the tip socket
   `{ role: 'tip', on: 'ledge', t: 0.2, allow: ['3-1.teach.still'] }`; NOT in the draft manifest's sections (no other World 3 roll moves;
   the arc adds it). playerText.test "3-1's arrival" holds it; playerText 79/79. MEASURED on the BUILT tower (probe/tips.mts, box 8's
   still.mts config with the arrival swapped in, boxj/tips-8x2.txt, EXIT 0): a TEACH hint on 16/16 rolls (seeds 1-8 x both), T-rim minus
   tip 915-981 px (min 915, seed 2), every one OK (>= 800), along tower.ts routeAt: the turn to T's storey is on the measure, so the
   stock 380-420 px ledge is enough (no long arrival). The probe config's own errors ("pool short at slot 3/4 (n2 teach)" every roll,
   one flag error on seed 1) are box 8's still.mts section list, not the tip: the R1 roll uses widths.mts's.
NEXT, in order:
a. Read boxj/w3set-d78497ef3.txt (World 3's tests on a frozen tree of d78497ef3, running at the line; a missing-file error for
   src/game/w3HazardAsks.test.ts is my path guess, the real file is src/game/gen2/w3HazardAsks.test.ts: re-run that file if so).
b. THE DROP LINE: THE LEAD RULED (b): the line goes where a soft drop really is, T's own w3t-drops; never pin D_ (it narrows the
   layout to save one line); the keeper answers this box directly. MEASURED (boxj/drop-8x2.txt, EXIT 0): T's node n2 holds TWO w3t-drops
   after w3-still-dark on 16/16 rolls (seeds 1-8 x both); T's first soft drop is 923-1,469 px along the route past T's rim (min 923
   normal 7, 929 normal 2), and 549-1,060 px past T's last shelf's end. So a drop tip at the start of T's second shelf (just past the
   rim, said after the stop) is 900+ px before the first drop on every roll; at T's end it is short. CAUTION: w3StillDark is shared
   (3-2's pool reads it, w3Noise), so a socket on it speaks in 3-2 too: the socket belongs on a 3-1-only copy or the arc's piece.
   Wire it when the keeper answers; until then everything else (the lead).
c. THE PUFF LINE, MEASURED (boxj/puff-8x2.txt, EXIT 0; probe/tips.mts PUFF=0.3: the probe's rest copy holds the tip at 0.3): said on
   3-1's first rest after X (n6) on 16/16 rolls, a TEACH hint, 2,638-4,606 px before W's start (n8; W's first puff is past its start, so
   this is a floor); between them only n7, a climb down (Dc1_), nothing that hurts. OK by rule 6's 800; the lead's call whether 2,600+
   reads too early. TO WIRE: a 3-1-only rest (as w3Arrive31: w3Ledge, rest only, feel ['3-1'], own, tip `allow ['3-1.teach.puff']` at
   0.3; tipsSaid says it once, at the first R) + a playerText test; the arc puts it in 3-1's pool. The puffs themselves need the
   tagged code (`@puff`): re-measure to W's first puff on the R1 roll.
d. THE SKY LINE: THE LEAD RULED: by x at S's last rim is OK for READY if a still shows it lands as the last glowworm wakes on the page,
   upright and sideways; early or late on the page: say so with the still and it goes to the engine lane.
e. Then playerText, dotLines, writtenKeys, dotGuide, teachTips, tipwalk (tools/engine/tipwalk.test.ts) and the full suite (UNRUN), and
   R4/R1/R6/R7 as the packet.
NOT MINE (the lead added both to the engine lane's E1 job with ZONE_LINE): the dark zone's line `darkStill` 'Too dark to see. Stand still and listen...' (dotTips.ts:212
ZONE_LINE, said by engine.ts:2009-2014) and the spoken copy of eng.glow.woke (engine.ts:9248 `this.guide('The glowworms noticed
you!...')`) are the ENGINE lane's (3.dark.fallback); protoStage.ts:2340 and :2375 still say the two retired dark lines in the OLD
hand-built 3-1/3-2 (deleted when gen2's 3-1 replaces it). The keeper also retires float.dark, hint.3-1.open, hint.3-1.spores
(dotLinesData.ts:186/:187/:188 now, "they go when 3-1 ships"): not in this packet's three; left for the lead to route.
PUSHBACK: (1) D_ is NOT soft drops on the built roll: it realises Dc1_ (a climb down, w3-two-roots) on 10 of 16 rolls and Db_ (a
bounce way down) on 6, soft drops on 0 (boxj/tips-8x2.txt "code"; seeds 1,4,5,6,8 Dc1_, 2,3,7 Db_), and T's node n2 holds two w3t-drops.
"Stop, look, then drop. The moss is soft!" before a climb or a bounce cap is untrue there. The arc must pin D_ to w3Drops, or the
keeper moves the line to n2's drops; and T plus D_ are about 500 px apart, so the drop line 800+ px before D_ sits on the arrival
next to the still line unless the arc pins it. The lead's ruling. (2) The sky line's trigger (above, d).
UNRUN in box j: World 3's test set (running at the line), the full suite and gates, the drop/puff/sky
sockets, R4, R1, R6, R7.
POLISH CHECK (box j): no still shot (words in data only, no stage changed: the arrival is in no manifest pool yet).
Learned (for level.md, PROPOSED): in a DOWN tower, measure a tip along tower.ts routeAt at the HEIGHT of the piece it sits on (the
arrival's leg y); measuring at another leg's y put the same tip 1,100 px late. The storey turn is on the measure, so an arrival tip at
0.2 is 900+ px before the next storey's rim. Lessons applied: D50 (teaches listed as teachTips), D27/D19 (measured on the built stage),
D70 (no engine edit: the zone and engine lines are named, not touched), D36, D30, D57, D59 (the running probe is named).

## EXACT NEXT STEP (box 9, KIT-W3a-i; written 1:11 PM ET Sat 11-28 by `date`)
Head: t-kit-w3a = 22e671c58 + 78ee2b922 (the stills trap) + e42e28bc1 (the trace) + 2a935da4f (the Glowworms card) + this report.
RULINGS IN (do not re-ask): the lead's 1-5 (packet KIT-W3a-i); the lead's add-on: READY R3 = EVERY approved line of lines-3-1.md
(t-story 3557af5c) wired word for word, each held by a playerText test, except the "listen" lines and 3-1.way (a KNOWN GAP: wayside.ts:4
has no stage-1 slot; name it, invent none); the keeper's rulings (lines-3-1.md, its "two kit questions" section): the teach step stays;
RETIRE hint.3-1.dark (dotLinesData.ts:187), eng.glow.woke (:190, and dotTips.ts:40), hint.3-2.dark (:191, and dotTips.ts:144);
`3.dark.fallback` "Too dark? Stand still. The glowworms will wake." ONLY where a dark zone must carry a string and 3-1.teach.still has not played.
DONE in box 9:
1. RULING 1 TRACED: RED ONLY WITH THE KIT. Base t-eng-w3 4f49571e0, clean worktree, the same test: ok (box9/headroom-base-4f49571e0.txt);
   kit 22e671c58: red normal 9 (box9/headroom-kit-22e671c58.txt). The pair (probe/hr2.mts, hr3.mts): the kit's cap 57 (bouncy 70 px,
   x 774-844 y 8434, w3CapDown's m on its shelf 56 y 8464) under the TOWER's catch 151 (x 745-925 y 8366); the bounce's lip 58 is
   x 564-716 y 8285, so the catch roofs the bounce too (his 48 px body standing on the cap reaches 4 px under it). ROOT: tower.ts:447
   `solid` keeps q.type 'solid' only, and `cramped` (:451) reads it: the tower cannot see a bounce piece. ENGINE-WORTHY, sent to the
   lead with file:line (D70: tower.ts not edited here). PROOF: :447 also counting 'bouncy', in a scratch tree never committed
   (box9/tower447-planted.diff): w3.test.ts WHOLE 12/12 (box9/w3-whole-planted-tower447-bouncy.txt; box 8: 11/12). Only w3.test ran
   with it: the engine lane runs every tower stage's tests. THE LEAD RULED: an engine defect for the whole game, NO brick stopgap; a new
   engine box fixes it on t-eng-w3 with hr2.mts as its red and the lead sends the hash: roll NOW on this head, roll AGAIN after that merge.
2. RULING 5: the 4 tools/art files of c7b2ad9a2 (78ee2b922), each byte-equal to that commit's parent here before taking it.
3. STEP 0 (on frozen 22e671c58, 31 files: w3Level, w3HazardAsks, w3Noise, playerText, w3Tower + every test file importing w3.ts,
   stagePlan.ts or stageClue.ts): 359 tests, 358 pass, 0 fail, 1 TODO (R-165.312 the roost boa, marked TODO in its file) (box9/step0.txt).
4. RULING 2 BUILT (2a935da4f; the lead's (a): it counts toward Naturalist, Matt's standing rule badges.ts:383-384, a won medal stays
   won, badges.ts:12 store.earned): ROAD_STAGES glowworms ['3-1','3-2'] (journalMet.ts:14), its ROAD_ENTRIES row 'Glowworms' first 3
   (journal.ts:57), CREATURE_LORE.glowworms (creatureLore.ts:22), tip and lore word for word from lines-3-1.md (t-story 3557af5c); the
   picture: PICKS glowworms = w3-props.webp glowHang1 (frames.mts), `python3 tools/art/journal/pack.py` (29 pictures, sheet 1608x900;
   the card 103x176): it reads at card size and at half (box9/card-glowworms-full-half.png), no Hugging Face job. badges.test's medal
   test moves to 19 (11 + 8 road; '3-1' in the cleared list; the earned-medal case kept: a save holding Naturalist stays earned), a new
   playerText test holds the words. tsc 0 (box9/tsc-card.txt); journal, badges, playerText, pokeyJournal, medalStats, writtenKeys,
   fixaWords, icons, storyNotice 152/152 (box9/card-tests.txt). clipcheck with shots on 2a935da4f: PASS (83 known), EXIT 0, 709 s (box9/clipcheck-2a935da4f.txt). THE FINISHED SAVE: a save
   that already holds Naturalist keeps it (badges.ts:474 `c.store.earned[b.id] || b.test(c)`; badges.test 'a medal already won ... stays
   won'); TO LOOK AT on the screen: its close-up may show the progress 18/19 beside an earned medal; its medal line reads
   'Meet all 19 creatures', progress 18/19 until it clears 3-1 (or 3-2). NOT YET: the journal and medal screens SHOT upright and
   sideways on fresh/old/finished saves and judged (the clipcheck shots, or tools/art/kitaudit/shoot.mjs).
5. STEP 2, ALL SIX BRICKS (probe/widths.mts pointed at frozen 22e671c58, box9/widths-frozen.mts.txt): 80/80 clean, 0 reds, 0 throws
   (box9/p6-all.txt; box 7's pre-merge baseline 78/80, e11 e19 the 497/498 px blind drops: GONE). w3-still-dark laid 0 times (no teach
   brief, as it must). NOTE for the engine box: head room is a TEST check, not a gen2 verdict, so normal 9 counts "clean" here with its
   bounce roofed; the fix should make the roof a verdict too. The five single-brick configs started in one chain (box9/p6-<id>.txt):
   w3-cap-down 80/80, 0 throws (box9/p6-w3-cap-down.txt); cap-steps, shelf-hops, two-roots, root-down UNRUN (the chain stopped at the line).
NEXT, in order:
a. Read the lead's answers (head room; the card). Engine lane: merge its tip BY HASH when it lands, re-run w3 whole. Stopgap: only as
   the lead words it, marked `// STOPGAP` (level.md 26).
b. STEP 2's five single-brick configs: read what box 9's chain left (above); any missing re-run (KEEP=<id>, two at a time) against
   box 7's baseline (this file, "STEP 3 BASELINE").
c. THE WORDS (R3): W3_TIPS (w3.ts:61) gets 3-1.teach.still, .drop, .puff and 3-1.dot.sky verbatim; the manifest (w3.ts:501) a
   teachTips of the three teach ids; tip sockets `{ role: 'tip', allow: [id] }` as w1.ts:128 dot(). CAUTION: the arrival w3Ledge
   (w3.ts:77) is World 3's shared start/rest/goal and the manifest has no briefs to refuse with (w3.ts:484-503; refuse is pipeline.ts:3519),
   so a 3-1 socket there would speak on every World 3 start: give 3-1 its own arrival, `feel: ['3-1']` (+ `own: true` under a pick
   brief; stagePool pipeline.ts:4662-4670), and keep w3Ledge out of 3-1's start (`not` + M.owns['3-1']). The distance test on the BUILT stage: T's
   rim minus the tip's x >= 800 along tower.ts routeAt (the model: w1Arc17.test.ts:104-120); drop on w3Drops (w3.ts:96), puff on W,
   sky on S's last rim. Then retire the three rows and their dotTips links; the dark zone's 'Too dark to see. Stand still and
   listen...' is engine.ts ZONE_LINE (dotTips.ts:119 maps it): ENGINE-owned, ask the lead. Then playerText, dotLines, storyTipScan,
   teachFirstScan, tipwalk whole.
d. Steps 3-7 as the packet: the roll (AUDIT_TEACH=still, 8 seeds x both, probe/beats.py 16/16), castBots x40 both, stills (the
   trap is in), freeze, land on t-eng-w3 by hash.
POLISH CHECK (box 9): box9/card-glowworms-full-half.png, the card picture at its packed size and at half: the lit glowworm reads
(face, raised arms, glowing bands, the thread's hook at the top), nothing clipped, no fringe on the dark card ground: PASS at card
size. The journal and medal screens, clipcheck's walk on 2a935da4f: box9/clip-old-side-satchel_Creatures*.jpg, the OLD save sideways:
   the Glowworms card MET (World 3, its tick, the tip in two lines, nothing cut) beside River King's Guard: PASS; box9/clip-fresh-up-
   satchel_Creatures.jpg the fresh save upright (unmet cards). NOT YET: the card's PICTURE on the page (scrolled off in these shots), the
   FINISHED save's Creatures page, and the NATURALIST close-up (the walk opens the first medal, not Naturalist), upright and sideways;
   its line must read 'Meet all 19 creatures'.
UNRUN in box 9: the roll, castBots, stills, the full suite and gates. Pushback: (1) reference/methods/two-hour-level.md does not exist
on any branch fetched (t-eng-w3, t-plan-2h, t-plan-w3, t-ready-27-wip, studio, main, t-story); R1-R7 were read from the packet.
(2) ruling 1's "red only with your changes = the brick's" did not hold: the brick is the trigger, the root is the tower's.
(3) this REPORT is far over 60 lines (each box prepends); the lead's call whether to fold it.
Learned (for level.md, PROPOSED): when a red shows only with a new piece KIND, first grep the engine's type filters for that kind
(tower.ts:447 read 'solid' only) before reshaping the brick: the brick was fine; the engine was blind to it. Lessons applied: D70
(no engine edit), D19 (the probe builds what the test builds), D36, D30 (stamps from date), D57 (notifications at each push), D59.

## EXACT NEXT STEP (box 8, KIT-W3a-h; written 12:34 PM ET Sat 11-28 by `date`)
Head: t-kit-w3a = 87158b5eb, THE STEP 3 MERGE (the lead's message: the tower landed, t-eng-w3 4f49571e0, a fast-forward from
f7e76b765) merged BY HASH, NO conflicts (223 files f7e76b765..4f49571e0; in src: src/game/gen2/darkBots.test.ts src/game/gen2/pipeline.ts src/game/gen2/tower.test.ts src/game/gen2/tower.ts src/game/gen2/towerMend.test.ts), on top of box 8's step 1 (9b22e03ec), two
words (9aa96bc11) and two report commits; plus this report commit. ON THE MERGE: tsc 0 (box8/tsc-merge.txt); generality PASS (68 files,
26/26 known; box8/generality-merge.txt). ON THE MERGE, w3.test.ts WHOLE: 11/12 (box8/merge-test-w3.txt): the 497 px blind drop (:196, easy 11) is GONE; ONE red remains,
:166 head room 'normal 9: x 774-844, y 8434 lies 68 px under x 745-925, y 8366' (wood across a shelf, not a blind drop: name it to
the lead as the guarantee's or this branch's). w3Tower.test.ts WHOLE on the merge: 13/13 (box8/merge-test-w3Tower.txt; the stillness teach and both plants hold on the merge).
NOT YET RUN ON THE MERGE (the successor's first job, step 3's rest): the other files whole
(w3Tower, w3Level, w3HazardAsks = src/game/gen2/w3HazardAsks.test.ts, w3, w3Noise; plus playerText), then the six-config re-probe
1-40 x both (the blind drops over 300 px refused by name or gone; each 80/80, no throw, refused/tried named). The counts below are on
c1e72f9be, BEFORE the merge. Logs: box8/ here (tsc, generality, each test file whole).
STEP 1 DONE (THE TEACH, the lead's ruling): W3_LESSON gains `still` (w3.ts:55), a key the way `down` is one: in no manifest `lessons`
row and no stage id; a brief teaches it (the roll's AUDIT_TEACH=still; the test's kitWith(tower, ['still'])). THE BRICK w3StillDark
(w3.ts:290, id w3-still-dark), first in W3_DOWN_TOWER (:315): two of World 3's branch shelves 240-260 px, the second a walk-off drop
DOWN 90-110 px (about 1.3 Pokeys) and 8-20 px across, so a step off the rim lands on it and there is no gap to fall into (no lethal fall
under the way on); darkEnds('a','b','glow') = ONE sleeping glowworm over the landing, woken by a stop on the first shelf's rim; flag on
a t 0.4 (dark.ts darkFlags: standing still there wakes the landing's light); a petal on b. content 'ground', teaches W3_LESSON.still,
jobs ['teach'], maxPerStage 1, phases [] (a phase-matched node never takes it: with phases ['ki','sho'] 3-2's pool took it at its sho
nodes and w3Noise went 7/14 red, 'gen2 3-2: no section fits node n8 (ketsu): the pool is spent'; box8's first run, fixed at its root).
w3Tower.test.ts: the two tower-beat tests count the tower's climb/bounce/floating bricks only (`!t.teaches`: the teach brick is a teach
node's alone, tested on its own), and 4 NEW tests: [10] the brief teaching `still` -> the code's Tg1 (node n2, after the arrival A;
box 7's "n1" is the first beat) is LAID `T` (gen2.codeString) by w3-still-dark on seeds 1-4 x both; [11] its shape (2 shelves each
>= 120 px, the drop <= 110 down and <= 20 across, the props darkFrom + darkToGlow); [12] PLANTED the key out of the brief -> all 8 laid
`P` (practise): RED as asked; [13] PLANTED the brick's teaches removed -> all 8 miss.
AS LAID (probe/still.mts, box8/still-laid.txt; 3-1's trimmed code, the brief teaching `still`, the real buildGen2Stage): n2 laid `Tg1<`
by w3-still-dark, gen2/dark.ts darkGaps [] (its rim's landing has a light a stop on the rim wakes) and darkFlags [] on seeds 1-2 x both.
COUNTS on this head: tsc 0; generality PASS (68 files, 26/26 known); w3Tower 13/13 (see box8/test-w3Tower.txt for the final run);
w3Level 5/5; w3HazardAsks 7/7; w3Noise 14/14; w3 10/12, the SAME two reds as box 7 byte for byte (:166 'normal 9: x 774-844, y 8434
lies 68 px under x 745-925, y 8366'; :196 'easy 11: tower: a blind drop off the piece at x 31-211, y 4150: 497 px'): the tower
guarantee's, step 3.
NOT DONE, in order, for the successor:
- STEP 2 THE WORDS: two wired, the rest MAPPED, NOT WIRED (nothing half-wired is in the code). Each id to its row:
  3-1.teach.still -> W3_TIPS (w3.ts:61, empty) + the manifest's `teachTips` + a tip socket on w3StillDark (role 'tip', allow
  ['3-1.teach.still'], as w1.ts:128 `dot()`; pipeline.ts:3706-3716 says it by tipWords(M.tips, id), and an id with no words fails the
  roll by name). The keeper's "800+ px before T" is level.md rule 6 (a teach line 800 px or more before what it teaches, nothing that hurts
  between, listed in `teachTips`; its check a distance test on the built stage). FOUND: the brick's own first shelf is 240-260 px, and an
  800 px run-in cannot fit it (W3_TOWER_WIDEST: 0.9 of a 1140 px storey = 1026 px declared), so the line's socket goes on the ARRIVAL
  (A, n1: 3-1's real arrival section) with the distance test on the laid stage: rim of w3-still-dark minus the tip's x >= 800.
  3-1.teach.drop -> the D_ brick's tip; 3-1.teach.puff -> the W brick's; 3-1.dot.sky -> at S, the last rim (find the S brick's socket).
  3-1.way: SKIP, no slot: wayside.ts:4 "Each stage 2-9 of a world may have one scripted line" (the keeper's optional clause).
  WIRED (box 8's second commit): 3-1.mission (stagePlan.ts:91, now 'Stand still, and the glowworms show the way down.') and 3-1.clue
  (stageClue.ts:38, now '...They seem to like still visitors.', title kept), with 3-1.page (pokeyJournal.ts:71 STAGE_LINES, already
  equal) held equal by a new playerText.test.ts test: playerText 76/76 (75 + 1), tsc 0. clipcheck NOT run on the new card line (49
  characters, the old one 47): the one gate run's.
  3.journal.glowworms.tip / .lore: NO glowworm journal card exists on this branch (journalCardsData.ts has no glowworm frame; no
  'Baby gnats' row in src): a new card with its art, not a word swap. ASK the lead whose job and when.
  RETIRE dotLinesData.ts:186-189 (float.dark, hint.3-1.dark, hint.3-1.open, hint.3-1.spores) AND their links: dotTips.ts:38-39
  (FIRST_OF 'hint.3-1.dark' -> 'dark', 'hint.3-1.spores' -> 'spores'). Also still saying "listen" (the keeper ruled it false for 3-1):
  the dark zone's line 'Too dark to see. Stand still and listen...' (dotTips.ts:119, engine.ts ZONE_LINE) and eng.glow.woke
  (dotLinesData.ts:190, a 3-2 row): not 3-1's rows; ASK the keeper. Then playerText.test, storyTipScan, teachFirstScan on 3-1 and
  tipwalk WHOLE, with counts.
- STEPS 3-6 as the brief: the tower merge BY HASH when the lead messages it; the six configs 1-40 x both (now SIX tower bricks: the
  probe's KEEP=<id> list should add w3-still-dark only if it rolls without a teach brief, which it never takes); the roll with
  AUDIT_TEACH=still (n2 must read back T on 16/16 in probe/beats.py); castBots x40; stills.
- BEFORE ANY STILL (the lead's message, box 8): `git fetch origin t-eng-roar && git cherry-pick c7b2ad9a2` (tools/art only: zeroes
  invincibleTimer, in SECONDS, before the shot; a nonzero one makes Dot read Pokey as hurt and holds every non-urgent line,
  engine.ts:7242). Any other shooting tool: zero invincibleTimer before the frame (ENG-ROAR/HITS.md on that branch). A 3-1 still where a
  line should show and does not is a harness check first, not a words defect.
- The brick is NOT SHOT: no polish check this box. Shoot it waking (stand still on the rim, the landing lights) upright and sideways,
  Normal and Easy, before calling it done.
DESIGN QUESTION for the lead (asked in the message): lines-3-1.md:15 calls T "the dark shelf walk, no drop under it". This brick has a
90-110 px walk-off step DOWN (nothing to fall into), so it drops a little before D_, where 3-1.teach.drop says "Stop, look, then drop".
A LEVEL rim needs a gap wider than his body (dark.ts:98, a rim is an end that does not run on into a neighbour at his height), which
puts World 3's soft pit (pitDepth 130) under the way on. Recommendation: keep the short step (safe by shape, no fall), or rule level.
Method used: level.md rules 23 and 27 (the beat read from the LAID code), the brick rules (widths, 120 px minimum, scale against Pokey).
Lessons applied: D151 (a new brick in the pool moves other stages' rolls: every World 3 test file run WHOLE after adding it, which caught
3-2), D19 (the test calls buildGen2Stage, what the stage calls), D30 (stamp from date), D57 (ReadNotifications before the report).
Own misses (both caught by their own reds before any commit): test [10] first read node n1 (the arrival) instead of the teach token's
node; phases ['ki','sho'] let 3-2 take the brick. Method update (PROPOSED): a teach-only brick carries `phases: []` and `jobs ['teach']`
(level.md, the brick rules): a phase is how a non-job node picks, so a teach brick with phases leaks into every stage pool without `feel`.
## EXACT NEXT STEP (box 7, KIT-W3a-g; written 12:01 PM ET Sat 11-28 by `date`)
Head: t-kit-w3a = the merge 8a106fd83 + the pick fix commit (this one). Logs: box7/ here.
STEP 1 DONE: origin/t-eng-w3 f7e76b765 merged BY HASH into 38c1b2b20 (8a106fd83). ONE conflict, w3Noise.test.ts: the union (KIT-W3a's
PLANTED wood-across-the-fall test, closed with `});`, then ENG-DROP's five tests byte for byte); w3.ts and pipeline.ts auto-merged.
probe/w3ids.mts: 38c1b2b20 183 lines / 16 sections; f7e76b765 133 / 11; merge 183 / 16 = the union (pool: all 16 + all 11, none
extra; probe/ids-*f7e76b765*.txt, ids-38c1b2b20.txt). w3Noise test names 8 + 12 -> 13 (ENG-DROP's row-test rename kept). On 8a106fd83:
tsc 0; generality PASS (68 files, 26/26 known); w3Tower 9/9; w3Level 5/5; w3HazardAsks 7/7; w3 10/12, fail 2 = :166 head room
'normal 9: x 774-844, y 8434 lies 68 px under x 745-925, y 8366' and :196 'easy 11: tower: a blind drop off the piece at x 31-211,
y 4150: 497 px' (the same inherited tower wood: THE TOWER GUARANTEE's, not this branch's); w3Noise 11/13, fail 2 = punch :4 :5,
'gen2 3-2: no section fits node n9 (goal)' (box 5's pick bug: the drops' dropClear on the flat punch toy refuses every roll, so the
search runs on into a 3-2 seed that throws).
STEP 2 DONE: the pick fix APPLIED (that red remained): toyFits (each toy by its own property; punch = sleeper on its floor), a
missing toy named once, one PLANTED test. The .patch's call search to seed 160 NOT taken (the call is on 3-2's row now and fits in
1-40). The .patch is deleted (in the code). w3Noise WHOLE: 14/14 (box7/fix-w3Noise.txt); tsc 0. Fix off = the merge's 11/13 above.
NEXT: step 3 waits on the lead's TOWER GUARANTEE hash: merge it BY HASH, tsc + generality + the five files whole, then the six
configs 1-40 x both (`GEN2_DRAFT=3-1 [KEEP=<id>] npx tsx reference/qa-reports/KIT-W3a/probe/widths.mts`, two at a time). Step 4: the
roll (scratch worktree of the head + origin/t-audit-w3's AUDIT-W3/scratch.patch applied with `--exclude=src/game/gen2/worlds/stageTable.ts`,
its 3-1 row hand-set to `kit: (process.env.AUDIT_CODE ? 'w3-audit' : 'w3'), travel: (process.env.AUDIT_TRAVEL ?? 'down') as never`,
`...W3_DOWN_TOWER` added to w3AuditBricks' return and import), `SEEDS=8 AUDIT_CAP=20 ./tools/audit/roll.sh 3-1 w3 "<code>" down down`
with the code of KIT-W3b rolls/codes-trim-rolled.txt (ENG-DEAL's run).
STEP 4 BASELINE (before the tower merge; 12:06 PM ET): rolled on 8a106fd83 (= this head's game code), 8 seeds x both:
roll-3-1-8a106fd83.txt CLEAN 16/16, BUT it is not 3-1's whole string: probe/beats.py (asked vs LAID code, per node) gives 13 of 14 beats
PROVEN 16/16 and n1 `Tg1` OFF 16/16, laid as P (practise). Cause: the harness brief `teaches: []` (w3Audit.ts:50 in the audit patch;
w3Tower.test.ts:55 the same) makes pipeline.ts:646 turn every teach node into practise. Kept as a teach (AUDIT_TEACH=down,
roll-3-1-8a106fd83-teach-down.txt): CLEAN 0/16, 'pool short at slot 2/3/4 (n2 teach: no section for the job left)' on all 16 (refused
at pipeline.ts:813-814: a teach node takes only a section whose `teaches` matches; NO World 3 section sets `teaches`, w3.ts has only
W3_LESSON at :54), plus 3 tower blind drops 310-327 px (each on both settings) and 1 easy flags line. THE TEACH BEAT IS MISSING: a
data gap (a tower brick that teaches 3-1's lesson). lines-3-1.md:15 puts `3-1.teach.still` before **T** ("the dark shelf walk, no
drop under it"): RECOMMENDATION (asked the lead, no answer yet): W3_LESSON gains `still`, and a dark shelf-walk brick, content 'ground',
`teaches: W3_LESSON.still`, no drop under it, joins W3_DOWN_TOWER (`teaches` is a plain string, types.ts:552); then the roll's brief
sets teaches ['still'] (AUDIT_TEACH=still) and n1 must read back T on 16/16.
THE LEAD'S ANSWER (received in box 7, its words): n1 Tg1 teaches the GLOWWORM STILLNESS (3-1.teach.still). Build the TEACHING BRICK in
W3_DOWN_TOWER (or a level section, whichever the pipeline's teach path reads): a short SAFE dark stretch (no lethal fall under it, a
floor within a short drop); ONE glowworm patch that wakes on a stand-still, the way on visible only once it wakes; `teaches` = the dark
piece's own teach key (grep the DARK piece and pipeline.ts:646/:813 for the key the engine expects; never invent one). Same rules as
every brick (widths, the 120 px minimum) and its test with a PLANT (teaches removed -> the roll's n1 back to practise, RED). Then the
roll CLEAN 16/16 with n1 PROVEN a teach. Box 7's grep: no dark/glow teach key exists yet in src/game/gen2 (dark.ts, w3.ts,
pipeline.ts); the keys in use are W1's move names (w1.ts:366 'jump', :664 'double', :425 'bounce'); W3_LESSON has only `down`
(w3.ts:54); dark.ts:7 names GLOW ('darkToGlow', zones.ts GLOW_REACH). Check M.lessons, teachFirstScan and the brief's teaches path for
the key before naming one; if none exists, ask the lead (do not invent). After step 3's tower merge: re-read the 3 blind drops
(310-327 px) and the easy flags line, each with file:line.
NEXT (lead's addition, after step 4, before the freeze): wire 3-1's approved words (origin/t-story 0c163652
reference/story/lines-3-1.md, `git show`): 3-1.teach.still/.drop/.puff, 3-1.dot.sky, 3-1.way (only if wayside.ts has a stage-1 slot),
3-1.mission, 3-1.clue (changed), the journal lore (changed); retire float.dark, hint.3-1.dark, hint.3-1.open, hint.3-1.spores as the
file says; then playerText.test, storyTipScan, teachFirstScan on 3-1 and tipwalk whole, with counts.
STEP 3 BASELINE (the six configs on this head's game code 8a106fd83, BEFORE the tower merge; 12:18 PM ET; box7/probe6/):
all five 78/80 (reds e11 e19, the 497/498 px blind drops: the tower guarantee's), throws 0; root-down 80/80, two-roots 80/80, cap-down
80/80, throws 0; cap-steps 78/80 (n33 e33: a 319 px blind drop at x 283-463 y 10965, box 5's case), shelf-hops 74/80 (n13 n24 n36
e13 e24 e36: blind drops 307-314 px, each on both settings), throws 0 (both finished just past the line). Every red is a tower blind
drop over TOWER.see 300 (the guarantee's class): re-probe after step 3's merge.
Method used: level.md rules 23 (ready on a real row), 27 (judge what was BUILT: the beats read from the laid code), 14 (each number names
its head). Lessons applied: D19 (a harness must call what the stage calls: the audit brief's teaches [] is not 3-1's), D36 (status -sb
before each commit, ls-remote after each push), D30 (stamps from date), D57 (ReadNotifications at each push). Method update (PROPOSED):
rule 23's check adds "every asked beat reads back in the LAID code (probe/beats.py), on 16/16": 'clean 16/16' hid a teach laid as a
practise. Own miss: one commit carried the lead's session id in its Claude-Session line; amended before its push (never pushed wrong).
Not run on this branch in box 7: the full unit suite and the perf gates (step 5's one gate run). Turnover note: not rewritten (box, not
task end).

## EXACT NEXT STEP (box 6 STOPPED by the lead on Matt's ruling, the weekly usage limit; written 12:37 PM ET Fri 11-27 by `date`)
Head: t-kit-w3a 1a14f49ac (the step 1 merge, pushed) + this commit (docs only). The box 6 section below is true to 1a14f49ac.
Not done, in order, for whoever the next lead sends:
1. w3Noise's pick fix is NOT in the code: it is saved UNVERIFIED as w3Noise-pick-UNVERIFIED.patch here (punch no longer goes through the
   drops' dropClear; the call's pick scans seeds 1-160 by property, first fit 48; a missing toy is named once; one PLANTED test). Its run
   was stopped before any test reported. `git apply` it, run w3Noise.test.ts whole, expect call + punch + the new plant green and moss /
   stone still red by name (step 2), then commit.
2. Step 2 (the drop toys) waits on the lead's answer to PUSHBACK.md.
3. The brief's steps 3-7 (landed ENG-CATCH-e / ENG-DEAL merges, t-eng-w3 now f3014145c with ENG-ROOT, the six-config probe 1-40 x both,
   3-1's after-roll, stills, one gate run, one landing) were not started.

## EXACT NEXT STEP (box 6, written 12:32 PM ET Fri 11-27 by `date`; box 5's step below is carried into the lead's box 6 brief)
Head: t-kit-w3a = this commit, the MERGE of origin/t-eng-w3 51ef0c6ab (KIT-W3b box 2's 3-2 content) into 2a18464da (named).
STEP 1 DONE (the merge): w3.ts conflicted in 3 hunks (imports; the tower block against KIT-W3b's level block, about 300 lines; the
pool), w3.test.ts in 1 (imports). Resolved as the UNION: both import lists; the tower block then the level block, byte for byte; the
pool `[...W3_DOWN, ...W3_DOWN_TOWER, ...W3_LEVEL]`. Proof (probe/w3ids.mts on each tree; probe/ids-*.txt): 2a18464da 8 sections /
29 pieces / 22 sockets / 19 exports; 51ef0c6ab 11 / 42 / 50 / 23; merge 16 / 65 / 64 / 30 = the union exactly; no line of either
parent's list is missing from the merge but the pool line, which is their union in order. Every line the merge drops from a parent was
changed by the other parent from the base 9818cc87d (git diff checked: w3.test's cast check -> castLeaks(), KIT-W3b's ruling a; the
head-room and drawn checks, my box 4). The level bricks' `feel` (W3_LEVEL_STAGES) keeps them out of 3-1's pool, so 3-1 rolls as before.
Counts on the merge: tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known); w3Tower.test 9/9 pass; w3Level.test (KIT-W3b,
the 3-2 file t-eng-w3 added) 5/5; w3.test 10/12, fail 2, BOTH INHERITED (the same file on 2a18464da alone: 10/12, the same two, the
same text): w3.test.ts:166 head room 'normal 9: x 774-844, y 8434 lies 68 px under x 745-925, y 8366' (a 180 px catch bough 68 px
over cap-down's 70 px cap: tower wood) and w3.test.ts:196 'easy 11: tower: a blind drop off the piece at x 31-211, y 4150: 497 px' (e11,
ENG-CATCH-e's). w3Noise 0/8 on the merge; the SAME 0/8 with the same errors on 2a18464da alone (MINE, from box 5: t-eng-w3 51ef0c6ab
alone is 7/7): 'no roll of 3-1's draft lays the call toy' x3, '... the punch toy' x2, '... the moss toy' x3. Causes: punch, my box 5
bug (w3Noise.test.ts:152-153 applies the drops' dropClear to the flat punch toy, which has no top, so no roll can pass); call, no roll
of 1-40 stands the stone inside the ocelot's patrol since box 5's narrowing moved the rolls (seeds 41-160: 48 63 96 118 do); moss and
stone, step 2 below. 3-1's rolls are the SAME on 2a18464da and the merge (8 rolls, both settings: sections, pieces, animals, errors).
STEP 2: PUSHBACK (PUSHBACK.md here): no World 3 level-stage row exists, and on 3-2's config over World 3's real kit the run lay never
lays the 400 px drop (0 of 40; World 3's corridor). Nothing laid for step 2; the lead's call.
t-eng-w3 MOVED after the brief: f3014145c (ENG-ROOT landed: pipeline.ts, firsttimer.ts, w3.ts 3 lines). Not merged here (the brief
names 51ef0c6ab); it goes in with step 3's landed merges unless the lead says otherwise.
NEXT: step 3 (wait for the lead's LANDED hashes of ENG-CATCH-e and ENG-DEAL; merge each named; tsc + generality; probe the six configs
1-40 x both, two at a time), then the brief's steps 4-7.


## EXACT NEXT STEP (box 5, written 11:54 AM ET Fri 11-27 by `date`; box 4's step below is DONE to its item 1, the rest carried here)
Head: t-kit-w3a 37a0d67b4 + this commit = 29e074252 (merge of ENG-CATCH-d's FROZEN candidate 6d296c1b7, named) + de6feebff (the width
bar) + 37a0d67b4 (w3Noise's drop pick by property). tsc 0, generalitycheck PASS (26 literals, 26 known) at 29e074252 and de6feebff.
NOT GATED, NOT LANDED: blocked on tower wood (rule 26, asked of the lead) and on ENG-DEAL, which has not landed on t-eng-w3 (its head is
still 51ef0c6ab); ENG-CATCH-d's landing hash has not come either.
DONE this box:
- Step 1: merged 6d296c1b7 (named). On it, before narrowing, all five together on 1-40 x both: 80/80, no throw. Laid widest: root-down
  641, two-roots 943, cap-down 1080, cap-steps 1129, shelf-hops 1091.
- Step 2, the width bar (APPROVED by the lead this box): a down brick's DECLARED widest roll = widest widths + widest gaps + EASY_LANDING
  (48) on every landing piece (layLocal adds it on Easy; that pad IS the "about 11%": cap-steps had 960 px of widths and 4 landings, so
  1152, which laid 1142 and threw). Bar: at least 10% under the 1140 storey = 1026 (w3.ts W3_TOWER_WIDEST 0.9). Narrowed (exits kept wide,
  every piece at least 120 px): cap-down a 120-130, lip w 140-160 (c 260-280 kept); cap-steps a and s 120-130, b 210-220, lip w 120-130,
  c 210-224; shelf-hops a 124-134, b and c 136-140, gaps 80-89 (d 190-200 kept). Declared / laid widest (1-40 x both, each brick alone):
  root-down 648 / 647, two-roots 956 / 949, cap-down 1024 / 1013, cap-steps 1026 / 1019, shelf-hops 1025 / 1017. No throw in any config.
  w3Tower.test: 'every down tower brick declares its widest roll at least 10% under a storey' PASS + its PLANT (cap-steps at its box-4
  widths) refused by name ('w3-cap-steps declares 1152 px'). Only those two tests were run; the whole w3Tower file was NOT re-run.
- Step 4, RE-PROBE 1-40 x both, the six configs on de6feebff (probe40-box5.txt here; probe/widths.mts): all five 78/80 (e11 e19);
  root-down 80/80; two-roots 80/80; cap-down 80/80; cap-steps 78/80 (n33 e33); shelf-hops 74/80 (n13 n24 n36 e13 e24 e36). Every red is a
  'tower: a blind drop off the piece', TOWER WOOD:
  - e11 x 31-211 y 4150 497 px; e19 x 33-213 y 4109 498 px (180 px = TOWER.catchW, at the left wall: a catch bough with nothing in view
    under it);
  - n33/e33 x 283-463 y 10965 319 px (180 px: a catch bough);
  - n13/e13 x 535-892 y 3382 311 px; n36/e36 x 578-930 y 3418 314 px (352-357 px pieces: no brick lays one, so storey wood); n24/e24
    x 475-605 y 6639 314 px (130 px: shelf-hops' a) and x 703-929 y 9889 307 px (226 px). The fall-line hole class from box 3's ruling.
  Sent to the lead with my reversible recommendation: keep the narrowing, send these shapes to ENG-CATCH-d. NO RULING YET.
- Step 3, w3Noise:317 (moss): NAMED to the lead. On this head every clean Normal roll (1-40) that lays a drop toy has wood inside its
  400 px fall (seeds 2 3 8 9 13 15 17 20 27 32): mostly 180 px catch boughs 287-290 px under the top (the tower's own catch for a fall past
  TOWER.see 300; seed 2 also has a whole storey 287 px under the top, x 242-929 y 9698, where he lands). w3Noise.test now picks a drop
  roll only when its fall column is clear (dropClear, with a PLANTED test), so the moss and stone tests fail by name: "no roll of 3-1's
  draft lays the moss toy". That is the honest state, not a fix. The lead's call: shorten the drop to what a down tower allows (a design and
  noise number: LOUD.landing carries 360 px only off 400), or lay the drop toys outside a tower.
THE LEAD'S RULINGS (arrived just after this hand-over was written; they replace the open asks above):
- KEEP the narrowing (it is the rule).
- e11, e19, n33 (and the others above) go to a NEW engine box, ENG-CATCH-e: a down tower never returns a lay with a miss (a miss its mend
  cannot fix refuses the roll by name; the seed search skips it). Its FROZEN hash comes to box 6. n33's brick: w3-cap-steps ALONE (n33 and
  e33, x 283-463 y 10965, 319 px). Repro: `GEN2_DRAFT=3-1 KEEP=w3-cap-steps VERBOSE=1 SEEDS=33 npx tsx reference/qa-reports/KIT-W3a/probe/widths.mts`.
- The drop toys: LAY THEM OUTSIDE A TOWER, on a level-stage row where the 400 px drop is in view, keeping dropClear and its plant. The drop
  number does NOT change (3-5's design).
- The gate run and the ONE landing wait for ENG-CATCH-e's hash.
1. Box 6: `git fetch origin +refs/heads/t-kit-w3a:refs/remotes/origin/t-kit-w3a && git checkout -B t-kit-w3a origin/t-kit-w3a`; npm ci
   --legacy-peer-deps in the background; ReadNotifications FIRST: the lead's rulings on (a) the tower-wood reds above and (b) the drop toys,
   ENG-CATCH-d's landed hash, and ENG-DEAL's landed hash.
2. Merge ENG-CATCH-d's landing (and any new mend for the shapes above), named; tsc + generalitycheck; RE-PROBE the six configs on 1-40 x
   both (`GEN2_DRAFT=3-1 VERBOSE=1 [KEEP=<id>] npx tsx reference/qa-reports/KIT-W3a/probe/widths.mts`, about 3.5 min each, two at a time):
   80/80 each is the bar, and the narrowed widths stay inside the bar.
3. The drop toys on the lead's ruling (commit before planting).
4. Merge ENG-DEAL's LANDED hash; 3-1's after-roll (4 seeds x both, against box 4's 22 lines). Still owed: the lead asked for the narrowed
   widths in stills. Rule 29: no stills of a stage whose bots are red, so shoot them once the probe is 80/80.
5. Tests: w3Tower.test (the WHOLE file), w3.test, w3Noise, w3HazardAsks. Then ONE gate run on the frozen candidate (packet 7: tsc,
   generalitycheck, the CI tool line, the suite in 6 shards, THE LOCK GATE as two runs with its counts line, seedlist --check per list
   touched), ONE landing onto origin/t-eng-w3 (no force, never rebase), the hash and numbers to the lead.
Learned (box 5): a percentage guessed from two laid widths ("about 11%") hid a fixed per-piece cost: Easy's 48 px pad on every landing.
Compute the widest roll from the template, never from a ratio. Narrowing changed the storeys and brought out 10 tower-wood reds that the
old widths hid, so a brick's change re-runs every config on the whole seed range before anything is called clean. A test toy whose drop
is past the tower's TOWER.see is caught by the tower's own invariant: check a toy against the world's lay rules before writing it.
Lessons applied: D151 (pick by property), D153 (no gate without its counts line: none claimed), D154 (proved on 1-40, not 1-12), D156
(generalitycheck with tsc at each step), D128 (stamps from `date`).
PROPOSED RULE for level.md (the lead approved the bar this box; its wording is for the lead's retro): "A tower brick's widest roll is
DECLARED from its template (widest widths + widest gaps + EASY_LANDING per landing piece) and is at least 10% under a storey (1026 of
1140). Check: the kit's tower test computes it and refuses a brick past it by name (w3Tower.test, planted)."
## (box 4's step, DONE to item 1; carried into box 5's) EXACT NEXT STEP (box 4, written 10:35 AM ET Fri 11-27 by `date`; box 3's step below is DONE to its item 2)
Head: t-kit-w3a = 05071f33d (merge of ENG-CATCH-b's frozen 861e2a22e, on ENG-CATCH 8a204af87) + 358787809 (rulings 1-3) + this commit
(shelf-hops narrowed, the w3Tower plants re-picked by property). tsc 0. w3Tower.test 7/7 pass (the f brick counted + planted). NOT GATED,
NOT LANDED: the ONE gate run and ONE landing wait for ENG-CATCH-c's candidate hash (the lead's message, box 4).
DONE this box: ruling 1 'descent' in W3_BOUNCE_JOBS (every 'n3 descent: no bounce section left' line GONE, 12 of 12). Ruling 2: World 3's
DOWN f brick w3-shelf-hops (w3.ts: four branch shelves, plain hops 80-100 px across and 60-80 px down, 140-200 px wide, 960 declared /
about 1066 laid, inside the 1140 storey; 1030 declared laid 1143-1144 and threw, so narrowed). Ruling 3 (w3.test.ts): the drawn test knows
World 3's cap (offKit: a 70 px bouncy piece 30 px up on its shelf, W3_ART.bounce has bounce#cap-w3, BOUNCE_FRAMES has cap-w3) with a
PLANTED test (a shelf typed bouncy -> red; the cap-w3 frame gone -> red); head room (:129) learns the cap on its own shelf (headRoomHits)
with a PLANTED test (70 px solid wood 30 px over a shelf -> red; a shelf 40 px under the cap -> red).
w3.test + w3Noise ONCE on 5e4fdf7b6 (box 4): 14 pass, 5 FAIL. :170 drawn + both new plants PASS; :129's '30 px under a cap' line GONE.
The 5: w3.test:124 'every roll clean' (easy 2: x 734-822 y 9600 454 px, x 516-658 y 9751 303 px), :129 head room (normal 13: blind drop
x 1017-1197 y 8740 321 px), :143 vine (easy 2, the same), :191 'a catch hands on' (normal 7: catches x 954-1134 y 2898, x 226-406 y 5439):
ALL the probe's tower-wood cases below (ENG-CATCH-c's). w3Noise: 4 of its 5 reds now PASS (the call toy is laid again, by property);
1 left, w3Noise:308/317 'moss: the sleeper lies about 300 px past where he lands (260 px)': the picked drop roll lands him 40 px further
along than SLEEP_T assumes: box 5 reads it (the sleeper's t from the landing the roll really lays, or the first roll where the drop
lands as designed, by property, D151), the kit's own, not tower wood.
1. Box 5: `git fetch origin +refs/heads/t-kit-w3a:refs/remotes/origin/t-kit-w3a && git checkout -B t-kit-w3a origin/t-kit-w3a`; npm ci in
   the background; ReadNotifications FIRST (ENG-CATCH-c's hash, and the lead's call on the shelf-hops cases below).
2. PROBE (probe12-box4.txt here; SEEDS=12 both): all FIVE together 20/24, reds n7 e2 e4 e7; root-down 24/24, two-roots 24/24 alone;
   shelf-hops ALONE 13/24 (19 blind drops). The four without hops: the lead's 22/24 (n8/e8, ENG-CATCH-c's rule-4 bough, 389 px). Cases:
   - n7/e7 "a catch passes its storey: catch x 226-406 y 5439, vine x 314, past its storey at y 5617" (and e7 x 954-1134 y 2898): a tower
     catch (180 wide) under a turn vine: tower wood, ENG-CATCH-c's.
   - e2 "blind drop off x 734-822, y 9600: 454 px" and "x 516-658, y 9751: 303 px"; e4 "x 144-324, y 5777: 392 px". 516-658 (142 px) is a
     shelf-hops hop shelf b/c: its far end overhangs the hop gap, and the storey under it lies 303 px down (TOWER.see 300); 734-822 (88 px)
     is narrower than any brick piece (140 least): a tower bridge. The same class as box 3's cap-shelf hole (the lead's box-3 ruling: the
     storey's hole under a brick piece's fall line is tower wood). Hops alone: e9 x 515-653 y 11152 310 px, x 731-813 y 11008 454 px; e12 x
     561-645 y 8780 351 px. RECOMMENDATION (reversible, my own branch): hops stays IN (ruling 2's brick); its fall-line holes go to
     ENG-CATCH-c with the cases above. The other way (a data dodge: hop gaps under a walk-off) is refused (rule 26).
3. 3-1's AFTER-ROLL (box 4; after4-31-w3.txt / after4-31-wide.txt here; worktree on the head + AUDIT-W3 scratch.patch + W3_DOWN_TOWER in
   w3AuditBricks): box 3's 24 lines -> 22 (w3) / 21 (wide), clean 0/8 each. By line against box 3's 24:
   - 12x "pool short (n3 descent: no bounce section left)": GONE (ruling 1).
   - 12x "ask n13 Sf1_<: content 'f': 3 of 3 ground": still 12, now "1 of 3" / "2 of 3 sections are ground": shelf-hops IS laid in n13 on
     every roll (w3Tower.test asserts it), the other slots are the way down's drops because the deal leaves n13 UNTYPED (box 3's finding:
     the deal does not follow the code's letters). THE DEAL'S, not a brick's: ENG-ASKS's lane / the lead's call. A data dodge (a second
     falling floating brick to fill the node's three slots) is possible but would not fix the deal; ask the lead before adding one.
   - NEW (10 lines w3): 5 blind drops (x 657-739 y 3864 351 px; x 415-513 y 7544 351 px; x 707-1107 y 12744 358 px), 4 "catch passes
     its storey" (x 208-388 y 12559; x 212-392 y 4548), 1 flags (easy: none before n5, 14183 px). Wide also 2 flags lines (5347 px apart).
     Tower wood (pieces 82-98 px and 180 px catches) except the flags lines: read them on ENG-CATCH-c's merge.
4. Ruling 4 (w3Noise): its `built()` ALREADY picks by property (the first clean Normal roll of seeds 1-40 that lays the toy, w3Noise.test
   :130-149), so 'no roll lays the call toy' is a property miss, not a pin: run w3Noise once on the head; if still red, read which rolls
   lay the toy but are not clean (st.gen2.errors) and name them (tower wood -> the lead), never widen the 40 or drop the clean bar.
5. Then on ENG-CATCH-c's hash: merge it (named), re-probe all five on 1-12 x both (24/24 the bar, each alone too), w3Tower + w3 + w3Noise,
   the after-roll by line against THIS box's 22, the gates ONCE (packet), the lock as TWO runs with the counts line (D153), LAND ONCE.
## ENG-CATCH-b repro (R-165.534; the lead's ruling, box 3: the storey's hole under a brick piece's fall line is tower wood)
Branch t-kit-w3a 88b0a0304 (= 610ef2e63 + t-eng-catch 8a204af87; cap-steps back in W3_DOWN_TOWER, all four tower bricks in the kit).
Repro: `GEN2_DRAFT=3-1 KEEP=w3-root-down,w3-two-roots,w3-cap-down,w3-cap-steps VERBOSE=1 npx tsx reference/qa-reports/KIT-W3a/probe/patch.mts`
-> 10/12, reds easy 2 and easy 4 (each brick alone 12/12; root-down + two-roots + cap-down 12/12).
- EASY seed 2: "tower: a blind drop off the piece at x 650-919, y 7121: 481 px to its landing (in view: within 300)". The piece is plat 46,
  w3-cap-steps' cap shelf b (section s15 w3-cap-steps@n5, laid LEFTWARD, x 182-1256: s plat 45 x 919-1109 y 6991, b 46, cap 47 x 702-772
  y 7091, lip 48 x 456-650 y 6946, exit shelf c 49 x 182-456 y 7096). Next: s16 w3-ledge@n6 (a rest) plat 50 x 136-554 y 7377; the
  tower's floor on that storey starts at plat 100 x 654-716 y 7377 (then 101 x 716-1033). THE HOLE: x 554-654 at y 7377, under b's far
  end (x 650); a walk off b falls through it 481 px to the storey after.
- EASY seed 4: the same shape, plat 44 (b) x 610-896 y 7021 (s15 w3-cap-steps@n5, x 142-1256), cap 45 x 666-736 y 6991; next s16
  w3-ledge@n6 plat 48 x 96-511 y 7273; tower floor plat 105 x 611-676 y 7273. THE HOLE: x 511-611 at y 7273 under b's far end (x 610);
  the fall 477 px.
- NORMAL and EASY seed 8 (SEEDS=12; probe12.txt: all four 20/24, reds n8 e2 e4 e8): "a blind drop off the piece at x 1039-1219, y 7936:
  389 px". Plat 163 is TOWER wood (a catch bough, 180 wide, tower ids 113-185 around it), over s18 w3-cap-steps@n7 / s19 w3-cap-down@n7;
  under it at y 8325 plats 118 (652-832) and 119 (918-1098); its right end x 1098-1219 has nothing within 300 px (wall plat 185 at
  1219). `GEN2_DRAFT=3-1 D=normal S=8 Y=7936 npx tsx reference/qa-reports/KIT-W3a/probe/diag.mts`.
- The shape is general (cap-down too): a bounce brick's cap shelf b runs on under the lip, and its exit shelf c (150 px under the lip)
  lies ABOVE b; a walk off b's far end is caught only by the storey below. Diag: `GEN2_DRAFT=3-1 D=easy S=2 Y=7121 npx tsx reference/qa-reports/KIT-W3a/probe/diag.mts` ( the sections in order and
  every platform within 200/520 px of y) is the probe's x-y read; the same lines come from the probe's VERBOSE output.

## ENG-CATCH repro (R-165.526; the lead's ruling 11-27: the engine lane starts here)
Branch t-kit-w3a, the head that carries this line (base 13135bf6b t-eng-w3). The 3-1 DRAFT (stageTable DRAFT_TABLE '3-1', World 3's kit,
travel down), readied as tools/engine/draft.ts readies it. Repro: `GEN2_DRAFT=3-1 KEEP=<id> VERBOSE=1 npx tsx
reference/qa-reports/KIT-W3a/probe/patch.mts` (seeds 1-6 x both, only that brick of W3_DOWN_TOWER / W3_PARKED in the kit).
- w3-cap-down, EASY seed 1: the tower's catch bough x 934-1114, y 6996 (catchW 180, platform id 180), laid under the open end of the
  tower's own bridge x 608-1000, y 6863; the brick's exit shelf is x 750-1069, y 7193; the bough's right end drops 370 px to the next
  storey (x 1003-1183, y 7366), TOWER.see 300: "a blind drop off the piece at x 934-1114, y 6996: 370 px".
- w3-cap-steps (PARKED), NORMAL and EASY seed 5: the tower's run-on of the lip, x 718-934, y 9346 (id 174, level with the lip 564-718),
  over the exit shelf x 718-952, y 9496; its end's fall line misses the shelf and drops 323 px to y 9669.
- w3-cap-steps, NORMAL and EASY seed 3: "a catch passes its storey": the catch x 799-1280, y 8659, where the vine at x 824 stops, runs wall
  to wall and hands him past his storey at y 8944.

## EXACT NEXT STEP (box 3, written 10:09 AM ET Fri 11-27 by `date`; box 2's step below is DONE to its item 3)
The lead's ruling (box 3): cap-steps stays IN; the storey hole under a brick piece's fall line is ENG-CATCH-b's (R-165.534, tower wood,
rule 26); NO landing until all four bricks roll 12/12 together (Law 7). Head: t-kit-w3a 0785b486e + this commit (merge of t-eng-catch
8a204af87 in; cap-steps back, W3_PARKED gone; w3Tower.test; the repro above). tsc 0 on 0785b486e.
1. Box 4: `git fetch origin +refs/heads/t-kit-w3a:refs/remotes/origin/t-kit-w3a && git checkout -B t-kit-w3a origin/t-kit-w3a`; npm ci
   (--legacy-peer-deps) in the background; ReadNotifications FIRST (ENG-CATCH-b's frozen candidate hash comes from the lead).
2. w3.test / w3Noise.test on 0785b486e: 8 pass, 9 FAIL (the base t-eng-w3 f79963053 was 0 fail: these are the four bricks'). By cause:
   - ENG-CATCH-b's (tower wood, wait for its merge): w3.test:108 'every roll clean' (easy 2, the repro); :129 head room "normal 1: x 340-575,
     y 2844 lies 30 px under x 462-532, y 2814" (462-532 is a 70 px CAP, 30 px up on its shelf: read it first, it may be the test not
     knowing a cap (CAP_UP 30, stood on, not walked under); if so the test learns caps with a planted case, never a skip); :143 'a catch
     crosses a vine' "normal 8: a blind drop off x 1039-1219, y 7936: 389 px" (seed 8: past the probe's 1-6; the 1-12 probe is
     probe12.txt here: 20/24, seed 8 is a tower catch bough, in the repro; ENG-CATCH-b has every line).
   - THE KIT'S OWN (box 4's work, no engine): w3.test:170 "piece 14 is drawn as bounce": W3_DRAWN lacks 'bounce'; World 3's cap is
     bounce#cap-w3 (W3_ART.bounce): teach the test the cap is World 3's own (assert the art row is bounce#cap-w3, planted: World 1's
     mushroom -> red), never just add 'bounce' to the set. w3Noise.test:188/227/.../planted (5 tests): "no roll of 3-1's draft lays the
     call toy" and "he walked off the top and landed on the toy floor": the toy section is crowded out of the draft's rolls by the tower
     bricks (the draft's deal changed). Find how w3Noise picks its roll (a seed that laid the toy before) and re-pick by property from
     the new rolls (D151: by property, never by number); if NO roll of the draft lays the toy now, that is the kit's deal: name it to the lead.
3. When ENG-CATCH-b's frozen hash comes: merge it (named), re-probe all four (each alone and together, seeds 1-6 x both, AND SEEDS=12),
   re-run w3Tower / w3 / w3Noise, then 3-1's after-roll again (below), then GATES ONCE (packet item 5: tsc; CI tool line; suite in 6
   shards; lockall --check ONE run, 102 stages, NO listed stage moves; seedlist --check: no World 3 list exists, the lists the merge
   touches only; generalitycheck; freeze per D115 with src/game/gen2/proven/ writable), then LAND once on origin/t-eng-w3 (merge, never
   rebase, no force; re-run tsc + lockall after), and send the lead the hash, each shard's totals, the four counts and the after-roll.
4. 3-1's AFTER-ROLL (box 3, 4 seeds x both, `AUDIT_CAP=20 ./tools/audit/roll.sh 3-1 w3|wide "<code>" down down` in a scratch worktree
   of the head + origin/t-audit-w3's scratch.patch + W3_DOWN_TOWER in w3AuditBricks): after-31-w3.txt / after-31-wide.txt here.
   BEFORE 180 refusal lines each, 0/8 clean. AFTER 24 lines each (w3 and wide the same), 0/8 clean: every c / b gap line is GONE
   (108 before). The 24 left, named:
   - 12x "pool short at slot 5/6 (n3 descent: no bounce section left)": the letterless D_ (n3) is DEALT a bounce (the graph's n3 content
     'bounce', n13 none: the deal does not follow the code's letters); no bounce brick serves 'descent'. Tried in scratch only: 'descent'
     in W3_BOUNCE_JOBS clears all 12 (exp: 2 tower blind drops 319/321 px appear instead, ENG-CATCH-b's class) -> THE LEAD'S CALL: a
     bounce brick that serves a descent (data, a missing job) or the deal placing letters (engine, ENG-ASKS's lane). Not landed.
   - 12x "ask: node n13 'Sg1_<': content 'f' (floating): 3 of 3 sections are ground": n13 (Sf1_<) asks f and gets ground: the same deal
     (it is left no content). ENG-ASKS's lane / the lead's call (BUILD-31's own brief may set it).
## Box 2's step (DONE to item 3; written 9:21 AM ET Fri 11-27 by `date`; box 1's step is done to its item 2)
1. Box 3: `git fetch origin +refs/heads/t-kit-w3a:refs/remotes/origin/t-kit-w3a && git checkout -B t-kit-w3a origin/t-kit-w3a`;
   `npm ci --legacy-peer-deps` in the background. ReadNotifications FIRST: the lead's ruling on cap-down (asked in box 2, see below).
2. Where b stands (the lead's ruling 1, 11-27): w3-cap-steps PARKED (W3_PARKED in w3.ts, out of the kit; 8/12, its 4 reds are above,
   all tower wood; variety cost: ONE bounce shape in the down tower until it returns). NO landing until ENG-CATCH merges and cap-down
   and cap-steps re-probe clean; then the down kit lands ONCE, cap-steps back in W3_DOWN_TOWER. w3-cap-down kept, ledge 290-310 (shuts the double: a double flick from 70 px reaches 283-287 px, reach.ts), 11/12: easy
   seed 1 is a blind drop off the TOWER'S OWN catch bough (towerCatches, x 934-1114 y 6996, under its bridge 608-1000 y 6863; its right end
   overhangs the exit shelf and drops 370 px, TOWER.see 300): ENG-CATCH's (ruled). 13 data variants tried (probe/patch.mts,
   PATCH='b.w=290,310;exitDy=..'): none clean but ledge 240-260, REJECTED (opens the double past the bounce). 290-310 APPROVED.
   Three bricks together (root-down, two-roots, cap-down): see "Probes" below.
3. The counting test (new src/game/gen2/worlds/w3Tower.test.ts): W3_DOWN (w3Ledge/w3Drops/w3Walk) are UNTYPED in w3.ts (no content /
   jobs); type them in the test the audit kit's way (origin/t-audit-w3 reference/qa-reports/AUDIT-W3/scratch.patch, w3Audit.ts
   w3AuditBricks + auditKit: drops 'ground', walk 'floating', ledge as arrive/rest/exit) with W3_DOWN_TOWER as is; readyDraft('3-1') then
   buildGen2Stage({config, kit, seed, difficulty}) with kit = LISTED['3-1'].kit() whose manifest graphs.list is ONE graph of 3-1's
   trimmed code `A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E` and briefs['3-1'] dealExact. Assert each c / b node's section is
   a W3_DOWN_TOWER id. Planted red: W3_DOWN_TOWER emptied -> the c/b asks refuse.
   Fact (box 2): w3.ts's manifest has NO graphs; the test's kit sets manifest.graphs = { list: [{ id, archetype, code }], briefs:
   { '3-1': brief }, maxPerStage } as auditKit does (brief: ends 'quiet', trend 'level', branching 'none', deal from parseCode +
   TYPE_OF_LETTER, dealExact true). Each built section carries `node` (st.gen2.sections[].node) to match against the code's c / b nodes.
   cap-down's easy-1 red is ENG-CATCH's: the test asserts the bricks are DEALT (counted), not that the roll is clean.
4. 3-1's AFTER-roll, then the gates, then the landing: box 1's items 4-5 (below, unchanged).
## Box 1's step (items 1-3 done in box 2; 4-5 still to do; box 1's fixes (a)-(f): `git show 782df622e:reference/qa-reports/KIT-W3a/REPORT.md`)
4. AFTER roll: worktree on the candidate + `git apply` origin/t-audit-w3:reference/qa-reports/AUDIT-W3/scratch.patch, add W3_DOWN_TOWER to
   w3AuditBricks (maxPerStage cap), then `AUDIT_CAP=20 ./tools/audit/roll.sh 3-1 w3 "<code>" down down` and the same with `wide`.
   BEFORE (this box, base 13135bf6b, 4 seeds x both): before-31-wide.txt and before-31-w3.txt here: clean 0/8 on each; 180 refusal lines
   on each, 108 of them the c / b gap ("pool short ... no climb/bounce section left", "content 'c'/'b': ... sections are ground").
   Send the lead before/after; if 3-1 rolls CLEAN, say so at once (BUILD-31 starts on it).
5. Gates on the candidate (frozen, D115, src/game/gen2/proven/ writable): tsc; CI tool line; lockall --check (ONE run); suite in 6 shards;
   generalitycheck; artcheck. Land on t-eng-w3 (fast-forward; merge + re-gate if it moved). Then 3-4's rising bricks, then 3-5's sockets.

## Probes (box 3, head 88b0a0304 = 610ef2e63 + t-eng-catch 8a204af87; 3-1 draft, seeds 1-6 x both)
- root-down 12/12; two-roots 12/12; cap-down 12/12; cap-steps 12/12 (each alone). root-down + two-roots + cap-down 12/12.
- ALL FOUR: 10/12 (easy 2, easy 4: the ENG-CATCH-b repro at the top). Seeds 1-12: probe12.txt.
- w3Tower.test (the counting test): 5/5 pass; plants caught (a brick out -> 0 and its twin lays the beat; cap-down ledge 240-260 -> the
  lip within a double's 287 px). Counts are by section over 4 seeds x both of 3-1's trimmed code; every brick laid at least once.

## Probes (box 2, head = this commit; 3-1 draft, seeds 1-6 x both)
- root-down + two-roots + cap-down together: 11/12, 1 blind drop (the tower catch above). cap-down alone, 290-310: 11/12 (easy 1).

## Art (STAGE-RULES §4-5b; inventory w3.json)
- climb: the tower's own climbing vine (the one every turn of 3-1's draft hangs): drawn from the World 1 vine columns, which the inventory
  marks "needs fix: under 1.5x its play size" (2.24 Pokey): an OPEN rough spot the audit named (scale check), not new with these bricks.
- bounce: World 3's own cap and stalk, bounce#cap-w3 / bounce#stalk-w3 (in game, 0.55 Pokey, scale ok): named in W3_ART.bounce.
- shelves: World 3's branch shelf w3#branch (in game). Every shelf 140 px or wider (1.6 Pokeys and more).
- Not used (no draw path, NAMED not stretched): w3-next#mat-s23 (the fungus mat), w3-next#rim*-s11/-s23 (lit rims): "cut, not placed".

## Learned (box 4)
- A new brick's declared width is not its laid width: the roll's tempo widened shelf-hops about 11% (1030 declared, 1143 laid). Size a
  tower brick against the storey with that margin, and probe it ALONE first: alone it showed 19 blind drops its four siblings never had.
- A test that already picks by property (w3Noise built()) is red for a property reason: read the rolls, never re-pin.
- Lessons applied: D119/D152 (no heredoc in a commit call), D128 (stamps from `date`), D134 (next step pushed + ls-remote), D140, D151.
- Proposed rule (level.md, kit bricks): "A tower brick's widest declared roll is 10% or more under the storey's width (the tempo widens
  jumps), and the brick is probed alone on the test's seed range before it joins the kit." Check: the pipeline's own width throw.

## Learned (box 3)
- A brick set that is clean one by one and three together can still fail four together: the deal moves which brick meets which turn.
  Probe the WHOLE kit together, and on the test's seed range (w3.test rolls 12 seeds; the probe defaulted to 6 and missed seed 8).
- Lessons applied: D119/D152 (no heredoc in a commit call), D128 (stamps from `date`; I caught a stamp 3 min ahead before commit),
  D134 (next step pushed and ls-remote checked before the hand-over), D138 (hand-over ends new work), D140 (notifications at each step).
- Proposed rule (level.md, kit bricks): "A kit's probe runs every brick together on the same seed range as the world's own test file,
  never only one by one." Check: the probe's SEEDS default reads the test's seed count.
