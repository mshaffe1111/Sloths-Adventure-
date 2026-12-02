# ENG-LINE31-i REPORT (t-eng-line31-i, on origin/t-eng-line31-g 42fadbd15 = 9c12962f6 + one log line). Stamped Wed Dec 2 12:55 PM ET (`TZ=America/New_York date`)

EXACT NEXT STEP:
1. darkBots whole on 9c12962f6: RUNNING when stamped, NOT CLAIMED. It runs in a frozen worktree (scratchpad/wt9c), writing
   logs/darkBots-whole-9c12962f6.txt. Expected '# tests 40 # pass 40 # fail 0'. It holds the walled pair (#22, the re-pinned :588 and
   its noVineDown plant), so the pair is not run on its own. If the container is gone, rerun it from a frozen worktree of 9c12962f6
   (`git worktree add <dir> 9c12962f6; ln -s <repo>/node_modules <dir>/`), about 15 min.
2. lureBots :104/:118/:171: the lead ruled (a), a lay defect, and asked whether the real lay or only the toy allows it.
   - ANSWERED: only the toy. No listed or drafted stage on this head lays a call beat: `soundSocket(` is used once, at lureHarness.ts:36.
   - BLOCKED on a second ruling (sent to '@parent'). The toy's rules conflict: toyOcelot (:61-66) requires the round to hold the patch,
     and lureBots' first test requires the cloud to cover the patch. So no geometry puts the cloud out of the round with the
     assertions unchanged.
   - Options: (i) change toyOcelot's pick so the round stops short of the cloud, or (ii) a W3 design rule that a call brick's round
     ends before its cloud.
   - Once ruled: test-first, with the luck clear planted RED.
