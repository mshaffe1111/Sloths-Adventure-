# ENG-47A: 4-7 "Off the Edge" engine pieces, STEP 1 (the plan only; no code)

Written 7:04 PM ET, 12-15. Base 5008aae64 (checked: `git rev-parse HEAD` = 5008aae6453e9d44f63b6c3920771a517f111a15).
Branch t-eng-47a (checked free on origin). Toy ids 4-95..4-99: free on the base and on t-eng-45a, -46a (holds 4-90..4-94),
-46pace, -44a, -44b, -must, -chime, -shelf (git grep of every `*_TOY = '4-..'`). Everything below is CHECKED by reading the base's
code unless it says REPORTED.

## What the engine has today (the ground truth every piece is built on)
- **No slope physics anywhere.** Every floor is an axis-aligned rectangle (types.ts Platform x/y/width/height). The ground step is
  flat run/brake (engine.ts:2969 "Standard Ground / Aerial Movement", accel/brake at engine.ts:2973-3013, PHYS.maxRun 285 px/s at
  physics.ts:16). The old generator's `slope` chunk is stairs (stageGenerator.ts:1248 chunkSlope: up()/down() steps of 18-26 px).
- **World 7's slide (w7Slide.ts, 7-4) is a different game**: a behind-the-back 3-D chute in metres with lanes (w7Slide.ts:23-60,
  SlideSim). Nothing in it is a side-on surface; reuse = none (its art is behind-the-back, cast.json pokey-slide-back).
- **A per-x floor already exists as a pattern**: fieldPlay.ts:163 `footings(x)` hands the engine thin floors whose y is the DRAWN
  top under x (sagged boughs). The moss surface uses the same pattern for landings from the air.
- **Rocks**: rockfall.ts (4-1) is CLOCK-driven (rockAt(r, t), rockfall.ts:36: every/warn/offset), landing on a fixed `land` y,
  laid as w4.rocks (w4Play.ts:76, stepped at w4Play.ts:282). Nothing sets a rock off by his x. rolling.ts:102 rollAhead (1-8's nut)
  IS set off by his x and sized so the tell is seen >= ROLL.seen s: that is the model to copy.
- **Spray lift**: exists, ENG-42A P3: w4.updrafts boxes (w4Play.ts:85, inUpdraft w4Play.ts:821), the engine lifts an open leaf in
  one (engine.ts:3082-3087 glideLift), drawn by pieces/fallsPiece.ts, laid by direct/lay.ts Beat.sprays, toy 4-86, sprayRow.test.ts.
  It lifts straight up; there is no sideways push.
- **Glide**: glide.ts GLIDE.maxTime 1.35 s (ruling 5), engine.ts:3084 glideStep. Bots: firsttimer.ts LEAF_HOLD (:4202, :4345),
  updraft riding (:8004-8077), the flight judge FlightOthers (:1595) flies the leaf.
- **Camera**: cameraFollow.ts RUN (:180): lead built for PHYS.maxRun (RUN.ahead 340 px, camLag :287 grows with speed, so above
  maxRun he drifts forward in the view). CLIMB_VIEW.down (:246, travelFeet :257) already sits his feet high on a stage that leads
  down. PieceHost.frame (stagePiece.types.ts:77, engine camFrame :887) eases the view WIDER for a piece.
- **Exit moment**: StagePiece.exit / exitHolds / skip (stagePiece.types.ts, used by pieces/threadPiece.ts:213-228): a piece can
  play its own ending while the clear card waits. The last lip uses this.
- **The old 4-7** is w4LongDrop.ts ("4-7 The Long Drop"). The new 4-7 replaces it (new replaces old): the lead says which lane deletes it.

## The pieces

### 1. THE MOSS SLIDE (new; L)
- **Exists**: nothing (above). **New**:
  - `src/game/mossSlide.ts`, pure: a moss RUN is a polyline of straight segments (any direction, slopes up to 32 deg) with every
    joint rounded by an arc (radius from the data), walked by ARC LENGTH s. State {run, s, v}. Each fixed 1/30 s step (2 substeps):
    v += (G_SLIDE * sin(theta) - FRICTION * sign(v)) * dt, |v| <= TOP (Normal ~600 px/s, Easy ~510: Easy softens). Position from s,
    so it is exact and deterministic (no collision search on the slope). Left/right and down do nothing on moss; a tap jumps: launch
    = tangent velocity + the normal jump; held Jump opens the leaf as today. A rise slows him (sin < 0); a flat with friction brings
    him to rest = a REST POOL (ordinary ground after it: walk, flag, heart). A LIP is the run's end (marked kind 'lip', with a kick
    angle): he leaves along the tangent, a ballistic arc the flight sim already flies. Landing from the air on a run (feet cross
    the surface, vy >= 0) keeps the speed projected on the tangent (the Sonic feel), via a footing like fieldPlay.ts:163.
  - Data: `Beat.moss` in direct/lay.ts (points, joint radius, end kinds 'top' | 'lip' | 'flat'), carried on the stage as
    `moss: MossRun[]`; a run's body under the surface is solid for the level check and the drawing.
  - Engine: ONE branch at engine.ts:2969: on a moss run, mossSlide steps him instead of the ground step; off it, nothing changes.
    Hurt on moss: a heart through the one damagePlayer, no knock-back, speed cut (the lead rules; I propose x0.6).
  - `pieces/mossPiece.ts`: draws the runs (the crust strip sheared to each segment's angle, one drawImage per visible segment; the
    top, dip, crest and lip pieces at their joints), sets the slide pose, and puts him back at the last flag on respawn.
  - The level check (levelCheck.ts) and realReach.ts learn the slide as a FORCED channel: from a run's top the only moves are "ride"
    and "jump at time t" (every 0.1 s along the run), so the search does not blow up and never credits a stop on a slope.
  - Builder's check (refuses the data): a slope over 32 deg; a closed basin (a U that no lip or flat leaves: he would rock forever, a
    soft-lock); a rest flat too short to stop on from the top speed; a lip whose no-leaf arc lands nowhere and whose leaf arc lands
    nowhere either.
