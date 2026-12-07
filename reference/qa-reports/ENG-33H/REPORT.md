# ENG-33H: what the level says reaches the page. Branch t-eng-33h from t-eng-33f 2d6b228fc (code 32bbd5a74)

**EXACT NEXT STEP (at 8:34 PM ET Sun 12-06): WAIT for GitHub run 47727523543 (the full set on the code head fe9da87ce; 2 of 13 job groups
green, the rest running or queued). Everything local is green (table below). FINAL when it is green. DIRECT-33G merges t-eng-33h
(it holds 33D, 33E and 33F) before its last push, and reads "For the level" below first. Later commits here are docs only ([skip ci]).**
CHECKED = I ran it and the line is copied from the named log (reference/qa-reports/ENG-33H/logs/, or GitHub's run by id).
REPORTED = someone else's word, or read in code and not run.

## The cause (CHECKED on the real page before any change; sent to the lead 7:48 PM ET)
Not the level's data. A level's story line (`StageHint.story`) reached the guide as a plain story line with a race end's 9 s wait
(`dotLines.ts:198` on the base). On the phone an untapped card stays 3x its reading time (`dotGuide.ts FADE_K`), so the line waited
behind the card already up (the wall's teach line on Tips, a wayside aside on Skip tips), ran out its 9 s and was dropped unseen.
The engine never told the guide the camera was showing anything (`engine.revealUntil` was set nowhere), so asides came up over the look-back.

## What changed (file:line on fe9da87ce; no stage id, no world number: generalitycheck PASS 26/26 known)
- **A story line a stage lays is handed over marked `laid`:** `engine.ts:3441` -> `App.tsx:892` -> `DotGuide.tsx:89, :321, :558` ->
  `dotLines.ts:200 engineGuideLine` (waits 60 s, as the stage's teach line does; a race end keeps 9 s) -> `dotGuide.ts:103 GuideLine.laid`.
- **The queue sees that it is shown** (`dotGuide.ts`): it goes before asides and plain information (`:286 rank`); a card up that has
  had its WHOLE reading time gives way to it (`:593`; never a warning or the locked-exit card); between laid lines no 8 s story
  gap (`:636`), no Tips 30 s gap (`:650`), no busy cap (`:657`). The stage's own teach line still goes first.
- **A piece can say the camera is showing something:** `stagePiece.types.ts:78 PieceHost.show` -> `engine.ts:799` (holds
  `revealUntil` 0.15 s, `:491`), read by the existing `guideView().reveal`, which DotGuide already obeys (no non-urgent card comes
  up; a story card up steps out and comes back after). The giant calls it on its look-back, its head-turn and its stamp
  (`pieces/gaitPiece.ts:268`), not on the closing's long stand.
- New: the says row (`direct/gaitHarness.ts SAYS_LEVEL`), `src/game/storySeen.test.ts` (13 tests), `tools/engine/storySeen.ts`
  (real engine + the phone's queue), `tools/engine/sayspage.mjs` (the real page, words read off `.dg-bub`).

## The bar
| Check | Result | Log |
|---|---|---|
| Red first, base 32bbd5a74 | CHECKED 2/13 pass, 11 fail ("her line was shown NEVER"). The 2 that pass are meant to: #10 pins what must NOT change, #13 pins the queue's existing wait-out-a-hush rule | red-on-base-32bbd5a74.txt |
| Green, head fe9da87ce | CHECKED `# tests 13 # pass 13 # fail 0`: Normal+Easy x Help, Tips, Skip tips; the look-back; 5 queue rules | green-on-head-fe9da87ce.txt |
| Real page, toy says row, head | CHECKED PASS on Normal default (Tips), Easy default (Help), Skip tips on both: Dot 0.0 to 4.0 s after said, Pokey 8.0 to 11.4 s | page-toy-head-fe9da87ce.txt |
| Real page, toy says row, base | CHECKED FAIL 6 faults (both lines NEVER on the defaults; Pokey NEVER on Skip tips) | page-toy-base-32bbd5a74.txt |
| Real page, the real 3-3 (scratch merge with origin/t-direct-33g a472bda74, never pushed) | CHECKED base FAIL 8 faults (both reveal lines NEVER, all four); head PASS: Dot 0.6 s after said, Pokey 7.0 s (defaults), 11.0 s (Skip tips) | page-3-3-scratch-base.txt, -head.txt |
| Plants, clean checkout of 79d2a8f8c | CHECKED 12 of 13 RED headless; the 13th (App.tsx drops `laid`) passes headless and is RED on the page (2 faults) | plants-79d2a8f8c.txt, page-plant-J-app-drops-laid.txt |
| Affected test files whole (58: the guide's, the giant's, 3-2's, the scans) | CHECKED head `# tests 494 # pass 494`; base, clean, same files less the new one `# tests 481 # pass 481` (494 - 13 new) | affected-tests.txt |
| Lock x2 | CHECKED `lock: 102/102 stages unchanged` twice (run on ae2b39fd6; ae2b39fd6..fe9da87ce changes one test file under src) | lock.txt |
| tsc, generalitycheck | CHECKED `tsc EXIT 0`; `26 literals, 26 known PASS` | tsc-generality.txt |
| Full set on GitHub | NOT YET: run 47727523543 on fe9da87ce | |
Not run locally: drawcheck, clipcheck, paintcheck, seedlists (nothing here draws or builds; the GitHub run has them).

## Changed BY DESIGN on other stages (say if you want it narrower)
1-2 (roots), 2-7 (its story lines) and 3-2 (the note) lay story lines through the same `StageHint.story`, so they get the same
rule: the words and when the engine says them are unchanged, but the card is now more surely shown. It cannot be 3-3's alone
without a stage id. Their tests pass (in the 494). I added the head-turn and the stamp to "moments the camera shows" beyond the
look-back the brief named: one line to take back (`gaitPiece.ts:268`).

## For the level (DIRECT-33G's data, not mine)
Pokey's reveal line can only come up after Dot's has had its reading time: on the real 3-3 it is on the card 7.0 s after it is said
(11.0 s on Skip tips). He walks from 18303 to the end in about 4 s, so **a player who runs straight through reaches the shrine
before Pokey's line is up.** The fix is spacing: PIECES.md section 1d (reference/qa-reports/ENG-33D/PIECES.md on this branch).

## Not done, named
- `sayspage.mjs` is not in CI. It is the only check that catches App.tsx or DotGuide.tsx dropping `laid`. About 7 min for all four.
- `storySeen.ts` copies DotGuide's 4-line reveal step-aside rather than running DotGuide: it can drift from the page.
- An aside up when a look-back begins steps out and comes back after from its start (DotGuide's existing rule): on a row with
  many look-backs it can come up again. Measured on the toy: at most 3 times in 40 s (pinned in test 8).

## Found, not mine
- Two vite servers in worktrees that share node_modules by symlink share one cache: a page run beside another stalled once
  ("no engine"). Run page checks one at a time. sayspage.mjs also survives SIGTERM; stop it by PID with -9.

## Learned
- Name the help settings as the menu does and test each setting's DEFAULT (LESSONS D50): nothing stored is Tips on Normal but
  Help on Easy; my first page log called Easy's default "Tips".
- A plant that passes is a missing test: the rank rule had none until its plant passed.
Lessons applied: D50 (the real page, each setting's default), D30 (times pasted from date), red first, plants in a clean checkout.

## Hours and cost
Started 7:41 PM ET Sun 12-06 (the lead's message). Cause sent 7:48 PM. Code pushed 8:06 PM (79d2a8f8c); test and tool labels 8:12 PM
(fe9da87ce). Local proof done 8:34 PM ET Sun 12-06. Cost: the session's total was 44.45 USD at 8:13 PM ET (get_session; all of 33C to 33H).
