# ENG-44A: 4-4 "Both Hands" pieces. STEP 1, THE PLAN (no code). Base ae51d398c, branch t-eng-44a (was free; HEAD checked = base)

Every "exists" below is CHECKED by me in the code on ae51d398c (file:line). Nothing is built yet.

## What the engine already gives 4-4 (reuse as is)
- **Hanging line he swings on = today's self-swing liana.** engine.ts:2777-2803: the catch is automatic (airborne near it, moving or
  steering); engine.ts:2877 / 2882: one tap lets go (down+jump drops). Direct levels lay them now: lay.ts:174 Beat.lianas -> barRows.ts:46
  lianaVine, on the stage bar (barRows.ts:65: a liana needs the layout's `tempo`, as 3-8's do). 1-6 and 3-8 prove the chain.
- **Taut line he hangs and shimmies on = today's Rope.** rope.ts (ROPE_SPEED 120, HANG_DROP 86); engine.ts:6205 updateRope: hang, creep,
  clamp at the ends (hanging still is a rest, forever), jump off (engine.ts:6285: vx 230, vy -0.82 jumpV), drop. Direct levels lay one as
  a Root (lay.ts:93 Root, lay.ts:422). Drawn by ropeArt.ts:162 (looks 'vine', 'root', unset = World 2's rope between posts).
- **Wind leaves him alone while he holds.** windPush is added only in the plain ground/air branch (engine.ts:3088); the rope branch
  (engine.ts:2584) and the swing branch (engine.ts:2806) never read windV. So "hold still on a line through a gust is safe" and "wind
  pushes only in the air" are TODAY'S engine. A let-go flies in the plain branch, so the gust behind carries him (+120 px/s, lay.ts:1014
  GUST.force).
- **Gusts and chimes:** lay.ts:269 Beat.gusts -> zone (lay.ts:464; its band reaches 560 px over its floor, so it covers lines high over
  the white), chimes w4Kit.ts chimeLean, w4Play.ts:417. **Horn sound:** audio.ts:291 playHorn (4-1's far horn, pieces/hornPiece.ts, one
  shot, no hazard). **Flags, hearts, Dot at a flag:** lay.ts Beat.flags/hearts as every level.
- NOT reused: the old protoStage 4-4 "Crosswind" (w4Stage44.test.ts, w4Kit.ts knots): that is the generator being replaced. The knot
  pulley room (4-80) is a Dot-unties-a-knot puzzle, not a line to ride.

## The pieces
**P1 THE SOLDIERS' LINES (taut + hanging).** New: Beat.lines `{x0, x1, y, ends?: 'post'|'peg'|..., broken?: 'left'|'right'}` -> a Rope with
look 'line' (types.ts:530 gets 'line'), required, no glow-caps; Beat.swings -> a liana with a 'line' look (hung from a pulley on a taut
line above), on the bar like Beat.lianas. Drawn by a new pieces/linePiece.ts (posts, pegs, pulleys, the rope tiles).
ONE ENGINE GAP FOUND: a line is caught FALLING only with Up held or from its own ledge (engine.ts:6230-6231 `ownJump` reads where he
last STOOD, `ropeFrom`). Over the white he never stands, so a hop from line A's end falls past line B unless the thumb is on Up. Fix: a
line jumped for from another line (where he last HUNG, within ROPE_FROM) is caught falling too, the same rule as ownJump.
- RED on base: linesRow.test.ts, the real engine on the toy laid with today's roots at the same places: hop from line A's end, no Up:
  he falls past line B (Normal and Easy). GREEN after. Plant: drop the "last hung" read -> RED.
- Toy: ground start, a short taut line over ground (the teach), then three lines over the white (taut, swing, taut), a ledge.
- Bot skill: shimmy to the end and hop to the next line; swing and let go onto a line (bots already let go of a liana on the forward
  swing; line-to-line over the white is new and checked on the toy first).

**P2 THE HORN (new).** Beat.winches `{line, period, warn, jerk, offset}` (a horn clock on a named line; Easy warn x2, as the mix says),
pieces/winchPiece.ts. Warn: playHorn (audio.ts:291) and Dot looks up (DotLight; she has no look-up frame: art list). Jerk: that line jerks
and sags (drawn offset); if he hangs on it he is shaken off (as engine.ts:6174 letGoOfLiana does for a swing; a new host hook for a rope)
and a catch on it is refused while it jerks. His own line never jerks. A lay check (winchFaults): a rest line before it, a warn >= 1 s,
a quiet spell, the clock a whole number of bars where the level has a tempo.
- RED on base: hornLine.test.ts, real engine: on line B during the jerk he is shaken off; hanging still on line A through three horns he
  never lets go; playHorn fires at every warn; Easy's warn is twice Normal's. Plant: shake disabled -> RED.
- Toy: line A (the rest) then line B on a winch, a ledge past it. Bot skill: on his line, if the next line is warning or jerking, or
  would jerk before he is across, hold still; go when it settles.