- **Test RED on base** (`src/game/mossSlide.test.ts`, the real engine on toy 4-95): with NO input for 8 s from the top he passes
  the run's end x, is never at rest on a slope, peaks over 1.5x maxRun in the dip, slows on the rise, comes to rest on the flat; two
  runs give the same x/y every step; a tap mid-slope leaves the surface; at the lip, Jump held carries him over the gap, no Jump falls
  short. On base he stands still at the start (there is no moss), so it is RED.
- **Plant**: a 40 deg segment and a closed U basin in a toy: the builder's check must refuse each (planted once, logged).
- **Toy 4-95** "moss": top -> long slope -> dip -> rise -> flat rest pool -> slope -> lip over a gap (leaf) -> landing.
- **Bot skill**: "ride" (on moss: no input), "leaf over a gap from a lip" (FlightOthers seeded with the launch velocity off the
  lip, then LEAF_HOLD as today).
- **Risks**: engine.ts is 11.4k lines and the player step has many branches (duck, coyote, edge teeter, vines, glide, landing dust):
  every branch on moss is checked; the lock (lockall.ts) proves no other stage moved. The flight judge in firsttimer.ts assumes a
  ground launch at <= maxRun: it must take the slide's speed. Shared-file merges (engine.ts, lay.ts, levelCheck.ts, firsttimer.ts)
  kept to thin hooks; the body lives in the new files.

### 2. TWO ROADS AT A LIP (data on 1 + one check; S)
- It is layout on piece 1: the lip is a KINK on a run that goes on (a 'lip' joint inside the run, not its end). No jump: he stays on
  the surface and rides the low road, which is the same run carrying on (so it can never be a pit). Jump on the lip: tangent +
  jump puts him on the high line (a second run or ledges with the petals and the find).
- New: a builder's check: every inner lip's low road is the run continuing to a rest flat or another run (never a gap), and the high
  line is reachable by a real flight from the lip (Normal and Easy). Plant: a low road ending in a gap -> refused.
- **Test RED on base**: the check does not exist. **Toy 4-96** "roads": one lip, both roads, the find on the high line.
- **Bot skill**: "jump at a lip for the high road": a bot whose route wants the find presses Jump in the lip's window (the window
  from the flight judge); the kid who does not know it rides the low road and still passes.

