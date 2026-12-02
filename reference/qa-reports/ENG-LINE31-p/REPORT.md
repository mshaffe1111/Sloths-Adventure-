# ENG-LINE31-p REPORT (t-eng-line31-p, on origin/t-eng-line31-o 9eed5cc42). Stamped Wed Dec  2 15:13:08 EST 2026 (`TZ=America/New_York date`)

EXACT NEXT STEP (job 2, lureBots :186, is the only one open; jobs 1 and 3 are done):
1. The bait wait now runs from his landing (firsttimer.ts baitPlan, `bait.landed`, this branch's last commit). With it the child on
   Normal is baited: `child: landed 227.77 cleared 233.07 by 'lure' passed -1.00 hits 1` (before: `cleared -1.00 by '' ... hits 4`).
   lureBots alone is still `# tests 7 # pass 6 # fail 1` (only :186, the child on Normal). Two causes remain, both read off
   logs/bait171-fix.txt and the probe probe/bait171.mts (run it from a checkout root):
   a. He never takes the root. Grounded and lined up (mid 14484, root.x 14479, GRAB_REACH 54, so in reach), he holds `up` for 1.8 s
      (t 228.43-230.23) and is never climbing; he drifts 50 px left, then from t 230.43 holding `up` again drifts 200 px right off the
      bank onto the ocelot's floor (y 463) and is hit at 232.6. A brake before the up for a thumb with no holdQ did nothing (the child
      HAS a holdQ; tried and reverted, logs/lureBots-fix2.txt). Next: log the engine's tree_climb pick for that root at those frames
      (engine.ts:2257-2266: vineCooldown / lastReleasedVineId, the field `fromAbove` rule, knocked) and the pad the bot actually sends
      (does a held `up` with a side latch ever reach input.state.up?).
   b. He reaches the bait ledge at t 218 of the test's 240 s cap (2b0180f21: 201.7; 2b0180f21~1: 208.8, probe logs bait171-at/pre),
      so `passed` cannot happen in time even when the bait works. That is the run before the bait (ocelot hits at x 1595-7686), not
      the skill. Ask the lead whether the toy's cap is the child's (the lead's ruling said the bait skill; this is a second cause).
   c. Note: the probe on 2b0180f21~1 ALSO has the child deciding at 223.90 and the wait ending at 225.43 still on the ledge (y 43), so
      the old green was not this path either; check the bisect's own test copy before trusting 2b0180f21 as the split.
2. Then lureBots alone (expect 7/7) and tierBots alone (expect 9/9).
3. Do not merge: the lead merges this tip onto the frozen landing t-eng-land31 5245d8535.

## (1) The wheel toy: DONE (14affa571)
- Finding: NO toy lays a way +1 wheel. The RUN toy 2-96 lays no wheel at all: fixtureSeed(row, both settings, 'right') is null for
  all 6 rows (seeds 1-60), and seeds 1-3 are toy-meadow only. The tower toy 2-95 is way -1 on every roll 1-30 (sparse, edge, top).
  So the run half of m's 200-run search never saw a wheel (its '0 hits' there was vacuous).
- So the hand-build (aheadToy's way) is on 2-6's own way +1 wheel, the test's row (adult Easy, seed 39, castRun's own call plus an
  onFrame): the first frame a way +1 bucket's step-off window opens under him (wheelSeen set), he is set 6 px in from the bucket's
  TRAILING end and the street's near end comes in CUT = 120 px. The band, by what the bot does (wheel26Probe.mts; logs/w26*):
  cut 0-80 OFF still lands (no rescue); 120 and 160 HIT; 200 and 240 ON is rescued too.
- wheelStepOff.test.ts alone, assertions unchanged: `# tests 2 # pass 2 # fail 0` (logs/wheelStepOff.txt).
- Plant proof: stepOff's two code uses in firsttimer.ts set to false (then restored, diff empty): `# tests 2 # pass 1 # fail 1`, ON
  red: "shrine 145.7 s, rescues 1, lives 0, refusals 0" (logs/wheelStepOff-plant.txt).
- The test's header notes the 'no wood laid twice' loss (seed 39; 0 of 1-100 rescue off, ENG-LINE31-m) and the toy finding.
- tierBots alone on 14affa571: `# tests 9 # pass 9 # fail 0` (logs/tierBots.txt).

## (3) listRules: DONE (988da985c)
- listLure.mts: every LISTED stage, every listed seed, both settings, lureBreaches on the stage as Play builds it (buildPlayStage, then
  playFinish), as asPlayedBreaches judges it. Run on 5b771a4db (a worktree) and on this head (9eed5cc42's code).
- Both: `TOTAL: 17 stages, 3622 seed-settings, 0 lure breaches`, EXIT 0, no throw. `diff` of the two outputs: IDENTICAL
  (logs/listLure-5b771a4db.txt, logs/listLure-head.txt). World 3 has no listed stage yet, so no 3-x row is in it.

## (2) lureBots :186: PARTLY DONE (the wait from landing); still red (NEXT STEP 1)
- The split, read on head (logs/bait171-head.txt): the child decides to bait at t 223.93 (glow and hears) 140 px back from the edge;
  his walk takes over 1.5 s, so `done` (t > from + 1.5 with the animal at rest) ended the bait at 225.47 with him still on the ledge
  (y 43): nothing had called the animal yet. Timed from his decision, it leaned on his being near the edge (the old dark stops).
- The fix (test-first: the red test is lureBots :186 itself, assertions unchanged): the wait runs from his landing on the ground he
  dropped to (`bait.landed`), the animal at rest 1.5 s after THAT ends it. lureBots alone: `# tests 7 # pass 6 # fail 1`, child now
  cleared by 'lure' (logs/lureBots-fix.txt). tierBots alone with it: `# tests 9 # pass 9 # fail 0` (logs/tierBots-bait.txt).

## Gates run
- tsc 0 at every step. Each file alone: wheelStepOff 2/2 (plant 1/2 red as it must), tierBots 9/9 (14affa571, and again with the bait wait), lureBots 6/7.
- No src/game/gen2/*.ts or engine.ts edited, so the D168 text-readers were not due. Not run: the full unit suite and the perf gates
  (no drawing or game code changed: one test, one bot file, probes).

## Polish check
- Nothing a player sees moved: one bot-tool test (wheelStepOff), the bot's bait wait (tools/inspect), probes and logs. No stills due.

## Learned
- Check a search's space before trusting its zero: m's run-toy rows laid no wheel at all, so half of a 200-run search was empty.
  One `fixtureSeed`/way census (a minute) would have shown it.
- When a toy cannot lay the shape, hand-build it on the real stage's own instance (the test's row) and find the band by what the bot
  does (a cut sweep), then plant the middle of the band, never an x found once.
- A bot skill's timer must start at the event it watches (his landing), not at his decision; a slow tier exposes the gap.

Lessons applied: D151 (the plant is held by what the bot does, refusals and rescues, with the band logged, not by an x), law 22 (no
assertion changed; the plant proven red with the skill's code off), D30 (times pasted from date).
