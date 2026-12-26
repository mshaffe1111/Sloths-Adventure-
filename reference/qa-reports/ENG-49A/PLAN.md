# ENG-49A plan: 4-9's turning spire (plan only, no code)

Base 5008aae64 (checked: `git rev-parse HEAD` = 5008aae6453e). Branch t-eng-49a (was free on origin). Started 7:53 PM, written by 8:05 PM ET 12-15.
CHECKED = I opened the line myself. REPORTED = my read-only code survey (three Explore helpers in this session) gave the line; I have
not opened it yet. Everything below is a proposal for the lead to rule on; nothing is built.

## The one big choice: how the round spire maps to the flat game

**Proposal: the game stays flat; only the draw is round.** The stage is one long flat strip. The spire's rings are written once in
"turn space" (0 to C, C = 2 pi R, the spire's circumference in world px) and the kit lays k copies of every ring side by side, so the
strip repeats every C px. Collision, physics, flags, checkpoints, respawn, crumble timers, wind zones, bots, the page bot, the
level check and every engine test see an ordinary flat stage. Nothing in the engine wraps.

- **The camera** is locked to Pokey on x (camera centre = his x, every frame), so walking turns the spire and he stays at the front
  centre. y follows as today. The lock lives in engine.ts updateCamera (7508, REPORTED) as a spire branch, not in cameraFollow.ts
  (ENG-47A's).
- **The draw is a projection.** A piece at flat x sits at angle a = (x - camX)/R. Its screen x = centre + (R + depth) sin a; its width
  shrinks by cos a; y is unchanged (a straight side view, no tilt in the first proof). Only the front half is drawn (cos a > 0), plus
  the outer lip of pieces that stick out past the edge (drawn before the rock, so the rock hides their inner part: the Tower Toppler
  look). Draw order: far side pieces, the rock, then front pieces by cos a.
- **The rock** is ONE seamless strip, C wide by one ring high, tiled ring over ring: about 32 to 48 vertical slices per frame, each a
  drawImage of a source column (no clips: limits.json allows 19 clips a frame; CHECKED). The round shading is one baked sprite drawn
  once over it (no gradient per frame, PERFORMANCE-RULES §2.3).
- **Pieces** are drawn with their existing draw functions under one transform each (a narrow piece's error at R=160 is under 1 px).
  A piece wider than about 0.6 rad is baked once and drawn as slices. Pokey, Dot on his shoulder, his particles, floating text and the
  glide leaf stay in the normal world pass: at the front centre the projection is the identity, to under 2 px.
- **The seam:** none in the game's logic (x never jumps). In the art, the rock strip's u = x mod C, so the strip's two ends must meet
  (one seamless painted strip). The strip's own outer ends (turn 0 and turn k) are never reached: a kit check proves every ring has a
  blocker (the falls on the far face, a buttress) or k leaves a spare turn past the reachable span.
- **Copies and moving parts:** a crumble or a frond and its copy one turn round are two objects. A "twin" id makes copies share state
  (a frond grown on one turn is grown on every turn). Crumbles regrow anyway (regrow.ts mayRegrow, REPORTED).
- Why not a true wrap (x mod C in the engine)? It touches every x in an 11,383-line engine (CHECKED `wc -l`), the camera, every bot
  plan and every x-range piece; a missed one is a one-frame jump. The copies give the same picture, are periodic by construction, and
  leave the flat engine and its gates untouched. **The lead rules: flat strip with copies (my pick) or a true wrap.**

**What it does to the rest:** HUD and cards: none (React, screen space; HUD is components/GameHUD.tsx, REPORTED). Dot: on his shoulder
she is drawn as today; her lost-help flights (lostWatch) stay on the front half on a spire stage (clamped), S. Page bot and castBots:
none for walking (flat); new door skill (piece 3). The "is it on screen" tests (engine onScreen, regrow mayRegrow, creature wake) use
the flat camera box; on the spire the visible flat window is wider (pi R vs the view width), so they get the spire's window, S. The
backdrop turns with the spire: one 360-degree panorama panned by the angle (proof: the World 4 layers mirror-tiled; new art only if
the mirror reads).

## The pieces (what exists, what is new, RED test, plant, toy, bot skill, risks, size)

Toy ids (CHECKED: `git grep` finds none of them in src or tools on the base, the lead's branch or any t-eng-4* branch; 4-36 and 4-38, test-only on t-eng-43a-bots, avoided): 4-96 spire, 4-97 ring catch, 4-98
doors, 4-99 glide ledge, 4-75 ring moves, 4-76 look down and her door. Toys load with `?fixture=<key>` (App.tsx:553, REPORTED;
TOYS at threadFixtureStage.ts:257, CHECKED), all `from: '4-1'`.

1. **The turning spire (L).** Exists: nothing round (no spire/cylinder/wrap code, REPORTED); the precedents for a stage that owns its
   draw are 7-4's slide (engine.ts render early return 8591-8595, CHECKED; w7SlideArt.ts draws "one screen column at a time") and
   Dot's flight (8586-8590, CHECKED). New: src/game/spire/ (projection, rock strip slices, piece table by kind, camera lock, the kit's
   ring-to-strip unroll with twins), one hook in render() and one in updateCamera. render() is a lead-owned drawing file
   (PERFORMANCE-RULES §8.3): the hook is one branch like slideRun's, and I propose it for the lead to merge. RED on base: spire.test.ts
   (angle of a piece one turn round = same angle; the strip repeats every C; the toy builds and walking right C px brings back the
   same picture, pixel compare) fails: no module. Plant: a ring copy shifted 10 px, the repeat check goes red. Bot skill: none new
   (flat walk), proven by every bot on 4-96.
   **THE FIRST PROOF (before anything else, 2 h, hard stop 3 h):** 4-96, a bare spire (stand-in rock strip at its planned size, plain
   ledges in 3 rings), walking turns it. Measured in this container's headless Chromium, the real game page, DPR 2 (q0), 412x915 and
   915x412, a 20 s scripted walk round with jumps, engine update+render timed per frame (performance.now around both, as the page bot
   patches update), with CDP CPU throttle 1x and 4x (4x stands in for a low phone), plus frameprof.cjs's CPU profile and gaps, and
   the same run on 4-1 as the control. **Pass line (the lead to confirm):** at 4x, both shapes: update+render p95 <= 12 ms (§1), no
   frame over 50 ms after the first second, mean >= 29.5 fps, the picture stays q0 the whole run; spire p95 <= 1.25x 4-1's p95; and
   drawcheck's limits on the toy (drawImage <= 400 calls and <= 7.5 screens, clips <= 19, gradients/shadow/filter/readbacks 0 from
   the spire). Plus a still of each shape. Fail after one round of §2 fixes = the fallback (two faces and doors, M), reported before
   I build it. Truth note: headless has no phone GPU; these are CPU and call-count numbers, the phone check is the lead's test link.

2. **A miss lands on the ring below (S).** Exists: pit death at `p.y > levelHeight + 120` (engine.ts:3390, CHECKED), softFall and the
   checkpoint respawn (6813, 6963, REPORTED); catch floors are ordinary lower floors (REPORTED). New: a kit check (not a mechanic):
   from every standable edge of every ring, a drop and a full-speed run-off, flown by the real flight sim (InputEngine), land on the
   ring below, never past the spire's foot; Easy and Normal. RED on base: the check does not exist. Plant: delete one ledge of ring 1
   under ring 2's edge, the check goes red with the edge's x. Toy 4-97. Bot: none new; every bot falls off on purpose once and lands.

3. **Doors through to the far face (M).** Exists: no door moves him anywhere (REPORTED: sanctuaryDoor.ts exit gate, puzzle gates open
   in place, fern hollows, 3-7's painted river door); the one real swap is 7-4's slide comeOut, which sets x, y, the checkpoint and the
   camera (engine.ts:9516, CHECKED) with the 0.45 s iris; the camera already treats a big jump as a cut ("door or teleport",
   cameraFollow.ts:130-137, CHECKED). New: a spire door piece: a mouth on a ring; "up" at a door goes in (touch "up" is a jump except
   on a vine, inputEngine.ts:157-160 and :361, CHECKED; the engine sets an at-door flag the way it sets onVine); he steps in, the spire
   turns half round (camera eases C/2 in about 0.6 s while he is inside), he steps out of the far mouth. A dead-end door: in, a shallow
   alcove, Dot's line, he backs out by himself; the bot remembers it. The far face: light by angle (a baked tint over the view that
   fades in as the far face turns in: new, no tint-by-place exists, REPORTED) and wind by data (the existing gust zones, zones.ts:306
   windPush, CHECKED, laid only on the far face's angles). RED: doors.test.ts (enter at a door, come out at x + C/2 on the same ring,
   facing the far face; a dead end returns him where he went in). Plant: an exit mouth missing, the kit check names the door. Toy
   4-98. Bot skill: DOOR_SKILL in firsttimer.ts beside STILL_SKILL (350-356, REPORTED), with its flag-off-must-fail test; I do not
   touch the vine rules (ENG-44B/C). Risk: a jump needed near a door read as "go in": kit rule, no required take-off inside a mouth.

4. **A ledge that comes round only under a short glide (S).** Exists: glide.ts GLIDE (maxTime 1.35 s), the skill (skills.ts:41,
   CHECKED), reachGlide (physics.ts:479, REPORTED); the bot glides once it has learned it (firsttimer 4202, REPORTED). New: nothing in
   physics (flat). The kit lays the ledge past jump reach and inside a short glide's, proven by a real flight on Easy and Normal. RED:
   glideLedge.test.ts (no single or double jump lands, a glide does) fails: no toy. Plant: the ledge 40 px closer, "a jump lands" goes
   red. Toy 4-99. Bot: existing glide, proven by every bot.

5. **The look down near the top (S-M).** Exists: "Look at the up!" (storyStage.ts:21, the 4-1 act card, CHECKED; ruling 7 lets it
   play twice); a piece can ask the camera to frame a box (PieceHost.focus/frame, engine.ts:883-888, CHECKED); the glowworm look-up
   (glowSky.ts:178, CHECKED) is the nearest camera beat; the white far below is 4-7's drawAbyss (engine.ts:8623-8627, CHECKED). New: a
   look-down piece: he stands at its spot, the camera eases down to frame the gorge, the falls and the white, Dot's line through the
   existing says/StageHint path (I do not touch dotGuide.ts's queue), then he looks up and the camera comes back. Pokey has a look-up
   pose only in story scenes (heroStory 'look_up', REPORTED): in play, reuse the idle 'look-around' clip, or a new pose (art list).
   RED: lookDown.test.ts (the beat frames the foot, lasts about 2.5 s, any input ends it) fails. Toy 4-76.

6. **Her door (S).** Exists: the drifting feather (pieces/featherPiece.ts:17-92, CHECKED step at :55; only in toy 4-84) and the old
   4-9's omen feather (w4Play.ts:53, CHECKED); her line "Nothing climbs my cliffs..." opens 4-10's boss intro (storyBosses.ts:83,
   CHECKED), played when 4-10 starts (screenFlow.ts:75 'boss_intro', CHECKED). sovereignFight.ts is numbers and pure functions, and
   lairSovereign.ts is drawing only (REPORTED); the fight starts with the stage load and its entrance (engine.ts:1331, 4506, REPORTED).
   Clearing 4-9 goes to the victory screen today: the only stage-9 chain is WORLD_GATE, world 10 only (App.tsx:996, storyWorlds.ts:470,
   CHECKED). New: the feather drifts down at her door (reused), and clearing 4-9 goes straight into 4-10's intro, so her line is said
   once, at her door (rule 3: no line twice). A data field on the level config, read by screenFlow; no stage id in code. S. Toy 4-76.

7. **One World 4 move per ring, on a turning wall (M in all).** All exist on the base, so my branch needs no merge:
   - vine band: the base's shimmy rope (types.ts:520 Rope, look 'vine', skill skills.ts:28, CHECKED). 4-4's soldiers' line
     (t-eng-44a) is a General's rope with jerk and break; the spire has no soldiers, so I propose the vine rope. Change: a rope round
     the spire is a curve on screen; it is drawn tile by tile, each under its own transform. M.
   - crumbling steps: 'fragile' platforms (types.ts:328, engine.ts:3279-3290 and 3417-3441, REPORTED); the inventory's ledge-whole,
     -cracking, -gone set. Easy slower by row data (crumbleAfter). Works as is; draw adapter S; the regrow "off screen" test gets the
     spire window (above).
   - chimes gust lane: wind zones + chimes (zones.ts:306 CHECKED, w4Play chimes, REPORTED). Works as is (flat); chime and gust strip
     draw adapters S. Easy keeps the gentler base numbers (w4Normal.ts sharpens Normal only, REPORTED).
   - frond that grows while he stands: on the base (patience.ts:23 CHECKED, layPatience lay.ts:1133 REPORTED). Works as is; twin sync
     so a grown frond is grown on every turn; draw adapter S.
   - glide ledge: piece 4.
   RED: ringMoves.test.ts (each move on toy 4-75 placed across the turn, flown and passed by every bot) fails: no toy. Plant per move:
   draw adapter missing for a kind laid on a spire, the kind table check goes red (no piece kind on a spire without a projected draw).

8. **The bots (M, inside each piece).** castBots (tools/inspect/castBots.ts:33, REPORTED) and the page bot (the lead's
   reference/qa-reports/DIRECT-39/trace/pagebot.mjs, which runs firsttimer.ts with realInput, REPORTED) both play the flat engine, so
   walking round needs nothing. New: DOOR_SKILL (go in, back out of a dead end, remember it); the first-timer's "what it can see"
   becomes the spire window on a spire stage. Proven on every toy, every bot (kid, adult, child, middle, expert), Easy and Normal, the
   page bot upright and sideways.

**Easy:** wider ledges and smaller gaps (kit Setting), gentler gusts (base numbers), a flag every ring, crumbles slower, never gone.

## Art list (sizes against Pokey's 89 px; 2x for q0; inventory checked first: src/game/art/inventory/w4.json, REPORTED)

| Piece | World size | Image at 2x | From the inventory? |
|---|---|---|---|
| Spire rock, ONE seamless strip wrapping all round, tiled ring over ring | C x 270 (R=160: 1005 x 270; R=200: 1257 x 270); a ring is 3 Pokeys high | 2010-2514 x 540 | new (HF); proof uses a stand-in at the same size. Maybe a second, wet strip for the far face |
| Ledges to stand on | 120-200 wide, 45 thick (half a Pokey), stick out 35 | to 400 x 90 | reuse w4-props ledgeA 115x74, ledgeB 156x76 if they read as wrapping round; else new (3 lengths) |
| Crumbling steps | 120-160 wide | to 460 x 165 | reuse w4-new ledge-whole / -cracking / -gone (460x165, not in the build yet) |
| Door mouths: open (tunnel), dead end (alcove with a rock fall) | 80 wide x 125 high (1.4 Pokeys) | 160 x 250 each | new (HF); inventory has only w4-43 great-closed 252x356 (scale 2.0, too big) and the fern doors |
| Her ledge at the top, and the spire's crown | 450 x 130 (5 x 1.5 Pokeys); crown 2R+ wide | 900 x 260 | new (HF); nestPillar 128x348 as dressing |
| The mist far below, the spire's foot | screen-wide band | as is | reuse w4-41 mist-band 1321x384, falls mist1/2, 4-7's drawAbyss |
| The far face's falls pouring past | 168-355 x 598 columns | as is | reuse falls fallNarrow/Medium/Wide, plume, lip, splash |
| 360-degree gorge backdrop (turns with the spire) | panorama | to 4096 wide | proof: World 4 layers mirror-tiled; new only if the mirror reads |
| Pokey looking up (in play) | his 89 px | one frame | reuse idle 'look-around', or new (the lead decides) |
| Feather | 64 px | as is | reuse (bossFx 'feather') |

Round shading: baked once from code at load. HF spend is the lead's call; nothing is bought by me before GO.

## Ownership and order

Not touched: dotGuide.ts's queue, the chime tip / StageHint.thing, nets, dive.ts and lifts, the moss slide, rockfall.ts, cameraFollow.ts,
capuchin.ts, the winch-gate, the horn lookout, linePlan, firsttimer's vine rules. Touched and shared: engine.ts (render hook, a
lead-owned drawing file; updateCamera branch; the at-door flag), firsttimer.ts (a new DOOR plan beside STILL_SKILL), App
flow/screenFlow.ts (the 4-9 to 4-10 chain). The old 4-9 "Aerie" (w4Stage49.ts, 776 lines, built by protoStage.ts:39) is replaced
when the new 4-9 level lands; I do not patch it.
Order after GO: the first proof (reports, then waits) -> 2 -> 7 -> 4 -> 3 -> 5 -> 6, each with its toy, test and bots.

## Size and risks

Total: L (the spire) + M (doors) + M (moves) + S x4: about 2 to 3 working days after the proof.
Risks: (1) headless numbers are not phone numbers; (2) sideways shows about 1.5 rings (412 px / 270), so sideways may need a zoom
of about 0.8 (the stills decide); (3) wide code-drawn pieces cannot be sliced without clips, so each kind on the spire needs an
adapter, and a kind with none is refused by a check; (4) engine.ts and firsttimer.ts are shared files: merge-level conflicts with
running lanes are possible and go to the lead; (5) mutable copies need twin sync, or one turn round shows an old state.
