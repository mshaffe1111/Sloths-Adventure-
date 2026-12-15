# ENG-44A: 4-4 "Both Hands"'s pieces. Branch t-eng-44a, base ae51d398c (World 4's shared base)

**FINAL CODE HEAD: 3d07379e7** (nothing outside reference/ changes after it). **DONE:** every row of the bar is in on it (touched
ended 5:12 PM ET); checkpoint (e) sent.

**Hours and cost (get_session, 4:35 PM ET):** session from 12:00 PM ET, about 4 h 35 m; $75.39 so far (output 439k tokens).

**State, plainly:** all five pieces are built, each on its toy row (4-70 .. 4-74), each with a test RED on the base and GREEN after, and a
plant that bites. The level check flies the lines (the lead's ruling 1). The bots cross every toy (P6), the route by option A (the lead
ruled it kept, 1:18 PM). **The paintings are in** (the lead's Hugging Face cut, 3e4dc3321, wired at 09cf78e13): lineArt.ts draws the
taut lines, posts, frayed end, hanging lines (pulley, rope, stopper knot), the hung deck and hangers, the storm sky and the far bolts; the
code stand-ins remain only as the moment before a picture loads. Dot's look-up: her atlas 'gasp' frame tilted up, KEPT (the lead, 1:43 PM,
from 4-71-normal-warnA-upright.jpg). The peg is cut and catalogued, not placed (no toy ties a line to rock).

## What changed (file:line on the code head)
- **P1 the soldiers' lines.** direct/lay.ts LineRow, LINE, lineFaults, Beat.lines (a Rope with look 'line', required); barRows.ts
  LianaRow.line -> types.ts Vine.line (a hanging line: a swing liana on the bar). engine.ts updateRope: `lineHeld` (he last held a
  line, taut or hanging; cleared on ground or a climb): a 'line' rope is caught FALLING from a line (`fromLine`); a line's END holds him
  (no walk-off: the old rule drops him off a rope's end onto its ledge, and over the white there is none).
- **P2 the horn on a line.** lay.ts WinchRow, WINCH_ROW, winchFaults, Beat.winches (held to the bar in whole bars; Easy's warn x2).
  pieces/winchPiece.ts: warn = audio.ts playHorn once a cycle and Dot by his head looking up (her 'gasp' frame tilted up; DotLight.held);
  jerk = Rope.jerk (types.ts), drawn as a sag and shake (ropeArt.ts ropeDrawY). engine.ts updateRope: a jerking rope shakes off whoever
  hangs from it and cannot be caught.
- **P3 the storm on lines.** CHECKED: today's engine already keeps the wind off him while he holds a rope or a swing (windPush is added
  only in the plain ground/air branch, engine.ts) and carries a let-go. New: lay.ts gustFaults takes a soldiers' line's end post as a
  chime's footing (CHIME_POST; the chime stands at the line's height; a broken end has no post).
- **P5 the broken line.** LineRow.broken -> Rope.broken (no post drawn there). lineReach.ts: a hop off a line flown by the engine's own
  steps in the engine's order (airStep, glideStep/glideBrake, the gust's push) and held to the real engine by brokenRow.test.ts.
  lay.ts brokenFaults/BROKEN: no calm hop reaches past the break; one does with the gust behind; the gust lasts the flight; on Easy every
  calm miss (tapped and held) is caught by a lower line that leads on.
- **P4 the hung platform.** lay.ts HungRow, HUNG, hungFaults, Beat.hung (a thin deck under a taut line); pieces/hungPiece.ts draws
  its hangers (stand-in).
- **The level check.** levelCheck.ts lineLinks (its own function): each line a node; ledge->line by a flown standing jump; line->ledge
  by Down; line<->line/ledge by lineReach's hop, calm and with a lane's push; line<->hanging line by the liana check's own flights with
  the line as a ledge at his hanging feet (NAMED APPROXIMATION: lianaCaught flies a running jump, not the 230 px/s hop; the toys'
  real-engine tests fly the true hop). Step 3b skips 'line' ropes.
