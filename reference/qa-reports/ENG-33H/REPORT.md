# ENG-33H: what the level says reaches the page. Branch t-eng-33h from t-eng-33f 2d6b228fc (code 32bbd5a74)

**EXACT NEXT STEP (at 8:48 PM ET Sun 12-06): WAIT for GitHub run 47730748829 (the full set on the code head ba1082a1e). Everything local is
green (table below). FINAL when it is green. DIRECT-33G merges t-eng-33h (it holds 33D, 33E and 33F) before its last push and
reads "For the level" first. Then ENG-33I. Later commits here are docs only ([skip ci]).**
CHECKED = I ran it and the line is copied from the named log (reference/qa-reports/ENG-33H/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run.

## The cause (CHECKED on the real page before any change; sent 7:48 PM ET, accepted 7:49 PM)
Not the level's data. A level's story line (`StageHint.story`) reached the guide as a plain story line with a race end's 9 s wait
(`dotLines.ts:198` on the base). On the phone an untapped card stays 3x its reading time (`dotGuide.ts FADE_K`), so the line waited
behind the card already up, ran out its 9 s and was dropped unseen. The engine never told the guide the camera was showing
anything (`engine.revealUntil` was set nowhere), so asides came up over the look-back.

## What changed (file:line on ba1082a1e; no stage id: generalitycheck PASS 26/26 known). Only a STAGE'S OWN story lines; no aside, no tip
- **Handed over marked `laid`:** `engine.ts:3441` -> `App.tsx:892` -> `DotGuide.tsx:89, :321, :558` -> `dotLines.ts:200` (waits
  60 s, as the stage's teach line does; a race end keeps 9 s) -> `dotGuide.ts:103 GuideLine.laid`.
- **The queue sees that it is shown** (`dotGuide.ts`): before asides and plain information (`:286 rank`); a card up that has had
  its WHOLE reading time gives way to it (`:593`; never a warning or the locked-exit card); between laid lines no 8 s story gap
  (`:636`), no Tips 30 s gap (`:650`), no busy cap (`:657`). The stage's own teach line still goes first.
- **A piece can say the camera is showing something:** `stagePiece.types.ts:78 PieceHost.show` -> `engine.ts:799` (holds 0.15 s
  past the last call, `:491`: the hold ends with the moment), read by the existing `guideView().reveal`, which DotGuide already
  obeys. The giant calls it on its look-back, head-turn and stamp, ONE call (`pieces/gaitPiece.ts:268`; accepted 8:08 PM).
- New: the says row (`direct/gaitHarness.ts SAYS_LEVEL`), `storySeen.test.ts` (13 tests), `tools/engine/storySeen.ts`,
  `sayspage.mjs` (the real page, words read off `.dg-bub`), `storyShown.ts` (the played run below).

## FOR MATT: shipped stages whose own story lines now show where they were dropped (CHECKED, a played run)
The quick player of dotPace.ts (the inspector's brisk route walked in the real engine, the phone's queue, a fresh device), each
setting on its default help (Normal Tips, Easy Help) and on Skip tips. Base 32bbd5a74: 20 said, 8 never on the card. Head: 20 said, 0.
| Stage | Line | Before | After |
|---|---|---|---|
| 2-7 | "He's handed us the post! One for every door!" | NEVER on both defaults; shown on Skip tips | shown, 5.4 to 5.6 s after its place (defaults) |
| 2-7 | "From the weir, he'll race us home by boat!" | NEVER on all four | shown, 10.1 to 10.3 s after (defaults), 4.6 s (Skip tips) |
| 2-7 | "You beat the post home! I never manage that!" | shown at once | the same |
| 3-2 | "Her note! Too dark for me. You read it." | NEVER on both defaults; shown on Skip tips | shown on all four, but 24.9 s after its place on the defaults |
| 1-2 | "There's something down by the roots..." | shown (Easy Help 2.6 s late) | shown at once on all four |
**3-2, plainly:** on the quick route three teach cards go first (a lesson before the story), so the note's line comes up 24.9 s
late, is cut after 5 s by the next teach line and comes back for its full time (played-3-2-cards-head.txt). Seen where it
was never seen; late and in two pieces for a player who does not stop. A slower player meets fewer cards. Not changed: it is
the lesson-first order. LIMIT of this run: no wayside asides are said headless, so Skip tips looks better here than on a phone.
Logs: played-shipped-base-32bbd5a74.txt, played-shipped-head.txt. 3-3 (not shipped), same run on the scratch merge: base 16 said, 10 never; head 0 never.

## The bar
| Check | Result | Log |
|---|---|---|
| Red first, base 32bbd5a74 | CHECKED 2/13 pass, 11 fail ("her line was shown NEVER"). The 2 that pass are meant to: #10 pins what must NOT change, #13 pins the queue's existing wait-out-a-hush rule | red-on-base-32bbd5a74.txt |
| Green, head | CHECKED `# tests 13 # pass 13 # fail 0`: Normal+Easy x Help, Tips, Skip tips; the look-back; 5 queue rules | green-on-head-fe9da87ce.txt |
| REAL PAGE, the real 3-3, EVERY say (scratch merge with origin/t-direct-33g a472bda74, never pushed), Normal+Easy x Help, Tips, Skip tips | CHECKED head PASS, all 4 lines on all 6 (24 of 24): "warm" 0.0 to 9.1 s after its place, "bigger" 0.0 to 0.6 s, Dot's reveal 0.0 to 0.6 s, Pokey's 6.6 to 7.2 s. Base (Tips, Skip tips x both settings) FAIL 14 faults of 16 | page-3-3-every-line-scratch-head.txt, -base.txt |
| Real page, 3-3's closing alone, each setting's default + Skip tips | CHECKED base FAIL 8 of 8 NEVER; head PASS | page-3-3-scratch-base.txt, -head.txt |
| Real page, toy says row | CHECKED head PASS (4 of 4 settings); base FAIL 6 faults | page-toy-head-fe9da87ce.txt, page-toy-base-32bbd5a74.txt |
| Plants, clean checkout of 79d2a8f8c | CHECKED 12 of 13 RED headless; the 13th (App.tsx drops `laid`) passes headless and is RED on the page (2 faults) | plants-79d2a8f8c.txt, page-plant-J-app-drops-laid.txt |
| Affected test files whole (58: the guide's, the giant's, 3-2's, the scans) | CHECKED head `# tests 494 # pass 494`; base, clean, the same files less the new one `# tests 481 # pass 481` (494 - 13 new) | affected-tests.txt |
| Lock x2 | CHECKED `lock: 102/102 stages unchanged` twice (run on ae2b39fd6; ae2b39fd6..ba1082a1e changes one test file under src) | lock.txt |
| tsc, generalitycheck | CHECKED `tsc EXIT 0` (again on ba1082a1e's tree, 8:40 PM); `26 literals, 26 known PASS` | tsc-generality.txt |
| Full set on GitHub | NOT YET: run 47730748829 on ba1082a1e (47727523543 on fe9da87ce was cancelled by my own push of two tools) | |
Not run locally: drawcheck, clipcheck, paintcheck, seedlists (nothing here draws or builds; the GitHub run has them).

## For the level (DIRECT-33G's data; passed on by the lead 8:08 PM)
Pokey's reveal line can only come up after Dot's has had its reading time: on the real 3-3 it is on the card 6.6 to 7.2 s after it
is said (11.0 s when Dot's card carries the tap hint). He runs from 18303 to the end in about 4 s, so **a player who runs straight
through reaches the shrine before Pokey's line is up.** Spacing rule: PIECES.md section 1d (reference/qa-reports/ENG-33D/ here).

## Not done, named
- `sayspage.mjs` is not in CI and is the only check that catches App.tsx or DotGuide.tsx dropping `laid` (the lead's to rule).
- `storySeen.ts` and `storyShown.ts` copy DotGuide's 4-line reveal step-aside rather than running DotGuide: they can drift.
- A story card up when a look-back begins steps out and comes back from its start (DotGuide's existing rule). Test 8 holds an
  aside to 3 showings in 40 s on the toy; I did not measure it on 3-3.
- A teach line may still cut a laid story card after 1.5 s (the existing cut-in rule); it comes back. Seen on 3-2 above.

## Found, not mine
- Two vite servers in worktrees that share node_modules by symlink share one cache: a page run beside another stalled once.
  sayspage.mjs also survives SIGTERM; stop it by PID with -9.

## Learned
- Test each setting's DEFAULT and name it as the menu does (LESSONS D50): nothing stored is Tips on Normal but Help on Easy.
- A plant that passes is a missing test: the rank rule had none until its plant passed.
- "Unchanged elsewhere" was the wrong claim: the honest one is a before/after list from a played run, and it found 2-7 and 3-2.
Lessons applied: D50, D30 (times pasted from date), red first, plants in a clean checkout, never loosen a test.

## Hours and cost
Started 7:41 PM ET Sun 12-06. Cause sent 7:48 PM. Code pushed 8:06 PM (79d2a8f8c); labels 8:12 PM (fe9da87ce); two tools 8:42 PM
(ba1082a1e). Local proof done 8:48 PM ET Sun 12-06. Cost: the session's total was 44.45 USD at 8:13 PM ET (get_session; all of 33C to 33H).
