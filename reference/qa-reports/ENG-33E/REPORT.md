# ENG-33E: THE FOLLOW VIEW, upright. Branch t-eng-33e from t-eng-33d 8dfeca702 (code 53551017b + its docs)

**EXACT NEXT STEP (at 7:08 PM ET Sun 12-06): WAIT for GitHub run 47718974254 (the full set on the code head c758ecb8e; queued 6:54 PM ET behind
other lanes' runs, its seedlists (1) had not started at 7:08 PM, so its end is about 8:30 to 9:15 PM). Everything local is green
(table below). FINAL when it is green; DIRECT-33G then merges t-eng-33e (it holds ENG-33D). Later commits here are docs only.**
CHECKED = I ran it and the counts line is copied from the named log (reference/qa-reports/ENG-33E/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run. The level builder's page: reference/qa-reports/ENG-33D/PIECES.md on
THIS branch (section 1c is new: nothing to write, what the view shows and what it cannot).

## The fault, confirmed in the code first (53551017b)
`pieces/gaitPiece.ts:232-236`: the box the giant's piece framed was HIM alone (his x +- 70) and its height; only a look-back, a tell, a
stamp and the closing reached to its head. Upright, behind it, the view therefore sat where the usual camera puts it: the floor ahead
of him and a sliver of its rump (the lead's still, DIRECT-33G). And `engine.ts:6991`: a framed box wider than the view was left
unplaced, so upright the tell and the look-back from far behind showed nothing of it either.

## The numbers (the lead asked for them before the build)
An upright phone shows 440 world px at the usual view, 726 at the giant's cap (1.65). From a follower (a pace behind its hindmost
foot) to the place its next HIND foot comes down, shadow whole, is 420 to 680 px: held at a pull-out of 1.48 to 1.54. Its head and
its FRONT feet's prints are about 760 px ahead of him: 2.2, over the cap. So the view holds his feet, its hind legs and rump and the
next hind print. It cannot hold its head or its front feet from behind it.

## What changed (file:line on the code head c758ecb8e; 4 files)
- `pieces/gaitPiece.ts:270-278`: upright (`view.h > view.w`), behind one that walks the way he travels its stretch (he is behind its
  hindmost foot), the framed box grows from him to `followEdge` (`:105`: where its next hind foot comes down, shadow whole; it rides
  with its hips at the giant's own steady pace, so it never jumps as a foot lands) and back to `followSpan` behind that (`:97`: a
  steady 561 px at stride 84, so the pull-out does not breathe as the gap between them opens and closes). Eased in and out over
  0.9 s (`GaitRun.follow`, `:99`). Facing him, and on a wide screen, the box is him alone, as it was. No stage id, any giant.
- `engine.ts` updateCamera, for ANY piece's frame: (a) a box wider than the view keeps HIS end and as much of the rest as fits (it was
  left unplaced); it is cut a px under the room, because cut to exactly the room a float's last bit left it unplaced on some frames
  and the view shook +-18 px a frame (seen on the trace); (b) upright, a framed view's own move across is held to `CAM_RISE_STEP`
  (11 px) a frame over his own move, as its move up and down already was (a turn started at 39 px a frame without it).
- `gaitFollowCam.test.ts` (new). `tools/engine/gaitshoot.mjs`: the row word `follow` keeps him a pace behind its hindmost foot.

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| tests RED on the base 53551017b (its source, the new test file copied in) | CHECKED: red | "SyntaxError: ... './pieces/gaitPiece.ts' does not provide an export named 'FOLLOW_PRINT'", "# tests 1 # pass 0 # fail 1", e-red-on-base-53551017b.txt |
| GREEN after: gaitFollowCam.test 4 (the real engine's camera, 390x844, Normal and Easy, both toy rows) | CHECKED | in the 316 below |
| following, once eased: him, its hindmost foot and the place its next hind foot lands all in the view, every frame | CHECKED | first row 1334 of 1334 frames (Easy 1292 of 1292); rest row 822 of 822 (both settings): measured by the test's own run (my probe's line, the same counts) |
| a hind foot's shadowed print is in the view on every frame one shows | CHECKED | first row 269 of 269 (Easy 377 of 377); rest row 179 of 179 (Easy 242 of 242) |
| he is toward the back of the screen; the pull-out is steady and inside the cap | CHECKED | 0.15 to 0.38 of the way across; pull-out 1.48 to 1.65 (1.65 only on the look-back), its largest step 0.022 a frame |
| never a snap, per frame, both settings | CHECKED | the view's largest move in a frame, his own walk taken out: 13.7 px Normal, 12.4 Easy (the hold is 11; the pull-out opening about him adds up to 3; the test's bound is 14). The same run on 53551017b: 8.8 |
| it comes on gently | CHECKED | walking up behind it from out of reach, the view's move changes by at most 3.2 px from one frame to the next (bound 4.5); the box on at once: 7.8 |
| sideways, and upright facing him: the box is him alone, as before | CHECKED | gaitFollowCam.test "what the piece asks for"; gaitCamera.test 4/4 unchanged |
| plants, once each, clean worktree, put back | CHECKED: each red | no follow box "# pass 4 # fail 3" (190 of 1334 frames held); the box cut to exactly the room "# pass 5 # fail 2" (1292 of 1334); no step hold "# pass 5 # fail 2" (25.6 px); no ease "# pass 3 # fail 1". e-plants-c2ebf3860.txt |
| the whole test file of each file changed and its importers, every camera file included (35 files, clean worktree of c758ecb8e) | CHECKED | "# tests 316 # pass 315 # fail 0 # todo 1", EXIT 0, e-pieces-tests-c758ecb8e.txt (the todo is main's) |
| tsc; generalitycheck | CHECKED | no output, EXIT 0; "90 engine files (309 exempt under the engine folders), 26 literals, 26 known" PASS |
| the lock vs 34c13cfa0 (3264 builds of 102 stages), two runs, two clean worktrees of c2ebf3860 (c758ecb8e adds one test file to it) | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (7:03 PM ET); both records byte-identical to the base's. The toy rows are no stage of the game. e-lock-run1.txt, e-lock-run2.txt |
| the draw check ALONE, both ways: the first toy row (lent slot 3-3), 3-95, 3-96 | CHECKED | "played 6 of 6 asked (scenario x orientation)", "PASS (153 s ...)", EXIT 0. The giant's row upright, now eased out: fillStrokeCalls 571.75 (was 546.75; limit 1800), drawImageCalls 61.50 (400), shrunkOver2_5x 1.00 (was 0.00; limit 32). e-drawcheck-toys-c758ecb8e.txt |
| the draw check ALONE, both ways: the rest-and-wake row | CHECKED | "played 2 of 2 asked (scenario x orientation)", "PASS (64 s ...)", EXIT 0; upright fillStrokeCalls 563.75, shrunk 1.00; sideways 950.00 (as before). e-drawcheck-rest-c758ecb8e.txt |
| NO SHIPPED STAGE'S CAMERA MOVED (a): who can reach the two engine fixes | CHECKED (grep, src/ without tests) | `host.frame(` is called in ONE place, `pieces/gaitPiece.ts:279`; `camFrame` is set in ONE place, `engine.ts:793` (PieceHost.frame), and cleared at `:1194`, `:1985`. Both fixes (`engine.ts:6995-7003`, `:7029-7035`) run only while `camFrame` is set or `camFramedX` (set only from it) is true: only with a giant framing. No shipped stage lays a giant (`GeneratedStage.gaits`: the toy rows only, until 3-3) |
| NO SHIPPED STAGE'S CAMERA MOVED (b): a camera trace, 60 s of real play each (the adult bot, the engine's own camera on, phone size), 1-1 and 3-2, upright and sideways: camera x, y, zoom and the framed pull-out every frame, on 53551017b and on c758ecb8e | CHECKED: IDENTICAL | 4 traces of 1801 frames each, 7204 frames: every one byte-identical between the base and the head (`cmp`), sha256 the same (1-1 upright b965fc10e2adbb88, 1-1 sideways d695c7b4c2d935bb, 3-2 upright 2cd821d744103073, 3-2 sideways 9eea8ee2a5859531). He covers x 143 to 12829 on 1-1 and to 9151 on 3-2. The base run twice first: the same both times (the trace repeats). e-camera-trace.txt (the script: e-camtrace.ts.txt) |
| GitHub, the full set on c758ecb8e: run 47718974254 | RUNNING | queued 6:54 PM ET |

