# DIRECT-42: 4-2 "First Glide" (The Falls), the whole level as data

DONE (12-15, 1:50 PM ET): the lead's GO of 11:24 AM (steps 1-6) worked through, every red of the unit suite owned and closed.
FINAL HEAD for REL-42: the commit that carries this REPORT on t-direct-42 (src = 81ee221ef: ENG-WIND jobs 1-5 and ENG-CAM39 jobs 15, 17
merged by hash). ENG-CAM 15b merges at the final (the lead's word). No known red of 4-2's.
Cost: $64.81 at 1:50 PM 12-15 (get_session usage.cost_usd). Clock today: 11:40 AM to 1:50 PM (the lead's restart; hard stop 4:45 PM).
Not run here: timecheck and roadmapcheck (a shallow clone; CI runs them with the full history).

## Final counts (each log's first line names its head)
- UNIT SUITE, all 12 shards, on 4f268c084 (logs/unit.txt): 5,716 tests, 5,708 pass, 5 red, 3 TODO (all marked before me: 4-3's and
  w4Runtime's boulder wall, R-165.312's flag placer). The 5 reds, each owned and closed, re-run GREEN on the final head:
  shard 1 w4Runtime #448 (ENG-WIND job 4, merged b087b51c5: the test reads a loop's met order; w4Runtime whole 15/16, 1 TODO);
  shard 8 meecaStage "5-M's trails" (ENG-WIND job 5, merged 22026f463: the check asks skills.ts for the stage before the glide);
  shard 10 skills.test #393 (MINE: the glide data move; guaranteed at 32, not 31); shard 12 levels.test #314 (MINE: two flags, x 3100
  and 13250; the water line at the world's foot) and #317 (MINE: the wide-swing check judges its stage as before the leaf).
  skills + meecaStage + levels whole at 81ee221ef: 32/32 (logs/job5-tests.txt).
- FINAL CHECKS at 652a2517a (src 81ee221ef; logs/final-checks.txt): tsc 0; directLevel42 + rollGuard + groundwork + thread +
  storyNoTwice + w4Runtime + petals 100/101, 0 fail, 1 TODO (the boulder wall); paintcheck 4-2 PASS (32 builds); knowncheck,
  generalitycheck, artcheck PASS. drawcheck 4-2 alone, both shapes: PASS (logs/drawcheck42-final.txt).
- castBots 4-2 seeds 1-40 both settings at the flags head e9c9f7f6f (src = 5cdea68a3; jobs 4-5 are test and 5-M only): 360/360, 0
  rescues, 0 strands, 0 under 2:00, least 143.4 s (logs/castbots.txt).

## Today, 12-15 (in order) (the lead's GO 11:24 AM; 11:31 AM run E first; 11:40 AM: the bot at fault, merge 422016f6c provisionally)
- MERGED by hash, --no-ff: 8a21a3b3f (ENG-CAM39 job 17), 7275bc1c8 (ENG-WIND job 2), 422016f6c (ENG-WIND job 3, PROVISIONAL: if its
  acceptance changes code, I re-run what it touches). tsc EXIT 0 after each.
- castBots 4-2 seeds 1-40 both settings at 696e114c3: 360/360, 0 rescues, 0 strands, 0 under 2:00, least 143.4 s
  (logs/superseded/castbots-696e114c3/). AGAIN at 73e95f07c (the petals; logs/castbots.txt): 360/360, 0 rescues, 0 under 2:00, least
  143.4 s; all 360 times equal to 696e114c3's. Medians (N / E): adult 144.4 / 144.4, kid 148.1 / 147.7, expert 168.3, middle 195.3 /
  182.6, child 389.7 / 265.1.
- Kid Normal seed 9's rescue (last night, x 6920, the top's first gust door): GONE. Shrine 159.2 s, 0 rescues; he crosses the door in
  one flight. Why: the bots' old leaf hold (a glide began only on a new press); ENG-WIND jobs 2-3 press as a phone's thumb.
- Lines trace run 4 at 696e114c3, both shapes (trace/run4): all three runs to the shrine (144.9, 144.9, 147.0 s), 0 hits, 0 rescues,
  0 page errors. The order: the leaf lesson (touch wording; trace.py's MISSING the agreed match artifact) -> "I've got you." x ~3,900 as
  he steps off -> the panels -> the gust line -> the past-tense story line x 11,854-12,784, alone.
- Full stills ONCE at 696e114c3 (stills-final/, Normal, upright and sideways, sheets): every beat, the gaps as job 17 frames them, the
  way back from the low road, every door, both gust flights and the spray flight. Looked at every sheet.
- The unit suite's reds, read and fixed (data and tests only):
  - PETALS (petals.test 'spread out'): 4-2 laid none. Now X.petals on EACH pass: low 8 rows, way back 9, top 9 (one or two, 170
    apart), clear of door edges, hollows, chimes and the feather's/panels' ground, 120+ px from hearts; a new directLevel42 test holds
    each pass end to end under 2 screens + 400 px, both settings the same. Stills: stills-petals/ (three a pass, both shapes).
  - w4Stages.test.ts:149 (the OLD generated 4-2 in the real engine): flown under a fixture name, as the ring's (the lead's 12-14
    ruling). FOUND: the old 4-2 plan (protoStage.ts plan '4-2') is now code no stage plays, like 3-2..3-9's: keep or remove is the lead's.
  - w4Stage46 "judged without the leaf": skillGuaranteedAt('glide', 36) is true now (4-2 is the first that needs it); updated.
  - glideStages "no stage before 4-7 needs the leaf": GREEN as is (validateAsJudged); its title is stale (left: not red, not mine).
  - finds*.test: 7/7 GREEN on my head (last night's #110 was on af757349d).
  - directLevel42 #83 (the bots test): red only on b3bd26dec (no job 3); GREEN on my head.
- THE WORDS (the lead, 11:57 AM): (1) WARM AIR, new row hint.4-2.warm, his words exactly: "Warm air off the spray! Glide into it and up
  you go." Laid where he first meets warm air: the way back's spray door's near shelf, met going west (beforeX 590 past the door; a band
  at the shelf's height), never at the start. In the real engine: said once at x 8794, y 1800, ~580 px before the door (directLevel42's
  played test walks it). (2) CHIMES: NOT LAID (pushback, sent to the lead 12:06 PM). The kit says w4.chime's long words as the first chimes
  ring (w4Play.ts:425, x 6214 on the probe), before the first gust. A laid copy said the row's short words at 5606 and then the long 2.2 s
  later: a repeat. (3) Can he reach the keepsake's spray (x 420) from the spawn before the way back? NO: the rock column (760-900) stands
  300 over the low road (a double jump climbs 214), and the way-back shelf over the spawn is 300 up too. So #448 reads the loop in the
  wrong order: it waits on the engine line (the test learns a loop's met order).
  Counts at 69bd86ee5: directLevel42 18/18 (bots included); the 17 test files reading dotLinesData + w4Runtime 257/259, 1 red #448
  (logs/lines-tests-warm.txt); named checks 82/82, knowncheck PASS, generalitycheck PASS (logs/named-warm.txt). Lines don't move where
  he stands: no castBots re-run.
- THE OLD GENERATED 4-2 PLAN (the lead: remove it only if nothing but the flown fixture reads it): KEEP. Besides the fixture, it is read
  by w4Stages.test.ts's three other 4-2 tests (buildProtoStage(.., '4-2') directly), every test that walks HAND_STAGES (artDress,
  flagSpan, groundwork, easyMode, stageSheets ...), and protoStage.ts's own plan === '4-2' branch and STAGE_SECONDS '4-2'. As with
  3-2..3-9's plans, removing it is engine work.
- The suite on b3bd26dec (shards 1 and 7 done: 489/492 with the 2 reds above, 432/432) lacked job 3, the petals and the fixes: kept under
  logs/superseded/unit-b3bd26dec/; the full suite restarted on 4f268c084.

Branch t-direct-42 from 0597afad6 (checked free). All times from `TZ=America/New_York date`.
Plan sent 9:33 PM; GO 9:33 PM (12-14). (b) 9:57 PM. The lead's hold for (a)-(c) 9:57-10:01 PM (paused). Rebuilt (c) from 10:01 PM.
WAITED ON ENG-WIND from 10:13 PM (the lead's ruling A: levelCheck reads a westward gust lane as a headwind; an engine fault).
Cost: $2.12 at 10:45 PM (get_session usage.cost_usd).

## What the level is (src/game/direct/level42.ts)
Three passes, a loop (flagsMet). 1 THE LOW ROAD east: the kit's leaf lesson (leafHarness.ts LEAF_TEACH); the feather lets go ahead of
him and drifts across the step-off hollow; Dot's "I've got you."; the step-off (the leaf's first time); 'falls.feather' where the feather
lies, 'falls.sovereign' on, a fall behind; four more moss hollows (360, 460, 460, 360), each 250 deep with a vine back up; three
tailwind gusts (the first on flat moss, chimes first; the second carrying him over a hollow; the third on the run to the rock); the
low road ends at rock, a vine up. 2 THE WAY BACK west: seven doors, each right over a hollow or gust lane he crossed below:
fence (Dot's show from the fence's top) | gust | plain | spray (lifts him 160 UP) | plain | gust | plain. 3 THE SPRAY (optional): at the
west end a fall's foot, its spray lifts a held leaf to the highest ledge: the keepsake (w4_keepsake, the painted pink ribbon). 4 THE
TOP east: plain | spray | gust | plain | spray | plain | gust, each over a soft catch or basin with a vine back up; a tailwind over the
rock; the exit. No shelf between two doors over 1,400 (longest 1,340). World 15,840 x 2,600.
Picture from the data: layout-rebuild.png (both settings).

## Rulings during the build (the lead's)
- The fence = the kit's Floor row (as 4-1's CURB); 50 tall (the moss_stone painter's 1-50: at 80 it drew as code, paintcheck).
- The feather lands across the step-off hollow on the low road (the sideways view is 540 world px tall: a high-path landing let go
  off-screen). Approved.
- Keepsake art: the painted ribbon has no knot; the lead's (art and words).
- (b) -> (c): "4-5k px shelves read as walking": rebuilt with doors every <= 1,400, kinds mixed, the top's order its own.
- Finds swap (note -> 4-3) and the lead's words in finds.ts verbatim. NOTE: at load a find's tip replaces its card hint
  (finds.ts:458), so the keepsake's new hint line shows as its tip; the source line is held by the test.
- stageQuality's time model can't see a loop (stageTime.ts:187): ENGINE (ENG-43A job 3). Left untouched and named.
- The westward gust doors: levelCheck.ts:1313 reads dir -1 as a headwind, :1300 counts any platform in the lane's box as under it:
  ENGINE (ENG-WIND). Kept exactly as built; nothing listed around them.
- Child Normal ~7 min: pace x length (0 misses at the doors, traced). Accepted, named here.

## Data moves (with this level)
skills.ts glide requiredFromStage '4-7' -> '4-2' (moves 4-3, 4-6); finds.ts FIND_STAGE_IN 4 { keepsake: 2, note: 3, snail: 9 } (moves
4-3); the tests that judged "a stage before the leaf" at mini 6 now at mini 1 (4-1, where the leaf is unlocked, not required):
leafRow, glideStages, w4LongDrop, w4Stage48, w4Stage49. Tests that held the OLD 4-2: stageQuality's lane check (now World 4's first
old-generator stage with a fork) and its flower-row sample (first five stages per world: 149 < the 150 guard with four, never a lower
guard). Old 4-2's three paintcheck known ids off the list.

## Counts (each log's first line names its head)
- castBots 4-2 seeds 1-40 both settings (logs/castbots.txt): at af757349d 360/360, 0 rescues; at f501d8fe9 (head of the fence/catch
  fixes) 358/360, 0 under 2:00, 0 strands, least 148.0 s; 2 RESCUES NAMED: kid Normal seed 14 (a fall past the first top catch's
  end), seed 31 (a spray retry at the first top spray door); each passed on the head before. Medians: adult 148.8 N / 148.5 E (quick),
  kid 173.1 / 156.2, expert 173.5, middle 201.6 / 190.1, child 444.6 / 288.6.
- directLevel42.test.ts 17 tests: green except "the game's own checks" (ENG-WIND's two errors, Normal only).
- Named: rollGuard/groundwork/thread/storyNoTwice 64/64; coveragecheck PASS; knowncheck PASS; registrycheck "a hand-made level, its
  sheets registered" (logs/named-r1.txt). tsc EXIT 0.
- paintcheck 4-2 PASS, 0 unpainted, old ids off (logs/paintcheck42.txt). drawcheck 4-2 alone PASS both ways (logs/drawcheck42.txt).
- seedlist: none (a hand-made level, as 4-1).
- Lock vs a record I made at 9c482c0cc (git archive export, not a worktree; logs/lock-vs-9c482c0cc.txt, at f501d8fe9): `lock: 99/102
  stages unchanged`; moved ONLY 4-2 (the level), 4-3 (platforms: the leaf required from 4-2, the keepsake/note swap) and 4-6 (platforms,
  catches, dress, kitDecor: the leaf required from 4-2). EXIT 1 only because those three are not passed as --intended.
- Unit suite at af757349d (12 shards): (pending: logs/unit.txt).
- Lines trace (LEAD-1209 pagebot + trace.py, lessons off, fresh save; trace/run1, at 7f9ab4133): adult Normal upright SHRINE, 183 s
  on screen, 0 hits, 0 rescues, 0 page errors. trace.py BAR FAIL (1): the leaf lesson "MISSING" is a match artifact (the game shows
  the kit's row hint.4-2.leaf in its touch wording "Flick up, keep your thumb on the glass." at x 1628, laid 1250); ROUGH: "I've got
  you." fires at x 3452, AFTER the step-off (3100-3360): the lesson card holds her next line (proposed: the step-off, feather and
  panels ~700 east; the lead's word pending). Kid Easy sideways: NOT FINISHED, a TOOL fault: firsttimer.ts:8444 reads process.env
  unguarded and threw in the page at a 3-fall rescue at x 12962 (low road, third gust's lane), 98 s; reported to the lead.
  The story's wayside line way.4-2 plays at x 8157 (the story's call).

## Stills (stills/, Normal, 390x844 and 844x390 at 2x; I looked at every one)
The lesson; the feather letting go, drifting, landing (02-1..6); the step-off; both panels with him beside the feather (04, 05); the
hollows; gust 1's chimes (07); gust 2 over hollow 4 (09); the vine; Dot's show from the fence (12-1..5); each way-back door (13-19);
the gust's push over a way-back door, both shapes (20-1..8: he crosses 420 at ~600 px/s and lands); the spray basin and the
keepsake (21, 22); the top vine and each top door (23-30); the top's first gust door flown (30b); the rock's tailwind; the exit.

## Rough, plainly
- THE DOORS ABOVE ARE NEVER ON SCREEN FROM THE LOW ROAD (either shape): the way back is 600+ over the low road so no low gust lane's
  push box (560) reaches it. The level's "walk past the gaps you can't cross" is not seen. The lead's ruling (1), ENGINE: ENG-WIND
  gives a gust row its own `up`; when its head is merged I bring the way back down into view in both shapes, kept out of reach from the
  low road (the check's reach and castBots), and re-run castBots and the stills. Until then the way back does not move.
- The high path and top are thin moss_stone slabs: plain grey planks with a grass fringe (4-89's look; paintcheck PASS). CONFIRMED by
  the lead: an ART job (a painted World 4 thin shelf, the next painting round). Not mine.
- Standing still at a way-back door sideways, the landing is off the left edge (the camera leads only in motion). The lead: a CAMERA
  item, ENG-CAM39 job 17. Not mine.
- Stills tool artifact (mine): teleporting past Dot's line x pops it late at other spots.

## Learned
- Read the camera's view height (cameraFollow.ts WORLD_VIEW_H 540) before planning vertical layers: it decided the feather's place and
  is the reason the doors can't be seen from the low road.
- A thin shelf lets a short glide pass UNDER the far side: every catch must run on under the far shelf (400 here); 600 drew bots in.
- Bots step off a raised edge without jumping: a launch from a fence needs the far side ~2x its drop lower (0.45 px/px sink).
- Rescues move between seeds with any change (retry chaos): judge rescues by cause, not by seed.
- A loop breaks every check that reads x as the order he meets things (stageTime, w4Runtime's teach test, petal and flag spacing): list
  them at the plan, and lay flags, petals and lines per pass from the start. Here the petals and two flags came late, from the suite.
- Moving a skill's required stage moves every literal 'a stage before the skill' (tests at mini 6, meecaCheckStage's 4-6, levels.test's
  '< 37'): grep for the old mission number and stage id at the move, not after the suite finds them one by one.
- A test that stops at its first assertion hides the next fault (levels.test: the flag gaps hid the missing water line).
- MY MISS: I gave the lead a time without reading the clock ('11:58', it was 11:51). Every time from `date`, every message.
- MY MISS: my commit trailers carried the lead's session id, not mine (session_01FhBbYNK6jbaVcPEQ5J4yxb); pushed, not rewritten.

## Lines trace run 2 (after the ~700 move; trace/run2, at ccabcb0c5, lessons off, fresh save)
- Adult Normal upright and sideways: SHRINE (178.5 / 178.9 s on screen), 0 hits, 0 rescues, 0 page errors. The order, both shapes:
  the leaf lesson (touch wording) x ~1500-1630 -> "I've got you." x 3866 / 3875, as he steps off (the near edge 3800; trace.py ok,
  lag 216 / 225) -> the first panel (4280) -> the story's wayside line way.4-2 at x 8225 / 8075: STILL ~4,400 px after the step-off.
  STOPPED on it (the lead's ruling 3): no engine moment can place it (GuideView.moments: post:*, want:*, cast:* only); the missing
  moment is one the feather's let-go or the first leaf glide publishes.
- Kid Easy sideways: stopped again at its first 3-fall rescue on firsttimer.ts:8444 (rides ENG-WIND). The frames before the falls
  (my pagebot copy's watch box; kid-fence-fall-1-sheet.jpg, w-*.png): on the vine top's shelf, a hop off the FENCE (13045,1017), then a
  straight fall with NO LEAF OPEN (12910,1328 -> 12837,1835) to the low road (12990,2280: inside the third low gust lane only by
  where it lands). Three times (63-64 s, 80 s, 97 s). The real-page kid never opens the leaf at the fence door; castBots' kid
  (FakeInput) crosses it 40/40.

## The lead's rulings on run 2 (11:02 PM)
- The story line, by its WORDS (no new moment): past tense, held in both places: dotLinesData.ts way.4-2 short "The leaf is bigger than
  he is. He stepped off anyway." and long (and wayside.ts:140) "The leaf is bigger than he is. He held it over his head and stepped off
  the edge before he could think about it." at:'start' kept. The tests that read dotLinesData and the wayside lines (25 files, 350
  tests; logs/wayside-tests.txt): green but ENG-WIND's level check; wayside.test.ts's World 4 fern stage moved 3 -> 2 with the keepsake.
  The fern hint (fern.dot) is now 4-2's by the find's move; it never shows there: DotGuide drops it once the find is behind him
  (DotGuide.tsx hiddenFindX), and the keepsake (x 220) is west of the spawn (1150). Both traces agree.
- The kid's fence falls (no leaf after a hop off the raised stone, real page only): NOT 4-2's. WAITING on ENG-WIND job 2 (the touch
  layer or the page driver; briefs-1214/eng-wind-j2.txt).

## After ENG-WIND (merged 964987e89 at 11:49 PM; my clock resumed then)
- The way back brought DOWN into view (the lead's ruling (1)): each way-back shelf 240-400 over the low-road walk under it (backPlan:
  WAY.over 300, WAY.min 240, a mid-shelf step where a door's drop and the low road's 60-per-hollow rise part), each low gust lane's own
  `up` stopping 40 short of the shelf over it, the spray door's basin 60 deep and 240+ over the low road under all of it. Level check
  errors [] both settings. Stills from the low road, both shapes: stills-low/ (upright: plainly in view; sideways: just under the HUD
  band, a ~200 px clear band over his feet: more room is a camera frame, ENG-CAM).
- castBots r10 (0a05836c0, kept): a SKIP: the spray basin hung 180 over the low road and thin shelves are jumped up through, so a jump
  rode the spray onto the way back: 15 runs under 2:00. Fixed (basinCap).
- castBots 4-2 seeds 1-40 both settings at fa6a8a678: 359/360, 0 under 2:00, 0 strands, least 143.4; quick median 144.3 / 144.5.
  1 RESCUE NAMED: kid Normal seed 9: three misses at the top's first gust door (5780-6200) from its catch, then put on (retry, as the
  earlier named rescues).
- ROUGH, NAMED (the lead's ruling A, 12:01 AM): the way-back spray door's far shelf (x 7305-7810) stands 460 over the low road: ONE
  ~500 px stretch out of the sideways view (upright it shows). Its basin must be 220+ under its far shelf and 240+ over the low road.
  The room above, sideways, is on the engine line's list (camera, after ENG-CAM39 job 17); re-looked when that lands.
- The lead's look at stills-low/ (12:00 AM): upright PASS; sideways visible under the timer board, not roomy (doors 1-2 at the band's
  edge): APPROVED for the level.
- HOLD from 12:01 AM (the lead: four-lane cap; ENG-WIND job 2 changes the bots' input, ENG-CAM39 job 17 the resting camera): castBots
  at fa6a8a678 kept as logs/castbots-PRE-JOB-2-17.txt; the lines trace run3 (already running) pushed as pre-job-2/17. After both are
  accepted: merge, then castBots 4-2 1-40 both settings, the lines trace both shapes and the full stills ONCE, and kid N seed 9's
  rescue traced on the bots as they will be. My clock is stopped while I hold.

## Lines trace run 3 (PRE-JOB-2/17, for reference; trace/run3 at 53cb2718e, lessons off, fresh save)
- Adult Normal upright / sideways: SHRINE 191.9 / 194.4 s, 0 hits, 0 page errors. Kid Easy sideways: SHRINE 441.2 s (the
  firsttimer.ts guard from ENG-WIND held: no crash).
- The order, both shapes: the leaf lesson (touch wording, trace.py's MISSING is the match artifact) x ~1,500-1,640 -> "I've got you."
  x 3,874-3,912, as he steps off (lag 224-262, ok) -> the first panel -> Dot's gust line -> THE PAST-TENSE STORY LINE x 11,765-12,744,
  after both panels, alone (no Dot card up): the lead's bar met.
- RESCUES in the REAL page (pagebot's touch input; castBots' FakeInput bots cross both): adult 2 each shape, kid 7. Every bot at the
  FENCE door (falls to the low road at x ~13,250, put across at 12,630) and at the WAY-BACK SPRAY door (put up at 7,810); the kid also
  at the gust doors and a top door. The same hop-then-hold the kid's fence falls showed: ENG-WIND job 2 (a glide hold begins with a
  press). Re-run after job 2, as the lead ruled.