**P3 THE STORM ON LINES (mostly today's engine).** Missing pieces: (a) a chime on a soldiers' post over the white: gustFaults
(lay.ts:1028) refuses a chime on no floor; it gets "on a floor OR on a line's post". (b) Wind in the let-go checks: protoCheck.ts:91
catchWindow already flies a liana-to-liana let-go with wind, but only for the old generator; the direct lay check and the bots have none
(P5, P6). (c) The storm sky (art). Dot landing on each chime post a beat before its gust is in the mix but NOT in my brief: I leave it out
unless you add it (it would be a small piece on dotGuidePerch).
- Test: stormLine.test.ts on the storm toy: hanging on a line through a whole gust his x moves 0; a swing's trace through a gust equals
  the calm one; a let-go with the gust behind lands further than calm, into it shorter (real flight, both settings). This is GREEN on
  base (a guard of today's rule); the chime-on-a-post part is RED on base. Plant: add windV to the rope branch -> RED.
- Toy: a chime on a post, a gust lane over a taut line and a swing, a ledge each way. Bot skill: read the chimes for a let-go (P5).

**P4 THE HUNG PLATFORM.** Reuse a thin floor (lay.ts:90 Floor.thin) with flags/hearts as they are; new: Floor style 'hung' with its line
top (`hang` y): two ropes up to a pulley on a line over it, drawn by linePiece. hungFaults: a line over it.
- RED on base: the style does not exist (the lay test fails); plant: no line over it -> hungFaults RED. Mostly art.
- Toy: lines into a hung platform (flag, heart), a line on out. Dot beside him at the flag: confirm in dotGuidePerch on GO.

**P5 THE BROKEN LINE.** A line with `broken` (a frayed end, no post). brokenFaults in lay.ts, flown by the engine's own step: from the
broken end the hop (or a swing's let-go) reaches the next catch ONLY with the gust behind (the gust's force, and its active spell long
enough for the flight), never in the calm, on Normal; on Easy the gap is shorter AND a catch line hangs under every long gap.
- RED on base: no such check; plant a broken gap the calm hop makes -> the fault fires; plant an Easy long gap with no catch line ->
  the fault fires. Real flights both settings.
- Toy: a broken line, the gap, the next line; Easy shorter with its catch line. Bot skill: at a broken end, hold until the chimes say the
  gust is on with time left for the flight, then go.

**P6 THE BOTS.** firsttimer.ts skills, read only on a stage with lines / winches / broken ends (so nothing else can move): line-to-line
hop, swing let-go onto a line, wait out a horn, read the chimes for a let-go. Proven by castBots on every toy, every bot, seeds 1-12, both
settings, and the page bot on each toy.

## Toys
Five rows (P1 lines, P2 horn, P3 storm, P4 hung platform, P5 broken line), in threadFixtureStage.ts TOYS. 4-80..4-89 are taken on
the base; I propose 4-70..4-74 unless you give other ids (ENG-43A may hold some).

## Risks / things that need YOUR ruling
1. **The validators are ENG-ROUTE's.** validateStage (levelCheck.ts) flies ropes over ledges and lianas, not lines over the white, nor
   wind. 4-2/3-8 used stand-in bridges in tests for chains. My lay checks (lineFaults, brokenFaults) prove each catch with the engine's
   own step; the level's reach check accepting lines over the white is a validator change: yours to give to ENG-ROUTE or to me.
2. **The bots' route over the white** (tools/inspect/route.ts, ENG-ROUTE): route points on a rope are 'rope' points between ledges. A
   chain of lines with no ledge may need route.ts. I try without first; if it needs route.ts I STOP and tell you.
3. **ENG-WIND owns realPlay.ts jumpHold/liftHold and firsttimer pad().** "Read the chimes" is wind but not the leaf; I keep it in its own
   function and touch neither. If ENG-WIND is changing how bots read gusts, we should agree who owns the chime read.
4. **Clocks:** lianas are on the bar; gusts have their own period (4-2). I propose the horn clock is held to the bar (whole bars) and
   the gust stays on its own period as 4-2 laid it. Say if you want gusts on the bar too.
5. **Camera (ENG-CAM39):** hanging high over the white with nothing under him; I expect today's framing to hold; if not, STOP and tell you.
6. **Budget:** five pieces + four bot skills + five toys + stills in 3 h is tight. Order if time runs out: P1, P2, P3 (guard), P5, P4
   (mostly art), and the bots per piece as each lands. I will say plainly what is not done.
7. **Falling into the white** is a lost life and a respawn at the flag (as an open pit); the mist band (lay.ts:245, 4-1's) draws the white.

## ART LIST (sizes in world px; Pokey stands 89 px)
| # | piece | drawn size (world) | vs Pokey | paint at (2x) | notes |
|---|---|---|---|---|---|
| 1 | taut line rope tile (twisted hemp, seamless across) | 10 px thick, tiles | 0.11 | 512 x 32 | drawn along the sag |
| 2 | soldiers' line post (timber, iron cleat, the line wrapped) | 34 x 200 | 2.2 tall | 68 x 400 | foot fades into the mist |
| 3 | iron peg with a ring, driven in rock | 28 x 28 | 0.3 | 64 x 64 | a line's end on a cliff face |
| 4 | pulley block (wood, a wheel riding the line) | 44 x 60 | 0.67 | 96 x 128 | top of every hanging line and the hung platform |
| 5 | hanging line rope tile (vertical) + its knotted hand-loop | 10 wide; loop 30 x 40 | loop 0.45 | 32 x 512; 64 x 80 | the loop is where he holds |
| 6 | the broken line's frayed end | 60 x 36 | 0.4 | 128 x 80 | unravelling, hangs a little |
| 7 | the hung platform deck (planks lashed with rope) | 240 x 30 | 2.7 wide | 480 x 64 | its hangers use tile 5 |
| 8 | storm sky over the mist cascades | backdrop | full screen | 2048 x 1152 | dark slate clouds, World 4's palette |
| 9 | lightning bolts (3 shapes) | about 180 x 700 | 8 tall | 256 x 1024 each | far back, a brief flash; checked by drawcheck |
| 10 | Dot looking up (one frame) | her atlas frame size | | as her atlas | the horn's sideways cue |
| - | chimes | exist (chimeArt.ts) | | none | hung on post #2 |
Optional, I would skip: the soldiers' winch on the far cliff (120 x 160, 1.8 Pokey); the horn and the line's jerk carry the cue.
Until a painting lands a piece is NOT ready; no stand-in ships.
