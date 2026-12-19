# ENG-49B: 4-9's turning spire, pieces 2-8 (t-eng-49b)

Base: t-eng-49a dbe46e167 + release-0.10.15 60e9d8e5a, merged at 7e7e2d3b8 (step 1). Started 11:46 AM ET 12-19 (clock, pasted).
Everything below is CHECKED by me (my runs; the log named) unless it says REPORTED. Times and hashes are pasted, never typed (my two typed
stamps of 12-19, "1:05 PM" and "12:50 PM", were wrong and were corrected to the lead).

## FIRST: where it stands, and the exact next step
Pieces 2, 7, 4, 3, 5, 6 (the plan's order) and the bots inside each are built, each with its toy, test, plant and stills; the lead's
send-backs of 12:58 and 1:09 PM are done (smooth rims, the gust lane, the stone crumble words, the far face's light and falls, her ledge
painted). **PENDING at the time of writing (see the bottom table): the drawcheck on the five spire toys, the lock, the full test list on
the final head.** Their counts lines are added below when they end; if this session stops first, run them as written there.

## Step 1: the merge (7e7e2d3b8)
33 files conflicted (merge base e0b7ba89a). Every hunk read both sides (zdiff3); in each, release-0.10.15 holds the later form of the same
lead-line work, so each hunk took release's side and lines either side merged cleanly were kept. threadFixtureStage.ts: release's toys and
hooks plus the spire toy. Result CHECKED: in src/ and tools/ the head differed from 60e9d8e5a only by ENG-49A's spire files. Named: my
first pass used `checkout --theirs` (whole files) and dropped cleanly merged lines; caught before commit, redone hunk by hunk.

## What changed (file:line on 9db2424c3)
- **Piece 2, a miss lands on the ring below**: src/game/spire/ringCatch.ts (ringEdges :32, flyOff :55, ringCatchFaults :85): every ring
  edge above the foot, one turn, flown in the real engine on the InputEngine, a drop and a full-speed run-off. Toy 4-97
  direct/spireCatchHarness.ts. direct/lay.ts:595 a spire is laid by the LAYOUT (DirectLayout.spire) and carried to the stage (ENG-49A's
  toy-only hook removed). tools/inspect/route.ts:304 and :685 on a spire stage the route's links down land where the fall lands and leave
  by a ledge end (the lead approved, guarded by stage.spire). spire.ts:97 joinLedges (a ring all round is one floor).
- **Piece 7, one World 4 move per ring on the turning wall**: src/game/spire/spireCtx.ts (the PROJECTING CONTEXT: the game's own draw code
  drawn round, each call at its own world point; no adapter per kind, no draw call added). engine.ts:9776 renderSpire draws World 4's
  pieces, the stage pieces, the climbing vines, the zones' bases and effects (:9837), the ropes, the flags, the pickups (:9742
  drawCollectibles, extracted from render) and the doors through it. spire/spireKinds.ts + levelCheck.ts:649: the level check refuses a
  kind laid on a spire with no round draw. spireArt.ts: crumbling ledges shake and darken, broken ones are not drawn. route.ts:461 on a
  spire a presumed hop is never higher than the double jump. Toy 4-75 direct/spireMovesHarness.ts.
- **Piece 4, the glide ledge**: the gap 380 both settings on toy 4-75's ring 4 (spireMovesHarness.ts MOVES_ROW.glide, glideGap).
- **Piece 3, doors to the far face**: spire/spireDoor.ts (doorAt :26, doorFrame :33, spireDoorFaults :48); engine.ts:2183 and :9713
  stepSpireDoor (Up in a mouth: the vine rule; held while inside; the camera eases mouth to mouth, :8038), the mouths drawn round
  (spire/spireDoorArt.ts, src/assets/w4-49/door-open.webp, door-dead.webp); lay.ts:598 doors laid as level-check links; route.ts:666 a
  'door' move; firsttimer.ts:375 DOOR_SKILL, :3927 doorPlan. Toy 4-98 direct/spireDoorHarness.ts.
