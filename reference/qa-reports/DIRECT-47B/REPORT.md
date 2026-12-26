# DIRECT-47B report: 4-7 "Off the Edge", finished as data on 0.10.16's base

**STATUS AT THE STOP (9:25 PM hard stop, Matt 8:30 PM): see "NEXT STEP" right below. Times Eastern, from `date`.**

## NEXT STEP (exact)
**DONE 12-20 2:35 PM: darkBots.test alone on edbc43824 `# tests 42 # pass 42 # fail 0`, EXIT 0, counts lines identical to ENG-BOTS1's (logs/darkBots-alone-edbc43824.txt). Every item on the bar is now done; 4-7 waits on the lead's play and the release union.** The 12-19 note, kept:
**darkBots.test alone on the code head**: `npx tsx --test src/game/gen2/darkBots.test.ts > logs/darkBots-alone-edbc43824.txt` (its own
process, nothing else heavy beside it; ~30 min), then compare every counts line with ENG-BOTS1's
`reference/qa-reports/ENG-BOTS1/logs/job6/darkBots-head-55d489812-alone.txt` (42/42). Started 8:41 PM on b8789c685 beside castBots touch and
the 40 test files; at the 9:25 PM hard stop it had printed 4 of its counts lines and no result: stopped at 9:20 PM, the partial log kept
(logs/darkBots-alone-b8789c685-PARTIAL-stopped-9.20.txt; HOP RIM, WALLED, TWO RIMS, DIP lines so far). Everything else on the brief's bar
is done and green, below; 4-7 is ready for the release union once darkBots matches and the lead plays it.
Then, for the lead (the engine line, not the level's data): the four rough spots under "Stills" (the climb-down lesson at the last floor,
the goal lesson in the sail, the clear card's 1:54 sideways, the wayside's comeback); CARDLIFE's next head when it is named.

Lane DIRECT-47B, branch t-direct-47 (the base 7e9a68e0e, code 30e6c7027). Started 7:37 PM; checkpoint (a) 7:45 PM; checkpoint (b)
7:52 PM; GO 7:53 PM; this report 9:20 PM (hard stop 9:25 PM). Clock: about 1 h 43 m from the start (7:37 to 9:20 PM), 1 h 27 m from GO (budget 2 h 30 from GO; the hard stop moved by the lead to 9:25 PM).
Cost: get_session on this session shows no cost field (REPORTED: none to quote).

## Heads
| Head | What |
|---|---|
| 387381406 | merge (a) ENG-MOSSBODY job 5 2c3cff7a4: no conflicts |
| 27dcb7275 | merge (b) ENG-47DRAW 2ab0aaccd whole: no conflicts (w4Runtime.test auto-merged with (a)) |
| 3750281d8 | merge (c) ENG-BOTS1 job 6 55d489812: on 0.10.16's base f0aef5788, so 4-8's level came with it; 15 conflicts, each read from both sides, both kept, named in the commit message |
| aea0a3de4 | merge (d) ENG-CARDLIFE job 4 946b28278: no conflicts |
| 5d527c263 | the +15 s plan laid (checkpoint (b)) |
| fef36899f | Dot's warm-air line after the halfway (way.4-7 was dropped behind its card) |
| c2e375047 | the rest pool 2,000 -> 1,800, the last floor 500 -> 700, the warm line -100: the halfway's cards clear sooner |
| 529f2788c + b8789c685 | ENG-BOTS1 job 7 cherry-picked by hash (718e5fec8 code, 1a52cfe88 toy test; its report logs left out) |
| edbc43824 | storyNoTwice.test lists 4-7's panel (test only): **the code head** |

tsc EXIT 0 after every merge and on b8789c685 (logs/tsc-*.txt).

## What changed in the level (src/game/direct/level47.ts and its test only)
- **(a) lip F**: the closing slide ends on a lip (x 48,050) over a catch 600 under (700 wide), a 1,300 vine up its far wall to the last
  floor (700 wide); the shrine at its sheer edge (49,450). Flags on the catch and the top.
- **(b) the third fork**: the long one's last dip pair gave way to 6b's fork shape moved (inner lip 38,750; the high shelf 400-1,000 past
  it, 10 above the lip, 3 petals). A cut at 26.6 deg off the crest threw him over a flag (the level check refused x 38,400), so that
  slope is the original 20 deg. The pipe flat's flag 150 in (the fork's 1,100 px left no moss place for one).