### 3. THE SPEED CAMERA (S-M)
- **Exists**: RUN lead for maxRun (cameraFollow.ts:180-316), CLIMB_VIEW.down (:246), PieceHost.frame wider (:77 of the types).
- **New**: on moss the lead grows with his speed so the view shows >= SEEN s ahead (1.0 s Normal, 1.3 s Easy) and leads DOWN on a
  descending slope (feet higher in the view, CLIMB_VIEW.down's rule); upright, where 1 s at 600 px/s is wider than the view, the view
  eases wider through the existing frame path as far as a readable Pokey allows, and the rest comes from the lead. Eases back on a
  rest flat. Both ways up.
- **Test RED on base** (cameraFollow-style unit test): at 600 px/s on 390x844 upright and 844x390 sideways, the view ahead of his
  middle >= v * SEEN and the slope surface 1 s ahead is inside the view; base shows 340 px (0.57 s) -> RED.
- **Speed**: the real page on toy 4-95, a long slide: frame time measured with tools/perf/frameprof.cjs, both ways up, against
  PERFORMANCE-RULES §1; then drawcheck.mjs alone (the moss painter is new drawing).
- **Risk**: wider view = more world drawn per frame (the gorge face tiles, the falls). If the budget breaks, the zoom is capped and
  TOP speed comes down until SEEN holds; I will not loosen a limit.

### 4. ROCKS ACROSS A SLOPE (rockfall.ts exists; new: set off by his x; S-M)
- **Exists**: rockfall.ts drop points, shadow/grit warning, shatter, w4Play's hit and hint; w4Grit.ts painted rocks (4-1).
- **New** (additive, 4-1 unchanged): a RockDrop may be a TRIP rock: set off when he comes within (warn + fall + LEAD) * his speed of
  it, so the shadow is seen for `warn` s whatever speed he arrives at; it lands on the moss surface under its x (not a flat `land`)
  and lies across the slope until he has passed (then shatters). Jump it or leaf over. Easy: longer warn, slower fall, and the
  layout's wider landings (data).
- **Test RED on base**: a trip rock on toy 4-97: for every arrival speed in [rest flat start, top speed] the shadow shows >= warn s
  before he reaches it; no-input hits once, a jump in the window clears it. Base sets rocks off by the clock -> a fast arrival
  meets an unwarned rock -> RED.
- **Plant**: a trip rock placed where the camera cannot show its shadow warn s ahead -> builder's check refuses.
- **Toy 4-97** "rocks". **Bot skill**: "jump a dropped rock" (sees the shadow, presses in the window the judge gives).

### 5. THE SIDE FALL'S SPRAY pushing a glide (exists; S, likely data only)
- Reused as is: w4.updrafts + the falls piece + Beat.sprays. A lip throws him out beside a fall, he holds Jump, the spray lifts the
  open leaf and he drifts on. New code only if the lead wants a SIDEWAYS push (an updraft `push` px/s); I propose not: the lift
  already carries the drift, and 46a's `StagePiece.lifts` is for a MOVING lift (the dive's wake), not needed for a fixed spray.
- **Test**: on toy 4-98 "spray", the lip-launched glide reaches the far ledge only with the spray (planted: no spray -> short).
  Likely GREEN on base for the spray itself; RED only because the slide launch does not exist on base.

### 6. THE LAST LIP (new exit piece; S-M)
- The last lip is ordinary ground at a sheer drop (the one stop), with the stage's exit at its edge. New `pieces/edgeExitPiece.ts`
  through the existing exit/exitHolds/skip hooks: he steps off on purpose, the leaf opens by itself (it is a played ending, not a
  glide: ruling 5, so GLIDE.maxTime does not apply), he sails down into the white to the river (camera follows, about 4 s, a tap
  ends it), then the clear card. Dot says nothing (no say in the data). Reuses gorgePiece's WHITE MIST band (gorgeArt.ts) for the
  white if it reads from above.
- **Test RED on base**: on toy 4-99, reaching the exit plays the descent (exitHolds true, his y falls into the white, the card waits
  <= the cap, a tap skips); base has no such exit -> RED.

