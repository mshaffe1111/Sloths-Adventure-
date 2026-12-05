# ENG-33B: 3-3's giant. K5 THE PACER (report written 12:03 PM ET Sat 12-05; branch t-eng-33b from origin/t-eng-reds eeab43867)

**EXACT NEXT STEP: STOPPED. The lead's word starts the next job.** K5 is built and proven on its toy row; every bar item below
is CHECKED with its counts line. Before K6 the lead has ruled a merge of origin/t-eng-33a 06950a06d into this branch (a normal merge;
`gait` before BEAT_SCRIPT_PIECE, THREAD_PIECE and FROG_LINE_PIECE; the giant claims its beat once per name as the writer 'gait';
the lay refuses two giants on one beat name whose stretches overlap, planted). K6 has NOT been started. K7 moved to ENG-33A (10:08 AM).

Final code head **e8dab7e18**; later commits add one test and logs. CHECKED = I ran it, the counts line is copied from the named
log (reference/qa-reports/ENG-33B/logs/). REPORTED = someone else's word.

## What K5 is (file:line on the final head)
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
- Sideways the giant's back runs under the HUD plank; upright only its front half fits and its head can be off screen in a stop.
  That is K6's camera. Until then the listen cue upright is 33A's thread and the footfalls.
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
