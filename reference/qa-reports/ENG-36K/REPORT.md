# ENG-36K: Dot's lines and card on the page at a fern and a find (3-6). Engine line, Opus high.

Start: Thu Dec 10 17:10:42 EST 2026 (`date`). End: Thu Dec 10 18:55:35 EST 2026 (`date`). Minutes: 105 against the 60 budget (hard stop 120): the page probe's two reruns (a stale vite, then the strip's clock) and the 75-minute suite took the extra time. Cost: $12.71 (get_session usage).
Base 6c0887576; branch t-eng-36k; final code head 39708af4b (its last src change is a test file's data; the code is b38bd4fd0's).

## What changed
1. **The crouch lines never showed (cause CHECKED in code and on the page).** engine.ts sent the fern's `say` bare, `guide(f.say, 3)`.
   The line's switchboard row (say.3-6.wrong / .rude, kind story) made it story chatter from the engine (dotLines.ts engineGuideLine),
   and Tips, Normal's default help, drops that (dotGuideHelp.ts:118, default at :38). Easy (Help) would have shown it. The teleport and
   lessons on/off had nothing to do with it; RealPlay.said records the call before the queue, so the sim test passed.
   Fix: `sayLaid` (engine.ts:10750), a piece's line in the stage's own words is said as a laid story line, `{who: 'Dot', laid: true}`, as
   a says row is; the fern uses it (:10652), StageHint.story uses the same helper (:3584, same behaviour). Only stages with a fern `say`
   change: 3-6 and the toy 3-88. The other bare stage-word lines (hints 1-1, 3-3, 3-5, 3-9, 4-9; 4-10's boss end) stay Help-only chatter
   by design (dotGuideHelp.ts:117); the lead accepted this.
2. **Her card jumped.** A card already up was placed again in one frame (DotGuide.tsx placeBub `moving`, the move off Pokey too).
   Fix: dotRoomEase.ts `glideCard`: the card's PLACE (its offset from her perch, or its fixed spot) eases to a new place at her rest
   ease (ROOM_EASE_MS); her perch scrolling with the stage and ENG-36H's eased room top pass through untouched; a new card goes straight
   to its place; a pressed card stays under his finger (DotGuide.tsx:1398).
3. **The score pill and its +500 drew over her card.** The pill was a keep-out only while it showed, read every 0.4 s, so a card placed
   while it was hidden sat under it when a find bloomed it, then was placed again (the jump in 2). Fix: bloom.ts `cardKeepsOff`: the
   score pill and the lives medal are keep-outs shown or not; the pill's "+N" line is held (hidden) so its box is the pill with its pop
   (VineHud.tsx:578, :645, :659). A keep-out, not a taller room band: the score blooms on every pickup, so a band would bob her card
   down and up at every berry.

## Proof (logs under reference/qa-reports/ENG-36K/logs; each log's first line names its head)
| Bar | Counts line | Log |
|---|---|---|
| a(1) page, base | 8 of 8 rows `on screen NEVER in 3 s FAIL` (upright and sideways, lessons on and off; crouch counted true in every row) | page-base-run1-wallclock.txt |
| a(1) page, fix | 8 of 8 `PASS`, on screen after 681 to 781 ms | page-fix-run1-wallclock.txt (on 454a9c246, same code) |
| a(2)(3) page, base | upright: `largest frame move 102.1 px ... FAIL`; `(3) ... 6 frame-pieces: 83ms vh-plate "500" over her card; 83ms vh-delta "+500" ...` FAIL; sideways PASS | strip-judged.txt |
| a(2)(3) page, fix | upright `largest frame move 2.3 px; frames over her rest ease's step: 0 PASS`, `(3) 0 frame-pieces PASS`; sideways `20.5 px ... 0 PASS`, `0 frame-pieces PASS` | strip-judged.txt |
| a unit, fault 1 | base: `not ok 2 - played: the crouch lines` (`shows on reminders`), `not ok 4 - d. wrong and rude ferns`; fix: `# pass 4 # fail 0` | red-base-tests.txt, green-fix-tests.txt |
| a unit, faults 2 and 3 + planted | dotRoomEase.test.ts 8 and 9 (a planted snap caught); cardKeepsOff.test.ts 1 and 2 (the old rule caught) | touched-tests-final.txt |
| b tsc | `EXIT 0` on 39708af4b | tsc-final.txt |
| b touched tests whole | `# tests 91 # pass 91 # fail 0` (fernPiece, directLevel36, dotRoomEase, cardKeepsOff, bloom, chipRoom, dotLines, dotGuide) | touched-tests-final.txt |
| b clipcheck | `PASS (83 known) (1245 s)`, `EXIT 0` | clipcheck-final.txt |
| b lock vs base record | `lock: 102/102 stages unchanged`, `EXIT 0` (16 layouts x both settings; run on b38bd4fd0, whose code is the final head's: the only src change after it is a test file's data) | lock-record-base.txt, lock-check-fix.txt |
| b lines trace | `BAR PASS` (7 of 7 laid lines on screen, lag 24 to 475 px; adult reached the shrine, 0 lives lost, 0 page errors). The two crouch lines: NOT counted: this bot never crouches at a wrong or rude fern (its x runs 3081, 3193, 3330 past the first wrong fern and 14968, 15116 past the first rude one, about 1 s each, no stop), so they cannot be said in this trace; the page probe above is their proof | trace-final/trace-3-6-adult-normal-upright-loff.txt |
| unit suite (CLAUDE.md list) | NOT COMPLETE: stopped at the lead's rule after 75 min, on b38bd4fd0, inside src/game/gen2/worlds/w3Sig31v, w3Sig31w and w3Teach31 (`EXIT 143`). Up to there the only `not ok` is test 2764, marked `# TODO R-165.312` (the roost boa's flag placer, a known later job; node does not count a TODO as a failure). The files after those (the rest of gen2/worlds, src/game/art) did not run; the touched files did, on the final head (above). The release runs the full set | unit-suite.txt |

