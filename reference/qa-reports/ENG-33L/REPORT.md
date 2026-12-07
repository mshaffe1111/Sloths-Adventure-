# ENG-33L: a body that walks into the dark his way GOES even when he follows it. On t-eng-33j, code head 02c979def (base 54f5df9a7)

**STOPPED at the lead's hard stop (10:25 PM ET Sun 12-06, Matt closes the shop at 10:30). EXACT NEXT STEPS, in order:**
1. GitHub candidate run 47737366043 on 02c979def was still QUEUED at 9:57 PM ET: read it with
   `gh api repos/mshaffe1111/sloths-adventure-/actions/runs/47737366043 --jq '.status, .conclusion'` and its jobs with `.../47737366043/jobs`.
2. One test is written and NOT on the branch (no more code tonight): `git am reference/qa-reports/ENG-33L/closing-dark-test.patch.txt`,
   then `npx tsx --test src/game/gaitDark.test.ts` (expect "# tests 25 # pass 25 # fail 0").
3. Not run for ENG-33L: the 43 importer test files (the list is in ENG-33J/logs/j-importers-7b17ca384.txt, its second line):
   `npx tsx --test --test-concurrency=2 <that list>` in a clean worktree (about 45 minutes on this box).
4. On t-eng-33i (cb9795b77, REPORTED merged): lay its two newer toy rows once; a closing that walks off past its shrine now throws
   with the x to move it to.
Everything else in the table is local and green on 02c979def. No runs are left going from this session.**
CHECKED = I ran it and the counts line is copied from the named log (`reference/qa-reports/ENG-33L/logs/`). REPORTED = someone else's
word, or read in code and not run. Times are from `TZ=America/New_York date`. Started 9:36 PM ET.

## The fault, confirmed in the code first (54f5df9a7; found by DIRECT-33S, REPORTED; reproduced by me, CHECKED)
`gait.ts:419` (`bed`): an `intoDark` body in 'home' was 'gone' ONLY when the piece said its box was out of the view; `gait.ts:427`: its
walk on had no end; `gait.ts:571`: a closing with `intoDark` the same after its `out`; `pieces/gaitPiece.ts:176-179`: "unseen" is read
from the view alone. A follower who keeps it in view kept it alive, and the one-creature hold then kept the next body in the dark.

## What changed (02c979def; `git diff 54f5df9a7 02c979def`)
- **`gait.ts`**: `DARK_S` 1.8 s; `darkOf` (how far the dark has closed over it, 0 to 1: from its path's end as it walks on past its
  stretch, or from a closing's `out`th footfall); `darkStrides` (3 footfalls at Normal's 0.8 s a step, 2 at Easy's 0.9); the home walk
  (`bed`) and a closing's walk off are 'gone' when the dark has closed, or at once out of the view as before.
- **`pieces/gaitPiece.ts`**: it is drawn at `1 - smoothstep(dark)` of itself (`globalAlpha`; its foot's shadow with it; its prints
  stay whole); its thud and shake fade by the same; its feet tread no one once the dark is 5% over it (the footfall at its path's
  end, its shadow shown whole, still does).
- **The lay refuses, in words** (`gait.ts gaitsFaults`, `walkOffFaults`, `walkOffEnd`; `direct/lay.ts` one call): a walk off that
  ends past the `from` of a later body of its beat ahead of it, or past the shrine. For an `intoDark` body: its path's end plus the
  dark's footfalls. For ANY closing (the lead's ruling, 9:39 PM): `x + far` plus `steps + out` footfalls, plus the dark's if it says
  `intoDark`.
- **The toy rows' shrines moved to fit that** (`direct/gaitHarness.ts`): first row exit 7400 to 7550 (its closing's walk off ends
  7504); rest-and-wake row 5500 to 5650 (5600); dark row width 11300 to 12100, exit 10900 to 11700 (11556 with the dark's 3
  footfalls). NO older test's numbers moved: gaitRow, gaitRest, gaitTime, gaitFollowCam, gaitCamera, gaitDraw, gaitFlight and gait
  pass unedited.
- **Tests**: `src/game/gaitDark.test.ts` 20 to 24 tests (4 played FOLLOWER runs; the fade's own asserts in "a body past its end";
  the two refusals); `tools/inspect/gaitBots.test.ts`: a body may go in his view once the dark has closed over it.
