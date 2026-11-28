# ENG-SLIDE (R-165.580): the slide-off over a dark own-light rim

## EXACT NEXT STEP (stamped Sat 11-28 1:37 PM ET by `TZ=America/New_York date`; box 2's hand-over)
**R-165.580 LANDED**: t-eng-w3 fast-forwarded 4f49571e0 -> 44e0bbbdb (`git ls-remote origin t-eng-w3` = 44e0bbbdbdb375faa787686d4248ec5c71242a76),
on the tails' GREEN, checked in their logs: tail-a c478005d8 (shards 1-3: 759+1 todo / 658 / 749, 0 fail), tail-b e9fe5975d (shards
4-6: 685 / 725 / 619+2 old todos, 0 fail; the CI tool line 354+1 old todo, 0 fail; tierBots 9/9, 1-1 unmoved). Box 2's trace is done.
The next E1 box: ONE change from t-eng-w3 44e0bbbdb, one freeze, one tail round (items 1-3), with the deadline in item 2.
1. Retire the zone line "Too dark to see. Stand still and
   listen..." for the keeper's `3.dark.fallback` "Too dark? Stand still. The glowworms will wake." (t-story 3557af5c,
   reference/story/lines-3-1.md:68, word for word; "Never where `3-1.teach.still` already played": a condition to build and test;
   `3-1.teach.still` is not on 44e0bbbdb, find it on the landing base). Box 2's read-only prep on 44e0bbbdb: the line is
   ZONE_LINE.darkStill, src/game/dotTips.ts:215 (not engine.ts), said at engine.ts:2009-2014 when a dark zone has a sleeping light;
   the same words also at dotTips.ts:119 (the heard-tip map), dotLinesData.ts:187/:191 (hint.3-1/3-2.dark, the keeper: RETIRE),
   protoStage.ts:2340/:2375. World 8: its dark zones lay the firefly's always-lit lights, so they take ZONE_LINE.dark ("So dark.
   Follow the fireflies."), not darkStill, and 8-4 is a lanternRun (no zone line): World 8 does not share it (prove it in the test:
   every World 8 stage's dark zone has no sleeping light). kitStage.ts:358-360 lays sleeping lights (it gets the new line). A
   playerText test holds the new words.
2. THE LEAD'S RULINGS (box 2's trace): ONE E1 change after R-165.580 lands, ONE freeze, ONE tail round: item 1 (ZONE_LINE) + Cause A
   R-165.597 (fix the BOT, firsttimer.ts: the jump judged by its planned flight, both presses, on airStep as overStop does) + Cause B
   R-165.598 (fix the MEASURE, dark.ts: a crossing is lit if the light he actually comes down in is lit; the 11-25 ruling, a grounded
   slide he turns back from is no going over, stays). Each a planted red; castBots 3-1 both settings x40 base vs fix, every moved row
   traced; the lock if dark.ts reaches the lay (say whether it does). DEADLINE: A+B not frozen when the second E1 box after box 2
   starts -> freeze ZONE_LINE ALONE and land it (3-1 READY tonight needs the words); A+B follow. Pre-freeze, freeze, hash to the
   lead for tails, land on t-eng-w3.
   Box 2's prep for "the lock if dark.ts reaches the lay": on 44e0bbbdb the lay imports from dark.ts only DARK_EMIT, the props,
   darkEnds (w3.ts:27, w6Swing.ts:19, rootHarness.ts:10), glowFlags and rootPatches (pipeline.ts:58), and neither of those two reads
   darkRims or landingOf; RimWatch, litAhead and lightLitAt are read by tools/inspect/firsttimer.ts and the dark tests only. So a B
   fix inside RimWatch/litAhead does not reach the lay (no lock move; still run lockall to prove it); one in darkRims/landingOf would.
   Landing dry run: `git merge-base --is-ancestor 4f49571e0 44e0bbbdb` true; `git diff --stat 44e0bbbdb HEAD -- src tools` empty.
