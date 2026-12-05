# ENG-33B: 3-3's giant. K5 THE PACER (written 9:29 AM ET Sat 12-05; branch t-eng-33b from origin/t-eng-reds eeab43867)

**EXACT NEXT STEP: the lead's word on K6.** K5 is built and proven on its toy row except the rows marked PENDING below (the lock on
my head and the whole unit suite are RUNNING in a clean worktree; their counts lines go in here as they land). The giant writes
ENG-33A's beat (footBeat.ts). K6 has NOT been started.

CHECKED = I ran it and the counts line is copied from the named log. REPORTED = someone else's word.

## What K5 is (all CHECKED in the code named)
A giant walks a script and listens when it stops. Never a hunter, never a heart.
- **The script** `src/game/gait.ts:285 advance`: walks N footfalls, stops for that beat's own time (kinds: sniff, listen, look;
  `half` is the half-step), the list runs round; past `far` it marks time, feet still falling, so the rhythm never ends on his stretch.
- **A stop** `gait.ts:322`: grace, then it listens through `stillness.ts moving`; a miss turns its head for `tell` (floor 0.5 s,
  `TELL_MIN`), then the stamp; the window shuts `shut` s before the stop ends; a tell holds the stop until its stamp has landed.
- **The first miss of a stretch is spared** (`gait.ts:331`): a rumble and one more of the beat's `flashes`, nothing taken.
- **The stamp** puts him on the last firm print he won WHILE IT WALKED (`gait.ts:298`), 0.3 s after it lands so the stamp is seen
  (`pieces/gaitPiece.ts KNOCK_S`), through the engine's own no-heart put-back (`engine.ts:787 setBack`). A firm print is his
  respawn point (`engine.ts:788 respawnAt`).
- **The closing** `gait.ts:360`: it stands; he holds still 6 s Normal / 4 s Easy (a move only restarts the count); it sniffs,
  walks off, and its last footfall is a stamp that breaks the wall piece its data names (`Platform.broken`).
- **The beat** is ENG-33A's `src/game/footBeat.ts` (the lead's ruling, 8:42 AM: ONE beat file, never edited by me): my piece asks
  `footBeat(stage, name)` with the name its data gives (`GaitDef.beat`), resets it in its start and on a respawn, and writes steps,
  at, x, weight (1 step, 0.5 half-step, 2 stamp), walking, next, every, and flashes on a spared miss. THE SWAP: my first build put
  a beat of my own on the piece hook (footfalls.ts, PieceHost.footfalls, commit 0e1e4c7bc) because the ruling sat unread in my queue
  until 9:29 AM; that file and the hook field are deleted, and engine.ts keeps only setBack, respawnAt and shake.
