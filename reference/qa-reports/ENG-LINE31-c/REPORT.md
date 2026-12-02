# ENG-LINE31-c REPORT (t-eng-line31-c, from origin/t-eng-line31-w3 4b12008e8): the last four World 3 test reds the main merge brought. Stamped Wed Dec 2 11:32 AM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line; test files only, nothing in src/):
1. DONE: #14/#15 re-pinned BY SHAPE (darkBots.test.ts:428 GREEN, :439 RED; the search lipRun15/lip15Shape at :363-426).
2. NOT DONE: #18 (darkBots.test.ts:484, noLandAhead). Its GREEN at :477 passes only because it no longer tests anything. The shape
   is GONE FROM THE ROLLS, so a roll search cannot re-pin it. Evidence (logs/aheadsearch-rolls-cap125.txt, probe/ahead.mts): the
   middle on Normal, rolls 1-40, cap 125: 8 rolls land ahead (aheadRun set: 7, 13, 18, 21, 28, 31, 32, 33) and the planted run climbs
   back 0 times on all 8. At cap 30 (logs/aheadsearch-rolls-cap30.txt) only roll 31 lands ahead (4.8 s), with 0 planted climbs.
   NEXT: finish the hand-built toy in probe/aheadtoy.mts, built the way wokeToy is (`npx tsx <it> VX GAP TX`). In the first frame
   after 0.5 s it sets the draft's ground and vines aside: a run-off piece P (200-500 at his y), a short piece Q (360-540, 280 under
   P), a floor F (GAP under Q), one trunk; prog.pts spliced along P, onto Q (walking back under P), off Q's far end onto F; him flown
   off P's end at VX. Where it stands (the paths are in the tool output, not saved):
   - VX 200, GAP 130: unplanted lands ahead (aheadRun set), then jumps back up onto Q (a 130 px ledge is a step up to him).
   - GAP 300: unplanted lands ahead and walks on clean (0 climbs, 0 rescues). Planted hops toward Q and gives up; the trunk at
     x 650 is not on his way.
   - TX -30 (trunk at x 510): he catches the trunk while falling and never lands ahead.
   - GAP 300, TX -120 (trunk at x 420, under Q; logs/aheadtoy-200-300-m120.txt): unplanted lands ahead and walks on clean
     (climbs 0, rescues 0). Planted climbs the trunk back up from F onto Q ONCE, then stands on Q hopping at the trunk's top until
     the cap ('a drop of 300 px ahead, a trunk beside him, the way on is 300 px down'). The old counter keeps onFloor once it is set,
     so it counts 27 here; a counter that needs him back on F before each climb counts 1. The bar says "climbs back up from the
     floor and falls again, twice or more". So count only climbs that start from F, and shape Q so that the way past the trunk's top
     runs him off Q again (as roll 26's did). Bar (unchanged): planted 2+ climbs back up from F; unplanted 0 climbs, 0 rescues, no
   'on a trunk|fell back down'. Then replace ahead26 with the toy (both tests, :477 and :484).
3. DONE: moonBots.test.ts (the test is now :100, was :80): traced, then re-pinned by a hand-built shape (8d63b32ee). The read is
   tools/inspect/firsttimer.ts:2499, overSmall(): `if (q.broken || q.width >= 220 || ...) continue;`. A closed flower is no longer a
   small landing to let go of the steer over, so on the roll's own beam the planted bot (waitForLight off) hops under a closed flower
   and comes back down on stone instead. The bot reads better; the game has no defect and no rule changed. The toy (MOON_WINDOWS,
   moonBots.test.ts:44-50; the clocks set in fly()'s first frame, in the engine's moonSteps and in the bot's moonFl alike): every flower
   of the stair is closed at first, open for 0.4 s at 2.5 s (under one step, MOON_STEP_T 0.8 s, plus his reaction), closed again to 8 s,
   then open for the rest of his 30 s. The assertions did not change. On this head:
   '# tests 1 # pass 1 # fail 0', `# moon toy {"on":{"through":0,"waits":239,...},"off":{"through":1,"waits":0,...}}`
   (logs/moonBots-toy.txt; 1 expected). The plant bites inside the test itself: off.through 1 > 0. With the skill: 239 frames of
   waiting, no step into a closed flower. Probe: probe/moontoy.mts.
4. darkBots.test.ts whole on 8d03f5414 (the #14/#15 re-pin): '# tests 39 # pass 37 # fail 2' (logs/darkBots-whole-8d03f5414.txt).
   The file has 39 tests on 4b12008e8 and on this head alike (`grep -c '^test('`); the '38 expected' in the brief and in ENG-LINE31-b's
   step 4 is one short. The 2 reds:
   - #18, darkBots.test.ts:484 (noLandAhead): known, step 2.
   - #22, darkBots.test.ts:546 ('the way down off a walled catch goes off its OPEN end: Normal roll 22's catch under the vine at x 833
     ...', GREEN, planted: dropTo without walledEnd). NOT in my packet, and NOT made by my change. The same red on 4b12008e8 (its :496) run
     alone: '# tests 1 # pass 0 # fail 1' (logs/darkBots-22-BASE-4b12008e8.txt), with the same message on this head
     (logs/darkBots-22-HEAD.txt): 'the route comes down the vine onto the catch (833, 8384): [...]'. Most likely a roll-22 pin the main
     merge moved, like #14/#15/#18 (not traced: the box ran out). A new number for the lead: re-pin it by shape, with the bar unchanged.
   moonBots.test.ts alone:
   on 8d03f5414 '# tests 1 # pass 0 # fail 1' (logs/moonBots-8d03f5414.txt); on 8d63b32ee (the toy) '# tests 1 # pass 1 # fail 0'
   (logs/moonBots-toy.txt; 1 expected).

## Branch
t-eng-line31-c = origin/t-eng-line31-w3 4b12008e8 (checked at start) + 8d03f5414 (the #14/#15 re-pin) + 8d63b32ee (the moon toy) + this REPORT and its logs.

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
- **moonBots.test.ts:80 (now :100)**: traced and re-pinned by a hand-built shape (EXACT NEXT STEP 3). How the trace was done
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
