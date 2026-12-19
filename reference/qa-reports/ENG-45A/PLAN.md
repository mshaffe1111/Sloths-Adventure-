# ENG-45A: the plan for 4-5 "Together"'s engine pieces (STEP 1, no code)

Base 6341276d14190c68eb352b2d1ab0b46e0d6e983b, branch t-eng-45a (checked free with ls-remote, created at the base).
Every "exists" below was read in the code at the base (CHECKED by ENG-45A, reading the file).

## How it is laid out (so it merges beside ENG-43A and ENG-44A)
The new logic goes in NEW files, with thin hooks in the shared ones:
- `src/game/net.ts` (new, pure): the climbable net (its box, its holes, grab, move, exits, holding still).
- `src/game/w4Net.ts` (new, pure): the slit, Dot caught, her scouting, her trips timed against gusts and rocks.
- Hooks: engine.ts (one `updateNet(dt)` call beside `updateRope` at engine.ts:2602, the method beside updateRope at :6225),
  types.ts (a `nets` list on the stage, `Player.netId`), w4Kit.ts (DotKnot fields), w4Play.ts (the knot loop at :430-440, drawing),
  levelCheck.ts and tools/inspect/route.ts (a net is a climb), direct/lay.ts + direct/registry.ts (the toys).
- No stage id, world number, seed or x in engine code: a net is a stage piece any world may use (like ropes).

## 1. THE CLIMBABLE NET (new, M)
- Exists: the trunk/vine climb, vertical only (engine.ts:2608-2805, 220 px/s, CLIMB_SPEED); the vine field, two hands stepping
  vine to vine 70-90 px apart (vineField.ts:21-110, engine.ts:2641-2669); the rope shimmy, sideways only, 120 px/s (rope.ts:8,
  engine.ts:6225-6300, its own method and its own `p.hanging` flag). None is a 2-D surface; none climbs sideways AND up.