How the page was run (probes/page36k.mjs, real time, Normal, 390x844 and 844x390): the ferns: he is put on the path before the fern,
past the ditch before it, settles 2 s, walks to it on the arrow key (at the wrong fern he was already there: he stood 2 s), any card
tapped away, then the down key; PASS = the line on screen within 1 s. The strip: an in-page sampler records every browser frame for 2 s
from the find; judge36k.mjs reads each move against her rest ease's step on her guide's own clock (the game's time). Run 1 judged on
the wall clock and flagged the fix's sideways room ease (ENG-36H's, also on base) wrongly: the page draws at 60 and the game steps at
30, so I moved the judge to her clock. Stills are 0.1 to 0.4 s apart (a still takes that long), so the 0.1 s strip is read from the
sampled frames.

## Stills (looked at, each)
stills-base2/strip-*-upright.png (the jump and the pill over her card, as DIRECT-36 saw); stills-fix2/strip-*-{upright,sideways}.png;
stills-fix/fern-{wrong,rude}-{upright,sideways}-lessons-{on,off}.png (each crouch line on screen). What looks rough, plainly: sideways
in the fix strip, Dot hovers on the right while her card sits low in the middle and glides left about 110 px after the find. That is
her usual hover placement (base run 1 also put it low in the middle, at 312,293), the glide is smooth, but card and Dot are far apart. Upright, her card
now starts under the pill's line when it is on the right (y 139 rather than 103); it reads fine.

## Found, not mine
- The bare stage hints on 1-1, 3-3, 3-5, 3-9 and 4-9 and 4-10's boss end are never said on Tips (Help-only chatter by design): if
  Matt wants any of them on Normal, each needs `who`/`laid` in its data.
- DIRECT-36's fernline probe teleported him and polled the words; it could not have caught a filter in the queue.

## Learned
- `RealPlay.said` records the engine's call, not what Dot shows: use `sim.shows(line, help)` (the queue's real gate) for any line test.
- A page strip of a 30-a-second game sampled at 60 must be judged on the game's clock, or every eased move looks like a jump.