- **Piece 5, the look down**: pieces/lookDownPiece.ts (LOOK :18, stepLook :24), rows Beat.looks (lay.ts:719). Toy 4-76.
- **Piece 6, her door**: SpireSpec.exitDoor (her mouth drawn at the exit); the feather's row on her ledge; types.ts LevelConfig.straightOn +
  components/screenFlow.ts:84 straightOnTo + App.tsx:996: a stage that ends at the next one's door goes straight on into it, its own story
  first (4-10's intro: her line said there, once). NOT set on 4-9's config (the level line's). Toy 4-76 direct/spireTopHarness.ts.
- **Send-backs**: spireArt.ts:220 shearStamp, every ledge and rock slice sheared to the curve; :232 rimLine; ten shades. The crumble tip
  by look: spireArt.ts LEDGE_LOOK names 'lesson.crumble.stone' "Cracked ledges fall. Keep moving!" (dotLinesData.ts row), lessons.ts
  setLessonLookTip, engine.ts:1474 (and the help rung's words). **(6) the far face**: spire.ts:109 farness, SpireSpec.far; engine.ts:9782
  falls behind the spire (w4FallsArt drawFallBodies) and FAR_LIGHT's wash. **(7) her ledge**: spireArt.ts:366 drawHerLedge, her-ledge.webp
  sliced round the spire.
- **Where the HELD paintings plug in**: the spire's stone is spireArt.ts:76 bakeRing (code-baked stand-in): the painted spire-wall strip
  replaces it as the baked `rock` (same size: C x one ring at 2x, tiled ring over ring). The crown-band (the broken top) is drawn as one
  more sliced band at the rock's top (s.top), the way drawHerLedge slices a painting.

## The proof (counts lines copied from the logs; logs in reference/qa-reports/ENG-49B/logs/)
| Item | Result | Log |
|---|---|---|
| tsc | clean on every commit | (run each time) |
| generality check | `103 engine files ..., 26 literals, 26 known PASS` | - |
| P2 ring catch | `normal: 4 edges, 8 flights, every one caught`; easy the same; PLANT one ring-1 piece out: `4 faults, e.g. "the right end at x 4621 (ring 2, y 660), a drop: landed at y 1200, past the ring below (y 930)"`; kid N/E `exit at 11.5 s, 2 falls off a ring, each onto the ring below`, no rescue; `# pass 6 # fail 0` | p2-green.txt |
| P2 bots, leaf bots | in t-eng-49b only the kid (a leaf bot steps off a 270 drop with a coyote jump back: firsttimer overDeep). On a SCRATCH merge of ENG-BOTLEAF 35b20f5bd (and 0b807fe15): `# pass 9 # fail 0`, all bots 2 ring drops each, no rescue | botleaf-35b20f5bd-scratch-catch.txt |
| P7 moves | projecting-context math; level check + kinds both settings; PLANT moving platform + snake -> 2 named errors; 9/9 bot runs climb 4-75 making every move, no rescue (`kid normal: the exit at 48.6 s; every move made (5 climbs)` ... `expert normal: the exit at 31.4 s`); words: stone "Cracked ledges fall. Keep moving!", 1-5 "Shaky branches drop...", PLANT (engine line out) red | p7-bots-green.txt, p47-green.txt |
| P4 glide | `normal: gap 380 px; 35 jumps, none across ...; the leaf across from 0/5, double + leaf 5/5`; `easy: gap 380 px; 35 jumps, none across ...; the leaf across from 2/5, double + leaf 5/5`; PLANT 60 px nearer `9 of 35 jumps cross` | p4-green.txt |
| P3 doors | `# pass 16 # fail 0` (through both settings; dead end back; a flick is a jump; kit check; PLANT far mouth 200 short -> `the door at x 1825 (floor 1230) comes out at x 2128, not half a turn round (503 px) | ...stands on no floor`; 9/9 bots through, no rescue; PLANT DOOR_SKILL off -> kid rescued) + farness numbers | p3-green.txt |
| P5/P6 top | `# pass 19 # fail 0` (look begins 0.6 s, holds 2.5 s, line once, a move ends it; PLANT hold 0 -> `framed 0.03 s`; her door the exit, the feather before it; 9/9 bots to her door; straightOnTo) | p56-green.txt |
| RED on base | every new test file on 7e7e2d3b8: `ERR_MODULE_NOT_FOUND` (spireCatchHarness, spireMovesHarness/spireCtx, spireDoor, lookDownPiece) | (in the commit messages) |
| route.ts touches no shipped stage | findRoute on every stage of the game, both settings, seed 1, base 7e7e2d3b8 vs head: **ALL 204 IDENTICAL** | route-base-all.txt, route-head-all.txt |
| frame time, merge | same toy 4-96, dbe46e167 vs 7e7e2d3b8: upright p95 36.6 vs 34.2, sideways 24.4 vs 23.4 (clean rep) | ab-49a-vs-merge.txt |
| frame time, shear (send-back) | 4-96, dbe46e167 vs head, busy box: upright 1.28x / 1.06x / 0.93x / 0.96x; sideways 0.98x / 1.08x / 1.11x / 1.24x | ab-shear-busy.txt, ab-shear-3reps.txt |
| drawcheck upright, the five toys | PENDING (below) | drawcheck-final.txt |
| the lock | PENDING (below) | lock-*.txt |
| full test list, final head | PENDING (below). On d5bc2188e (piece 2): 1,973 ok, 3 not ok, all 3 red on 60e9d8e5a too (INHERITED: artUse nestEmpty, climbTime 4-5, directLevel32); cut at 1 h by my own timeout in darkBots | suite-d5bc2188e.txt, inherited-3reds-on-60e9d8e5a.txt |

## Pictures (stills/, phone size, DPR 2, both shapes)
spireCatch-*-ring{1,2}; spireMoves-*-{steps,vine,gust,frond,glide}; spireDoors-*-{dead,door,far}; spireTop-*-{look,door};
sendback-rims-before-after (the shear, 2x), sendback-rims-*, sendback-gust-*; farface-spireDoors-*-{near,far}; herledge-spireTop-*.
Polish named: the rock and ledges are the code-baked stand-ins (the painted spire-wall/crown are held); the step slabs' moss is blocky
stand-in texture; the toy's buttresses draw as ledge stubs; the stage's exit shrine stands over her door's mouth; under the foot is the flat
cut over mist; he does not look up after the look down (both carried to the lead's 4-9 art job).

## Not done, named
- The leaf bots' purposeful ring drop waits for ENG-BOTLEAF to land (then the test's bot loop opens to every bot).
- The twice-died crumble line (dotGuideWatch 'help.twice.crumble') still says "Shaky branches..." on the spire (Dot's queue's file).
- Crumbling steps are not slower on Easy (no per-setting hold on a Floor row).
- straightOn is not set on 4-9's config (the level line's, the lead's ruling).
- The level check's model cannot see a block between two floors (the door toy's buttresses): it cannot show a walk round barred; the bot
  plant does.

## Found, not mine
- 3 reds inherited from 60e9d8e5a (above).
- firsttimer.ts overDeep (LEAF_DEEP 180): a leaf bot's Jump on stepping off a deep drop is a coyote jump back (ENG-BOTLEAF's fix covers it).
- This container: frameprof's first 5.6 s shows 67-154 ms gaps on ENG-49A's own head too (the lead: the 60 ms item is judged on a phone).

## Learned
- A spire's round draw is a CONTEXT, not adapters: hand the game's own draw code a wrapper that sets the transform at each call's point.
- Read the message queue at every checkpoint; and never add an assertion after the green run it is reported from.

## Hours and cost
11:46 AM ET to (end, below). get_session shows no cost figure.
