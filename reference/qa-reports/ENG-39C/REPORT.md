# ENG-39C: 3-9's last two pieces, the outflow parade (B4) and the friends' chimney (B5). Toy 3-77.

Branch t-eng-39c. Base 21724b52 (ENG-39A's accepted head); ENG-39B's post-revert head e04569e28 merged by hash (the lead's, 7:02 PM) as
1c3043be7, the code head every check below ran on. Every log's first line names its code hash.

## What changed (file:line by name)
- **B4 the outflow parade** `src/game/parade.ts` (pure: ParadeRow, a fixed pool of runners, paradeStep, paradeFaults; HallRow),
  `src/game/pieces/paradePiece.ts` ('world' runners behind him, 'under' hall mouth far back on eyes.ts eyeDrawn), `src/game/friendsArt.ts`
  (every picture an existing one at its catalog size; one-pose runners bobbed/skewed/rocked in code; the want kit's bloom; the hall mouth: an
  arch baked once from the lair painting's dark passage, rim lit from outside, darker inward). No hit box, nothing reads it; a respawn
  behind its trigger puts a row back. Laid by `direct/lay.ts` Beat.parades / Beat.halls.
- **B5 the friends' chimney** `src/game/friends.ts` (rows, schedule, friendsStep/friendsRespawn, THE SOFTLOCK GUARD friendsFaults,
  friendsSolved), `src/game/pieces/friendsPiece.ts`. The step: the mum's curl with her pup on her back (54 tall, the lead's ruling), a
  platform laid broken, whole when they land. The root: a Rope pushed into the ENGINE's own ropes through the new
  `PieceHost.addRope` (stagePiece.types.ts; engine.ts pieceHost), its look warmed at load (sheetWarm.ts `friends`). The light: an
  addDarkLight hole grown when the salamander is home in its crack (ENG-39B's crack.webp / crack-lit.webp), and the ledge it makes whole
  (THE KEY: drawn as World 3's glow-cap shelf, only once lit). Arrivals bottom to top, FRIENDS.gap 1.2 s; first lands 1.0 s after the foot.
  `PieceHost.wantOut` reads the want kit. validateStage walks it solved (levelCheck.ts `friendsSolved`, as kitSolved).
- **Bot skill** SKILLS.friends (tools/inspect/firsttimer.ts friendsWait/friendsSeen): waits only for the next piece in reach; a piece counts
  as used only on the engine's own contact (grounded on it, or the new `engine.landedOn`, the platform he last landed on). `tools/inspect/
  friendsBots.ts` (castRun; `--plant never:<piece>`).
- **The want kit's SHUT** (the lead's ruling): `wants/check.ts` SHUT.over = DOUBLE_RISE + FORGIVE.mantle + SHUT_MARGIN 15 (was +30: shut by 4
  px against the lip's 26 px hoist). Its planted RED in `src/game/wantRow.test.ts`.
- **Toy 3-77** `src/game/direct/friendsHarness.ts` (`?fixture=friends`): beat 1's crowd; the bat; ENG-39B's mum and salamander; the
  chimney (step / root over soft water / lit ledge over a soft-water well); beat 10's parade; the hall mouth with its eyes.
  Stills: `tools/engine/friendsshoot.mjs`.

## The proof (counts lines copied from the logs; logs in `logs/`, each log's first line names its code hash)
Code head **1c3043be7** (the merge of e04569e28; every later commit on t-eng-39c is report only).
| check | result (copied) | log |
|---|---|---|
| tsc | `EXIT 0` | logs/tsc.txt |
| generalitycheck | `97 engine files ... 26 literals, 26 known` `PASS` | logs/generality.txt |
| friendsBots 3-77 seeds 1-12, both settings (castRun) | every line 12/12 PASS: kid/adult/child/middle normal+easy, expert normal; `0 bot/setting lines FAIL` `EXIT 0` | logs/bots.txt |
| never-comes plants (bots) | `never:steps` seeds 1-12, `never:root` and `never:light` seeds 1-3: every line FAIL (`9 bot/setting lines FAIL` each) | logs/bots.txt |
| validateStage [] on 3-77, both settings | friendsRow.test `lays CLEAN (validateStage [])` normal and easy: ok (in the touched run) | logs/touched.txt |
| planted faults (unit) | on 1c3043be7, each RED in friendsRow.test, the clean head `# pass 10` `# fail 0`: the parade that hurts (not ok 9, 10); the guard off (not ok 3); the root into the stage's ropes (not ok 5, 6); the step never whole (not ok 5, 6) | logs/plants.txt |
| the SHUT plant | the hoist plant RED on the old rule (DOUBLE_RISE + 30), green on the new | shut-red.txt |
| the test RED on main | friendsRow.test on db2b3351a: module not found | red-base.txt |
| lock vs main db2b3351a | `lock: 102/102 stages unchanged` `EXIT 0` (the 3-9 toys are not in the lock's list: nothing live moved) | logs/lock.txt |
| drawcheck 3-77 | upright and sideways, 4 spots each: `PASS (56 s)` `EXIT 0` | logs/draw.txt |
| touched run from 21724b52 (463 files) | `# tests 3754` `# pass 3742` `# fail 8` `# todo 4` | logs/touched.txt |
| stills | 30 JPG q85 on 1c3043be7, 15 upright 390x844 and 15 sideways 844x390, Pokey in every frame, `no page errors` `EXIT 0` (logs/shoot.txt); the parade and wrong way, the crowd, the chimney alone and each friend coming, on the lit ledge, the helped ones out, the look back, the hall mouth | pics/ |

**The touched run's 8 failures, none mine:**
- 6 inherited from main, as the brief named: tools/validate/validate.test.ts 5 (chase, route x3, beats) and src/game/mixer/stumps.test.ts 1.
- src/game/mixer/support.test.ts 1 ("a stone step seated on a deep bank"): it also fails on main db2b3351a, so it is inherited too
  (the brief did not name it).
- src/game/pupCarry.test.ts 1 (normal): ENG-39B's file. It fails the same way on e04569e28 alone. The lead's ruling at 8:01 PM was (b):
  it stays RED, ENG-LIP's planted case.

**Hours and cost:** session started 6:07 PM ET, GO 6:14 PM, final head 1c3043be7 at 7:04 PM, the bar and report done at 8:14 PM. About 2 h 10 from GO, inside the 2 h 30 budget. Cost about $27 (get_session).

## Found, not mine
- **validateStage does not credit the lip's 26 px hoist** (physics.ts FORGIVE.mantle): it under-credits his reach, so its "not reachable
  without X" verdicts (wantFaults, friendsFaults, any gate) are unsound. Only the bots prove a piece is needed. (The lead: on the Next list.)
- **A 38 px step leaves a 6 px window** between his real reach alone (flown double 174.75 + hoist 26 = 200.75) and the check's credit from
  the step; the stacked 54 px step leaves 28 (14 each way, cliff 215). DIRECT-39 sizes its chimney to that window.

## Learned
- A boost of S px gives a window exactly S px wide between "out of reach alone" and "the check credits it": size a step-piece from that.
- A bot's "used" must read the engine's own contact; a buffered jump leaves standingOnId -1 by the step's end (engine.landedOn).

## Lessons applied
Each check ran on the final code head in a clean worktree, one long run at a time, each log naming its hash. Every failure was traced to
the head that owns it before being called not mine. A bot's "used" reads the engine's contact, not a px window (the lead's send-back).
Looked at every still at phone size before reporting.