- **P6 the bots.** tools/inspect/firsttimer.ts `linePlan` (its own function, read only while he hangs from a line): the timed hop onto a
  hanging line (the middle of the catch window, his thumb's lag), wait out a horn at his line's end, read the chimes at a broken end
  (the leaf treated as known there where skills.ts says everyone holds it). Two small reads: a soldiers' hanging line counts as holding
  a line for the route's rope points (after(), pastLiana), and the 2-9 "let go on the drum's ONE" rule is off on one. Route OPTION A:
  tools/inspect/route.ts `lineChains` (its own function, beside the shimmy-rope links).
- **The paintings.** lineArt.ts (LINE_ART: each at the cut's world size; LINE_FIT: the cleat 38 px under a post's top, the pulley's wheel
  48 px under its hook, the knot over the rope's foot, the frayed end 40 px back; STORM: a bolt every 5.3 s, 0.35 s). ropeArt.ts draws a
  'line' rope painted; pieces/linePiece.ts the hanging lines ('world') and the storm ('under'); pieces/hungPiece.ts the deck; engine.ts
  leaves line vines out of drawnVines and swingVines; types.ts Platform.art 'deck'; direct/lay.ts DirectLayout.sky. Catalog: 12 rows
  w4-44#* in reference/art/CATALOG-MASTER.csv (part ENG-44A), `python3 tools/art/catalog_master.py --emit` (w4.json 8, cast.json 4).
- **The mist and the sky.** lineArt.ts MIST_SINK 95 and postFoot (the band's picture is clear at its top, 30% cloud 95 world px down,
  measured): lay.ts (line ~799) lifts a mist band's top to a post's painted foot less MIST_SINK, so a post sinks into cloud (the lead's
  ruling: band top <= post foot + 4, asserted in lineArt.test.ts). OPTION A, its own commit 45394bc13 (the lead ruled A, 3:08 PM; the MIST_SINK
  95 correction and the strips fix accepted as described): over a hung deck the band's top stays HUNG.clear 40 px under the deck, so a rest is never in cloud.
  engine.ts (line ~8628): a stage with its own sky draws none of the world's strips under it (drawcheck: the storm drawn over them
  breached drawImageScreens 7.5 on 4-71/4-73/4-74 land at 87216ca45; fixed at d6206d07e).
- **The lead's 3:46 PM fixes (code 3d07379e7).** (2) A POST ON GROUND: lay.ts sets Rope.stand0/stand1 (types.ts) to the ledge top under
  a soldiers' post (at most LINE.post under the line); lineArt.ts drawPostOnGround draws the post as painted down to where its own mist
  puff begins (POST_GROUND.mist, measured on post.webp: its rows go pale from 300/312 of 400), carries the clean shaft on under the grass
  line, and clips all of it POST_GROUND.sink 4 px under it. A post over the white keeps its mist foot (MIST_SINK). (3) A CHIME ON A POST:
  lay.ts marks it (Chime.post, w4Kit.ts: the side away from its line) and stands it at the post's x; w4Play.ts drawChimeOnPost draws its
  painting's crossbar and tubes only (CHIME_ARM.cutX 56: the upright, lashing and brace cut away, w4Art.ts drawW4Cut), the bar's cut end
  under the post (the post is drawn over it), 10 px under the post's top; it swings with a gust blowing out along its arm and hangs still
  against one. (4) DOT'S CHIME LINE: dotTips.ts ZONE_LINE.windChimes, "When the chimes ring, a gust is coming. Hold tight!" (the lead's
  words), said only by a gust lane with chimes that CROSSES THE SOLDIERS' LINES (engine.ts passes `chimed` to zoneLine: the lane has a
  chime and a 'line' rope over it; the lead's ruling B, 4:12 PM: "Hold tight!" is advice for a line). Every other lane, chimes or none,
  keeps "Gusts blow on a beat. Watch the leaves." byte for byte: rule A would have changed shipped 4-2, 4-4, 4-5, 4-8, 4-9
  (logs/chimed-stages.txt), and a test pins it on 4-2's gust toy. Both lines are keyed 'gusts' in FIRST_OF (a stage's own gust teach
  still comes first).
- **Toys.** direct/linesHarness.ts: 4-70 lines, 4-71 horn, 4-72 storm, 4-73 broken, 4-74 hung, in threadFixtureStage.ts TOYS; the sweep
  tools/inspect/linesBots.ts and toys44.ts.