- **Data**: `GeneratedStage.gaits` (`stageGenerator.ts:126`); a hand-made level lays one with a `giants` row (`direct/lay.ts:147`).
- **The bot skill** "step when it steps": `tools/inspect/firsttimer.ts:5078 gaitWait` (reads its head, a stopReact late).
- **Stand-in look** `src/game/gaitDraw.ts`: body, head, tail and far legs behind him, near legs in front, floor prints, the mud wall
  standing and broken. Code shapes until the painted giant and wall land (the lead's Hugging Face job).
- Piece kind `'gait'` (`pieces/index.ts`; "pacer" is 2-7's mail boat). No stage id in any of it.

## Proof (head b3b849a8f unless a row says otherwise; logs in reference/qa-reports/ENG-33B/logs/)
| Bar item | Result | Counts line, log |
|---|---|---|
| 1 toy row, both settings: walk / stop / tell / stamp per frame | CHECKED | gait.test 21/21, gaitRow.test 8/8 (real engine, Normal + Easy): "# pass 42 # fail 0" over the five gait files, gait-tests.txt |
| 1 knock-back to the last print, no heart; spared first miss; closing ends with the wall broken | CHECKED | gaitRow.test tests 3, 5, 6, 7 in gait-tests.txt |
| 1 the bot flown through it, Easy + Normal, sideways + upright | CHECKED | tools/inspect/gaitBots.test 2/2: 7 bots x 2 ways, each 0 misses, 0 stamps, 0 rescues, wall broken, end 'shrine' |
| 2 every tell at least 0.5 s | CHECKED | swept over every frame of a stop, both settings (gait.test test 6); on the engine 15 frames Normal, 24 Easy (gaitRow test 3) |
| 2 a move begun before the window opened is never punished; a stop that is ending never punishes | CHECKED, FLOWN | gaitFlight.test 5/5 through InputEngine: thumb lifted up to 12 frames (Normal) / 27 (Easy) into the stop: 0 misses; 3 kinds of jump pressed on every frame from 1.5 s before the stop to the window's opening: 0 misses; thumb down again in the last 6 / 9 frames: 0 misses. flight-sweeps.txt |
| 3 red on base, green after | CHECKED | on eeab43867 gait.test cannot load ("Cannot find module .../gait.ts", # pass 0 # fail 1); green above |
| 3 each new check planted once | CHECKED | print won inside a stop: 3 red; stop left after a stamp = `after` only: 2 red; landing settle out: gaitFlight 1 red; skill removed (noGaitWait): every bot stamped; checkGait: 14 faults each named; a planted '3-3' in gait.ts: generalitycheck FAIL |
| 3 generalitycheck | CHECKED | "79 engine files (307 exempt under the engine folders), 26 literals, 26 known PASS", generality.txt (my 4 files ADDED to its list: it did not read them before) |
| 3 lock, two runs | PENDING | base recorded: "lock: wrote 3264 builds of 102 stages" (eeab43867); my head's check is running |
| 3 drawcheck on the toy row, both ways | PENDING | runs alone, after the other runs |
| 4 pictures, phone size, upright + sideways | CHECKED, looked at | 16 stills in stills/ (walking, stopped, head turn, stamp, look back, closing stand, sniff, wall broken); "PASS: 16 stills, normal", stills/shoot.txt (BUILT = LAID on both) |
| 5 tsc | CHECKED | `npx tsc --noEmit -p .`: no output |
| 5 the whole test file of everything changed and every importer | PENDING | the unit suite (744 files) and the workflow's tools tests are running |

## Three faults the flights found (fixed in the piece, each now a test)
1. A thumb held down out-ran its knock-backs: 4 stamps and out of the stretch in 13.8 s. A print now counts only while it walks.
2. Easy's stop left after a stamp (1.2 s) was shorter than its grace + shut: it never listened again; one stamp and out.
3. A jump pressed 4 or 6 frames before a stop landed still sliding as the window opened and was heard. A landing in the grace has 0.2 s.

## Rough, named plainly
- Sideways the giant's back runs under the HUD plank; upright only its front half fits and its head can be off screen in a stop.
  That is K6's camera. Until then the listen cue upright is the thread swing (ENG-33A) and the footfalls.
- The body, the prints, the wall and the rubble are code stand-ins.
- The put-back is the engine's iris, not a tumble along the ground.
- Near a stretch's END a dash inside the grace and the tell gets out (Normal about 470 px, Easy about 870 px from a print): close a
  stretch with ground he cannot dash, or a wall.
- My miss: the first stills went in as 18 MB of PNG (commit 030ca80ac). They are JPEG now (2 MB), but that commit is in the
  branch's history: squash on merge.

## Found, not mine
- `tools/engine/generalitycheck.ts` reads none of `src/game/pieces/*.ts` (ten runtime pieces); I added only my four files.
- The slot I borrowed for the stills, 3-3, still carries the old stage's goal ("send 16 animals on their way") and a journal line
  about ocelots: 3-3's level line will need its config and words changed with the level.
- The brief's plan hash 93a3470db is only on branch t-kit-w3 (fetch it first); "section 4 P2" of 3-3.md is its section 3.

## Learned
- Fly the worst thumb first (held down, never lifted): it found two of the three faults in under a minute, before any honest test.
- A stride is a look: four strides (one foot's own step) over the giant's height draws crossed stick legs. `checkGait` now refuses it.

## Hours and cost
Clock on 8:34 AM ET; K5 code frozen about 9:26 AM ET. get_session shows no dollar figure for this session.
