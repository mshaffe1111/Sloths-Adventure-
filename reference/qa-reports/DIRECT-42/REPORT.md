STOPPED 12:23 AM ET 12-15 (Matt 12:07 AM: "let's call it a night at 12:45"). FINISHED: the lines trace run3 (pre-job-2/17, all three to the
shrine); unit shards 1-7 of 12 on af757349d (pre-job-2/17; reds named below). KILLED: unit shard 8 (the runner's 2-hour limit at
12:23 AM; logs/unit-shard8-KILLED.txt); shards 9-12 never ran. Nothing else was running. No check-in was ever scheduled. Shard 7's reds: none.

# DIRECT-42: 4-2 "First Glide" (The Falls), the whole level as data

NEXT STEP (if I stop): HOLD (the lead, 12:01 AM). When the lead says ENG-WIND job 2 and ENG-CAM39 job 17 are accepted: merge both by hash
(--no-ff), and ENG-CAM 15b at the final; then ONCE: castBots 4-2 seeds 1-40 both settings, the lines trace both shapes (trace/traces42.sh),
the full stills set, kid N seed 9's rescue traced. ALSO OWED (the unit suite's reds on af757349d, read at 12:10 AM, none fixed
in the hold): shard 2 "no stage before 4-7 needs the leaf" and shard 3 #403 "4-6 ... judged without the leaf (4-7 is the first ...)"
hold the leaf's old requiredFromStage (the data move: update to 4-2, as the mini-6 tests were); shard 3 #110 finds placement (read
it: the keepsake up the spray / the note now on 4-3); shard 3 #322 "at most 2 screens without a petal": 4-2 lays NO petals yet (level
data owed: Beat.petals along each pass); shard 6 w4Stages.test.ts:149 tests the OLD generated 4-2 (retire or move it, as 3-8/3-9's
were); shards 1 and 4 are fixed since (ENG-WIND's check; the fern stage). Shards 7-12 not run before the stop. (Done before the hold: ENG-WIND job 1 merged, the way back lowered into view.) Older
list, re-run in order:
directLevel42.test.ts, castBots 4-2 seeds 1-40 both settings (tools: /tmp scripts are not kept: `npx tsx tools/inspect/castBots.ts
--stage 4-2 --seeds 1-10 --par 3`, four chunks), the unit suite (12 shards), the lock vs 9c482c0cc, then the lead's ruling on the
"doors not seen from the low road" rough spot (below). ENG-CAM 15b merges at the final (the lead's word).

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
