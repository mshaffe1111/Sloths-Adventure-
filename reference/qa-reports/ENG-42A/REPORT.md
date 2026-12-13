# ENG-42A: 4-2's pieces (The Falls), plus P9-P11 from the lead's look 32. Code head 4ac040af3, base 66498fe03, branch t-eng-42a

All eight pieces are built, each on a toy row (4-84 to 4-89, the lead's ids), and the lead's three kit fixes P9-P11. Each has a test that is RED with the piece removed and GREEN with it. The whole bar is below. P2's leaf move (skills.ts '4-7' to '4-2') and P6's keepsake move are NOT made. Each moves live stages: the leaf moves 4-3 and 4-6 (CHECKED, lock in a scratch tree); the keepsake moves 4-3. Both go with the 4-2 level (the lead's ruling).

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
- **P11, Dot over the story card.** engine.ts guideView: while a card holds play, the guide's Dot is not drawn (DotLight.held). She is in the card's own picture. featherRow.test.ts checks every hold frame, and that she is back after.
- **P10, the falls seam.** w4FallsArt.ts drawFallBodies: where two bodies meet inside a fall, each is spread (INNER_SPREAD) and baked faded over its spray edge. The fade's middle sits on their shared slot edge (fallFade), so the two cross-fade. A first cut-based fix left a hard vertical line on live 4-3 (CHECKED in the stills); the cross-fade replaced it. w4FallsSeam.test.ts. This changes live 4-3's falls too.
- **P9, the vine's blue pillar.** protoArt.ts: in World 4 (ROCK_CLIMBS, a kit table beside LIANA_FIT) a free-standing climb is a strip of the gorge-face picture. It is drawn at 0.45 scale (across the face's cracks), with shaded, outlined sides, a dim, a baked broken top (rockTop, never flat) and the kit's vine over it. A climb topped by a perch he stands on is cut level (live 4-2). The bake adds no clip per frame. This changes every live World 4 stage's climbs.
- **Tools.** fallsBots.ts (the sweep), toyValidate42.ts, toyPaint42.ts (paintcheck's own judge on the toys), toys42.ts (the list).
- **Toys.** featherHarness.ts 4-84, leafHarness.ts 4-85, sprayHarness.ts 4-86, gustHarness.ts 4-87, backHarness.ts 4-89, all in threadFixtureStage.ts TOYS.

## Proof (each log's first line names its hash)
| bar | counts line | log |
|---|---|---|
| tsc | `# tsc EXIT 0` | logs/touched.txt |
| generalitycheck | `PASS` (26 literals, 26 known) | logs/touched.txt |
| touched run (243 files, tools/team/touched.ts as on t-eng-accept; tierBots.test included, so 1-1's calibration is unmoved) | `# tests 1977`, `# pass 1974`, `# fail 2`. The 2 are the inherited mixer/stumps.test.ts and mixer/support.test.ts ENG-41A named; run alone on 66498fe03 they are red the same way (`# fail 2`) | logs/touched.txt, logs/inherited-base.txt |
| castBots, every bot, seeds 1-12, both settings (at 4ac040af3) | 4-84, 4-85, 4-86, 4-87, 4-89: each `fallsBots seeds 1-12: 108/108 PASS`, EXIT 0 (540 runs) | logs/bots-4-8*.txt |
| validateStage | every toy, both settings: `[]`. Judged without the leaf, the leaf toys FAIL (as they must) | logs/validate.txt |
| paintcheck's judge on the toys | 0 breaches on all 10 | logs/validate.txt |
| planted faults | P1, P2, P3, P4, P7, P9, P10, P11: each RED; P8: RED with the base bot | logs/p*-planted.txt, p8-red-base-bot.txt |
| green runs | P1+P5 10/10, P3 7/7, P4 5/5, P7 9/9, P8 8/8 | logs/p*-green.txt |
| real flights | spray: his feet rise 127 px over the high ledge on both settings. Gust: chimes ring at frame 84, he is carried at frame 155. Dot hovers within 10 px of his landing | logs/p3-green.txt, p4-green.txt |
| lock vs 66498fe03 (its record: ENG-41A's lock at 66498fe03, logs/lock-base-66498fe03.json) | `lock: 102/102 stages unchanged`, EXIT 0. No live layout moved; the toys aren't stages, and the story is not in the lock | logs/lock-head.txt |
| drawcheck on the toys and live 4-1, 4-2, 4-3 (P9/P10 draw there) | `PASS (339 s)`, `played 16 of 16 asked` | logs/drawcheck.txt |
| stills | the toys at 8b16f2061 (stills/, 22 shots); P9-P11 before (66498fe03: live 4-2, 4-3) and after (4ac040af3: live 4-2, 4-3, 4-84, 4-85, 4-86, 4-89), upright 390x844 and sideways 844x390, JPG at 2x, every run EXIT 0 | stills/, logs/stills*.txt |
| accept.ts (t-eng-accept b70dfd33d) | `accept: FAIL ... touched ... # fail 2; lock ... 102/102 stages unchanged`. Its ONLY red is those 2 inherited fails; accept.ts has no list of allowed inherited reds. The lead decides | logs/accept.txt |

## Polish check (I looked at every still)
- **4-85 show-upright:** the view widens. Dot hovers over his landing by its flag, and he and she are both on the screen. FIXED: before the frame request, her landing was off the screen.
- **4-84 panel:** the narrator's card plays with him 130 px past the feather. FIXED: he used to stand on it.
- **4-86:** the fall and the spray's plume. FIXED: an over-stretched plume read as a twisted rope.
- **4-85 hollows:** painted World 4 ground, 250 px deep.

## Found, not mine (named, not fixed)
- (Fixed after the lead's look: the falls seam is P10, the blue pillar P9, Dot over the card P11.)
- World 4's painted backdrop already has a big drifting feather in it, which sits beside ours.
- **The one stand-in left: the feather.** It is bossFx 'feather' (the gold boss dart, small at 64 px). The lead's harpy-feather painting is blocked on the lead's side.
- The stills tool (tools/direct/shoot.mjs) fixes its port at 5197, and its dev server can outlive the run. The base worktree's server stayed up and served my first "after" shots (CHECKED: PID 15608 in the base tree). Those shots were discarded and reshot on their own ports. Pass PORT, and check `pgrep -f "vite --port"` after.

## Learned
- A shoot run's dev server can stay up and serve the next run from another tree: give each run its own PORT and stop the server after.
- In a hand-made level, put the leaf's lesson where it is on screen for at least a second before the first gap. The first-timer bots (and players) heed a line only after about 1 s. 4-85's first cut put the gap 0.2 s after the line.
- The bots' jump read (`jumpFor`) looked only at ledges within 40 px of his height. Any 4-2 gap whose far side is lower needed LEAF_LOW. Lay leaf gaps with the far side lower, as 4-2 does: the bots now read them.

Hours: plan 7:16 to 7:21 PM ET; GO 7:22 PM; P1-P8 pushed 7:59 PM; P9-P11 (the lead's look 32) 8:18 to 8:47 PM; bar done 9:51 PM. About 2 h 35 from start, inside the 3 h 30 budget. Cost: $40.73 (get_session, 9:51 PM ET).