- New: `Net { id, x0, x1, top, bottom, holes?: Rect[], off?: boolean }` on the stage. Grab as a trunk is grabbed (up, or touching it
  in the air moving toward it: the same wantGrab rule, engine.ts:2587-2601). On it: up 110, down 130, sideways 90 px/s (slow; a trunk
  is 220), stop anywhere, gravity off; never into a hole. Exits: jump leaps off (the trunk's leap, engine.ts:2755); the top edge with
  ground over it vaults on (the trunk's vault, :2726); down at the bottom as the trunk's step-off, :2747; down at the bottom over ground steps off. Wind does not move him while he holds
  (my proposal; the gust is Dot's timing problem on 4-5, not his).
- Decision for the lead: he rides `p.climbing = true` plus `p.netId` (camera, gravity, "holding" checks all already read climbing),
  with the vine branch skipped while on a net; I audit every reader of climbing that assumes a vine (climbingVineId has 1 reader).
  The climb clip's cycle is driven by height (heroClips.ts:157 climbU); on a net it is driven by distance moved so sideways animates.
- RED on base: a real-engine test on the net toy: he grabs the net, climbs up 100, sideways 100, down 50, lets go of nothing and
  is held still for 2 s with no input (no toy, no net on the base: RED). Plant: sideways speed 0, the test fails.
- Reach proof: the grab from the ground and from a jump, flown in the real engine (flight.ts / InputEngine), Easy and Normal.

## 2. DOT PICKS A KNOT ON A NET (exists on the ground; missing on a net)
- Exists: w4Kit.ts:38-87 DotKnot, DOT_HELP (0.6 ask + 0.9 fly + 1.1 pick), stepKnot; w4Play.ts:430-440 runs it with
  `asking = underKnot(k, p.x, p.y) && still`, and `still = isStill(p)` (w4Play.ts:319) is patience.ts:67 `p.grounded && |vx| < ...`.
- So on a net it can NEVER fire: he is not grounded. Missing: (a) "still on the net" (no input, not moving, for the ask time),
  (b) a knot whose spot is a patch of mesh, not ground (its mark drawn on the mesh, w4Play.ts:1232-1260 draws a ground glow),
  (c) a knot that releases a NET (the tied-up bundle drops and becomes climbable, as a knotted vine does, w4Play.ts:229-240),
  (d) Easy picks faster: DOT_HELP is one const; stepKnot gets the setting's times (Easy 0.4 + 0.6 + 0.7 = 1.7 s vs 2.6 s).
- patience.ts is ENG-43A's: I do NOT touch isStill. The net's own "held still" lives in net.ts and is OR'd in at w4Play.ts:432.
- RED on base: real engine, he hangs still on the net under a knot for 4 s: the knot stays 'tied' on the base. Plant: drop the
  net-still branch. Easy test: the same knot frees sooner on Easy than on Normal.

## 3. HOLD IT OPEN (new, S)
- New: `Slit { x, y, spot box on the net, knot: index of the far knot }`: a torn slit in a net. He hangs still in its spot for the
  hold time and draws it wide (his hold-open pose); Dot slips through and picks the far knot from her side (that knot needs no one
  under it). If he lets go before she is through she backs out and waits (nothing lost but time). Easy: wider (hold 0.6 s vs 1.2 s,
  spot 100 px vs 72 px across).
- RED on base: no slit (module missing). Real engine on the slit toy: climbing past it does nothing; holding still opens it and the
  far knot frees. Plant: open without stillness, the "passing does not open it" test fails.

## 4. SHE SCOUTS (new, S): the knot's flight, NOT dotGuide.ts
- dotGuide.ts is her speech queue (one line at a time, dotGuide.ts:1-25), dotGuidePerch.ts places her beside a LINE's subject.
  Neither moves her body to a hold. The knot's flight (w4Kit.ts:109 dotAtKnot, drawn at w4Play.ts:1295) already flies her body
  to a point and back. So: `scout: Pt[]` on a net (the holds in order); she flies (dotAtKnot's arc) to the next hold above or beside
  him and sits on the mesh there; when he reaches it she hops to the next. She never scouts while she is out on a knot.
- RED on base: no scouting; test: with him at hold i, her drawn point is hold i+1 within 0.6 s. Plant: she stays on hold i.

## 5. DOT CAUGHT (new, S)
- New: a knot marked `snag`: as she picks it she is caught (phase 'caught': she wriggles in old netting, never hurt, nothing can
  reach her, no hp, no fail). He climbs to her; beside her (within 60 px, on the net or on ground) and still for the free time
  (Normal 1.8 s, Easy 1.0 s), she is free and the knot comes free. The lead's lines, said once: Pokey "Hold still." as he arrives,
  Dot "I AM holding still. This is me holding still." Nothing else of hers runs meanwhile (no scout, no other knot).
- RED on base: no 'caught' phase. Tests: snag knot -> caught, not free; free only when he is beside and still; his hp and her state
  never take a hurt. Plant: free her without him there.

## 6. TIMING HER TRIPS (new, S, on existing gusts and rocks)
- Exists: gust lanes with a warn/active cycle (zones.ts zoneState; w4Kit.ts:25 chimeLean; chimes ring on the warn, w4Play.ts:417);
  falling rocks on a schedule with a warning (rockfall.ts:12 RockDrop, run in w4Play.ts). Nothing about Dot's flight reads either.
- New: a knot may name a lane and/or rocks on its path. Sent while the lane blows (or a rock falls across her path), she is
  tumbled back to him, unhurt ("Whoa!" puff, back by his head in 0.8 s) and the knot is tied again: only time is lost. Sent in the
  quiet (after the chimes stop), she makes it. Easy: gusts gentler is the level's data (lane force), not engine.
- RED on base: a knot in an active lane frees anyway (nothing reads the lane). Plant: ignore the lane, the test fails.

## 7. THE BOTS
- Exists: castBots.ts runs firsttimer.ts (the first-timer and the tier bots) on the real engine; route.ts builds the walked route
  (node kinds plat/climb/draft/liana, route.ts:282-340); beats.ts:230 already budgets a knot's wait (DOT_HELP sum).
- New: a net is a climb node with sideways edges in route.ts and in the level check (levelCheck.ts) so a net stage is beatable on
  paper; the bots: climb a net to a point (up/down/sideways), stand still under a knot (on ground or net), hold at a slit, go to a
  caught Dot and wait. The page bot (bare33.mjs) the same on the toys.
- NEEDS THE LEAD: these bot skills live in tools/inspect/firsttimer.ts, whose route rules are ENG-WIND job 8. My proposal: a new
  `tools/inspect/netBot.ts` with the four skills and ONE hook line in firsttimer.ts's step (the climb branch), nothing in its route
  rules. Or I wait for ENG-WIND to land it. Your call.
- Proof: each toy, both settings, every bot (kid, adult, child, middle, expert), all pass.

## The toys (one row per piece, direct levels, played in the real game; ids beside 4-3's 4-30..33 and 4-4's 4-70..74)
- 4-50 NET: a net over solid ground (taught), up to a ledge, across sideways, a net over a cascade gap. Scouting rides here.
- 4-51 KNOT ON A NET: up a net, a bundled net above it tied by a knot; hang still under it, Dot frees it, it drops, climb on.
- 4-52 SLIT: a net with a slit; hold it open, Dot slips through to a far knot that drops the way on.
- 4-53 TIMING: a knot in a gust lane with chimes, and one under rocks; send her in the quiet.
- 4-54 CAUGHT: a high snag knot; she is caught; climb to her and stay still; free.
Each: tests on both settings, drawcheck both ways, stills at 390x844 and 844x390 from the real game.

## Risks
1. The bot skill (item 7) is the biggest unknown: firsttimer.ts is 9,165 lines and owned in part by ENG-WIND.
2. ENG-43A and ENG-44A both change engine.ts, levelCheck.ts, direct/lay.ts, w4Play.ts and firsttimer.ts (their branches vs my
   base); I keep my hooks small and in new files, but a later merge will need care. ENG-44A adds 3 lines to w4Kit.ts.
3. p.climbing on a net with no vine: a reader that assumes a vine could misbehave; audited, and the lock run proves no stage moved.
4. Budget: 3 h from GO is tight for 6 pieces + bots + 5 toys + the touched and lock runs. Order: 1, 2, 5, 3, 6, 4 (scout last: it
   is the one a level can do without). If the clock runs out I stop at a green piece, push, and name the next step.
5. Lock: nets are a new optional field; no stage has one, so 0 movers expected. A mover means stop and tell the lead.

## Art list (sizes against Pokey's 89 px; ship sizes, painted, the lead's)
1. Rope net, TAUT: a tileable mesh tile 256x256, cells about 32 px (Pokey is about 2.8 cells tall; a hand spans one cell), wet dark
   hemp, knots at the crossings, see-through between the ropes (the cascade shows behind). Plus a border rope strip 256x16 tileable
   and a peg/anchor 32x48 where it is tied to rock.
2. Rope net, SLACK (tied up): the net bundled and tied under its knot, 220x90, with the knot itself about 24 px (the bit Dot picks).
3. Rope net, TORN: 3 ragged hole overlays, 80, 120 and 160 px across, frayed ends hanging (drawn over the mesh; a hole is not held).
4. The slit: closed 36x120, held wide 80x120 (2 frames), frayed edges.
5. Dot tangled: 3 frames at her knot size (her flying frame at 0.6 scale, about 36 px across: I measure at the build), strands
   round a wing and a foot, wriggling, comic, never hurt-looking.
6. Pokey on the mesh: a hold-open pose (arms wide, gripping both edges of the slit) at 89 px, needed whatever else. His climb clip
   (hero-climb2) hugs one vine; I will send a still of it on a stand-in mesh at checkpoint (b) and you decide whether a mesh climb
   (4 frames up, 2 sideways, 1 hold) is needed.
Until a painting lands, a piece is NOT ready (the code draws a plain stand-in only for my own checks, named as such, never shipped).
