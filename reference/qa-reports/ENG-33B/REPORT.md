# ENG-33B: 3-3's giant. K6 THE BODY AND THE CAMERA (report written 1:28 PM ET Sat 12-05; branch t-eng-33b from origin/t-eng-reds eeab43867)

**EXACT NEXT STEP (at 2:56 PM ET Sat 12-05): K6 is STOPPED. Every bar item is in but the whole unit suite, which did NOT finish (stopped at
the harness's two-hour limit; row below). The session carries on with the lead's 3-1 draw job on t-eng-draw31 (its own report).** K6 is built and proven on its toy row (3-94); K5 was ACCEPTED
at 12:03 PM and the merge of origin/t-eng-33a (149b37bc0) at 12:21 PM; K5's report follows this one unchanged but for one line.
Code heads: **c5ea3580d** (K6: the lock and the unit suite ran on it) and **fdfc2bf64** (the glow fix on top: draw code only,
listed below); later commits add stills, logs and this report. CHECKED = I ran it, the counts line is copied from
the named log (reference/qa-reports/ENG-33B/logs/). REPORTED = someone else's word, or read in code and not run.

**THE HANDOVER: the frog line is mine now** (the lead, 12:36 PM ET: "33A is archived, so frogLine is yours now (one owner)").
`src/game/frogLine.ts`, `pieces/frogLinePiece.ts` and `frogLine.test.ts` were ENG-33A's K7; what I changed in them is listed below.
Two of 33A's tests were rewritten to the lead's rule, named under Proof; none was loosened or skipped.

## What K6 is (file:line on c5ea3580d)
- **Five times his height** `gait.ts:45 TALL_UNSET = 5 * HERO_DRAWN` (445.5 px; 89.1 is heroSprite's drawn height, held by a test).
- **The body in parts** `gaitDraw.ts:161 drawGait`: body, head, tail and far legs on 'world' behind him; the two near legs on
  'front', IN FRONT of him (seen in stills/gait-normal-port-9-wall-broken.jpg, its leg over him).
- **ONE fixed line of prints.** A front foot lands on every second stride's place; a hind foot lands an ODD number of strides
  behind (`gaitDraw.ts:25 hindOf`), so on a print a front foot made (`gait.ts:273 usedPrints`). The half-step is a foot that
  lifts and comes back down on its own print (the lead ACCEPTED it 12:36 PM: a rhythm break, not ground).
- **Each foot's shadow shows on its print before it lands** `pieces/gaitPiece.ts:103 landing`, drawn `:271`: 0.6 s Normal,
  0.9 s Easy (`GaitSet.shadow`, floor `gait.ts:49 SHADOW_MIN`; `checkGait` refuses less). Never on Pokey: on the print.
- **A falling foot is a knock-back, never a heart** `gaitPiece.ts:155`: under it as it lands he is set down 0.3 s later on the
  last firm print he has won that is BEHIND its hindmost foot (`:197 safe`, `:65 rearmost`), else where he came in. That print
  is his respawn point. Never in a closing.
- **The camera** `bossCamera.ts:82 GIANT_FRAME`, `:93 frameWide`, `:102 frameWideEase`; `engine.ts:787 PieceHost.frame`,
  `:6771 frameWideStep`. A piece asks for a box; the view eases out to hold it (cap 1.65) and back, never a snap. The giant asks
  (`gaitPiece.ts:200`) for its whole height while he is near, and for its head too on the look-back, the tell, the stamp and the
  closing's stand and sniff. Upright the usual view already holds its height, so it opens only for those; sideways it is open
  for its height all along.
- **Its beat starts over only when IT does** `gaitPiece.ts:250`: a respawn that leaves the giant where it is keeps the count.
- **THE FROGS LIVE IN ITS PRINTS** (the lead's three points, 12:36 PM):
  1. `frogLinePiece.ts:99`: a frog hops only when a NEW print is laid (a landing further along the line than any before).
     A hind foot's landing, a half-step and marking time gain no ground: no hop. One hop a new print.
  2. `frogLinePiece.ts:112 respawn`: his respawn alone moves no frog; `:77 reform`: the line re-forms, at once, only when its
     walker's count has dropped. With the giant that is its own start-over, inside his respawn, which is a cut under the shut
     iris (REPORTED from code: `engine.ts:6346`, `:6378`).
  3. `gaitDraw.ts:39 seatFaults`, run by `direct/lay.ts:186`: a frog line on a giant's beat is refused in words unless every
     seat is one of its prints, in order with none skipped, and every frog keeps behind its hind feet (5 prints or more here).
  `GaitDef.trail` (`gait.ts:134`): the prints it walked in by, so the frogs start on marked floor, not bare ground.
- **Bot skill** (the lead's correction, 12:21 PM): `tools/inspect/firsttimer.ts:5097 gaitWait` keeps off a SHADOWED print and
  stops ON the prints the giant has left; plants `noGaitWait`, `noFootDodge`.
- **The toy row** (`direct/gaitHarness.ts`): a second giant that walks TOWARD him; three of 33A's threads and a frog line of
  two frogs on the giant's beat, the print between them left empty for him.

## The draw check's breach and its root fix (fdfc2bf64; the lead approved (A) at 1:00 PM ET)
K6's camera made a gate red and I report it as that: on c5ea3580d the draw check said "✗ 3-3 land ✗ shrunkOver2_5x 47.50 at spot 3
(x 6750) > limit 32" (logs/k6-drawcheck-c5ea3580d-FAIL.txt). Sideways the view eases out 1.56x to hold the giant's height; the
STAGE's own glows, drawn from one 128 px sheet and already near 2.5x at the usual view, tipped over (642 of the 953 shrunk draws
were `envPlants.ts glowDot`, 123 the weather's motes). The fix is in the drawers, not the camera:
- `src/game/glow.ts:33 glowCopies`: one colour's glow painted at its largest size and at each half down to 4 px, made once;
  `:47 pickGlow`: the smallest copy still at least the glow's size in device pixels (never enlarged, never shrunk over 2x);
  `:55 glowView` / `:60 glowScale`: the engine says its scale while it draws the world (`engine.ts:7789`, `:7801`, 4 lines).
- `envPlants.ts:49 glowDot` picks its copy on the engine's canvas; on a bake canvas it draws the largest, as before.
- `scenery.ts:2622` (spores, fireflies) and `:2655`, `:2658` (embers and their hearts) pick theirs; `devScale` once a call.
**The diff, c5ea3580d to fdfc2bf64, src and tools:** engine.ts (+4), envPlants.ts, glow.ts, scenery.ts, glow.test.ts (new),
tools/perf/glowcompare.mjs (new). No layout, generator, physics or bot file: that is why the lock and the unit suite, both run
on c5ea3580d, stand for fdfc2bf64 (REPORTED by the file list; the lock was not run again).

## Proof (K6)
| Bar item | Result | Counts line and log |
|---|---|---|
| every gait, frogLine, thread, eyes, pieceHook, camera, ciTests and bot test file, whole | CHECKED | "# tests 195 # pass 195 # fail 0", k6-tests-c5ea3580d.txt (gait 23, gaitDraw 8, gaitRow 13, gaitFlight 5, gaitCamera 4, frogLine 11, thread 18, eyes 7, pieceHook 5, gaitBots 3, firsttimer 18, the engine's other camera tests and the two direct-level files) |
| THE PROPERTY: once its hindmost foot has left a print no foot lands on it again (walk, look-back, half-step, marking time; both ways, both settings) | CHECKED | gaitDraw.test.ts:64, in the 195 |
| bots stop ON the prints behind it and keep off a shadowed one: 0 feet on them, all tiers, both settings, upright and sideways; plants | CHECKED | gaitBots.test 3/3 in the 195: with the skill no miss, no stamp, no foot on him; `noGaitWait` every bot stamped; `noFootDodge` feet come down on the bots |
| a respawn is onto a print behind its hind foot, never one a foot will reach | CHECKED | gaitRow.test "PLANTED: a thumb that ignores the shadow..." and "a firm print is a respawn point", in the 195 |
| the camera, real engine, 390x844 and 844x390: its whole height under the HUD band, him in view, its head in view on the look-back, eased, the usual view again away from it | CHECKED | gaitCamera.test 4/4 in the 195. Plants, k6-camera-plants-c5ea3580d.txt: the ease out (a snap) "# tests 4 # pass 1 # fail 3"; the giant asks for no frame "# pass 2 # fail 2" |
| the frogs, with the real giant: every frame a frog sits still it sits on a print | CHECKED | "frogs in the giant's prints (normal): 25 landings, 12 new prints, 2 half-steps, 22 hops of 2 frogs before the last print set them off to their pool; frames a frog was on the ground 1946, on one of its prints 1946; in the air 286"; easy "23 landings, 12 new prints, 0 half-steps, 22 hops ... on the ground 1796, on one of its prints 1796" |
| the frogs' snap: a respawn that leaves the giant where it is moves no frog; a giant that starts over has its line back on its first prints | CHECKED | gaitRow.test "a firm print is a respawn point" and "a lost life puts him back before its stretch", in the 195 |
| the four frog plants, each red | CHECKED | k6-frog-plants-c5ea3580d.txt: no plant "# tests 24 # pass 24 # fail 0"; the old respawn "# pass 22 # fail 2"; the new-print gate out "# pass 22 # fail 2"; seatFaults out of the lay "# tests 13 # pass 12 # fail 1"; the old seats, a place every stride, with the check out: "normal: 1946 of 3892 frames a frog sat off a print" |
| 33A's two tests rewritten to the rule, not loosened | CHECKED | frogLine.test "the SCATTER" now holds that his respawn alone moves no frog and that a beat reset brings the line back; "a beat that starts over" now holds the re-form on the frame the count drops (it was: at the next footfall). 33A's other 8 pass untouched |
| tsc | CHECKED | `npx tsc --noEmit -p .` on c5ea3580d: no output |
| generalitycheck | CHECKED | "generality check: 90 engine files (307 exempt under the engine folders), 26 literals, 26 known PASS" |
| lock, two runs, two clean worktrees, c5ea3580d against the base eeab43867's record (3264 builds of 102 stages) | CHECKED | each "lock: 102/102 stages unchanged", EXIT 0 (1:07 PM and 1:09 PM ET), k6-lock-c5ea3580d.txt |
| drawcheck on the giant's row, c5ea3580d | CHECKED: **FAILED** | "played 6 of 6 asked" then "FAIL: 1 breach(es)": 3-3 land shrunkOver2_5x 47.50 > 32. k6-drawcheck-c5ea3580d-FAIL.txt |
| drawcheck on the giant's row with the glow fix (the tree fdfc2bf64 was cut from) | CHECKED | "✓ 3-3 port ✓ 3-3 land note shrunkOver2_5x 10.00 at spot 3 (x 6750)", "played 2 of 2 asked", PASS, k6-drawcheck-giant-row-with-the-glow-fix.txt |
| the plant: the old drawers back (pickGlow never steps down, on fdfc2bf64), the giant's row | CHECKED: red | "✗ 3-3 land ✗ shrunkOver2_5x 45.75 at spot 3 (x 6750) > limit 32", "played 2 of 2 asked", FAIL: 1 breach; restored, 0 files changed. k6-drawcheck-plant-old-drawers.txt |
| the WHOLE drawcheck on fdfc2bf64 (24 scenarios, both ways; beside the unit suite, the lead accepted that 1:29 PM) | CHECKED | "played 48 of 48 asked (scenario x orientation)", "PASS (1488 s ...)", 48 ticks, 1:20 to 1:45 PM ET. Worst spots, judged again verbose: shrunkOver2_5x 18.13 (limit 32) at 4-1 sideways; drawImageCalls 381.88 (400) at 4-1 sideways; fillStrokeCalls 1435 (1800) and drawImageScreens 7.1 (7.5) at 3-1-sky upright; clips 14 (19); gradients 2 (2). k6-drawcheck-WHOLE-fdfc2bf64.txt |
| drawcheck on the giant's row (slot 3-3 by PERF_BOOT), 3-95 and 3-96 on fdfc2bf64, both ways | CHECKED | "played 6 of 6 asked (scenario x orientation)", PASS (170 s); shrunkOver2_5x upright 0.00 / 0.00 / 1.00, sideways 10.00 / 4.00 / 2.00 (limit 32). k6-drawcheck-toys-fdfc2bf64.txt |
| the same picture: one frozen frame drawn the old way and the new, side by side (tools/perf/glowcompare.mjs) | CHECKED, the pairs looked at by me | k6-glowcompare.txt, stills-glow/ (old left, new right): 3-3 sideways eased out "glows drawn 43, from a smaller copy 41; drawn shrunk over 2.5x OLD 34, NEW 0; over the glow areas (35188 px): mean channel difference 0.062 of 255, max 4"; 3-1 sideways "36 ... 21; OLD 7, NEW 0 ... mean 0.001, max 1"; 3-1 upright max 1; 6-1 sideways max 1; 9-1 sideways "107 ... 72; OLD 62, NEW 0 ... mean 0.034, max 4"; 1-1 both ways "glows drawn 0" (nothing of World 1's goes through these drawers). Control, the new frame drawn twice: "max 0, pixels that differ 0" on all seven |
| glow fix: tsc, the tests, generality | CHECKED | tsc no output; glow.test 3/3 (new); every test file that names envPlants, scenery, glow or envKit (11 files) plus the giant's set: "# tests 242 # pass 242 # fail 0", k6-glow-tests.txt; "90 engine files ... 26 literals, 26 known PASS" |
| pictures, phone size, upright + sideways, each looked at by me | CHECKED | 20 stills in stills/ ("PASS: 20 stills, normal", BUILT = LAID on both, stills/shoot.txt): walking, stopped, head turn, stamp, the frogs in its prints, the look-back eased out (wide 1.634 upright), under the foot's shadow, closing stand, sniff, wall broken |
| the whole unit suite on c5ea3580d (clean worktree) | **NOT FINISHED** | Started 12:56 PM ET beside the lock runs, the drawchecks and, from 2:20 PM, the lead's 3-1 draw job; the harness stopped it at its two-hour limit, 2:56 PM ET. Printed by then: 1074 ok, 0 not ok (the first files in order; no summary line). K5's run on e8dab7e18 stands (4772 tests, 16 reds, all inherited); for K6 every test file that imports what changed ran whole: the 195 and the 242 above. CI runs the full suite. k6-unit-suite-c5ea3580d-NOT-FINISHED.txt |

## Rough, named plainly (K6)
- **Upright, as it walks, he sees its legs and belly, not its head** (stills/gait-normal-port-1-walking.jpg): the usual upright
  view is about 440 px of world and the giant is about 700 px long. The head's lift before a stop is in view sideways, and upright
  only once the view has eased out (the look-back, the tell). Upright the stop is read from the footfalls, the frogs and the
  threads. Easing out for every stop would pump the view every 3 to 4 footfalls. The lead's call.
- Upright only the frog AHEAD of him is in view from his place in the line (stills/gait-normal-port-4b-frogs-in-its-prints.jpg);
  sideways both are.
- The toy's line is TWO frogs: with seats only on prints, and 5 prints the nearest a frog may sit, a third frog's first seat was
  28 px off the toy's left edge. 3-3's own line has room for more.
- A frog a print short of its place (none can be, in play) catches up one hop a new print, never two.
- The body, head, prints, shadow, wall and rubble are code stand-ins; the turned head reads as a head laid on its side.
- No drawcheck here ran ALONE: each ran beside the unit suite on this 4-core box (its limits are counts a frame, not times,
  and each printed its full "played N of N").
- The glow fix reaches every world that draws these glows (3, 6, 8, 9 seen); I compared five stages, not all hundred.

## Found, not mine (K6)
- 9-1 sideways drew 62 glows shrunk over 2.5x in one frame at the usual view before the fix (0 after): it is not in the draw
  check's list, so the gate never saw it. Other stages off the list may hold more of the kind.
- What is left shrunk on the giant's row (10 a frame) is the stage's painted ground flora (`paintedScenery.ts:102`, `:104`),
  drawn about 4x shrunk: the art line's sheets, under the limit.
- 3-3.md's "a frog ahead, a frog behind" puts him 6 prints (about 1000 px at this stride) behind its newest print: with a giant
  this long he is two screens behind its head upright. The level builder sets the stride and the line's slots with that in mind.

## Learned (K6)
- A camera that eases out changes every drawer's cost: run the draw check at the EASED-OUT view before calling a camera done.
  I ran it last and it was red.
- To prove "the same picture", draw one frozen frame both ways on the same canvas and count the difference; two runs of a
  game never give the same frame twice.
- Seat a follower on the leader's own marks and let the lay refuse anything else: "a place every stride" looked right and was
  off a print half the time (1946 of 3892 frames).
- A reader re-forms on the writer's signal (its count dropped), never on his respawn: the two happen together only sometimes.
- Read the notification queue at every poll and read `date` in the command that writes a time (the lead, 12:36 PM).

## Hours (K6)
K6's clock: GO 12:03 PM ET, budget to 3:03 PM. This report written 1:28 PM ET Sat 12-05. get_session shows no dollar figure for this session.

# K5 THE PACER (ACCEPTED by the lead 12:03 PM ET; as reported then, file:line on K5's head e8dab7e18)
## What K5 is
A giant walks a script and listens when it stops. Never a hunter, never a heart. Piece kind `'gait'` ("pacer" is 2-7's mail boat).
- **The script** `src/game/gait.ts:288 advance`: N footfalls, then that beat's own stop (kinds sniff, listen, look; `half` is the
  half-step); the list runs round; past `far` it marks time, feet still falling, so standing still until it has gone is no way through.
- **A stop** `gait.ts:325`: grace, then it listens through `stillness.ts moving`; a miss turns its head for `tell` (floor 0.5 s,
  `gait.ts:35`), then the stamp; the window shuts `shut` s before the stop ends; a tell holds the stop until its stamp has landed.
- **The first miss of a stretch is spared** `gait.ts:334`: a rumble and one more of the beat's `flashes`; nothing taken.
- **The stamp** puts him on the last firm print he won WHILE IT WALKED (`gait.ts:301`), 0.3 s after it lands so the stamp is seen
  (`pieces/gaitPiece.ts:28`), by the engine's own no-heart put-back (`engine.ts:785 setBack`). A firm print is his respawn point
  (`engine.ts:786 respawnAt`).
- **The closing** `gait.ts:363`: it stands; he holds still 6 s Normal / 4 s Easy (a move only restarts the count); it sniffs, walks
  off, and its last footfall is a stamp that breaks the wall piece its data names.
- **The beat is ENG-33A's `src/game/footBeat.ts`**, taken from 3897f2545 byte for byte (blob 87b1eb2a9384), never edited here.
  `gaitPiece.ts:71` asks `footBeat(stage, GaitDef.beat)`, resets it at its start and on a respawn (`:72`, `:167`), and writes all
  eight fields. `walking` goes false on the step its last foot lands and true on the step its first foot lifts (held by gaitRow.test).
  **THE SWAP:** my first build put a beat of my own on the piece hook (footfalls.ts, PieceHost.footfalls, commit 0e1e4c7bc), because
  the lead's 8:42 AM ruling sat unread in my queue until 9:29 AM. Both are deleted (f0b737e6b, e8dab7e18).
- **engine.ts** gained three things only, in the pieceHost block (`:785-791`): setBack, respawnAt, shake.
- **Data:** `GeneratedStage.gaits` (`stageGenerator.ts:126`); a hand-made level lays one with a `giants` row (`direct/lay.ts:147`).
  `checkGait` (`gait.ts:428`) refuses an unfair or unreachable one in words.
- **Bot skill** "step when it steps": `tools/inspect/firsttimer.ts:5078 gaitWait` (reads its head, a stopReact late).
- **Stand-in look** `src/game/gaitDraw.ts`: body, head, tail, far legs behind him; near legs in front; floor prints; the mud wall
  standing and broken. Code shapes until the painted giant and wall land (the lead's Hugging Face job, never mine).

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| 1 toy row (id 3-95), both settings: walk / stop / tell / stamp per frame; knock-back to the last print, no heart; spared first miss; closing ends with the wall broken | CHECKED | gait.test 21/21, gaitRow.test 8/8 (real engine, Normal + Easy), gaitDraw.test 6/6: 42 ok / 0 not ok over the five gait files on e8dab7e18, gait-tests.txt |
| 1 the bot flown through it, Easy + Normal, sideways + upright | CHECKED | gaitBots.test 2/2: 7 bots x 2 ways, each 0 misses, 0 stamps, 0 rescues, wall broken, end 'shrine' (in gait-tests.txt) |
| 2 every tell at least 0.5 s | CHECKED | swept over every frame of a stop, both settings (gait.test); on the engine 15 frames Normal, 24 Easy (gaitRow.test) |
| 2 a move begun before the window opened is never punished; a stop that is ending never punishes | CHECKED, FLOWN through InputEngine | gaitFlight.test 5/5. He is at rest 3 frames after the thumb lifts, both settings. Thumb lifted up to 12 frames (Normal) / 27 (Easy) into the stop: 0 misses. Three kinds of jump pressed on every frame from 1.5 s before the stop to the window's opening: 0 misses. Thumb down again in the stop's last 6 / 9 frames: 0 misses. flight-sweeps.txt |
| 3 red on base, green after | CHECKED | on eeab43867 gait.test cannot load ("Cannot find module .../gait.ts", # pass 0 # fail 1); green above |
| 3 each new check planted once | CHECKED | a print won inside a stop: 3 red; the stop left after a stamp cut to `after`: 2 red; the landing settle out: gaitFlight 1 red; the skill removed (noGaitWait): every bot stamped; checkGait: 16 faults each named; a planted '3-3' in gait.ts: generalitycheck FAIL |
| 3 generalitycheck | CHECKED | "79 engine files (307 exempt under the engine folders), 26 literals, 26 known PASS", generality.txt. My three files and footBeat.ts are ADDED to its list (it read none of them before) |
| 3 lock, two runs | CHECKED | base eeab43867 "lock: wrote 3264 builds of 102 stages"; run 1 (the switched code) and run 2 (e8dab7e18 itself) each "lock: 102/102 stages unchanged". lock-base.txt, lock-run1.txt, lock-run2.txt |
| 3 drawcheck on the toy row, both ways | CHECKED | on the final head ac33576f2 (code e8dab7e18), alone, the toy lent slot 3-3 by `PERF_BOOT`: "played 2 of 2 asked (scenario x orientation) PASS (63 s)"; upright fillStrokeCalls 562.00 (limit 1800), drawImageCalls 59.89 (limit 400); sideways 808.00 and 81.50; the giant was in the counted frames (27 gait call sites: 20.6 calls a frame upright, 36.0 sideways). drawcheck-toy.txt |
| 4 pictures, phone size, upright + sideways | CHECKED, each looked at | 16 stills in stills/ (walking, stopped, head turn, stamp, look back, closing stand, sniff, wall broken); "PASS: 16 stills, normal", BUILT = LAID on both, stills/shoot.txt. The camera's frame upright is K6's |
| 5 tsc | CHECKED | `npx tsc --noEmit -p .` on e8dab7e18: no output |
| 5 the whole test file of everything changed and every importer | CHECKED | whole unit suite (744 files): "# tests 4772 # pass 4753 # fail 16 # todo 3", unit-suite.txt. It ran on the switched code as it stood before 33A's file landed: src and tools line for line e8dab7e18 except footBeat.ts (same eight fields, defaults and reset); the lead took it as the whole-suite line (10:00 AM). The 16 reds are the base's own, see below. The workflow's tools tests on e8dab7e18: "# tests 498 # pass 497 # fail 0 # todo 1"; tierBots 9/9. tools-tests.txt |

**The 16 reds are INHERITED, owned by ENG-31FIX (the lead, 11:11 AM).** CHECKED by running each file ALONE on the untouched base
eeab43867: lureBots 6, darkBots 3, towerWallOn 2, w1Chain 1 fail there by the same names ("# tests 17 # pass 8 # fail 9" and
"# tests 40 # pass 37 # fail 3", inherited-reds-on-base.txt); w3Tower 2 and stageQuality 2 fail there too ("# tests 37 # pass 33 # fail 4"). None is in a file of mine.

## Three faults the flights found (fixed in the piece; each is now a test)
1. A thumb held down out-ran its knock-backs: 4 stamps and out of the stretch in 13.8 s. A print now counts only while it walks.
2. Easy's stop left after a stamp (1.2 s) was shorter than its grace + shut: it never listened again; one stamp and out.
3. A jump pressed 4 or 6 frames before a stop landed still sliding as the window opened and was heard. A landing in the grace has 0.2 s.

## Rough, named plainly
- (K5's camera gap, the back under the HUD plank and the head off screen in a stop, is closed by K6's camera above.)
- The body, the prints, the wall and the rubble are code stand-ins.
- The put-back is the engine's closing iris, not a tumble along the ground.
- Near a stretch's END a dash inside the grace and the tell gets out (about 470 px Normal, 870 px Easy, from the last print he
  holds): the 3-3 builder closes a stretch with a wall or ground he cannot dash.
- A stride is a look: four strides (one foot's own step) over the giant's height drew crossed stick legs; `checkGait` refuses it.
  The toy walks 56 px a footfall at 300 px tall: 70 px/s. A faster giant needs quicker steps (floor 0.6 s) or more height.
- `node tools/timecheck.mjs` cannot run in this shallow clone ("blame needs the full history"); CI runs it.
- My misses: (1) the lead's four notes from 8:39 to 9:17 AM unread until 9:29 (I now read the queue at every poll); (2) the first
  stills went in as 18 MB of PNG (030ca80ac); they are JPEG now (2 MB) but that commit is in the branch's history: squash on merge.

## Found, not mine
- `tools/engine/generalitycheck.ts` reads none of the ten older files in `src/game/pieces/`.
- The slot I borrowed for the stills, 3-3, still carries the old stage's goal ("send 16 animals on their way") and a journal line
  about ocelots: 3-3's level line changes its config and words with the level.
- The brief's plan hash 93a3470db is only on branch t-kit-w3; "section 4 P2" of 3-3.md is its section 3.

## Learned
- Fly the worst thumb first (held down, never lifted): it found two of the three faults in under a minute, before any honest test.
- A put-back on the same frame as its cause hides the cause behind the iris: give the cause 0.3 s on screen.

## Hours and cost
Clock on 8:34 AM ET. K5's code was frozen at 9:26 AM (b3b849a8f), the swap done at 9:46 AM (e8dab7e18); the rest was this 4-core
box running the suite (116 minutes) and the lock. Report written 12:03 PM ET Sat 12-05: about 3.5 h of the 5 h budget. get_session shows no
dollar figure for this session.
