# ENG-LINE31-o REPORT (t-eng-line31-o, on origin/t-eng-line31-m 5b771a4db). Stamped Wed Dec  2 14:26:57 EST 2026 (`TZ=America/New_York date`)

EXACT NEXT STEP (the lead's order, its message at the box line: job 2, then :171, then listRules):
1. Job (2), the wheel toy (the lead's RULING (b)): HAND-BUILD it. The search is done: m's wheelToySearch.mts over every row of both toys
   (run: sparse edge teach top great; tower: the same), seeds 1-20, adult Easy: 0 HITS of 200; stepOff never refuses a way +1 hop on any
   row, and with it off no run is rescued (logs/wheel-*.txt). Build it as darkBots.test.ts:466 aheadToy is built: a way +1 wheel (the
   RUN toy 2-96 lays the wheel turned right) whose street sits a step-off short of the hop from the bucket's TRAILING end, so ON refuses
   and goes from where it makes the street, and OFF falls short and is rescued after the bucket. Plant it into
   tools/inspect/wheelStepOff.test.ts with the assertions unchanged, and add the note that 2-6 lost the shape with the ruled 'no wood
   laid twice' (seed 39; 0 of 1-100 rescue with the skill off, ENG-LINE31-m). Prove the plant: with stepOff off in the bot, the ON test
   is RED. Then run tierBots alone and expect 9/9.
2. Job (3), lureBots :171 (now at line 186). The lead AGREED it is bot-side: the child's bait timing leaned on false dark stops that
   R-165.648 rightly removed. The lead's fix target: the child's bait-and-climb skill (SKILLS.baitAndClimb, firsttimer.ts) must wait on
   what it watches (the animal taking the bait), never on an accidental stop. Work test-first on the bait toy (baitBuilt, seed 1), with
   the assertions unchanged. To find the split: probe FT_CHILD on Normal at 2b0180f21~1 and at 2b0180f21, and log where he stands, every
   glowWait stop (glowRimsOf :5021) and every harm. Then run lureBots alone (expect 7/7) and tierBots alone (expect 9/9).
3. listRules (the lead's gap, NOT DONE): tools/engine/listRules.ts has no CLI, so write a script. For every registry-listed stage (LISTED
   in src/game/gen2/listed.ts) and every listed seed, on both settings, print listRules' lureBreaches(st, difficulty, world) (the call
   verdict's reader, listRules.ts:96). Run it on 5b771a4db (a worktree) and on this head, diff the two outputs (expected identical), and
   put the diff line in this REPORT.
4. Do not merge: the lead merges this tip onto the frozen landing t-eng-land31 5245d8535.

## (1) THE CALL to ruling (a): DONE, test-first (179ebe81b, c6d4823ed)
- m's job1-wip-NOT-RUN.patch applied after I read every hunk; it applies clean on 5b771a4db.
- Each file run alone, on this head:
  - lureLay.test.ts with the NEW test on the OLD lureLay.ts: `# tests 15 # pass 14 # fail 1` (the call's verdict RED). With the new
    lureLay.ts: `# tests 15 # pass 15 # fail 0`.
  - tsc: exit 0.
  - w3Lure.test.ts (src/game/gen2/worlds): `# tests 7 # pass 7 # fail 0` (:57 pick shape with its plant kept; :139 fair as laid, the
    stone 700 px off named, the luck toy named a luck clear).
  - built() finds ROUND [0.5, 0.8] on seed 1, so nothing was widened. built(true), the luck toy, is also seed 1.
  - lureBots.test.ts (logs/lureBots2.txt): `# tests 7 # pass 6 # fail 1`. :104 and :118 are green, the luck-clear plant is green, and
    the only fail is :171 (job 3).
- The luck-clear plant as m wrote it was NOT live: skill off, Normal, 0 of 5 tiers cleared (logs/lureBots.txt test 5).
  - The probe: the luck toy reproduces k's old reds to the hundredth (logs/lureBots-be17056af.txt in ENG-LINE31-k): Normal child
    215.57/233.20 with no ring, middle hit at 138.77; Easy kid 89.20 and expert 88.63 with no ring.
  - With the skill OFF the luck clear shows on Easy (kid and expert clear, no ring) and not on Normal.
  - So the plant now runs on Easy, and I added its contrast: the toy as laid, skill off, Easy clears none. Both hold. This is a
    never-run plant made live, not a loosening (the lead ACCEPTED it, 12-02; the test's comment says so). No test that passed was
    loosened.
  - After the comment edit: tsc 0; lureBots alone \`# tests 7 # pass 6 # fail 1\` (only :171; logs/lureBots3.txt).
- The proof nothing listed moved:
  - callFaults only judges zone posts (isZonePost, predators/lure.ts:42). No listed stage lays one: the only shipped lure socket is the
    eagle roost (w1Arc19.ts:108, stage 1-9), which is not a zone fear, so both the old and the new verdict return [] on it.
  - `seedlist 1-9 --check`: `seedlist 1-9: PASS (100 seeds, each clean on both settings)` (logs/seed19.txt).
  - NOT run: a listRules sweep of every listed stage. The lead asked for it as a run, not an argument: NEXT STEP 3.

## (2) The wheel toy: SEARCH DONE, no shape; HAND-BUILD NOT STARTED (NEXT STEP 1)
- wheelToySearch.mts, 10 row/toy pairs, seeds 1-20 each: 0 HITS. The skill never refuses a way +1 step-off, and no run is rescued with it
  off (logs/wheel-run-*.txt, wheel-tower-*.txt).

## (3) lureBots :171 BAIT AND CLIMB, Normal: CLASSIFIED bot-side (the lead AGREED); bot fix NOT DONE (NEXT STEP 2)
- Each run alone:
  - main d64312fb2: no lureBots.test.ts there.
  - 0cf2f2622: `# tests 1 # pass 1 # fail 0`.
  - head: red, "child: landed 227.77 cleared -1.00 by '' passed -1.00 hits 4".
- git bisect 0cf2f2622..head with the test itself (probe/bis.sh) found the first bad commit: 2b0180f21, ENG-W3DARK-a R-165.648 (dark.ts
  darkRims reads the laid stage's walls: offEnd and walledEnd).
- Not a moved pin: the bait toy's roll is the same on both sides (seed 1, patch 14555,463, 68 pieces; probe/baitseed.mts).
- Not a game defect: the pipeline's dark passes give no config, so no stage moves. On the bait toy, darkRims on the laid stage keeps 27
  of 42 rims (probe/baitrims.mts). All 15 it drops are mid-stage, and three checked are abutting step faces with no fall: solid5 ends
  at 2271 and solid6 starts at 2271, 48 px up; 12077 and 23388 are the same (probe/rim2.mts). walledEnd is right there.
- What moved is the bot. firsttimer.ts reads darkRims on the laid stage (glowRimsOf :5024, watchRims :6861), so the child's dark stops
  at those false rims went away, and his run on the bait toy moved. Where it splits: NEXT STEP 2.

## Gates run
- tsc 0, and the counts above, each file alone.
- Not run: the full unit suite, tierBots (nothing in tools/inspect changed; it is due after job 2 or 3), and the perf gates (no drawing
  changed).

## Polish check
- No screen, art or drawing changed, and nothing reaches Matt's link. Job (1) moves a test toy's round and a verdict that no listed
  stage reads a zone post through (proven above). No stills are needed: nothing a player sees moved.

## Learned
- Run a plant before trusting its setting: m's luck clear was written for Normal from k's log, but k's clears were skill-ON runs. A
  10-run probe (skill on and off, both settings) showed where the luck clear really lives.
- A red that bisects to a judge change while the roll stays the same is the bot reading that judge. Grep the bot for the judge's
  import (firsttimer.ts imports dark.ts) before looking at the stage.
- git bisect run with the failing test itself (an exit 125 skip where the file is missing) found the commit among 314 in minutes.

Lessons applied: D151 (no re-pin by an x; the wheel search was by shape, and with no hit it goes to the ruled hand-build), D167/D135
(every red named with its base: main, 0cf2f2622, head), law 22 (no passing test loosened; the never-run plant was made true, and its
contrast was added), D30 (times pasted from date).