3. Job 4 (the kid's second rescue on roll 32): TRACED, a bot limit; fix not made (box). The fix and its plant are in (4) below. Make it
   test-first, then run darkBots whole, tierBots and every down-tower bot file (towerBots, rootBots), because every 'down' tower route
   moves.

## (1) The frozen proofs on 9c12962f6 (frozen worktree, scratchpad/wt9c)
- tierBots: `# tests 9 # pass 9 # fail 0` (logs/tierBots-9c12962f6.txt).
- lureBots: `# tests 6 # pass 3 # fail 3` (logs/lureBots-9c12962f6.txt): the same rows as ENG-LINE31-g's.
- darkBots whole: RUNNING, not claimed (step 1).
- (This fresh container had no node_modules. `npm ci` failed on peer deps; `npm ci --legacy-peer-deps` installed 459 packages. The first
  npx-tsx launches crashed and were killed by PID; every count above is from the local tsx v4.23.15.)

## (2) lureBots :104 :118 :171: TRACED, STOPPED for a ruling (possible REAL lay defect)
- Frame diff (probe/luretrace.mts <tree> call child normal <out>; the child on the call toy, every frame).
  - The world he plays is identical on 0cf2f2622 and the head (platforms, vines, zones, stage key sizes).
  - The first difference is the BOT's dark read at t 23.0 (BOTF dump: rimWatch / darkRims).
  - On 0c, piece 5's right end (x 2271, y 529) is a rim onto piece 6 (481). On the head it is not: dark.ts R-165.648 (2b0180f21,
    1507d8531, ENG-W3DARK-a: the W3 line's own work, NOT from main) reads that end as held, because it is the face of a 48 px step up
    (walledEnd).
  - On 0c the child stopped at 2214 to wake sleeping light 2 (2241,439). On the head he double-jumps from 2078 (t 23.10). Every later
    timing moves with it.
- Both files are the cause, and nothing else is (probe/try.sh: the head tree with listed files taken from 0c):
  - 0c's firsttimer.ts alone: diverges (t 23.53).
  - 0c's dark.ts alone: diverges (t 23.2).
  - 0c's physics.ts, engine.ts, the tools route files, dotLines, lessons or followPlay: each still diverges.
  - 0c's firsttimer.ts AND dark.ts together: the trace is the SAME as 0c's frame for frame, and lureBots gives
    `# tests 6 # pass 6 # fail 0` (logs/lureBots-9c12962f6-with-0c-firsttimer-and-dark.txt).
- Why I stopped instead of fixing:
  - The child Normal's red on the head is a clear with no ring. He holds at 13650, short of the stone (13749): firsttimer.ts ringPlan,
    the holdQ + ringSeen hold, because the ocelot would see him at the stone.
  - The toy's ocelot then walks 14072 -> 13750 into the spore cloud and is cleared by 'lure' at 215.57 with no ring.
  - The toy lays the stone INSIDE its own cloud: lureHarness.ts:36-40 (stone t .22, patch .30, cloud span .10-.40, laid 13629-13929),
    and toyOcelot (:66) requires the round to hold both (patrol 13553-14505).
  - So the animal's own round can carry it through the cloud and clear it with no call. That is level.md row 6's 'clear by luck'.
  - The rule change only moved the timing; the luck clear sits in the toy's lay on both trees.
  - Ruling asked of the lead: (a) a REAL lay/design defect, (b) a bot defect (ring sooner), or (c) a moved pin (re-pin by shape).

## (3) w4RealReach.test.ts:26: NOT A RED
- The '4-3' subtest is a declared `todo` (OPEN map, :19-21: 'the engine's wall check has no bottom ... (the boulder fixer)').
- Each tree alone reads `# tests 8 # pass 7 # fail 0 # todo 1`, with 'not ok 3 ... # TODO':
  - main d64312fb2: logs/w4RealReach-main-d64312fb2.txt
  - 0cf2f2622: logs/w4RealReach-0cf2f2622.txt
  - head 9c12962f6: logs/w4RealReach-9c12962f6.txt
- Whose: main's own debt (the boulder fixer, named in OPEN), not the W3 line's. A freeze that greps 'not ok' counts it (ENG-LINE31-f
  Learned, w1Arc19's pattern).

## (4) The kid on roll 32, rescued at 911,6450 (t 78.3): TRACED, a BOT limit. A sibling of :588, NOT downEnd
- Seen (probe/n32why6450.mts 32 78.3 101 101):
  - He comes down vine 14 (x 1080, 6277-6450) onto piece 105 (993-1168, y 6450) at 78.03 and runs left.
  - From 78.9 he goes to and fro between x 911 and 914 on piece 168 (868-988, y 6450) for 19.5 s. He is rescued to 963,6628
    (piece 38, 900-1100) at 98.4.
- Who flips him (g's probe/n32calls.mts 32 80.0 80.8 81; probe/n32tgt6450.mts):
  - At x 914, prog.target is 987,6517, more than 40 px down. So downEnd runs and returns -1 (left: off 168's left end to piece 107,
    6564). That is the right way.
  - At x 911, prog.target is 1001,6450, level with him. So downEnd is not run and the route's dx turns him right. The loop repeats.
- The cause: the down tower's route reader, tools/inspect/towerRoute.ts.
  - towerCorners' runOf (:81-90) joins wood only within 2 px. It splits his floor at the 5 px seam between piece 168 (868-988) and
    piece 105 (993-1168).
  - So after vine 14 (the stopVines branch, :61-66), dropTo's way down runs off "the run's end" at 993 + 8 = 1001 and drops through
    the seam to piece 38. The route's points are 1001,6450 -> 996,6472 -> ... -> 977,6561.
  - His 44 px body (engine.ts:1267) cannot fall through a 5 px seam: he walked over it at 78.4-78.9.
- The same family as :588 (the way on's read of a wood's end disagrees with the route's steer, so he goes to and fro), but a different
  reader. downEnd is right here.
- The fix, not made (box line):
  - runOf (and dropTo's run) joins wood whose gap is narrower than his body (the player's width, read from the engine's player, no new
    number), because he cannot fall through it.
  - Plant: the 2 px join (`noSeamJoin`), as noVineDown.
  - Test: a toy with a 5 px seam under a vine's foot, plus roll 32's kid with no rescue between y 6277 and 6628.
  - Then run every down-tower bot file, since every 'down' route can move.

## Gates run
- tsc: not run (no game or tool code changed. The branch adds probes and logs under reference/ only; LAWS 5 scoped).
- Counts: as above.

## Polish check
- No screen, art or drawing changed. This was traces and proofs only; nothing reaches Matt's link, so no still is owed.

## Learned
- A one-file swap that "still fails" can hide a TWO-file cause: f swapped firsttimer.ts and engine.ts each alone. A frame diff names
  the first state that differs (here the bot's rimWatch) in about 10 s a run, and the swap of the files it reads confirms it.
- When the played stage is identical, dump the BOT's own fields at the first differing frame before bisecting src.
- A bot reader's join tolerance (2 px) must be the body's, not a pixel slop: a seam narrower than him is floor.
- A rule change that removes an incidental stop (a rim that was a step face) can expose a toy's luck clear that was always there.
  Judge the toy, not only the timing.

Lessons applied: D135 (every red named with its base runs), D151 (no re-pin before the shape is known), D167 (the files diffed on all
three trees first), law 22 (no test loosened; job 2 held for a ruling, as the brief's REAL-defect rule says), ENG-LINE31-f's Learned
(a TODO is not a red).
