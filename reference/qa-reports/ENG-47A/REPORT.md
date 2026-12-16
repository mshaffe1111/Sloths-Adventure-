# ENG-47A report: 4-7 "Off the Edge" engine pieces

Lane ENG-47A, branch t-eng-47a, base 5008aae64. The plan: `PLAN.md` beside this file (accepted by the lead at 7:06 PM ET, 12-15, with
rulings a-f). Every time below is Eastern, from `TZ=America/New_York date`.

## Checkpoint b1: piece 1, the moss slide, and its ride bot

### What changed (file:line at the b1 head)
- `src/game/mossSlide.ts` (new): the slide itself, pure. A run is a line of points with rounded joints, sampled every 2 px along its
  length; `mossStep` moves him by distance along it (gravity along the slope, drag, top speed 600 Normal / 510 Easy, a level rest pool's
  stronger drag, walking only on level moss at walking pace, a crest too sharp for his speed throws him, a lip end throws him, a ground
  end hands him to the floor); `mossJump` (a jump off the slope's face), `mossLand` (caught from the air only moving into the surface, or
  walked into a slope from its ground end); `mossFaults` (the builder's check: over 32°, a ground end with no floor, a basin).
- `src/game/engine.ts`: one branch in the movement step (`if (this.mossRide) this.mossFrame(dt); else { …standard… }`); the walls skip
  while riding; the floors skip while riding and the moss catch (a floor above the moss wins); `mossHold` after the floors; the hurt
  rule (ruling b: no knock, speed x0.6); a throw off the moss keeps its speed in the air (no over-speed bleed while the way is held) and a
  tap's short hop is cut to the throw's own upward speed plus the hop, never under it. `mossRideHere` drops the ride if anything else
  moved him (a respawn, a climb, a piece's carry).
- `src/game/types.ts` PlayerState.sliding (the slope's angle under him, for the painted pose to come); `src/game/stageGenerator.ts`
  GeneratedStage.moss; `src/game/direct/lay.ts` Beat.moss (copied into the stage, refused by mossFaults).
- `src/game/mossReach.ts` (new) and `src/game/levelCheck.ts` 3d: the level check slides every run as the engine does (entries from a
  floor meeting a ground end and from walking or jumping off any ledge onto a run; outcomes: ground ends, throws flown with and without
  the leaf, a jump off the slope every 0.1 s, a walk on from a level stop) and links the floors; pickups over a reached run count.
- `src/game/pieces/mossPiece.ts` (new, registered in pieces/index.ts): draws the runs on 'back'. **STAND-IN** (ruling: nothing final
  until the stills): a flat rock fill and a two-tone crust band.
- `src/game/direct/mossHarness.ts` (new): toy 4-95, registered in threadFixtureStage.ts TOYS.
- `tools/inspect/firsttimer.ts` rideMoss: the ride bot skill (nothing on a slope, walk on from a level stop, Jump pressed and held at a lip
  over a drop deeper than LEAF_DEEP once told of the leaf). `tools/inspect/slideBots.ts` + `toys47.ts`: every bot on 4-7's toys, a lost
  life counts as a miss. `tools/inspect/mossShoot.mjs`: the real page, the stills and the frame gaps with a CPU profile.

- `src/game/realReach.ts` viaMoss / moss moves: the real-engine search rides the slide (a move that gets onto the moss goes on while
  he rides; a gliding move presses as a lip throws him).

### The proof table (logs copied into `logs/` beside this file)
| Bar item | Counts line | Log |
|---|---|---|
| RED on base: mossSlide.test.ts on the base engine (base engine.ts, my new files) | `# tests 18 # pass 8 # fail 10` (the 10: slide, rest, walk on, tap jump, lip leaf, hurt, both settings) | logs/red-base-engine.txt |
| GREEN at head | `# tests 20 # pass 20 # fail 0` (head 30d87eb on; the file adds the level check and realReach tests) | (run at 30d87eb, inline) |
| Plants | 40° stretch: refused "° steep, over 32°"; U basin: "stops in a basin"; ground end with no floor: refused | mossSlide.test.ts, the builder's check test |
| Ride bot, 4-95, seeds 1-12, kid/adult/child/middle/expert, both settings, a lost life a miss | `slideBots seeds 1-12: 108/108 PASS` | logs/slideBots-head.txt |
| … with the base's firsttimer.ts (no rideMoss) | `slideBots seeds 1-12: 68/108 PASS` (child Normal 0/12) | logs/slideBots-baseBot.txt |
| Lock, base 5008aae64 recorded, head checked, 4 layouts x both settings | `lock: 102/102 stages unchanged` | logs/lock-base.txt, logs/lock-head.txt |
| Generality | `generality check: 103 engine files … 26 literals, 26 known` PASS | inline |
| Level check on 4-95 | validateStage `[]` both settings, 114 ms Normal; no moss or a landing 900 px further: exit not reachable | mossSlide.test.ts |
| realReach on 4-95 | exitReached, traps `[]`, both settings; base: stranded at p1.0 | mossSlide.test.ts; m5 run |
| Frame gaps, 4-95, the real page, a whole slide (8.8 s Normal, 9.7 s Easy; mossShoot.mjs at 3b64c2f) | Normal upright median 17 p95 17 max 33, sideways max 50; Easy upright max 50, sideways p95 33 max 50: **0 gaps over 50 ms in all four** | logs/shoot3-normal.txt, shoot3-easy.txt |
| … baseline, 4-86 (the spray toy) walked, same tool | upright p95 50 max 67 (6 over 50), sideways max 67 (1) | logs/shoot2-base-4-86.txt |
| CPU profile over the slide (frameprof.py, 0.5 ms samples) | Normal upright 1.0-8.5 s: render 622 ms total (~2.8 ms a frame at 30 fps); Easy upright: render 601 ms; the moss piece's draw 3.0 ms in all (~0.01 ms a frame) | logs/frameprof-4-95-*.txt |
| drawcheck, alone (at 48d9866) | `played 48 of 48 asked` `PASS (1069 s)` | logs/drawcheck-final.txt |

Headless desktop Chromium, software drawing: the gaps say nothing stalls; they are not a phone's milliseconds.

### Polish check (stills: `stills/`, upright 390x844 and sideways 844x390 at 2x, Normal and Easy; Dot's lesson card tapped away)
- mid-slide, rise, rest, off the lip: he slides, the slope reads, the rest pool is level, the lip throws him. **Rough, named: the moss is
  a STAND-IN (flat rock fill, two-tone band) and he is drawn STANDING UPRIGHT on the slope (no sliding pose yet).** Both wait for the art
  the lead paints after these stills. Upright, off the lip, the landing is not yet in view: the speed camera (piece 3) is for that.
  The first still of each run catches the "Tips off" note fading after the tap on Skip tips (the tool's tap, not the game).

### The art list (for the lead to paint; sizes in world px against Pokey's 89, paint at 2x)
The real shapes from the stills: slopes of 10-26° on the toy (the engine allows up to 32°), joints rounded at 90 px, he slides at up to
600 px/s. The engine draws each piece along the slope: the strip SHEARED to each stretch's angle (verticals stay vertical), the joint
pieces placed at their joints, and Pokey ROTATED to the slope under him (PlayerState.sliding).
1. Wet-moss CRUST strip: seamless left-right, painted level; 512 x 48 (5.8 x 0.54 Pokey). Its top edge is the surface he slides on
   (a thin wet sheen along it), moss tufts hanging over a rock edge at its foot. 'back' layer.
2. ROCK body under the moss: seamless both ways, 512 x 512, World 4's cliff rock (or the moss_stone fill, if it reads: I try it first).
3. Moss TOP (a floor's end tipping over into a slope): 160 x 96 (1.8 x 1.1 Pokey).
4. Moss DIP (a valley's wet bottom, a sheen of standing water): 256 x 80 (2.9 x 0.9 Pokey), 2 variants.
5. Moss LIP (an up-ramp ending in a cut rock face, water dripping off the end): 192 x 112 (2.2 x 1.3 Pokey), facing right (mirrored).
6. Pokey SLIDING, side-on, sitting back on his bottom, legs forward, arms out for balance, level ground (the engine tilts him): 3 frames
   (slide, slide-b for the wobble, lean-back on a rise) about 100 x 80 (1.1 x 0.9 Pokey); plus a FLUNG frame off a lip (arms up, 90 x 100)
   and the SURPRISED slide face (eyes wide, mouth an O) as a variant of the first frame, unless the story 'shock' frame reads at play size.
Later pieces (not now): the spray curtain (piece 5), the white over the river (piece 6).

### Found, not mine
- tools/direct/shoot.mjs leaves its dev server running after it ends (it kills npx, not the vite under it); mossShoot stops the group.

### Learned
- A slide by distance along a sampled path is exact and replayable at 30 fps; the hard part is everything that assumes he stands on a
  platform id (realReach's move end, the bots' ground logic): on the moss he is grounded with standingOn -1.
- Measuring frame time: wrap nothing; record rAF gaps and a CDP profile (frameprof's shape). A still's capture shows as one long gap.

### Hours and cost
Started 6:57 PM ET; GO at 7:06 PM; b1 reported at 8:28 PM ET (1 h 22 m of build after GO; the plan 9 m). Cost: get_session shows $3.06, a figure it has not updated since 7:27 PM (the worker restarted at 8:00 PM); REPORTED, not checked.