- **`tools/engine/gaitshoot.mjs`**: the dark row's stills show three frames of the fade behind a follower.
- **`reference/qa-reports/ENG-33D/PIECES.md` 1d**: `intoDark` rewritten, the new refusals, the level's rule 1.

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| RED on the base: the played FOLLOWER on the dark toy row (the real engine and its camera; he walks only while the first body walks, 200 px behind its hindmost foot), clean worktree of 54f5df9a7 with that one mode added to the test | CHECKED: red | "# tests 4 # pass 0 # fail 4" (upright and sideways, Normal and Easy): he followed 2,574 to 2,924 frames with it in his view on all but 2 to 28; the second body in his view 0 frames; "body 2 WENT in view". l-red-on-base-54f5df9a7.txt |
| GREEN after: the same four runs on 02c979def | CHECKED | he followed 83 frames (Normal) and 89 (Easy) with it in his view on every one; it went IN his view with the dark closed over it; the second came and was seen 120 to 150 frames; the wall broken; he walks out; never two in view; nothing popped. l-final-02c979def.txt |
| the 12 older played runs (linger, beside, pass; both shapes, both settings) | CHECKED | all 12: most giants in view 1, frames with two 0, popped 0, came [0,1,1], went [1,1,1], all 'gone', wall broken, out; heard-unseen 0, shadow-unseen 0. The first body now goes by the dark closing in every one (he lingers 83 to 89 frames where it was 183 to 305). Same log |
| NO POP: the frame before it goes paints it at next to nothing | CHECKED | gaitDark.test "a body past its end ...": kept in view, the dark closes in 54 frames (1.8 s; the test allows 2 either way), it is never painted stronger than the frame before, the last frame under 0.01 of itself, and it never passes `walkOffEnd`; both ways. In the 107 below |
| the lay's two new refusals, in words | CHECKED | gaitDark.test "the lay refuses ...": "gait 2 walks off to x 1150 (past its path's end, and 3 footfalls as the dark closes over it), past gait 3's `from` (1100)"; "gait 4 walks off to x 4600 (its closing's 4 footfalls to the wall and 6 out), past the shrine at x 4599". In the 107 below |
| the giant's nine test files, whole, and ciTests, clean worktree of 02c979def | CHECKED | "# tests 107 # pass 107 # fail 0", EXIT 0 (gaitDark.test.ts is 24 of them). l-final-02c979def.txt |
| bots 7/7: `tools/inspect/gaitBots.test.ts` whole, clean worktree of 02c979def | CHECKED | "# tests 7 # pass 7 # fail 0", EXIT 0: every tier on all three toy rows, with the plants. Same log |
| tsc; generalitycheck, on 02c979def | CHECKED | "tsc EXIT 0"; generality "PASS". Same log |
| plants, once each, clean worktree of 02c979def, put back (6) | CHECKED: 5 red, 1 was NOT | the dark never closes "# pass 19 # fail 5"; not dimmed (a pop) "23 / 1"; closes in a third of the time "22 / 2"; the next-body refusal out "23 / 1"; the shrine refusal out "23 / 1"; a CLOSING with intoDark kept in view "24 / 0": NO TEST CAUGHT IT. I wrote the test; with it the same plant is "# tests 25 # pass 24 # fail 1". That test is the patch beside this report, not on the branch. l-plants-02c979def.txt |
| the lock vs 34c13cfa0 (3264 builds of 102 stages), two runs, two clean worktrees of 02c979def | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (9:56 PM ET; paused by pid for 64 s while the draw check ran alone). l-lock-run1-02c979def.txt, l-lock-run2-02c979def.txt (the base's record: ENG-33J/logs/j-lock-base-record-34c13cfa0.txt) |
| the draw check ALONE, both ways, the dark row (slot 3-3, `__GAIT_ROW` dark), clean worktree of 02c979def | CHECKED | "played 2 of 2 asked (scenario x orientation)", "PASS (64 s ...)": upright fillStrokeCalls 585.00 (limit 1800), drawImageCalls 59.75 (400); sideways 753.50 and 81.63. l-drawcheck-dark-02c979def.txt |
| stills of the fade, three frames, both shapes | CHECKED | "PASS: 20 stills", every shot HELD, built SAME as laid. `stills/gait-normal-{port,land}-d3a/d3b/d3c-the-dark-closes.jpg` (the dark a third, two thirds and 0.85 over it), with d1, d2, d4 to d8 shot again. I looked at d3a and d3c upright and d3b sideways: it thins evenly, the cave showing through it; at 0.85 nothing of it can be made out; d4 is the empty floor and its prints. l-shoot-dark-02c979def.txt |
| every other test file that imports what changed (the 43 of ENG-33J's list) | NOT RUN for ENG-33L | on 54f5df9a7's src they were "# tests 541 # pass 540 # fail 0" (ENG-33J). Since then: gait.ts, gaitPiece.ts, lay.ts (one call), gaitHarness.ts (three shrines), and no change to firsttimer.ts |
| GitHub, the candidate run on 02c979def: 47737366043 | NOT FINISHED | queued since 9:42 PM ET, still queued at 9:57 PM ET (it replaced 47732745045, which never left the queue). Nothing of it has run |

## Rough, named plainly
- **The fade is plain transparency on the stand-in ink shapes.** Where two of its shapes overlap (a leg over the body) the overlap
  is a little denser while it fades. On the fade's stills it reads as one thinning shape in the dark; at a third closed the far legs can just be made out through its body (stills d3a). Painted art will want its own look at this.
- **One test is NOT on the branch** (the lead's "no more code" came after I wrote it): `closing-dark-test.patch.txt` beside this
  report. Plant 6 showed no test caught a CLOSING with `intoDark` that is kept in view (the fix for it is in 02c979def and works:
  the test passes; with the fix taken out it fails "# tests 25 # pass 24 # fail 1"). Apply it with `git am`.
- **A closing's walk off still crosses nothing only because the lay now refuses it**: `out` stays the level's data.
- **The fade's length is fixed** (1.8 s); the lead's ruling said 1.5 to 2 s.

## Found, not mine
- **t-eng-33i's newer toy rows** (SAYS_LEVEL, the nose row) are not on this branch. The lead says ENG-33I merged 02c979def into
  t-eng-33i cb9795b77 "with no shrine moved on its rows" (REPORTED): if either row's closing walks off past its shrine, its lay
  now throws; if they laid clean, their shrines already fit. Not run by me.

## Hours
Started 9:36 PM ET; cause and red 9:38 PM; code pushed 9:42 PM; stopped 9:57 PM ET. `get_session` shows no cost figure.
