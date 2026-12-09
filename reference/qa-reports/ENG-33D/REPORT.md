# ENG-33D: the giant RESTS LYING DOWN, and ONE BODY walks several stretches. Branch t-eng-33d from 34c13cfa0

**EXACT NEXT STEP (at 6:37 PM ET Sun 12-06): WAIT for GitHub run 47716115085 (the full set on the code head 53551017b; started 6:25 PM ET; its seedlists (1) takes 72 to 99 min). Everything local is green (table below). FINAL when it is green: then DIRECT-33G may move its data to one body on 53551017b. Later commits on this branch are docs only ([skip ci]).**
CHECKED = I ran it and the counts line is copied from the named log (reference/qa-reports/ENG-33D/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run. **The level builder's page is PIECES.md beside this file** (it replaces
the page in ENG-33C's report: section 1b is new, `sleeps` and `then`).

## The two faults, confirmed in the code first (34c13cfa0)
1. `gait.ts:349-355`: past its stretch a giant went to 'rest' and `advance` returned at once for ever after; `gaitPiece.ts:204` framed
   and `:277` drew that state as it stood. There was no lying pose at all in `gaitDraw.ts`.
2. `gaitPiece.ts:90`: one `GaitRun`, one body, for every `GaitDef`; nothing joined two defs, so one creature over three stretches was
   three bodies (the first toy row's follower, its "coming" giant and its closer are three).

## What changed (file:line on the code head 53551017b; 14 files, +702 -67)
- **Data.** `gait.ts:150 GaitDef.sleeps`, `:153 GaitDef.after`; a level writes `sleeps: true` and `then: [...]` on a Giant row
  (`direct/lay.ts:78`, `:80 GiantNext`, flattened at `:191`). I chose `then` over the brief's `stretches: [...]`: a next stretch's x, way,
  floor, stride, height and beat are NOT written (it gets up where the one before ended), so they cannot be written wrong, and every
  row laid before today stays byte-equal (the lock, below).
- **The script.** `gait.ts:428`: past its stretch a giant that `sleeps`, or whose body another stretch takes on, walks HOME (phase
  'home', `:389 bed`: a footfall every step to its path's end, no stop, hears nothing), then lies down ('settle', 1.6 s) and is
  'asleep', or stands ('rest'). `:411`: the next stretch waits for its body, then 'rise' (`:443`, 1.4 s; less if it was still lying
  down; none if it had only just arrived or does not sleep) and walks. `:285 footOfStart`: it goes on with the foot whose turn it is.
  `:549 respawnGait`: a body in its bed stays there. `:63 GAIT_REST`, `:275 lying`.
- **Where it gets up: where it lies** (not "walks to the next stretch's start"). One fixed line of prints is the giant's whole footing
  rule (frogs' seats, firm prints, shadows): a body that got up somewhere else would need a walk with no script between the two. So
  the next stretch's x IS the last one's path's end, and `gaitsFaults` (`gait.ts:632`) refuses, in words: a path of an ODD number of
  strides with a stretch after it (its prints would fall between the first line's), a stretch after a closing, two stretches after
  one, another beat / way / floor / stride / height, a next stretch that starts before the last ends. `checkGait`: sleeps + closing.
- **The drawing.** `gaitDraw.ts:148`, `:194`: lying, its joints come down to the floor, its back to 0.62 of its height, each paw is
  picked up off its print and tucked in by its joint (forepaws out under its chin), its head goes down on them, its back rises and
  falls with a slow breath (`:105`, 4.4 s). The near legs stay on the 'front' layer, over Pokey. `:30 footStart` by first foot.
  `:51 seatFaults`: a body's stretches are one line of prints for a frog line's seats.
- **The piece.** `pieces/gaitPiece.ts:74 has`: the stretch that has the body is the one drawn (`:296`) and framed (`:227`; lying, the
  frame is lower and the view eases back in). `:251`: asleep its beat is silent. `:277`: a later stretch that starts over leaves its
  newest print on the beat, and `pieces/frogLinePiece.ts:81` re-forms a frog line behind it THERE (a line that place is not on, or
  that had scattered before it, is left alone). Without that every line on the beat went back to its first seats.
- **Touching it does nothing.** Asleep or lying down it has no hit box, hears nothing, drops no foot. No new physics.
- **The bots.** `tools/inspect/firsttimer.ts:5108`: a giant lying down or asleep is walked by. Nothing else: getting up, it is
  followed as any walking giant is (he keeps behind its hindmost foot).
- **The toy.** `direct/gaitHarness.ts:90-131 REST_LEVEL`: ONE body, three stretches (follow and sleep; get up and follow; the closing
  and its wall), two threads, one frog line over two stretches. Its first path is 22 strides, so it gets up on its THIRD foot.
  `tools/engine/gaitBoot.ts:19`, `gaitshoot.mjs:53` show it on the page. **The first toy row is untouched.**

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| tests RED on the base 34c13cfa0 (its source, the three new test files copied in) | CHECKED: red | "SyntaxError: The requested module './gait.ts' does not provide an export named 'GAIT_REST'" for gait.test and gaitRest.test, gaitDraw.test "not ok 10", "not ok 11"; "# tests 12 # pass 8 # fail 4", d-red-on-base-34c13cfa0.txt |
| GREEN after: gait.test 30 (7 new), gaitDraw.test 10 (2 new), gaitRest.test 6 (new: the real engine, Normal and Easy) | CHECKED | "# tests 45 # pass 45 # fail 0" (the "no plant" run in d-plants-0b07588dc.txt; gaitRest grew by one test after it, in the 312 below) |
| plants, once each, clean worktree, put back | CHECKED: each red | it never lies down: "# pass 37 # fail 8"; every stretch draws a body: "# pass 43 # fail 2"; every stretch starts on its first foot: "# pass 41 # fail 4". d-plants-0b07588dc.txt |
| the toy row grows a rest-and-wake, both settings: ONE body every frame from its first stretch to its closing; it lies where its path ends; asleep its beat is silent; it gets up as he comes on; out through the wall; nothing taken | CHECKED | gaitRest.test "ONE BODY, start to finish" (Normal, Easy), in the 312 |
| it walks on from the stance it lay down in, the right foot first, every landing on the one line of prints, no leg over-reached | CHECKED | gaitRest.test "it walks on from the stance it lay down in" |
| asleep it is scenery: he runs and jumps beside it 5 s: 0 misses, 0 stamps, 0 knocks, 0 feet, hearts and lives as they were | CHECKED | gaitRest.test "asleep it is scenery" (Normal, Easy) |
| a life lost early on a later stretch: asleep where it lay, the stretch waits again, its frogs behind it THERE; then it gets up again | CHECKED | gaitRest.test "a life lost on its second stretch", "its frogs live in its prints through the sleep" |
| the lay: `then` is three stretches of one body; the chains refused in words, each planted | CHECKED | gaitRest.test "the lay"; gait.test "gaitsFaults refuses an impossible chain" (12 plants) |
| THE BOTS across a rest and a wake: 7 tiers x Easy / Normal x upright / sideways | CHECKED | gaitBots.test 5/5 ("# tests 5 # pass 5 # fail 0", d-gaitbots-53551017b.txt): 14 runs, each 0 misses, 0 spared, 0 stamps, 0 feet on him, 0 knocks, 0 rescues, 0 harms, never stuck, wall broken, end 'shrine', one giant every frame, and it got up with him behind its feet. The plant (the listening skill out): every bot heard, 6 of 7 tiers stamped back |
| the first toy row and every single-stretch giant unchanged | CHECKED | gaitRow 13, gaitFlight 5, gaitCamera 4, frogLine 11, thread, eyes, pieceHook, directLevel32: all in the 312, none edited |
| the whole test file of each file changed and its importers (33 files, clean worktree of 53551017b) | CHECKED | "# tests 312 # suites 0 # pass 311 # fail 0 # cancelled 0 # skipped 0 # todo 1", EXIT 0, d-pieces-tests-53551017b.txt (the todo is main's chaseBots ENG-B4) |
| tsc; generalitycheck | CHECKED | no output, EXIT 0; "generality check: 90 engine files (309 exempt under the engine folders), 26 literals, 26 known" PASS |
| the lock vs 34c13cfa0 (its record: 3264 builds of 102 stages), two runs, two clean worktrees of 53551017b | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (6:36 PM ET); both records byte-identical to the base's (`cmp`). The toy rows are no stage of the game, so the lock has no entry for them: nothing to name. d-lock-run1.txt, d-lock-run2.txt |
| the draw check ALONE, both ways: the first toy row (lent slot 3-3), 3-95, 3-96 | CHECKED | "played 6 of 6 asked (scenario x orientation)", "PASS (151 s ...)", EXIT 0; the giant's row sideways shrunkOver2_5x 10.00 (limit 32), fillStrokeCalls 978.50 (1800): as on 34c13cfa0 (10.00, 978.56). d-drawcheck-toys-53551017b.txt |
| the draw check ALONE, both ways: the REST-AND-WAKE row (lent slot 3-3, `__GAIT_ROW` rest; one of its four spots is in the breather) | CHECKED | "played 2 of 2 asked (scenario x orientation)", "PASS (58 s ...)", EXIT 0; upright fillStrokeCalls 546.75, drawImageCalls 48.75, shrunk 0.00; sideways 950.00, 83.63, 8.00 (limits 1800, 400, 32). d-drawcheck-rest-53551017b.txt. Lying it draws the same parts as standing: no new call |
| the pieces page is enough: its recipe laid from the page alone, the new chain included (a body walking LEFT), each limit planted once | CHECKED | 31 lines, each "ok" (25 as ENG-33C's, 6 new for section 1b), EXIT 0, d-pieces-page-limits-53551017b.txt (the script: d-how-check.ts.txt) |
| GitHub, the full set on 53551017b: run 47716115085 | RUNNING | started 6:25 PM ET |

## Pictures (390x844 and 844x390, Normal, the rest-and-wake row; each looked at by me)
stills/gait-normal-{port,land}-r1-walking, r2-settling, r3-asleep, r4-getting-up, r5-walking-on .jpg ("PASS: 10 stills, normal",
logs/d-restshoot-53551017b.txt). Sideways the view's pull-out goes 1.564 walking, 1.469 settling, 1.089 asleep, 1.181 getting up,
1.564 walking on (the same log): it eases in as it lies down and out as it gets up.

## Rough, named plainly
- **Stand-in shapes**, as the rest of the giant: asleep it is a dark mound with four pale paws and a head down at one end. It reads
  as lying down; it does not read as "a sleeping animal" the way painted art will. No "z", no closed eye (it has no eye).
- **Upright, from behind, he sees its rump and a hind paw**, not the whole sleeper (stills/gait-normal-port-r3-asleep.jpg): it is
  about 700 px long and an upright screen shows about 440. Sideways most of it is in view.
- As it lies down its paws SLIDE from their prints to where they tuck, over the 1.6 s it takes to lie down: a shuffle, not a step.
- Its breath moves its back about 5 px: you see it in play, not in a still.
- A next stretch that he reaches while the body is still walking home WAITS for it (no giant listens on that stretch until then).
- If a stretch ends while it is half way through a half-step, that foot finishes as a whole step: one odd footfall, once (REPORTED:
  read in `gait.ts:428-436`, not played).
- Not flown by the bots: a body of several stretches walking LEFT (the lay and the checks are proven that way, logs/d-pieces-page-limits).

## Found, not mine
- `tools/engine/gaitshoot.mjs` (and its sister shooters) leave their vite running: `vite.kill()` stops npx, not vite. One 23 minutes
  old held port 5197 and served a later shoot the OLD tree (the page "built" the first toy row; I saw it in the LAID / BUILT line).
  Stopped by PID. Until fixed: give every shoot its own port, or check `ps` first.
- ENG-33C's three (no sender for `on: 'cue'`; the wall's place unchecked; gaitBoot's slot once 3-3 is listed) still stand.

## Learned
- Fly the bots before the tests are written, not after: they found in one run that a free runner is under the giant before it has
  lain down, which the scripted thumb never does. That changed the design (it gets up from as far down as it has got).
- One body over several stretches is a STATIC stance problem: which foot is next is the count of strides walked, mod 4, and it is
  known from the data. Nothing needs copying from one stretch's state to the next at run time.
- A reader that keeps a place (the frogs) needs the writer's place on a start-over, not just "the count dropped".

## Hours and cost
Started 5:59 PM ET Sun 12-06 (the lead's message 5:58 PM). Code and tests pushed 6:25 PM (53551017b). Local proof done 6:41 PM ET Sun 12-06. get_session at 6:29 PM: cost_usd 8.59 for the whole session (ENG-33C and this).
