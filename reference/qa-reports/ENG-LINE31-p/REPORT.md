# ENG-LINE31-p REPORT (t-eng-line31-p, on origin/t-eng-line31-o 9eed5cc42). Stamped Wed Dec  2 15:20:41 EST 2026 (`TZ=America/New_York date`)

THE ROOT-TAKE TRACE (the lead's question, 12-02; probe/rootTrace.mts, logs/rootTrace-head.txt; child on Normal, the bait toy, seed 1):
- input.state.up IS true on the frames he holds up beside the root: t 228.50 and 228.60, up true, left/right false, at x 14479, the
  root (vine 4, tree_climb, x 14479, 223-443). (The 14462 in bait171's log is the frame baitPlan first sent up, 228.43; one frame
  later the engine has him at 14479.)
- NO engine rule refuses the grab: vineCooldown -0.02, lastReleasedVineId -1, swungOff -1, knocked 0, not a field vine (fromAbove
  cannot apply), p.y 443 inside 211-468, |p.x - v.x| 0 < GRAB_REACH 54. The engine TAKES it: p.climbing true from t 228.50.
- So it is the bot: once he climbed, baitPlan was never asked (it is asked only at firsttimer.ts intend() after the trunk logic), and
  the trunk logic took him back down and off the bank onto the ocelot's floor (hit). Fix (ii) asks baitPlan first while he climbs and
  baits: hits 4 -> 0, the ocelot cleared by 'lure' (lureBots-fix3). No engine edit.
- What still fails :186 (lureBots alone `# tests 7 # pass 6 # fail 1`): `child: landed 227.77 cleared 232.67 by 'lure' passed -1.00
  hits 0`: the clear comes 4.9 s after landing (the test's window is 4 s; not widened) and `passed` never comes before the 240 s cap.
- The lead's rulings (12-02): the 240 s cap stays; the late arrival is NOT a cause (the decision is locked to the glow); o's bisect to
  2b0180f21 is VOID as the split (the 2b0180f21~1 probe never drops). Items b and c below are answered by these rulings.

EXACT NEXT STEP (job 2, lureBots :186, is the only one open; jobs 1 and 3 are done):
1. Two bot fixes are in (firsttimer.ts, this branch's last commit): (i) the bait wait runs from his landing (`bait.landed`), and (ii)
   baitPlan's climb is asked while he climbs (before the trunk logic in intend(): it was asked only after it, so the trunk logic took
   him back down the root and off the bank onto the ocelot's floor; the engine DID put him on the root at 228.6, climbing true, probe
   logs). With both the child on Normal: `child: landed 227.77 cleared 232.67 by 'lure' passed -1.00 hits 0` (start of this box:
   `cleared -1.00 by '' passed -1.00 hits 4`). lureBots alone is still `# tests 7 # pass 6 # fail 1` (only :186, the child on
   Normal; logs/lureBots-fix3.txt). What is left:
   a. The clear comes 4.9 s after his landing; the test's window is 4 s. Probe (probe/bait171.mts, run from a checkout root) where the
      ocelot is when he lands and when it starts toward him: whether he dropped late in the glow (the go is read for 0.6 s + toEdge/150;
      the child walks slower than 150 px/s) or the animal is slow to come. If the go reads his own walk speed, that is the skill
      waiting on what it watches; never widen the 4 s (law 22).
   b. He reaches the bait ledge at t 218 of the test's 240 s cap (2b0180f21: 201.7; 2b0180f21~1: 208.8; logs/bait171-at/pre), so
      `passed` cannot come in time even when the bait works. That is the run before the bait (ocelot hits at x 1595-7686), not the
      skill: ask the lead whether this is a second cause to fix in the bot or the toy's cap (a test change, the lead's call only).
   c. The probe on 2b0180f21~1 ALSO has the child's wait ending on the ledge (y 43) at 225.43, so the old green was not this path:
      check the bisect's own test copy (ENG-LINE31-o probe/bis.sh) before trusting 2b0180f21 as the split.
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
- Fix (i) (test-first: the red test is lureBots :186 itself, assertions unchanged): the wait runs from his landing on the ground he
  dropped to (`bait.landed`), the animal at rest 1.5 s after THAT ends it.
- Fix (ii): baitPlan is asked while he climbs, before the trunk logic (intend()). lureBots alone: `# tests 7 # pass 6 # fail 1`, child
  `cleared 232.67 by 'lure' passed -1.00 hits 0` (logs/lureBots-fix3.txt). A brake before the up was tried, did nothing (the child has
  a holdQ) and was reverted (logs/lureBots-fix2.txt). lureBots alone: `# tests 7 # pass 6 # fail 1`, child now
  cleared by 'lure' (logs/lureBots-fix.txt). tierBots alone with it: `# tests 9 # pass 9 # fail 0` (logs/tierBots-bait.txt); with (i) and (ii): `# tests 9 # pass 9 # fail 0` (logs/tierBots-bait2.txt).

## Gates run
- tsc 0 at every step. Each file alone: wheelStepOff 2/2 (plant 1/2 red as it must), tierBots 9/9 (14affa571, again with fix (i), again with (i)+(ii)), lureBots 6/7.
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