## Pictures (390x844 and 844x390, Normal, the first toy row, him 95 px behind its hindmost foot; each looked at by me)
stills/gait-normal-port-f1-follow-walking.jpg, -f2-follow-stopped, -f3-follow-shadow-on-next-print (and -land-, the view unchanged):
"PASS: 6 stills, normal", logs/e-followshoot-c2ebf3860.txt. Upright: Pokey at about 0.17 of the way across, its rump and both hind
legs over the right two thirds, the next print's shadow ring on the floor right of its hind feet; pull-out 1.48 to 1.51.

## Rough, named plainly
- **From behind it, upright, he never sees its head** (the numbers above). He reads a stop from its hind feet, the frogs and the
  threads. Showing its head would need a pull-out of 2.2 (Pokey at 36 px tall on the screen) or a different idea (an inset, a sound).
- **Pokey is smaller while he follows:** at 1.5 he is about 53 css px tall, from 79 at the usual view. That is the cap's own trade.
- **The lower half of the toy's upright screen is under-floor rock** (the stills): the toy's floor sits high in its world. A level's
  own heights decide that, not this view.
- The view's largest move in a frame went from 8.8 to 13.7 px with this change (a held 11 plus the pull-out's own shift).
- The hold on a framed view's move across (engine.ts) is upright only, so a wide screen is exactly as it was; it also slows the
  usual view's own turn-round while he is near a giant upright (to 11 px a frame). Not seen as a fault in play; not flown by bots
  (the bots run with the camera off).
- Only checked at 390x844. Other phone widths: not measured (my probe's width setting did not take; REPORTED: the box is in world px
  and the engine cuts it to the view, so a narrower phone shows a little less of its hind legs).

## Found, not mine
- As ENG-33D's: `gaitshoot.mjs` leaves its vite running (I stop it by PID after each shoot).

## Learned
- Put the far edge of a moving frame on something that moves SMOOTHLY (its hips), never on feet: a box that follows the feet pumps.
- A box "cut to fit exactly" is a float test waiting to fail: cut it a px short.
- Trace the camera frame by frame before believing a worst-case number: the +-18 px shake hid inside a "largest move" of 38.

## Hours and cost
Started 6:42 PM ET Sun 12-06 (the lead's messages 6:39 and 6:41 PM). Code pushed 6:52 PM (c2ebf3860), the last test 6:54 PM
(c758ecb8e). Local proof done 7:08 PM ET Sun 12-06.
