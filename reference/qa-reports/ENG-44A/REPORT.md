# ENG-44A: 4-4 "Both Hands"'s pieces. Branch t-eng-44a, base ae51d398c (World 4's shared base)

**NEXT STEP (if I stop):** see the bottom line of this page; the bar's state is in the proof table.

**State, plainly:** all five pieces are built, each on its toy row (4-70 .. 4-74), each with a test RED on the base and GREEN after, and a
plant that bites. The level check flies the lines (the lead's ruling 1). The bots cross every toy (P6). **NOT READY until the lead's
paintings land:** every line, post, peg, pulley, hanger and the deck are drawn by CODE STAND-INS (World 2's rope and posts; a brown
stroke for the hangers); the storm sky and lightning do not exist yet. Dot's look-up: her atlas 'gasp' frame tilted up, KEPT (the lead, 1:43 PM, from
4-71-normal-warnA-upright.jpg). **Route option A** (route.ts lineChains) is its own commit, awaiting the lead's ruling.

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
| P6 bots, castBots tiers + first-timers, seeds 1-12, both settings, every toy | `linesBots seeds 1-12: 540/540 PASS` | bots-44.txt |
| P6 plant (linePlan off), seeds 1-4 | `linesBots seeds 1-4: 138/180 PASS` (4-70, 4-71, 4-72, 4-73 fail) | bots-44-plant.txt |
| route option A: route diff on 2-2, 1-6, 3-4, 8-2, both settings | `route diff: EMPTY (8/8 routes identical)` | route-diff.txt |
| generalitycheck | `PASS` (26 literals, 26 known) | (run at every commit) |
| tsc | 0 errors | (run at every commit) |

## Polish check (I looked at every still)
- Every toy: the lines, posts and hangers are CODE STAND-INS. NOT READY.
- The backdrop's painted rocks read as ground under the lines ("over the white" does not read yet): the storm sky and posts that fade
  into the mist are what makes it read. The level's mist band can also sit higher than the toys' (820).
- 4-72: the chime's own frame stands on the soldiers' post (a post on a post).
- 4-72: Dot's existing gust line "Gusts blow on a beat. Watch the leaves." does not fit chimes (the words are the lead's).
- The stills tool pins him 70 px under a rope (HANG_DROP is 86): he hangs a little high in the stills, not in play.

## Found, not mine
- Gusts keep their own period (6.4 s); on Easy that all but locks to two swings of the bar (2 x 3.3 s): a forward swing may not meet a
  full gust for many cycles. The storm toy sets its offset; a level with swings in a gust needs the same care.
- The toys play on 4-1's config, a climb: a "further" flag is a higher one, so a deck under the spawn's floor needs flagsMet.

## Learned
- A line over the white has no ledge, so every rope rule that reads "where he last stood" (ownJump, the walk-off) is wrong there; look
  for those first when a hold has nothing under it.
- Fly the check against the real engine before trusting it: lineReach agreed with the engine on 24 of 24 hops, and that is what let the
  broken line's numbers be set by the model.