### 7. THE BOTS (M, across every piece)
- castBots (kid, adult, child, middle, expert; both settings) on toys 4-95..4-99, every bot passing, plus realReach and the level
  check reaching every find. New skills in firsttimer.ts: ride (no input on moss), jump at a lip for the high road, leaf over a gap
  from a lip launch, jump a dropped rock; the page bot on the real page for 4-95 and 4-97 (the camera and the frame time with it).
- **Risk**: firsttimer.ts is 9.2k lines; its judge and its "rocked either side" guards assume ground he can stop on. The slide
  makes him unable to stop: guards that brake or wait must skip on moss.

## THE ART LIST (sizes in world px against Pokey's 89; painted at 2x)
Inventory checked (src/game/art/inventory/w4.json and cast.json): no slope, slide or spray-curtain piece in World 4. Reuse first:
- REUSE: the WHITE MIST band (gorgeArt.ts, 4-1) for the white below; the rock body under the moss (World 4's cliff rock fill, the
  `moss_stone` ground already painted); Pokey's story 'shock'/'alarm' frames (heroStory.ts:45, same scale as the play atlas per
  POKEY_K) for the first-slide surprise if they read at play size; the falls and spray art (fallsPiece) for the side fall.
- NEW (the lead paints while I build):
  1. Wet-moss CRUST strip, seamless tileable, drawn sheared to each slope: 512 wide x 48 tall world (5.8 x 0.54 Pokey), the band he
     slides on, rock showing at its foot edge; painted 1024x96. Layer: world (behind him).
  2. Moss TOP (where a rest pool's ground tips into a slope): 160 x 96 world (1.8 x 1.1 Pokey).
  3. Moss DIP (the wet bottom of a valley, a sheen of water in it), 2 variants: 256 x 80 world (2.9 x 0.9 Pokey).
  4. Moss LIP (an upturned rock tongue under moss, water dripping off its end, the edge he flies from): 192 x 112 world
     (2.2 x 1.3 Pokey); mirrored for the left.
  5. SPRAY CURTAIN (a thin sheet of spray he slides behind/through, front layer, see-through): 240 x 480 world (2.7 x 5.4 Pokey),
     tiles vertically; only if 4-2's veil fall art does not read as a curtain in front of him (I check first in the build).
  6. Pokey SLIDING, side-on, sitting back on his bottom, arms out: 3 frames (slide, lean-back on a rise, flung off a lip), about
     100 x 80 world each (1.1 x 0.9 Pokey), in the standard play atlas's style and scale; plus the SURPRISED slide face (eyes wide,
     mouth an O) as a 4th frame if the story 'shock' does not read at play size.
  7. The WHITE over the river (the ending): a river glimpse through the white far below, 1024 x 320 world backdrop strip,
     tileable across; only if gorgeArt's white mist alone does not show the river.

## Not mine, and what I need from the lead
- Nothing listed as another lane's is needed: no dotGuide queue, chime, lipShelf/thin painters, nets, dive/divePiece/lifts,
  patience, linePlan. ("lip" in my files is the moss lip; lipShelf.ts is not touched.)
- Shared files I add thin hooks to: engine.ts (one branch + footing), direct/lay.ts (Beat.moss), levelCheck.ts, realReach.ts,
  rockfall.ts + w4Play.ts (the trip rock, additive), cameraFollow.ts (speed lead), firsttimer.ts, threadFixtureStage.ts (toys).
- Rulings wanted: (a) left/right do nothing on moss (my proposal) or a small lean; (b) hurt on moss = heart + speed x0.6, no knock;
  (c) Easy top speed x0.85; (d) the half-pipe (R3): allowed by the surface as long as it exits on a lip or a flat (the basin check);
  (e) no sideways spray push; (f) who deletes w4LongDrop.ts (the old 4-7).

## Order and size
1 (surface, engine branch, toy, ride bot) L -> 3 camera S-M (with the frame time) -> 2 S -> 4 S-M -> 5 S -> 6 S-M -> 7 the rest of
the bots M. Overall L: my estimate 9-12 hours of build (1 is about 4 of them). Checkpoints to the lead: after 1+ride bot, after 3 with the frame times, after 2+4+5, after 6+7 with the
castBots table.