## Proof (each log's first line names its hash; logs/ under this folder)
| bar | counts line | log |
|---|---|---|
| P1 lines: RED on the base (real engine, today's roots, the same tapped hop) | `# pass 0 # fail 4` | p1-red-base-roots.txt (p1-red-base.txt: the file cannot load) |
| P1 GREEN | `# pass 7 # fail 0` | p1-green.txt |
| P1 plants: the falling catch off / the walk-off back | `# pass 3 # fail 4` / `# pass 5 # fail 2` | p1-plant-catch.txt, p1-plant-end.txt |
| P2 horn: base / GREEN | cannot load / `# pass 7 # fail 0` | p2-red-base.txt, p2-green.txt |
| P2 plants: shake-off off / catch refusal off | `# pass 5 # fail 2` / `# pass 5 # fail 2` | p2-plant-shake.txt, p2-plant-catch.txt |
| P3 storm: base (its lay refuses the post chime) / GREEN (+ 4-2's gustRow) | `# pass 0 # fail 2` / `# pass 10 # fail 0` | p3-red-base.txt, p3-green.txt |
| P3 plants: wind on the rope creep / no post footing | `# pass 3 # fail 2` / `# pass 0 # fail 5` | p3-plant-wind.txt, p3-plant-post.txt |
| P5 broken: base / GREEN (incl. the model vs the real engine, 24 hops) | cannot load / `# pass 5 # fail 0` | p4-p5-red-base.txt, p5-green.txt |
| P5 plants: calm check off / Easy catch line off / let-go window off | `# pass 4 # fail 1` each | p5-plant-calm.txt, p5-plant-catch.txt, p5-plant-window.txt |
| P4 hung: base / GREEN / plant (no line over it) | cannot load / `# pass 3 # fail 0` / `# pass 2 # fail 1` | p4-p5-red-base.txt, p4-green.txt, p4-plant.txt |
| level check (lineLinks): base / GREEN / plant (call off) | `# pass 0 # fail 1` / `# pass 9 # fail 0` / `# pass 2 # fail 2` | lines-check-red-base.txt, lines-check-green.txt, lines-check-plant.txt |
| the lead's 3:46 PM fixes: RED on 45394bc13 (the new tests on the code before them: lineArt's ground post fails; stormRow cannot load, no CHIME_ARM) | `# pass 5 # fail 1` / `# pass 0 # fail 1` | fix346-red.txt |
| the fixes GREEN on cc98fce66 (lineArt.test.ts + stormRow.test.ts) | `# pass 14 # fail 0` | fix346-green.txt |
| the fixes' plants: no stand on the ledge / drawn whole on ground / the chime's whole frame / no chimed lane / rule A (any chimed lane) | `# pass 0 # fail 1` / `# pass 0 # fail 1` / `# pass 0 # fail 2` / `# pass 0 # fail 1` / `# pass 3 # fail 1` (4-2's toy said the chimes' line) | fix346-plant-ground-lay.txt, -ground-draw.txt, -chime-frame.txt, -dot-line.txt (re-run by hand: the chain's pattern was the old line), -dot-rule-a.txt |
| (5712d6c01, before the shaft seam fix; cc98fce66, before ruling B: the same RED, plants and green) | the same counts | fix346-5712d6c01/, fix346-cc98fce66/ |
| real page on the final head 3d07379e7, the toys the fixes touch (4-70, 4-72; adult Normal upright + kid Easy sideways) | 4/4 `"end":"shrine"`, every run `"lost":[],"hits":0,"rescues":0`, `"pageErrors":0,"consoleErrors":0` | pagebot-fix346.txt |
| P6 bots on the final head 3d07379e7, castBots tiers + first-timers, seeds 1-12, both settings, every toy | `linesBots seeds 1-12: 540/540 PASS` | bots-44-fix346.txt (45394bc13: the same, bots-44.txt) |
| real page on 45394bc13 (pagebot44: the first-timer bot on the REAL page, fresh save, adult Normal upright + kid Easy sideways, each toy) | 10/10 `"end":"shrine"`, every run `"lost":[],"hits":0,"rescues":0`, `"pageErrors":0,"consoleErrors":0` | pagebot.txt |
| stills on 45394bc13, 390x844 and 844x390, every toy both settings, looked at | 52 shots, every `EXIT ... 0` | stills-art/, stills-art.txt |
| P6 plant (linePlan off), seeds 1-4 | `linesBots seeds 1-4: 138/180 PASS` (4-70, 4-71, 4-72, 4-73 fail) | bots-44-plant.txt |
| route option A: route diff on 2-2, 1-6, 3-4, 8-2, both settings | `route diff: EMPTY (8/8 routes identical)` | route-diff.txt |
| drawcheck on every toy, both ways, on the final head 3d07379e7 (PASS 262 s on 45394bc13; it FAILED at 87216ca45, kept) | `PASS (278 s)` | drawcheck.txt (drawcheck-87216ca45-FAIL.txt) |
| lock on the final head 3d07379e7 vs the base record (3264 builds, 102 stages; 45394bc13 the same) | `lock: 102/102 stages unchanged` (its "gen2 gained verdicts and drops" line is the base's own, R-165.61, the same on 45394bc13) | lock-head.txt |
| touched on the final head 3d07379e7, base ae51d398c, 473 files | `# tests 3798 # pass 3790 # fail 4 # todo 4` | touched.txt |
| its 4 fails are INHERITED, the same 4 on the base (validate.test.ts: route down onto ground / jump down past ground / a fall deeper than a fall zone / rotten wood); the lead named and accepted them, 4:12 PM | base `# pass 39 # fail 4`, head the same | validate-base.txt, validate-head.txt (45394bc13's touched: the same 4, touched-45394bc13.txt) |
| generalitycheck | `PASS` (26 literals, 26 known) | (run at every commit) |
| tsc | 0 errors | (run at every commit) |

## Polish check (I looked at every still)
- Before the paintings (stills/): World 2's rope and posts stood in, and the world's backdrop rocks read as ground under the lines.
- With the paintings (stills-art/): the storm sky, the painted rope and the posts read as "over the white" at last.
- The posts' feet now sink into the mist (MIST_SINK 95, measured on the band's picture): stills-art/4-70-*-lineA-sideways.jpg.
- ROUGH, named: a thin pale spray shows where a post's foot meets the band's top (the band's own clear-to-cloud edge), most visible
  upright (4-71-*-warnA-upright.jpg).
- ROUGH, named (option A's trade): the posts beside the hung deck stand in clear air, since the band stays under the deck
  (4-74-*-deck-*.jpg); the deck itself reads clear.
- FIXED (the lead's 3:46 PM (2)): the teach line's posts on grass stand on the grass, no puff (stills-fix346/4-70-*-teach-*.jpg,
  4-70-*-start-*.jpg, Normal and Easy, both ways). My first cut tiled the shaft and showed a seam at each repeat (5712d6c01's still);
  one stretched piece under the iron band at cc98fce66 has none.
- FIXED (3): the chime hangs from its post's top on its own crossbar, no upright (stills-fix346/4-72-*-chime-*.jpg). Named: in the
  Normal sideways frame the swinging line's knot happens to cross the arm (the moment, not the layout).
- FIXED (4): Dot says "When the chimes ring, a gust is coming. Hold tight!" on the storm toy (4-72-*-chime-*.jpg).
- ROUGH, named: the frayed end is small and sits behind his paw while he hangs at it (4-73 broken).
- KEPT (the lead, 3:46 PM): upright, the storm sky's far cliff tops low in the frame read as a horizon under the storm; no re-blend.
- The stills tool pins him 70 px under a rope (HANG_DROP is 86): he hangs a little high in the stills, not in play.

## Found, not mine
- Gusts keep their own period (6.4 s); on Easy that all but locks to two swings of the bar (2 x 3.3 s): a forward swing may not meet a
  full gust for many cycles. The storm toy sets its offset; a level with swings in a gust needs the same care.
- The toys play on 4-1's config, a climb: a "further" flag is a higher one, so a deck under the spawn's floor needs flagsMet.

## Lessons applied (reference/LESSONS.md)
- Show first / the still review is pass/fail (LESSONS 51, 84): every fix judged on its stills before it was called done; the tiled
  shaft's seam was caught on my own zoomed still (5712d6c01) and fixed before the lead saw it.
- A still is labelled by what the game built (85): each still's file names the setting and orientation the shooter printed back.
- Every gate on the final head: a code change after a run made every run stale; each was stopped by its PID and re-run on the new head
  (45394bc13 -> 5712d6c01 -> cc98fce66 -> 3d07379e7), the stale logs kept under their own hash.

## Learned
- A rule written for one stage's words ("lane has chimes") reaches every stage that shares the piece: scan the shipped stages for who
  else matches BEFORE building (logs/chimed-stages.txt found five shipped stages), and pin the stages that must not change with a test.
- A plant written as a text match goes stale when the line it targets changes: the dot-line plant "did not apply" after ruling B; a
  plant script must fail loudly (it did: DID NOT APPLY), never pass silently.
- Cutting a painting (the chime's arm, the post's foot) needs the painting's own rows measured first (the puff from row 300/312, the
  iron band to 218, the upright to x 56): guesses show as seams.
- A line over the white has no ledge, so every rope rule that reads "where he last stood" (ownJump, the walk-off) is wrong there; look
  for those first when a hold has nothing under it.
- Fly the check against the real engine before trusting it: lineReach agreed with the engine on 24 of 24 hops, and that is what let the
  broken line's numbers be set by the model.
