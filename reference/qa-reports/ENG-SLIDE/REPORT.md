# ENG-SLIDE (R-165.580): the slide-off over a dark own-light rim

## EXACT NEXT STEP (stamped Sat 11-28 1:02 PM ET by `TZ=America/New_York date`; box 1's hand-over)
Box 1 landed NOTHING on t-eng-w3. t-eng-slide = 4f49571e0 + the toy, the plant (noAirStop) and the bot fix (firsttimer.ts only; no
engine code: `git diff --stat 4f49571e0 HEAD -- src ':!src/**/*.test.ts'` is empty, so no lock). Done in box 1: RED on both bases,
the root traced (BOT), the fix, the plant, darkBots 33/33, firsttimer 11/11, castBots draft 3-1 base vs fix (below: no new unlit).
Still running at the hand-over: the dark importers (dark.test, sporeBots, rootBots) on the fix; box 1 records them here if it can.
The successor:
1. reads the importers' result (or re-runs `npx tsx --test src/game/gen2/dark.test.ts src/game/gen2/sporeBots.test.ts
   src/game/gen2/rootBots.test.ts`); any red there is traced first (sporeBots: a clocked light is a glow rim too, so the air stop
   reads spore puffs);
2. the gates: the 6 test shards (ask the lead for tails), the CI tool line, tierBots (1-1 has no lit dark, so its calibration must
   not move; if it does, BOTS.md's re-run);
3. lands on t-eng-w3: `git ls-remote origin t-eng-w3`; if it moved from 4f49571e0, merge it BY HASH (no force, never rebase), re-run
   the four lip/slide toys and darkBots whole, push, check `git ls-remote` equal; message the lead with the hash;
4. (not R-165.580's bar, named for the lead) the two unlit rows castBots shows on BOTH trees, unmoved by the fix: middle Normal 30
   (rim x 684, y 10326, left end of 684-1076, 157.20 s) and middle Easy 13 (rim x 70, y 3975, left end of 70-516, 79.77 s): a
   different crossing to trace, one frame trace each, before 3-1's build reads the dark bots.

## The root: the BOT (one frame trace each)
- **The bot** (`proof/trace-74-4f49571e0.txt`, `proof/trace74.mts`): draft 3-1, child Easy, roll 74 on 4f49571e0. He is in the AIR at
  his run (vx 267.7/285, the engine's bleed) from x 314 to 498.5, lands on the piece 247-514 (id 26) at x 508.0, **6 px inside the rim
  at x 514**, at 285 px/s. The stop is taken on that first grounded frame (78.03 s): glowWait reads the rim's piece only grounded
  (`on(r)` needs `p.grounded`), so no stop exists in the air. His thumb's late lift-off is drawn 4 frames (releaseMax [1, 4]):
  the engine's input reads `R` on every frame he moves over the end (78.067 x 516.9, 78.100 x 526.4, 78.133 x 535.3 off the piece).
  He never let go before he left the piece.
- **The engine** (`proof/engine-stopped-at-lip-22.25-4f49571e0.txt` and `proof/engine-letgo-slide-20.5-4f49571e0.txt`, from
  `proof/slidetoy.mts`): the child Easy on roll 1 put in the air over the first sleeping rim's piece (846-1099, rim x 846, dir -1).
  Landed 20.5 px in, his let-go's slide (vx -171.7, -58.3: groundDec 3400, two frames, 7.6 px) carries his middle 16.8 px past the end
  and he drops: the slide is the let-go's own momentum, vx never 0 on the piece. Landed 22.25 px in, he comes to vx 0 at 15.1 px past
  the end (inside Easy's stand past the end, (STAND_SIDE + ASSIST.landSide) x 44 = 15.8 px) and stands there, vx 0, x unchanged,
  for the rest of the trace. **A stopped Pokey does not slide off a ledge**: every move off a piece in both traces is a held steer or a
  let-go's slide, never a standstill. No engine change; nothing changes for players.
- So: his stop starts too late for his own stopping distance. From the air there was NO distance at which it could start: grounded 6 px
  in at his run, no let-go holds him (his shortest stop, one frame of lift-off then the slide, is 15.4 px; his longest, 44.5 px).

## Done-items
1. **RED first, a slide-off toy in the real engine** (`src/game/gen2/darkBots.test.ts`, "a dark stop taken from the air holds"):
   darkBots' own lip toy (the toy's floor, its right end a dark own-light rim over a landing his height under it; the toy light wakes
   the frame his stop is taken), with `air`: he comes down onto the floor from his height over it at a full run, the steer held, his
   flight the engine's airStep, landing inside his own stopping distance less the engine's Easy stand past the end, halved
   (`slideInset`: his median lift-off round(exp(release mean)) = 2 frames at maxRun then groundStep's slide = 26.1 px, less 15.8 px,
   /2 = 5.1 px; the real row landed 6 px in). Every number is the toy's pieces', the bot's constants' (release, releaseMax) or the
   engine's (PHYS, STAND_SIDE, ASSIST.landSide).
   - RED on 4f49571e0 (`proof/slide-red-4f49571e0.txt`) and on 7a580aefc (`proof/slide-red-7a580aefc.txt`: "went over the rim at
     x 334.9, y 580 (right end of 95-335) at 0.33 s 0.07 s after its light woke"). Inherited.
2. **The fix, in the bot** (`tools/inspect/firsttimer.ts`, glowWait + `overStop`): in the air, moving at a dark rim (not a run-off
   rim; not given up; its landing not lit DARK_AHEAD), if his fall on his steer (airStep) comes down on that rim's piece short of its
   end and his stopping distance at the speed he lands with (his LONGEST late lift-off, releaseMax[1] frames, then groundStep's slide)
   passes the rim, and that piece is the FIRST his fall comes down on (a piece over it under his way, a jump to a higher ledge, is
   where he lands: no stop; and none on a vine swing or a climb), the stop starts in the air (`glowStop.air`): he steers back (the thumb's own reversal, with its travel) until his
   fall let go comes down where he can stop short; landed, it is the stop as any other (held on the rim's piece, the turn, the lip
   hold). From his own constants, never a stage number. Stages with no dark rims are untouched (glowWait returns before it).
3. **The plant** (`noAirStop`, "no dark stop from the air (noAirStop, the plant)"): the fix removed, the toy is RED; with it GREEN.
   `proof/toys-fix.txt`: the four lip/slide toys 4/4 on 9ba461fc5 (the lip toy and its noLipHold plant unchanged).
4. Roll 74 itself on the fix (`proof/trace-74-fix.txt`): unlit [] (the run's lay is the same; the run itself moves earlier, as any
   bot change moves the draws).
5. castBots base vs fix and the whole test files: recorded below.

## Polish check
No screen, art or engine code changed (a bot and a test). Nothing to shoot.

## Pushback
- The packet's step 4 asks for `git diff --stat 4f49571e0 HEAD -- src` empty for a bot-only change: it shows darkBots.test.ts (a test
  under src/). The engine-code diff, `-- src ':!src/**/*.test.ts'`, is empty.

## Box 1's runs (started inside the box on 9ba461fc5; the base on a worktree at 4f49571e0)
- castBots draft 3-1 (`GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds 1-40 --bots child,middle --setting both
  --par 2 --rows`), base 4f49571e0 vs fix 9ba461fc5 (`cast/`, diff by `cast/castdiff.py` in `cast/diff-base-vs-fix.txt`):

  | bot, setting | pass base / fix | dark unlit | gave up | edge turns | rescues |
  |---|---|---|---|---|---|
  | child Easy | 2 / 2 | 0 / 0 | 1 / 0 | 0 / 0 | 80 / 75 |
  | child Normal | 15 / 16 | 0 / 0 | 0 / 0 | 0 / 0 | 37 / 33 |
  | middle Easy | 1 / 1 | 1 / 1 (seed 13, the same row) | 0 / 0 | 0 / 0 | 115 / 112 |
  | middle Normal | 9 / 9 | 1 / 1 (seed 30, the same row) | 0 / 0 | 0 / 0 | 52 / 52 |

  42 rows moved, every one still ending at the shrine, none with a new unlit crossing, give-up or edge turn (each named in the diff
  file): child Normal 30 now passes (1 rescue to 0); rescues fall on 22 rows and rise on 7 (child Easy 10, 18, 20; middle Easy 9, 25;
  each +1). The rises are the run's draws moving (a bot change moves every later draw), not a dark crossing: none adds an unlit.
- the whole darkBots.test.ts and firsttimer.test.ts on 9ba461fc5: **darkBots 33/33, firsttimer 11/11**, exit 0
  (`proof/darkBots-whole-fix.txt`, `proof/firsttimer-whole-fix.txt`).
- the dark-reading importers (dark.test, sporeBots, rootBots): running. Every other importer of firsttimer.ts / castBots.ts plays a
  stage with no lit dark (glowRims empty: glowWait returns before the air stop); the 6 shards run them all.
- fast gates on 47da86446: tsc 0, timecheck PASS, roadmapcheck PASS, knowncheck PASS, generalitycheck PASS.

## Unresolved (box 1)
- the dark importers (dark.test, sporeBots, rootBots): running at the hand-over.
- The gates (6 shards, the CI tool line, tierBots) and the landing on t-eng-w3: the successor's.
- reference/handoffs/engine-core.md not rewritten in box 1 (the successor adds the air stop to its traps: "a dark stop taken only on
  the ground cannot hold a landing inside his stopping distance").

## Method update (proposed)
- level.md rule 21 (a bot skill and its planted toy): a stop toy is run twice, arriving on the ground AND from the air at the run;
  ENG-DARK's toys all arrived grounded, which is how a stop that can only start grounded passed every toy.

## Lessons applied
- Check the fact before acting on it (LAWS 3): the trace's input column settled bot vs engine, not the finding's words "stop still set".
- A test pins properties, never a roll's x (ENGINE.md traps): the toy is hand-built on its own pieces, roll 74 only traced.
- Planted failure first (ENGINE.md day one): RED on both bases before the fix.