3. Also in the same change (the lead, after the kit's sweep): engine.ts:9248 still says `eng.glow.woke`'s words "The glowworms noticed
   you! They light up when you stop and listen." (the keeper: RETIRE, lines-3-1.md:66, no replacement: REMOVE it, never reword),
   and the darkStill zone line (the lead cites dotTips.ts:212; on 44e0bbbdb it is :215). Every new word from lines-3-1.md on t-story
   3557af5c, word for word, each held by a playerText test; anything without an approved replacement is removed.

## Box 2 (ENG-SLIDE-b): 3-1's two unlit rows traced (read-only, frozen worktree at 44e0bbbdb; both reproduce, unlit 1 each)
Scripts and outputs in proof/: traceUnlit.mts, landUnlit.mts, nodouble.mts; trace-, land-middleE13/N30-44e0bbbdb.txt, nodouble-middleE13.
- **middle Easy 13** (rim x 70 y 3975, left end of 70-516; its landing 24-241 y 4256 under sleeping light 29): a grounded running jump
  at x 278.2 (79.033 s), 208.2 px out; its second press, in the air at x 130.9 (79.533 s), 60.9 px out; over the rim at 79.77 s, 145
  px above it; down at 80.467 s on 24-241 (the rim's own landing) at x 20; lights 29, 30, 31, 34 (all within 280 px) asleep. He
  crossed the dark with no glow: **a player could not have seen it.** One press alone (the same flight from 79.500 s on airStep)
  comes down 33.0 px inside the rim, and his longest stop (releaseMax [0, 2], then groundStep) ends 6.9 px short: the stop holds.
- **middle Normal 30** (rim x 684 y 10326, left end of 684-1076; its landing 634-838 y 10547 under sleeping light 61): a grounded
  running jump at x 921.8 (156.367 s), 237.8 px out; second press in the air at x 811.3 (156.733 s), 127.3 px out; over the rim at
  157.20 s, 95 px above it; down at 157.433 s on 412-625 y 10390 at x 617.6, 98 px from light 63 (578, 10300, r 190), which has no
  `sleep`: always lit (zones.ts:82; engine.ts:7717 draws it lit). The drop the line names (634-838) he never went to. He did NOT
  cross the dark without its glow: **a player sees the lit far side and can make this jump.**
- **Cause A, the BOT (both rows; blind in 13):** glowJump judges a jump only at its grounded press within GLOW_JUMP (firsttimer.ts:214,
  200 px; :3745 returns when not grounded); a tier bot's second press is planned at the press (startJump, :4527 dblShare 0.255 Easy /
  0.262 Normal) and fires in the air with the dark never asked. Fix belongs in the bot (firsttimer.ts): the jump's dark stop judged
  by its planned flight (both presses, on airStep), as overStop judges a fall, from his own constants; planted toy: a jump pressed
  past GLOW_JUMP whose second press carries him over a sleeping rim, RED on 44e0bbbdb first.
- **Cause B, the MEASURE (row 30):** RimWatch counts a jump past a rim once he sinks below its height (dark.ts:583) and litAhead reads
  the rim's own drop-landing light (dark.ts:604), so a jump that comes down on lower lit ground past the rim is named "landing dark".
  Fix belongs in the verdict's run half (dark.ts, Engine): the crossing judged by the light over where he came down. **The lead
  ruled: fix the measure (R-165.598); Cause A filed R-165.597.**
- **The level/kit: no fault.** darkGaps 0 on both rolls (seed 30 on Normal, seed 13 on Easy, the settings they ran): every rim has a light a stop on its own piece wakes,
  so a player had the fair way at both rims (stand at the rim, its glow wakes).
- **Second runs (level.md rule 28)**: castBots middle seeds 41-80, both settings, on 44e0bbbdb (`--rows`, cast/castbots-3-1-draft-
  middle-41-80-44e0bbbdb.*): one unlit row, middle Easy 56 (proof/trace-, land-middleE56): down on 24-256 at x 45.9 (133.733 s), a
  jump pressed at once, 210.1 px from its right rim x 256; second press in the air at x 158.0 (134.167 s), 98 px out; over the rim
  at 134.53 s, 166 px above it; down at 134.967 s on 267-562 y 8638 (the rim's own landing) under sleeping light 47: blind, cause A
  again. **A: two blind runs (13, 56), plus 30's harmless one. B: one run (30); no second in 160 runs (child+middle 1-40, middle
  41-80), named plainly.**
- **The landing**: t-eng-w3 4f49571e0 -> 44e0bbbdb by fast-forward (`git merge-base --is-ancestor` true; ls-remote equal), on the
  tails' GREEN read in their own logs (tail-a c478005d8, tail-b e9fe5975d).
- **Learned**: a dark stop judged at a fixed distance (GLOW_JUMP) misses any move the bot stretches after it is judged (a planned
  second press): judge the planned move's whole flight from his own constants, as overStop does. "Unlit" is not "blind": trace where
  he came down and what lit it before calling a row the bot's (30 was the measure's). castBots `--rows` needs its path.
- **Lessons applied**: LAWS 3 (the engine's frames, not the line's words); D59 (no run left in the background at a push); D57 (the
  queue read at every push); D52 (every file:line re-grepped on 44e0bbbdb last).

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
  file): child Normal 30 now passes (1 rescue to 0); rescues fall on 13 rows and rise on 5 (child Easy 10, 18, 20; middle Easy 9,
  25; each +1, counted from the diff file). The rises are the run's draws moving (a bot change moves every later draw), not a dark crossing: none adds an unlit.
- the whole darkBots.test.ts and firsttimer.test.ts on 9ba461fc5: **darkBots 33/33, firsttimer 11/11**, exit 0
  (`proof/darkBots-whole-fix.txt`, `proof/firsttimer-whole-fix.txt`).
- the dark-reading importers (dark.test, sporeBots, rootBots) on 9ba461fc5: 30/30, exit 0. Every other importer of firsttimer.ts / castBots.ts plays a
  stage with no lit dark (glowRims empty: glowWait returns before the air stop); the 6 shards run them all.
- fast gates on 47da86446: tsc 0, timecheck PASS, roadmapcheck PASS, knowncheck PASS, generalitycheck PASS.

## Unresolved (box 1)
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
