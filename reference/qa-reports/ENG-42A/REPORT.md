# ENG-42A: 4-2's pieces (The Falls). Code head 8b16f2061, base 66498fe03, branch t-eng-42a

All eight pieces are built, each on a toy row (4-84 to 4-89, the lead's ids). Each has a test that is RED with the piece removed and GREEN with it. The whole bar is below. P2's leaf move (skills.ts '4-7' to '4-2') and P6's keepsake move are NOT made. Each moves live stages: the leaf moves 4-3 and 4-6 (CHECKED, lock in a scratch tree); the keepsake moves 4-3. Both go with the 4-2 level (the lead's ruling).

## What changed (file:line on 8b16f2061)
- **P5, the falls panel.** storyStage.ts: a FALLS chapter and STAGE_PANELS 'falls.feather' (the narrator's feather line) and 'falls.sovereign' (Dot's, Pokey's and Dot's three lines). These are the card's lines, word for word, with its pictures, and they are out of storyWorlds.ts W4; the card keeps "Waterfalls as tall as the sky...". storyNoTwice.test.ts holds all four. story.test.ts "arrival is more than a line or two" now counts a world's played panels; the 3-line card failed it. This is a test change: the lead should read it.
- **P3, the spray lift.** lay.ts Beat.sprays (World 4's warm air: proto.w4.updrafts and the stage's updrafts, ONE list; checked by sprayFaults) and Beat.cascades (sky-tall falls, art only). pieces/fallsPiece.ts draws both from falls.webp: the bodies, lips, foot and the plume at its own shape. No new paint.
- **P4, the first gust.** lay.ts Beat.gusts: a wind zone, plus proto.w4.chimes listening to it. GUST holds the kit's defaults; gustFaults requires a chime, a warn and a quiet spell.
- **P2, the leaf in a hand-made level.** No engine code: floors, hollow floors and climbs already lay it.
- **P7, Dot shows the gap.** pieces/showPiece.ts and Beat.shows. She is drawn on the stage, and DotLight.held hides the guide's Dot while she is out. The view frames him and the landing while she flies (PieceHost.frame). showFaults.
- **P1, the drifting feather.** pieces/featherPiece.ts and Beat.feathers (featherFaults). It lets go as he passes, drifts down the leaf's line rocking both ways (its two tilts, by rotation) and lies on the far ledge for good. Scenery only. Stand-in art: bossFx 'feather' (gold) until the lead's painting arrives.
- **P8, the bots' leaf.** firsttimer.ts changes, read ONLY by a bot told of the leaf, so no stage before the leaf can move:
  - The flight judge flies the leaf the bot keeps held (LEAF_HOLD, FlightOthers.leaf).
  - An open leaf stays held (it fluttered shut under 150 px/s).
  - Over a deep drop the thumb stays down (overDeep), not while a late press is due.
  - A far side up to 200 px lower is read for a double (LEAF_LOW).
  - In warm air he holds and rides it up (liftHold).
  - Down in a soft pit he climbs back out by the climb beside it (backOutStep).
- **Tools.** fallsBots.ts (the sweep), toyValidate42.ts, toyPaint42.ts (paintcheck's own judge on the toys), toys42.ts (the list).
- **Toys.** featherHarness.ts 4-84, leafHarness.ts 4-85, sprayHarness.ts 4-86, gustHarness.ts 4-87, backHarness.ts 4-89, all in threadFixtureStage.ts TOYS.

## Proof (each log's first line names its hash)
| bar | counts line | log |
|---|---|---|
| tsc | EXIT 0 | logs/touched.txt (head) |
| generalitycheck | `PASS` (26 literals, 26 known) | logs/touched.txt |
| touched run | see logs/touched.txt `# fail` line | logs/touched.txt |
| castBots, every bot, seeds 1-12, both settings | 4-84, 4-85, 4-86, 4-87, 4-89: each `108/108 PASS`, EXIT 0 | logs/bots-4-8*.txt |
| validateStage | every toy, both settings: `[]`. Judged without the leaf, the leaf toys FAIL (as they must) | logs/validate.txt |
| paintcheck's judge on the toys | 0 breaches on all 10 | logs/validate.txt |
| planted faults | P1, P2, P3, P4, P7: each RED; P8: RED with the base bot | logs/p1-planted.txt, p2-planted.txt, p3-planted.txt, p4-planted.txt, p7-planted.txt, p8-red-base-bot.txt |
| green runs | P1+P5 10/10, P3 7/7, P4 5/5, P7 9/9, P8 8/8 | logs/p*-green.txt |
| real flights | spray: his feet rise 127 px over the high ledge on both settings. Gust: chimes ring at frame 84, he is carried at frame 155. Dot hovers within 10 px of his landing | logs/p3-green.txt, p4-green.txt |
| lock vs 66498fe03 | see logs/lock-head.txt | logs/lock-head.txt |
| drawcheck on the toys | `PASS (227 s)`, 10 of 10 played | logs/drawcheck.txt |
| stills | 22 shots, upright 390x844 and sideways 844x390 (JPG, 2x), EXIT 0 per toy | stills/, logs/stills.txt |
| accept.ts | see the bottom line | logs/accept.txt |

## Polish check (I looked at every still)
- **4-85 show-upright:** the view widens. Dot hovers over his landing by its flag, and he and she are both on the screen. FIXED: before the frame request, her landing was off the screen.
- **4-84 panel:** the narrator's card plays with him 130 px past the feather. FIXED: he used to stand on it.
- **4-86:** the fall and the spray's plume. FIXED: an over-stretched plume read as a twisted rope.
- **4-85 hollows:** painted World 4 ground, 250 px deep.

## Found, not mine (named, not fixed)
- A fall wider than one painted body shows the bodies' seam mid-fall (w4FallsArt.ts drawFallBodies, 4-3's drawing).
- World 4's climb vine is drawn on a blue stone pillar. At a ledge's edge its top reads as more ledge (4-85, 4-89).
- 4-84 sideways: the guide's Dot hovers over the right edge of the story card (ENG-41A's panel side and Dot's place).
- World 4's painted backdrop already has a big drifting feather in it, which sits beside ours.
- The stand-in feather is the gold boss dart, small at 64 px. The lead is painting the harpy feather.

## Learned
- In a hand-made level, put the leaf's lesson where it is on screen for at least a second before the first gap. The first-timer bots (and players) heed a line only after about 1 s. 4-85's first cut put the gap 0.2 s after the line.
- The bots' jump read (`jumpFor`) looked only at ledges within 40 px of his height. Any 4-2 gap whose far side is lower needed LEAF_LOW. Lay leaf gaps with the far side lower, as 4-2 does: the bots now read them.

Hours: about 1 h 50 from GO (7:22 PM) to the bar, 2 h 45 with the plan. Cost: see the final message (get_session).
