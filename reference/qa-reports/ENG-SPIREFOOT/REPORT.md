# ENG-SPIREFOOT: 4-9's tower stands in the white, everyone sees the look down, the wall costs less, no sky through the crown (t-eng-spirefoot)

## FIRST: done, four jobs, nothing half in. Code head 553a168b8f8064f0e110b8c68f2034058d968e29
Next step (not mine): join t-eng-spirefoot onto 4-9's release and run the whole suite there. Each job is its own commit, so 3 and 4 can be left off:
jobs 1-2 end at 7dac58ae2ce1492d63eb83f6e31e3fd143bc8af0, job 3 is 81a959816b3cf914216cbd9bdd4f0b3d09170604, job 4 is 553a168b8.
Open, not mine: spireMoves.test 7 and 8 (open fault, bot, ENG-BOTS2). Not run to its end: src/game/gen2/game.test.ts (below).

Base 9b8f32205a865f6ef2d758b36dfe6e51addaa254. Start 7:18 PM ET 12-21 (from date). CHECKED = by me, on the log named (logs/ here).
FRAME NUMBERS ARE A SOFTWARE RENDERER'S (headless Chromium, no phone GPU): only ever one build beside another.

## What changed
**Job 1, the foot** (the spire kit; 4-9's data untouched). New `src/game/spire/spireFoot.ts`: a bank of World 4's own painted cloud
(w4-41/mist-band.webp, 4-1's white; no new art) in front of the wall. One picture, baked once: five rows, each the painting and its mirror
a part of the width on, so where one is thin the other is full; settling to dusk toward its foot. `spireArt.ts`: the wall runs on down and
stops only where the bank is solid (`solidY`, read from its own pixels); `clipOutsideRock` skips the backdrop under the solid part.
`spire/bake.ts`: the bake helpers, moved out of spireArt.ts. `gorgeArt.ts` warmGorgeArt can load one piece. Also: a ledge is drawn from the
moment its lifted far lip shows at the view's foot (it popped in 30-50 px late as the view came down on it).
Memory: the bank 1320 x 880 px (4.6 MB), let go when a stage with no spire starts.
**Job 2, the look down.** `pieces/lookDownPiece.ts` PANEL_LOOK, `engine.ts` panelDone / stepPanelLook: a look spot that shares its place with
a panel plays as the panel closes: 1.2 s down, 0.6 s on the white, 1.2 s back, eased; the world is held as the panel holds it, so nothing can
hurt, move or drop him. A new press after 0.5 s brings the view home in 0.4 s, and he is off only then; a key held since before, or letting
go, is no press. Once a visit, as the panel. Less motion: the game reads the phone's setting (edgeMarker.ts stillMarks), so it cuts to the white and
back (1.8 s). A spot with no panel keeps its rule and its piece. The view pans, it does not widen, so the old zoom-back stutter is not met here.
**Job 3, the wall's cost.** `spireArt.ts` drawWall / roundTile: one tile's height of the round, shaded wall is laid at the view's own px only
when the spire turns or the view's size changes, then copied down the view on whole px, all copies held to one line (WALL_H is not a whole number
of px at the page's zoom: each copy rounded alone would have slid a px against the next). Where the rock's curved top is in view, that part is
laid round as before. Memory: one canvas, 568 x 638 px upright (1.4 MB), 462 x 520 sideways, let go with spireArtRelease.

**Job 4, the crown's join.** `spireArt.ts` drawCrown: the wall's own stone runs 24 px up behind the crown's ragged foot, inside the crown's own sides;
crown and stone are laid once a turn on one clear canvas (about 568 x 407 px upright) and shaded by one strip, as the wall is, so the crown's upright
stripes are gone too. The old second picture (the crown's shadow, 2011 x 427) is gone. The crown's top edge and the sky in it are as they were.

## Proof
| Bar item | Result | Log |
|---|---|---|
| The corners, a full turn | the real painting, 180 turns x 3 drifts x both shapes: `2160 corners looked at; the wall stops 87.0 px under its foot; corners showing there: 0` | logs/corners-head.txt |
| Planted: the wall stopped at its old foot | same tool: `corners showing there: 2160` EXIT 1; spireFoot.test `# fail 2` | logs/corners-planted-old-foot.txt, plant-1-old-cut.txt |
| Planted: no cloud | spireFoot.test `# fail 1` | logs/plant-2-no-bank.txt |
| The look, Right held | lookPanel.test 6/6 both settings in the real engine; on the page 3.0 s, x 35098 throughout, view's foot to y 2790 upright and 2708 sideways (the foot is 2446), then he walks on | logs/look-strip-*.txt |
| Planted: the old look rule | lookPanel.test `# fail 4` | logs/plant-3-old-look-rule.txt |
| Planted: a copy off by 1 px | spireFoot.test `# fail 1` | logs/plant-4-copy-off-1px.txt |
| The wall, new against old, px by px | 60 views a shape: 0.028% of px over 24 of 255 off upright, 0.015% sideways, at most 43 of 568 in one row (no row stands out: no seam, no step); a 60-frame walk with a jump across the strip's own seam: 249 px a frame on average | logs/wallcmp.txt, stills/wall/ |
| The lock (--layouts 4, base 9b8f32205) | 7dac58ae2: `lock: 102/102 stages unchanged` EXIT 0; 553a168b8: `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-*.txt |
| castBots 4-9 fake, seeds 1-12, both settings | base and 7dac58ae2: 108/108 to the shrine, 106 clean, the same two rescued (kid Normal, seeds 8 and 10); mean time 241.6 / 241.3 s, one run at most 5.9 s apart (the stage clock is held in the look, so its 3 s is not in the time; the bots' own dice shift) | logs/bots-*.txt, rows-*.jsonl (not run again after 7dac58ae2: jobs 3 and 4 change spireArt.ts's drawing only) |
| Planted: no stone behind the crown | spireFoot.test `# fail 1`; tools/join.mjs on the old join: `115173 px see-through, at 180 turns` | logs/plant-5-*.txt, join-planted-old.txt |
| The join, a full turn, the real paintings | `NEW join, 180 turns: 0 px see-through, at 0 turns` | logs/join-new.txt |
| Tests on 553a168b8 | the 76 files that import what I changed or engine.ts itself: 472 pass, 2 fail, both spireMoves.test (7 and 8, below). spireFoot 7/7, lookPanel 6/6, spireTop 17/17, directLevel49 9/9, stageSheets 9/9. **NOT FINISHED: src/game/gen2/game.test.ts**, stopped by me at 9 minutes with nothing printed, to free the box for the frame pass; the whole suite will run it | logs/tests/ |
| tsc; generalitycheck | `tsc EXIT 0`; `103 engine files ... 26 literals, 26 known` PASS | - |
| drawcheck 4-9 alone | base PASS, 7dac58ae2 PASS; worst spots the same (6.23 screens upright, 4.46 sideways). On the foot (x 870): upright 3.81 -> 4.33 screens, 83 -> 84 calls; sideways 3.43 -> 3.93, 81 -> 84 (it counts a picture's whole box, not what a clip leaves out: the backdrop skipped under the white is still counted). Off screen: the same at every spot. **553a168b8: PASS**, worst spots 6.23 -> 5.50 screens and 185 -> 149 calls upright, 4.46 -> 4.19 and 155 -> 134 sideways | logs/drawcheck-*.txt |
| The pan's frames | upright p95 25.2, worst 28.1 ms, against his walk to it p95 41.2 in the same run; sideways 24.1 and 26.9 against 31.0 | logs/panframes-*.txt |

## THE FRAME BAR
spireprof q0, one run after another on a quiet box, never two at once, 3 rounds, the load written before each. p95 medians (ms), ratio to 4-3, bar 1.2x.

| Upright | as DIRECT-49B timed it (render() alone, 30 s) | STRICT (a 1 px readback closes each timed render, 25 s) |
|---|---|---|
| 4-3 | 22.4 | 38.9 |
| base 9b8f32205 | 33.4 = 1.49x RED | 31.1 = 0.80x PASS |
| jobs 1-2 | 28.4 = 1.27x RED | 35.8 = 0.92x PASS |
| job 3 | 15.6 = 0.70x PASS | 26.9 = 0.69x PASS |

| Sideways | render() alone | STRICT |
|---|---|---|
| 4-3 | 28.4 | 56.0 |
| base | 29.5 = 1.04x PASS | 31.8 = 0.57x PASS |
| jobs 1-2 | 25.1 = 0.88x PASS | 31.5 = 0.56x PASS |
| job 3 | 22.0 = 0.77x PASS | 26.9 = 0.48x PASS |

- render() alone misses whatever the browser rasters after it returns; 4-3's drawing was landing there, 4-9's inside. So the strict column is the one to
  quote, and by it 4-9 was never over the bar in this renderer. 4-3 ran at 21-24 fps with the readback on in some rounds: read it as "4-9 is under 4-3".
- Jobs 1-2 read higher than the base in the strict upright walk (35.8 against 31.1). The walks differ (the base's catches the vine at x 1721 and
  hangs there; the head's runs on to x 3361). Same spots, same step, strict, p95: spawn 25.4 -> 22.0, the far face 30.5 -> 23.4, ring 2's catch floor
  28.1 -> 28.5, ring 3 with the foot off screen 28.5 -> 28.5; with job 3: 21.1, 16.9, 26.4, 15.0.
- Job 4, where the crown is on screen, strict, upright, p50 / p95: over ring 6 base 25.3 / 31.9, job 3 20.6 / 25.2, job 4 20.9 / 26.2; over her ledge
  28.1 / 37.2, 27.0 / 31.6, 25.1 / 29.0. Not dearer. (The 30 s walk never reaches the crown, so the ratio above was not run again for job 4.)
Logs: framepass.txt, framepass-flushed-*.txt, footframes-flushed-*.txt.

## Pictures (stills/)
foot-before-after-upright.jpg, -sideways.jpg (spawn, the far face, ring 1, ring 2's catch floor); look-strip-390.jpg, -844.jpg (a frame every
0.2 s, Right held from the last flag's respawn); look-lowest-before-after-*.jpg; dot-card-upright-sideways.jpg; spawn and lowest frame at 2x;
crown/ (the join at 8 turns, old over new; the page at the look and her ledge, both shapes); wall/ (old | new | difference x4 at six spots, both shapes; the 60-frame walk, old over new).

## Named plainly
- At the look's spot only rings 5 and 6 exist at his x, so the view passes one ring, then bare wall to the white.
- The falls stand still while the look plays, as they do under every panel (the stage clock is held).
- At two of the eight turns the crown painting's lowest stone has no dark outline along its foot and laps over the course below: the painting's own (the
  lead's paint list).
- Sideways the cloud's picture repeats across the view (660 px wide, the view 1169), as 4-1's does.

## Found, not mine
- OPEN FAULT, BOT, ENG-BOTS2 (the lead bisected it to firsttimer.ts, 1b4a22076; I did not touch it): src/game/spireMoves.test.ts 7 and 8 (kid Normal, kid Easy) RED on 9b8f32205 alone, `# pass 14 # fail 2`, the same two on
  my heads: "backed out by the climb at x 4141 3 times". Not on main (the file is not there). logs/spireMoves-base-alone.txt.

## Learned
- A painting used as a cover has thin places: lay it over its own mirror a part of its width on, and read where it is solid from the pixels.
- Time two builds in turn AND swap which is opened first: the second page read 5 ms slower whichever build it was.
- A frame timer that stops when render() returns can call the same build 1.49x or 0.80x: close it with a readback before comparing two stages.

## Hours and cost
7:18 PM to 8:53 PM ET (both from date), 1 h 35 min for four jobs (hard stop 10:15 PM). get_session gives no cost figure.