- **(c) the rocks' rest**: the first rocks' flat 300 -> 650, its flag on it.
- **The warm line** (the lead's words, unchanged) moved from the rocks' rest to the calm flat's far end, after the halfway (25,500; the
  halfway 24,795): on the rest its card was up across the halfway and way.4-7 waiting behind it was dropped.
- **The rest pool** 2,000 -> 1,800 (300 past the panel), the last floor 500 -> 700: the adult upright trace had way.4-7 643 px late
  (the kit's first-flag lesson holding the card); after it, 397.
- Width 49,950 (cap 50,000, unchanged), height from the deepest floor as before; 33 flags.
- directLevel47.test: the fork test flies fork 2 AND fork 3 (a tap never reaches the shelf, Jump held does, both settings); lip F in the
  climbs and no-slot tests; the warm line's place (after the halfway by 700+, before the spray lip by 1,000+).

## The bar (counts lines copied from the logs)
| Item | Result | Log |
|---|---|---|
| directLevel47 / levels / w4Runtime (each its own process) | 12/12, 14/14, 15/15 on c2e375047 (12/12, 14/14, 15/15 on aea0a3de4 too); the inherited 'Dot explains each World 4 piece' red is GREEN since merge (d) | logs/t-*-trim.txt, t-*-aea0a3de4.txt |
| reach47 both | normal: realReach exit true missed 0 [] traps none dieOnly 0; easy: the same; pickupCheck [] both (c2e375047) | logs/reach47-trim.txt |
| CLEAN QUICK RUN (scripted, quick47.mts: real InputEngine, Right held, the leaf at lip B / the leaf gap / the spray / the chain, the low roads, vines Up+Right; 0 deaths, 0 hits) | Normal 143.1 s (aea0a3de4) -> 149.2 s (5d527c263); Easy 158.5 -> 164.5 s. The plan bought +6 s, not +15 | logs/quick-*-plan.txt |
| castBots 4-7 1-40 both, fake, b8789c685 (BOTS1 job 7 in) | **every tier 40/40, 0 rescues, 0 lives, under the floor 0**: kid N 40/40 med 145 (min 144.4) hits 0; kid E 40/40 med 162.3 (min 161.5) hits 0; adult N 40/40 med 144.8 (min 144.5) hits 0; adult E 40/40 med 162 (min 161.7) hits 0; child N 40/40 med 252.5 (min 228.6) hits 0; child E 40/40 med 218.5 (min 202) hits 5; middle N 40/40 med 168.4 (min 163.3) hits 0; middle E 40/40 med 181.6 (min 174.7) hits 1; expert N 40/40 med 156.7 (min 152.4) hits 0. Quick (kid/adult N) median 145.0 / 144.8 s, as at 7:53 (145 / 144.8) | logs/castbots/castbots-fake-b8789c685.txt |
| castBots 4-7 1-40 both, touch, b8789c685 | **every tier 40/40, 0 rescues, 0 lives, under the floor 0**: kid N 40/40 med 145.5 (min 145) hits 0; kid E 40/40 med 162.8 (min 162.2) hits 0; adult N 40/40 med 145 (min 144.6) hits 0; adult E 40/40 med 162.1 (min 161.8) hits 0; child N 40/40 med 252.3 (min 227.5) hits 3; child E 40/40 med 219.8 (min 203.8) hits 3; middle N 40/40 med 168.3 (min 158.5) hits 0; middle E 40/40 med 181.1 (min 175.9) hits 1; expert N 40/40 med 156.4 (min 150.4) hits 0 | logs/castbots/castbots-touch-b8789c685.txt |
| (before job 7) castBots fake / touch on 5d527c263 | every Normal tier 40/40; kid E and adult E 0/40, each one rescue at x ~47,074 'fell back down from here 3 times': the bot's progress count on the last run's moss dip (traced: he rides it grounded at full speed); RULED the bot's by the lead, fixed by BOTS1 job 7 | logs/castbots/*-5d527c263.*, trace-kid-easy-s1-* |
| the 'other' hits | each a moss slide rock (firsttimer causeNow reads only World 4's clock rocks, so a slide rock's hit is 'other'): middle E s35 at x 29,725, the rock at 29,750 (lip D's run). No life lost in any run | logs/harms-middle-easy-c2e375047.txt, harms47.mts |
| darkBots.test alone, edbc43824 (12-20, 1:49-2:35 PM, nothing beside it) | **`# tests 42 # pass 42 # fail 0`, EXIT 0**; every counts line and every ok line IDENTICAL to ENG-BOTS1's job6/darkBots-head-55d489812-alone.txt (42/42). (The 12-19 try beside other runs was stopped at 9:20 PM, partial log kept) | logs/darkBots-alone-b8789c685.txt |
| drawcheck 4-7 alone, both shapes | PASS (4-7 port, 4-7 land; 81 s) on 5d527c263 | logs/drawcheck-47-5d527c263.txt |
| frame PREVIEW (spireprof q0, throttle 1, the same minutes; castBots touch was running beside it) | 4-3 walk: upright work p50 15.3 / p95 19.9, 29.95 fps; sideways 20.6 / 26.9, 29.77. 4-7 start walk: upright 17.3 / 28.4, 29.31 fps, worst gap 86.7; sideways 22.5 / 30.5, 28.96, worst 108.2. Falls (standing): the rest pool's fall 14.1 / 23.5, 30 fps (up), 19.5 / 25.6 (side); **the spray basin x 27,200: 32.7 / 38.3, 23.86 fps upright; 30.3 / 36.4, 24.56 fps sideways**; the chain basin x 33,950: 16.3 / 31.9, 25.69 fps upright (28 gaps over 50), 18.1 / 27.7, 29.41 sideways. ENG-FALLFRAME's | prof/spireprof-q0-5d527c263.txt |
| start gap (page, PB_GAPS) | 4-7: 450 ms (5d527c263 up), 567 (fef36899f up), 550 (c2e375047 up), 517 (c2e375047 side), each at x 203 in the first second (4-6's 100 on DIRECT-47's machine); RULED by the lead 8:31 PM: an engine item already queued (4-7's start profile), not the level's | page-*/4-7-*.txt |
| lines trace, real page, fresh vite per run, fresh save | c2e375047: adult N upright SHRINE 146.2 s, 0 hits/lives/rescues, 0 page errors, **BAR PASS** (moss 147, roads 99, rock 155, warm 116, **way.4-7 397**); kid E sideways SHRINE 166.8 s, **BAR PASS** (68/71/91/14, **way.4-7 19**), its 1 rescue the bot's dip count (before job 7). The warm line reaches a Tips player before the first warm air in both | page-c2e375047/ |
| the lock, 16 layouts, vs a record on release-0.10.16's head ec9c0bfc7 | lock: 101/102 stages unchanged; ONLY 4-7 changed (EXIT 1 because 4-7 was not passed as --intended) | logs/lock-check-c2e375047.txt, lock-record-ec9c0bfc7.txt |
| stills, both shapes, c2e375047 (adult N, 2x) | upright 17 of 19 beats (6b and 8b missed their windows) + the 4 ending stills; sideways all 19 + 4; contact sheets SHEET-*.jpg; "Flick up a little before the edge." appears in none | stills-c2e375047/ |
| drawcheck 4-7 alone, both shapes, b8789c685 | PASS (4-7 port, 4-7 land; 74 s) | logs/drawcheck-47-b8789c685.txt |
| the 4-7-naming test files, each its own process, b8789c685 (40 + the three above + darkBots) | 40 files: **39 EXIT 0 on b8789c685**; storyNoTwice 4/5 (its panel list never had 4-7's 'slide.rest', red on the base too) -> 5/5 EXIT 0 after its one-row fix at edbc43824. stageQuality 25/25 (the lane check), w4RealReach, flowerReach, realReachMoss, slideBots, towerBots, stageModes, dotOutKnot (the merged test) all green. Every line in SUMMARY.txt | logs/named-b8789c685/ |

## Stills: what I looked at (stills-c2e375047/SHEET-upright.jpg, SHEET-sideways.jpg)
Reads: the top over the gorge with the white under the spur (both shapes now); the first slide and the moss card; lip B over its catch;
the roads card at the fork with the high shelf and petals in view; the panel at the pool; the rock card and the rocks' rest with its
flag; the spray lift beside the fall with the warm card; the climbs; the leaf chain; the long one past the tall fall; the third fork with
its shelf and 3 petals in view ahead; the pipe; lip F's catch and its climb up the wall; the shrine at the edge; the sail; the clear card.
**Rough, named (none is the level's data):**
1. **Dot's climb-down lesson at the end** ("Slide your thumb down to climb down."): engine lessons.ts / vinePair.ts wayDownTrunk counts
   ANY vine whose top meets a floor as a way down. Every 4-7 vine is a one-way climb up. It fires at the first vine top he stands on
   while Dot is free: at 8b's top in the upright run, but at the LAST floor in the sideways run, where it stays up at the shrine and
   through the sail (Matt: "the last lip: Dot says nothing"). The engine line's.
2. **"Reach the shrine to finish the stage."** (the engine's goal lesson, fresh save) is up at the shrine and in the sail, both shapes.
3. **The clear card's TIME**: 2:17 upright, **1:54 sideways**, for runs of 145.8 / 146.5 s game time (no rescues). engine.ts:4268
   (cheerAt or gameTime - exitHeld) is the same for both shapes: a 23 s gap I did not find the cause of. A player would read "under
   2:00". The engine line's, to trace.
4. **way.4-7 comes back once** later (x 34,526 upright, 31,576 sideways): the card comeback (engine).
5. Carried, the lead's: the ending's white reads grey mist (art); the spray curtain over the long one (art).

## Found, not mine (each to the lead)
- The kid/adult Easy rescue on the last run's moss dip (bot progress) -> ENG-BOTS1 job 7, merged here.
- The 'other' hits are slide rocks: firsttimer causeNow has no slide-rock cause (counting only; the runs are right).
- The four rough spots above (1-4).

## Learned (what would have made this level faster)
- Run the lines trace before tuning anything else: a card's life moves with every beat near the halfway, and the trace is the only
  check that sees a dropped wayside line. Two layout passes went to it.
- A fork inside a long slide needs the crest before it no steeper than the run's own slopes, or the throw skips the flags.
- A scripted quick run (quick47.mts) answers "how long is it" in 2 minutes, both settings, with no bot noise: build it first.
- Keep each page run's output in its own folder: two runs into one folder overwrite each other's log.json.

## Test files that name 4-7 (the next step runs each in its own process)
`src/audio/loops.test.ts` `src/audio/scoreDrama.test.ts` `src/game/artDress.test.ts` `src/game/botsLikePerson.test.ts` `src/game/brokenRow.test.ts` `src/game/cameraBounce.test.ts` `src/game/cameraFollow.test.ts` `src/game/cardLife.test.ts` `src/game/directLevel47.test.ts` `src/game/dotGuide.test.ts` `src/game/dotOutKnot.test.ts` `src/game/engineClock.test.ts` `src/game/flowerReach.test.ts` `src/game/gen2/darkBots.test.ts` `src/game/gen2/snapRow.test.ts` `src/game/gen2/tower.test.ts` `src/game/gen2/towerBots.test.ts` `src/game/glideStages.test.ts` `src/game/hungRow.test.ts` `src/game/levelLines.test.ts` `src/game/levels.test.ts` `src/game/linesRow.test.ts` `src/game/mossArt.test.ts` `src/game/mossBody.test.ts` `src/game/mossEnd.test.ts` `src/game/mossFlag.test.ts` `src/game/mossPipe.test.ts` `src/game/puzzleCamera.test.ts` `src/game/realPlay.test.ts` `src/game/realReachMoss.test.ts` `src/game/skills.test.ts` `src/game/slideBots.test.ts` `src/game/sprayRow.test.ts` `src/game/stageKit.types.test.ts` `src/game/stageModes.test.ts` `src/game/stageQuality.test.ts` `src/game/stepToy.test.ts` `src/game/stormRow.test.ts` `src/game/storyNoTwice.test.ts` `src/game/w4RealReach.test.ts` `src/game/w4Runtime.test.ts` `src/game/w4Stages.test.ts` `src/game/winchRow.test.ts` `tools/inspect/hopJudged.test.ts` (44 files: every *.test.ts naming 4-7 / level47 / MARKS_47, plus DIRECT-47's named47 list, storyNoTwice, flowerReach, dotOutKnot, w4RealReach; w4LongDrop.test is retired with the old 4-7)
