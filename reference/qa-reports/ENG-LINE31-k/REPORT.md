# ENG-LINE31-k REPORT (t-eng-line31-k, on origin/t-eng-line31-i 2161d688c). Stamped Wed Dec 2 1:28 PM ET (`TZ=America/New_York date`)

EXACT NEXT STEP:
1. The call toy must obey THE CALL's rule (ruling (a) is in the engine; the toy is not). gen2 lays the prowler's round as its WHOLE
   floor (seed 1: round 13553-14505 over the cloud 13629-13929, probe/toygeo.mts), and no socket narrows a round. So lureBots'
   :104/:118/:171 luck clear stands on the toy until a section can lay a round short of its floor's end. Next: give the enemy socket a
   round span (e.g. `round: [t0, t1]` on the prowler socket, an Architect type: ask the lead), lay the toy's round short of the cloud
   with the stone in the patch's reach, change toyOcelot (lureHarness.ts:61-66) to pick the round that holds no part of the patch's
   reach, then lureBots test-first (the luck clear planted RED: the toy with the round over the cloud).
2. Put the call rule's line in reference/design/PICKS-33-35.md's 3-3 section (the file is on the lead's branch only, not on this
   tree; the line is below under (1)).
3. darkBots whole on f467a8e0b: RUNNING at the stamp, NOT CLAIMED (frozen worktree scratchpad/wtk, npm PID 987, writing
   logs/darkBots-f467a8e0b.txt; no subtest printed after 19 min with seven other files sharing 4 CPUs). Expected '# tests 40 # pass 40
   # fail 0'. It holds the walled pair (#22 and its noVineDown plant). If the container is gone: `git worktree add <dir> f467a8e0b;
   ln -s <repo>/node_modules <dir>/`, run it alone (about 15 min). be17056af cannot move it (3-1's draft lays no bell).
4. Scope +1 from the lead (arrived 1:23 PM ET, NOT STARTED: box line): tools/inspect/wheelStepOff.test.ts:70 ('stepOff PLANTED OFF, way
   +1 (2-6 adult Easy seed 39)') is red on ecf6a3fdb and 4b12008e8 (CI tool line '# tests 465 # pass 463 # fail 1'). Run that file ALONE
   on main d64312fb2, 0cf2f2622 and this head (three frozen worktrees), then classify: the plant's roll lost its property (re-pin by
   shape), a bot change (fix test-first), or a real 2-6 change (2-6 is SHIPPED: STOP and message '@parent').

## (1) THE CALL's rule, the lead's ruling (a): DONE in the engine, test-first (be17056af)
- The engine fact that blocked the first ruling: a bell's call walked the animal to the stone CLAMPED TO ITS ROUND
  (predators/core.ts drawn, `clamp(s.goalX, s.minX, s.maxX)`), and the patch clears only in hunt/tell/act inside its reach
  (predators/lure.ts:64,67,76). So call and luck were one geometry.
- Now: a bell's call (hear: `n.from === 'bell'` sets `s.called`) walks it along its own FLOOR (the one piece under it, laid by
  castPlay.ts as Post.floorMinX/floorMaxX) past its round's ends to the stone, never off that floor. Any other lure noise and every hunt
  stay clamped to the round, as before. Plant: `CALL.toRound` (core.ts).
- Test: castNoise.test.ts 'a bell calls the ocelot along its floor past its round's end into the patch...' (a CastPlay toy: floor
  0-2400, round 1000-1400, stone and patch (reach 90) at 750, cloud 650-850):
  - before the change it was RED: `called in and cleared: {"cleared":false,"by":null,"minX":1000}`;
  - called in and cleared GREEN; the plant (clamped to its round) never reaches the patch; its own hunt of him (his landing noise,
    held at 600) on the short round stops at 1000, no clear; the luck clear PLANTED: a round 0-2400 is cleared by 'lure' with no ring.
- No shipped stage moves: a bell is made only by castPlay.ring (heroNoise.bellNoise), from a stage's `sounds`, and `soundSocket(` is
  laid only by the toy (lureHarness.ts:36). So the seed lists, castBots and the lock cannot move; not run (the lead's "if any").
- The rule's line: reference/methods/level.md, new "World 3 notes" section. For PICKS-33-35.md's 3-3 section (not on this tree):
  "THE CALL's rule (12-02, ruling (a)): the animal is only ever CALLED into the cloud; its own round ends before the patch's reach and
  the bell's call walks it along its floor past its round to the stone in the patch. A round that runs into the patch is a luck clear."
- The toy names the real brick that must obey it (lureHarness.ts, over `section`): 3-3's call beat; this toy with it (NEXT STEP 1).
- Counts (each file alone, working tree at be17056af's content): castNoise `# tests 8 # pass 8 # fail 0`; castPlay `# tests 15 # pass 15 # fail 0`;
  w3Lure (src/game/gen2/worlds) `# tests 7 # pass 7 # fail 0`; w3Noise `# tests 12 # pass 12 # fail 0`; lureBots (frozen worktree of
  be17056af, logs/lureBots-be17056af.txt) `# tests 6 # pass 3 # fail 3`: the same three rows, :104 :118 :171, the toy's luck clear,
  because the toy's round still covers its cloud (NEXT STEP 1). Not a new red; not claimed fixed.

## (2) The kid on roll 32 at the 5 px seam: FIXED test-first (f467a8e0b)
- towerRoute.ts runOf joins wood at one height across a gap narrower than his body (`BODY_W - 1`, narrowBank.ts BODY_W = 44, the
  engine's player width at engine.ts:1267), not 2 px. dropTo uses the same runOf. Plant: `towerCorners(stage, spawn, { noSeamJoin })`.
- Test: castBots.test.ts 'a way down: wood split by a seam narrower than his body is one run' (a catch of two pieces with a 5 px
  seam under a stopped vine's foot, the way on left): RED first, `the way drops through the seam: ... {"x":768,"y":680},{"x":730,"y":900}`;
  GREEN after; a 44 px gap is still two runs; the plant still drops through the seam.
- The real roll: the kid on the 3-1 draft's Normal roll 32 (cap 135), probe/kid32.mts on the frozen f467a8e0b:
  `{"rescues":[],"seam":0,"stuck":[]}` (was rescued at 911,6450, t 78.3 -> 98.4).
- Every down-tower bot file, each alone, frozen worktree of f467a8e0b (logs/):
  - castBots `# tests 28 # pass 28 # fail 0` (working tree at f467a8e0b)
  - towerBots `# tests 9 # pass 9 # fail 0`
  - rootBots `# tests 3 # pass 3 # fail 0`
  - sporeBots `# tests 7 # pass 7 # fail 0`
  - moonBots `# tests 1 # pass 1 # fail 0`
  - legsHome `# tests 7 # pass 7 # fail 0`
  - tierBots `# tests 9 # pass 9 # fail 0`
  - darkBots: RUNNING, not claimed (NEXT STEP 3)

## (3) darkBots whole (holds the walled pair, #22 and its noVineDown plant)
- RUNNING at the stamp, NOT CLAIMED (NEXT STEP 3).
- It ran on f467a8e0b (the seam fix). be17056af's call change cannot reach it: 3-1's draft lays no `sounds`, so no bell is made.

## Gates run
- tsc clean on f467a8e0b and be17056af. The counts above. Not run: the full suite, the perf gates (no drawing changed).

## Polish check
- No screen, art or drawing changed; nothing reaches Matt's link. The call change moves only a called animal's walk, on a toy.

## Learned
- Read the engine's clamp before ruling on geometry: a rule ("called into the cloud") can be impossible under one `clamp` line;
  the probe of the toy's real numbers (toygeo.mts, 10 s) settled it.
- A bot reader's join is the body's width, from the engine's own constant (BODY_W), never a pixel slop.
- A luck-clear plant needs the animal truly HUNTING him (his own noise near enough to be heard), not just patrolling through.

Lessons applied: D151 (no re-pin; tests found by shape untouched), D167/D135 (every red named with its base), D170 (judged by the real
roll, not only the toy), law 22 (no test loosened; the luck clear held as a NEXT STEP rather than a weakened assertion).
