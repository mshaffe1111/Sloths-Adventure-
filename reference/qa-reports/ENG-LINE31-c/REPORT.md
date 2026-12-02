# ENG-LINE31-c REPORT (t-eng-line31-c, from origin/t-eng-line31-w3 4b12008e8): the last four World 3 test reds the main merge brought. Stamped Wed Dec 2 11:24 AM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line; test files only, nothing in src/):
1. DONE: #14/#15 re-pinned BY SHAPE (darkBots.test.ts:428 GREEN, :439 RED; the search lipRun15/lip15Shape at :363-426).
2. #18 (darkBots.test.ts:484, noLandAhead; its GREEN :477 passes only because it no longer tests anything): the shape is GONE
   FROM THE ROLLS. A roll search cannot re-pin it. Build a hand-built shape toy the way wokeToy does (darkBots.test.ts wokeToy: the
   stage's ground set aside, bot.placeAt, prog.pts spliced). The toy: a run-off piece P at y0; under it, a floor F 400+ px lower that
   the way reaches further on (prog.pts: a point on P, then the drop point past P's end, then points along F); a climb trunk from F up
   past P beside his landing; him put in the air past P's end, falling onto F, with prog.cur on the point over his head (60+ px over
   him). Planted (noLandAhead): climbs back up 2+ times. Unplanted: 0 climbs, 0 rescues, no 'on a trunk|fell back down'. The bar
   unchanged. Evidence the rolls lost it (logs/aheadsearch-rolls-cap125.txt, probe/ahead.mts): the middle on Normal, rolls 1-40, cap 125:
   8 rolls land ahead (aheadRun set: 7, 13, 18, 21, 28, 31, 32, 33) and the planted run climbs back 0 times on all 8. At cap 30
   (logs/aheadsearch-rolls-cap30.txt) only roll 31 lands ahead (4.8 s), with 0 planted climbs.
3. moonBots.test.ts:80: TRACE DONE (below). The one read is tools/inspect/firsttimer.ts:2499, overSmall():
   `if (q.broken || q.width >= 220 || ...) continue;`. A closed flower is no longer a small landing to let go of the steer over, so the
   planted bot (waitForLight off) hops under a closed flower and comes back down on stone instead of letting go over it. This is a bot
   that reads better, not a defect in the game, and no rule needs to change. The toy to build, in wokeToy's way: him on stone a step
   (100) under ONE flower whose open window is SHORTER than one step plus his reaction (MOON_STEP_T 0.8 s + stopReact), then shut for
   longer than his reaction, then a LONG window. The flower's `broken` is driven from the toy's own clock in onFrame, and bot.moonFl is
   set to that flower with clocks that match (check moon.ts flowerOpen/flowerLeft :128/:138 for the LightClock form). Planted: he goes
   up in the short window and it shuts under him (through > 0). With the skill: he waits out the short window (waits > 0) and climbs in
   the long one (through 0). Keep the assertions as they are. Only if overSmall's read (or another one) keeps the plant from ever
   stepping into a closed flower even then: STOP and message '@parent' (law 22).
4. On this head (8d03f5414, the #14/#15 re-pin): darkBots.test.ts whole: IN PROGRESS at the stamp (logs/darkBots-whole-8d03f5414.txt; 38 expected, 1 known red: #18 :484). moonBots.test.ts alone:
   '# tests 1 # pass 0 # fail 1' (logs/moonBots-8d03f5414.txt; 1 expected; the one red is :80, step 3).

## Branch
t-eng-line31-c = origin/t-eng-line31-w3 4b12008e8 (checked at start) + 8d03f5414 (the #14/#15 re-pin) + this REPORT and its logs.

## Each red (run ALONE first, on 4b12008e8: logs/darkBots-{14,15,18}-HEAD-4b12008e8.txt, each '# tests 1 # pass 0 # fail 1')
- **#14 (was :382, GREEN) and #15 (was :391, RED), noLipEnd**: on 4b12008e8 'walked: he came to the lip (0.0 s there)' and 'to and fro
  at the lip (0.0 s there)': roll 15's lip at 367 (y 7063) is no longer where he walks. RE-PINNED BY SHAPE (darkBots.test.ts:363-444).
  The case is a PLACE: an end of his wood (the run over every seam, read the way downEnd reads it, firsttimer.ts:2589-2599) where the
  way on's first point under him (40+ px down) lies off his wood and within 8 px of his middle as he stands at that end. That is exactly
  where lipEnd's read decides (firsttimer.ts:2602/2610). Search: expert Normal rolls 1-40, cap 125. The planted walk must stand 8 s+
  at that lip; the unplanted walk must come to it, step off within 3 s and not stall there. He is stood where his own walk first met
  that run, facing the lip (R-165.603's stand). No roll number or x in the test. Found: **Normal roll 4, the lip at x 491, y 3193,
  stood from x 395** (the search costs 4 planted runs + 1 unplanted; logs/lipsearch-rolls.txt lists the other rolls the probe reached:
  12, 31 and 34 match too, 3 and 21 are refused because the unplanted bot stands there as well).
  The bar is the same: GREEN, walked and stood, more than 0 and at most 3 s at the lip and no stall there; RED, stood, 8 s or more.
  - re-pinned, the pair alone: '# tests 2 # pass 2 # fail 0' (logs/darkBots-14-15-repin.txt; 2 expected).
  - the plant on the GREEN (lipRun15's `false` set to `true` on a worktree copy; nothing committed):
    '# tests 1 # pass 0 # fail 1', 'walked: he stepped off the lip (16.0 s there; Normal roll 4, the lip at x 491, y 3193, stood from
    x 395)' (logs/darkBots-14-PLANTED-noLipEnd.txt). The RED unplanted is the GREEN's stood half (at most 3 s, under the RED's 8).
- **#18 (now :484, noLandAhead)**: on 4b12008e8 'climbed the trunk back up from the floor 0 times ([])'. NOT re-pinned: the shape is
  gone from the rolls (EXACT NEXT STEP 2).
- **moonBots.test.ts:80**: trace done, the toy not built (EXACT NEXT STEP 3). How the trace was done
  (logs/moonbisect-HEAD-4b12008e8.txt, probe/moonbisect.sh + probe/moon.mts run on a worktree of 4b12008e8). I patched each of the 25
  lines main added that read `.broken` (vs 0cf2f2622) so that a moonflower is never read as broken there, then ran the fixture's roll
  with the skill off:
  - unpatched: through 0.
  - all 25 lines patched: through 1 (base's behaviour back).
  - halving the set found the one line, 2499: through 1 with only it patched; 3219 and 3904 alone: through 0.
  - The plant's path on the head (logs/moonprobe-path-HEAD.txt): with the flowers closed he hops from the stone at 9622 to apex
    ~9547-9571 and comes back down on the stone. He never has his feet over a closed flower's top (9522), so nothing counts. In the
    open window (7.0 s) he climbs flowers 1 and 2, misses 3 and falls back to the stone at 9.0 s.

## Gates run
- tsc after the re-pin: no errors (`npx tsc --noEmit -p .`, empty output).
- The whole files on 8d03f5414: step 4 above.
- NOT RUN (box; test files only, no src/ or tools/ change): the suite shards, tierBots, paintcheck, drawcheck, clipcheck.

## Polish check
No screen changed: one test file (darkBots.test.ts) and this folder. No stills taken; nothing draws differently.

## Learned
- To find a plant's case by shape, key the search on the exact condition the plant flips (here: the first way-on point within 8 px of his
  middle at an end of his wood). Then require the plant's effect on both sides (planted 8 s+, unplanted 3 s or less). The case came up
  on roll 4, at the cost of 5 runs.
- Bisecting main's new reads with a one-line patch per run, on a separate worktree, named the read in 11 runs (about 8 s each). It
  never touched the tree the tests were running on.
- When a plant's live case is gone from all 40 rolls (#18, moon, and before them wokeToy), stop searching: build the shape by hand.
Lessons applied: D151 (by property, no roll number or x), D167 (checked that firsttimer.ts is tools/inspect, on both revs, before
comparing), D168 (whole files of what changed), ENG-LINE31-b's pkill miss (every run I killed, I killed by PID from pgrep's list).
