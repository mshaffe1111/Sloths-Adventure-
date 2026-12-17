# ENG-48A REPORT: 4-8 "Her Cliff, Floor by Floor" pieces (P1-P7)

Base B = da6d54f1d (a merge only: 5008aae64 + 3d07379e7, ENG-44A's horn clock). Branch t-eng-48a. Plan: PLAN.md (34f73fff9; the lead
accepted it at 7:32 PM with rulings A (the lookout is a gatekeeper), base B, and the collar as one painted piece at a per-pose neck anchor).
Every row below was CHECKED by me (ENG-48A), each with its log. Checkpoint (b1) was sent at 8:13 PM.

**Pieces READY for 4-8 (engine side), the lead's art still to come:** the collar, the new poses (bristle, dazed, the horn lookout's), the
horn, the gate panel and its post, notches I-V. Each runs on a plain stand-in today, drawn at the place the painted piece will go.

## What changed (on the head)
- **Base B** (da6d54f1d): the 5 conflicts kept both sides; the inventory re-emitted by `catalog_master.py --emit`.
- **P2, THE GUARD AT THE STAIR-HEAD.** capuchin.ts `tumbleX`/`CAP.roll`/`CAP.tumble`: knocked over, it tumbles at most 70 px the wind's way
  along its own beat (never past it), lies dazed, and paces on from there. w4Play.ts `monkeyDrawn`: drawn where it is; the old fly-off over
  the drop is gone for every guard (4-9's blowOff unchanged).
- **P1, THE COLLARED LOOKOUT, A GATEKEEPER** (ruling A). capuchin.ts `stair`, `stare` (Easy x2), `capBlocks` for a gatekeeper not eating;
  it walks back to its post after its meal. w4Play.ts: seen in the open it bristles (a shiver until the painted pose), then screeches and
  shoos him back a step (`CAP.shoo`), no hurt, never the Sovereign. Its lesson (and the guard's) is said on every help setting
  (W4Host.tip `must` -> GuideOpts.warn; on Normal no player could have learned to knock the fruit down).
- **P4, TWO ON ONE LEDGE**: no new engine; toy 4-63 (the tree past the guard: the gust, then the fruit; Easy lays one gatekeeper).
- **P6, THE FLOOR NOTCHES I-V**: Beat.notches -> GeneratedStage.notches, pieces/notchPiece.ts (in the world beside each stair, no HUD).
- **P5, THE HORN LOOKOUT**: capuchin.ts `horn` (look clock `looking`/`awayLeft`, `fumbleHorn`, `HORN`). w4Play.ts: seen in the open while
  it watches, it bristles, blows (audio.ts playHorn) and one rock is called down where he is heading (`hornRock`: his speed over the
  shadow and fall, at most HORN.lead, inside its stretch, never inside a veil; rockfall.ts only read), shadow first; behind a veil he is
  hidden; at the top it fumbles the horn over the lip into the mist (`fumbledHorn`) and never blows again. A far lookout is stepped while
  he is on its stretch (it was culled at 1200 px). Off the screen, its screen edge glows amber while it watches and pulses while it
  bristles (`lookEdge`, engine.ts `drawAmberEdge`, shared with the eagle's edge). Beat.veils -> World 4's falls (veil).
- **P3, THE WINCH-GATE** on 4-4's clock: pieces/gatePiece.ts (`winchPhase` warn = the horn and Dot looking up, then it rises GATE.lift and
  holds, then comes down; it holds while he is under it). 2.2 Pokey tall, over his highest jump (maxRise 175). winchPiece.ts: the horn cue
  shared (`hornLookAt`, `drawHornLook`), 4-4's behaviour unchanged (winchRow/stormRow in the touched run). Beat.winchGates; Easy doubles
  warn and open; each setting checked.
- **Rows and checks** (direct/cliffKeep.ts): guardFaults, lookoutFaults, hornFaults, veilFaults, notchFaults, gateFaults.
- **The collar** (collarArt.ts COLLAR_AT): a neck anchor for every pose a collared lookout or guard is drawn in; a stand-in collar there.
- **Bots** (firsttimer.ts KEEP_SKILL): `fruit` (to one side of the tree outside the watch, punch, still till it eats; on) and `hide` (veil
  to veil while it looks away). No skill for the guard or the gate: measured, every bot pushing on is let by when the gust knocks the guard
  or the gate rises. castRun `portrait` and opt-in `taps`. tools/inspect/bots48.ts, toys48.ts.
- **Toys**: 4-60 lookout, 4-61 guard (both winds), 4-62 winch-gate, 4-63 two on one ledge, 4-64 horn lookout, 4-65 five notches.

## The proof table
| Bar item | Counts line | Log |
|---|---|---|
| Base B green on what its conflicts touch | `tsc EXIT 0`; `# tests 626 # pass 626 # fail 0` | logs/baseB-tests.txt |
| P2 RED on B / GREEN / 4 plants RED | `not ok 1` EXIT 1 / `# pass 4` / each `# fail 1` | logs/p2-red.txt, p2-plants.txt |
| P1 RED on B / GREEN / 7 plants RED, + 2 hurt plants RED once the checks were made real | `# pass 0 # fail 5` / `# pass 5` / each `# fail 1+` | logs/p1-red.txt, p1-plants.txt, p1-hurt-plant.txt |
| Collar anchors, 2 plants RED | `# pass 2`; each `# fail 1` | logs/collar-plants.txt |
| P4 RED on B / GREEN | `# pass 0 # fail 2` / `# pass 2` | logs/p4-red.txt; p1246-tests.txt |
| P6 RED on B / GREEN / 3 plants RED | `not ok 1` EXIT 1 / `# pass 3` / each `# fail 1` | logs/p6.txt |
| P5 RED on B / GREEN / 7 plants RED (look clock, veil aim, fumble, blows after fumble, old cull, veil check, edge glow) | `not ok 1` EXIT 1 / `# pass 8` / each `# fail 1` | logs/p5-red.txt, p5-plants.txt |
| P3 RED on B / GREEN / 5 plants RED (no hold, 150 px gate, no horn, no shut check, low lift) | `not ok 1` EXIT 1 / `# pass 5` / each `# fail 1+` | logs/p3-red.txt, p3-plants.txt |
| Bots (P1/P2), fake input, seeds 1-12, 5 bots, both settings, both shapes | `648/648 PASS`; touch (punch as tap) `216/216 PASS` | logs/bots48-fake.txt, bots48-touch.txt |
| Bots, 5 toy rows (P1, P2 both winds, P4, P6) | `bots48 seeds 1-12 input fake: 1080/1080 PASS` | logs/bots48-fake-p6.txt |
| **FINAL bots on c168438dc**, 8 toy rows (all six toys, guard both winds), 5 bots, both settings, both shapes, seeds 1-12 | `bots48 seeds 1-12 input fake: 1512/1512 PASS` | logs/bots48-final-fake.txt |
| **FINAL bots, touch input** (InputEngine, punch as tap), seeds 1-4, on c168438dc | `bots48 seeds 1-4 input touch: 504/504 PASS` | logs/bots48-final-touch.txt |
| **FINAL 4-8 tests + every Dot-lines test** on c168438dc | `# tests 582 # pass 582 # fail 0` `EXIT 0` | logs/final-48-tests.txt |
| Skill plants: fruit off -> never past the lookout; hide off -> a rock hits | keepBots.test.ts 3/3 | logs/p12-tests.txt, final tests |
| Page bot (REAL page), 10 runs, P1 + P2 toys, every bot, both settings, both ways up | 10/10 `end shrine`, 0 rescues, 0 page errors | logs/pagebot48.txt (on 1bd2d83d7) |
| **Page bot on 3909dc02b**, 14 runs, 4-60 (respaced) and 4-62..4-65, every bot, both settings, both ways up | 14/14 `end shrine`, 0 rescues, 0 lost, 0 page errors | logs/pagebot48-b.txt, pagebot-ends/ |
| The lock vs B | `lock: 102/102 stages unchanged` `EXIT 0` (code ce77dd75a; 4fcf16fe2 after it only draws the edge glow) | logs/lock-base.txt, lock-head.txt |
| Every test importing a changed file (478 files) | see below | logs/touched-head.txt |
| Generality (no stage id, seed or x in engine code) | `PASS` `EXIT 0` | logs/generality.txt |
| **CHECKS ONCE on code head 671f4819d, base da6d54f1d** (Thu 12/17, new container; the lead's 10:44 AM ask) | | |
| Touched: t-eng-accept's tools/team/touched.ts (b70dfd33d), whole output, 278 files | `# tests 2310 # pass 2309 # fail 0 # todo 1` `EXIT 0` | logs/touched-671f4819dd87d266d4c460224fc2839fd5691ada.txt |
| The lock vs the base record at B | `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-671f4819dd87d266d4c460224fc2839fd5691ada.txt |
| Drawcheck, run alone | `played 48 of 48 asked` `PASS (943 s)` `EXIT 0` (notes only, all far under their limits) | logs/drawcheck-671f4819d.txt |
| Bots, 8 toy rows, 5 bots, both settings, both shapes | `bots48 seeds 1-12 input fake: 1512/1512 PASS`; `bots48 seeds 1-4 input touch: 504/504 PASS` | logs/bots48-fake-671f4819d.txt, bots48-touch-671f4819d.txt |
| Page bot (REAL page), all six toys, every bot, both settings, both ways up | 18/18 `end shrine`, 0 rescues, 0 lost, 0 page errors, 0 console errors | logs/pagebot48-671f4819d.txt |

## Pictures (real game, 390x844 upright and 844x390 sideways, Normal; each one looked at)
stills/ (P1, P2), stills-collar/, stills-p3456/ (gate, two on a ledge, horn lookout, notches), stills-edge/ (the amber edge),
stills-final/ (4-60 respaced, with the approved short line).

## Polish check
- Guard: tumbles and lies on its ledge; he passes in front. (Art: now the painted dazed pose, below.)
- Lookout: bristle, screech, eating read. (the bristle is now the painted pose, below); Dot's gatekeeper lines are long
  were replaced by the lead's short ones (stills-final: whole on the card). Upright, the eating monkey is now on screen but half cut at the
  left edge (the camera leads ahead of him): within the 180 px rule; a little closer would show it whole.
- Horn lookout: the veils read as falls with a splash; the rock comes from above onto him; the fumble shouts "NO, NO, NO!" and the horn
  goes over the lip. FIXED: it was off screen with no cue (now the amber edge). (Art: now the painted horn and poses, below.)
- Winch-gate: shut on the floor; risen, room to stand under it. ROUGH (art): it hangs from a rope that runs up out of view, no frame or
  post yet (the painted post is on the lead's list; 4-4's post art could make a frame: the lead's call).
- Notches: carved serif numerals beside each stair; stand-ins until painted.

## The lead's rulings of 8:18 PM, done (6297dbb60)
1. **Dot's words** (dotLinesData.ts): `w4.guard` -> "It won't let you pass. Wait for the wind."; new `w4.keeper` "It's watching its stair.
   Knock some fruit down!" and `w4.keeper.block` "Knock some fruit down, then slip past." (the 19- and 17-word lines go). dotLines.test 11/11.
2. **(a)** cliffKeep.ts `KEEP.view` 180: a gatekeeper's fruit lands within 180 px of its stair (in an upright phone's view of the stair);
   toys 4-60 and 4-63 respaced; plant H RED (logs/p1-plants.txt).
3. **The card** in 4-60's eating still was NOT cut: that was the whole line (my text had no full stop). Nothing for ENG-QUEUE.

## The lead's rulings of 8:57 PM and 9:19 PM, done (c168438dc)
- **The gate's frame** from 4-4's kit (lineArt.ts `drawWinchFrame`: two posts on the floor, the taut rope as the beam, the pulley under it);
  the lead paints only the panel. gateFaults checks the posts' floor and the frame's headroom.
- **P5's words**: `w4.hornlook` "It's looking! Hide behind the falls!", `w4.hornHit` "Ouch! Hide before it blows its horn." (logs/words.txt)
- **CHANGE FROM THE PLAN (accepted with conditions):** the horn lookout's rock falls where HE is heading (aimed at him: his speed over its
  shadow and fall), not at fixed drop points. Conditions met: its shadow shows 1.4 s, World 4's other falling rocks' warning (Easy 1.6x;
  hornLookRow test 1 holds it), and the lay refuses a stretch with no veil (hornFaults; plant F RED).
- **The amber edge and the cull fix**: accepted.
- **The half-cut eating monkey (upright)**: one he had already passed (accepted). Then, per the lead's LOOK ruling, both monkey moments are
  framed whole anyway (below).

## A monkey at its moment, framed whole (the lead's LOOK ruling, 9:19 PM; 671f4819d)
w4Play.ts `look` (the camera's existing look hook, as the knot view and the mist use) frames the gatekeeper eating while he slips past it on
its floor, and the horn lookout fumbling its horn: `frameMoment` puts both whole in the view when they fit, the monkey first when they do
not (engine.ts passes the view's width). The engine keeps him in the view (keepHeroX), and an upright view is 440 world px: so a horn
lookout's fumble spot must be within 400 px of it to frame both (cliffKeep.ts KEEP.upright, hornFaults); the toy's fumble x (its data)
moved from 1960 to 2150 to meet it. momentCamera.test.ts on the real camera (RealPlay's cosmetic stub taken off), upright and sideways: 3/3,
RED on B, plants A (no framing), B2 (the plain midpoint), C (no distance check) RED (logs/moment-camera.txt). Stills: stills-moment/.

## The painted 4-8 art (the lead's GO 11:55 AM, Thu 12/17; code head 5e21374fb, base 671f4819d)
The lead's cut (ccr-30301e37-pzupmq fe0c2938e, reference/art/hf789/cut/48) is in src/assets/w4-48, with catalog rows w4-48#* in
CATALOG-MASTER.csv (part ENG-48A-art) and World 4's inventory re-emitted by `catalog_master.py --emit`. `keepArt.ts` loads it, and the
preload key `w4-48` (stageManifest.ts) asks for it before the first frame of a stage with a collared capuchin or a winch-gate. The stand-ins
are deleted outright: the code-drawn collar, the code-drawn horn, the lashed-pole gate panel and the stare shiver.
**Which pose goes where** (w4Play.ts `monkeyPose`; all of 4-8's capuchins are collared):
| Moment | Pose | Still (stills-art/, both shapes) |
|---|---|---|
| A gatekeeper or horn lookout staring at him in the open (its fair warning) | mk-bristle (with the "?" over it) | 4-60 1-bristle, 4-64 2-bristle |
| A gatekeeper's screech and shoo | World 4's capScreech + the painted collar | 4-60 2-screech |
| A gatekeeper eating the knocked-down fruit | World 4's capEat + the painted collar (not hornsit: hornsit holds a horn, and this moment is eating) | 4-60 3-eating |
| A guard pacing; rolling in the gust | capGuard; capStartled turning, + the painted collar | 4-61 1-pace, 2-roll |
| A guard once its roll stops | mk-dazed (+ the three code sparks) | 4-61 3-dazed (2-roll at t 0.37 s has already stopped: it shows dazed too) |
| The horn lookout holding its horn (watching or turned away) | mk-hornsit | 4-64 1-sit |
| The horn lookout blowing (the rock is called down) | mk-hornblow | 4-64 3-blow |
| The horn lookout fumbling as he reaches the top | mk-fumble; the painted horn tumbles over the lip into the mist | 4-64 4-fumble |
| After the fumble (no horn) | World 4's capPoint + the painted collar | 4-64 5-after |
| The winch-gate shut; risen | gate.webp drawn into the gate's block (50x200, the file's own 1:4), in 4-4's frame | 4-62 1-shut, 2-up |
The painted horn also hangs from the collar of a horn lookout that a fruit has lured onto a World 4 pose.
**Size against Pokey:** the poses are drawn at KEEP_SCALE 0.48 of the cut (200x170 becomes 96x82), so a capuchin stands 0.92 of Pokey's 89,
beside the World 4 poses (0.75 to 0.93). The gate is 200 high, 2.24 Pokeys (GATE.h). The collar's band is the anchor's width (17 to 24 px);
the horn is drawn 22 to 24 px long.

| Check on 5e21374fb | Counts line | Log |
|---|---|---|
| keepArt.test.ts (new; RED on 671f4819d, where keepArt.ts does not exist) + collarArt.test.ts | `# tests 6 # pass 6 # fail 0` | in the touched run |
| Touched, accept form, base 671f4819d (23 files) | `# tests 174 # pass 174 # fail 0` `EXIT 0` | logs/touched-5e21374fb427499ae08af6ebb30903d02609da2b.txt |
| The lock vs the base record at B | `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-5e21374fb427499ae08af6ebb30903d02609da2b.txt |
| paintcheck 4-8 (32 builds, both settings) | `PASS, no new painted style falls through to code terrain` (4-8's 1 known id, from before this change) `EXIT 0` | logs/paintcheck48-5e21374fb.txt |
| drawcheck, run alone (its stage list holds no 4-8 toy: it guards the shipped stages; here a painted monkey is one drawImage where its stand-in drew several shapes) | `played 48 of 48 asked` `PASS (940 s)` `EXIT 0` | logs/drawcheck-5e21374fb.txt |

**Polish check (looked at every still, both shapes, close up):**
- Bristle: reads well (teeth bared, fur up, collar and red tag, the "?" over its head), the same size as Pokey's shoulder. The stand-in shiver is gone.
- Dazed: reads well (swirl eyes, sitting, the collar on); the code sparks circle its head.
- Horn lookout sitting, blowing ("HOOOO!") and fumbling ("NO, NO, NO!"): each reads, the horn is clear in its paws, and it faces him while
  it watches. Upright, the blow at the foot of the climb has the lookout off screen (the amber edge and "HOOOO!" show at the right), as
  before; sideways it is on screen.
- The collar on the World 4 poses (screech, eating, pacing, after the fumble): the band and tag sit on the neck.
- **The gate**: the first cut read as two stakes with sky between them (sent to the lead, 12:40 PM). The lead LOOKED, agreed and sent a
  shut panel of four of the same stakes (f0808be86, dropped in as is), and asked for the frame's posts to hug it: GATE.frame 62 -> 33 (draw
  only; the collider stays 50 wide; GATE.frame is read elsewhere only by cliffKeep.ts's lay checks, post on floor and roof clear, which a
  narrower frame can only pass more easily). Retaken (stills-art/4-62 1-shut, 2-up, both shapes): shut, a solid panel post to post with no
  daylight; up, it hangs clear with the floor open under it.
- **Head 24cd71195** (the gate and posts): touched base 671f4819d, 23 files, `# tests 174 # pass 174 # fail 0` `EXIT 0`
  (logs/touched-24cd7119584e8be2287a2f99b88cea0574260b1b.txt); `lock: 102/102 stages unchanged` `EXIT 0`
  (logs/lock-24cd7119584e8be2287a2f99b88cea0574260b1b.txt).

## Found and fixed (engine)
- **The lessons were filtered out on Normal** (accepted by the lead): a gatekeeper's, a guard's and the horn lookout's lessons go through the
  W4 tip with `must` -> GuideOpts.warn (engine.ts W4 host `tip`), said on every help setting. Found by the bots: on Normal no one could
  learn to knock the fruit down.
- **A lookout far from its stretch never moved**: w4Play stepped no monkey over 1200 px from him; a horn lookout watching its floor from its
  own ledge is now stepped while he is on its stretch (plant E RED).
- **A watcher off the screen gave no warning**: the amber edge (lookEdge; plant G RED).

## Found, not mine
- Dot's bubble shows "+1", "+2" and keeps a gatekeeper line up after he has passed (dotGuide's queue; not touched).
- RealPlay's `safe` re-arms invincibility every frame: a test's "no hurt" check is empty unless it sets `sim.safe = false` (mine were, until
  I found it; a check in code for that would help every lane).
- The 4-9 spire seen from floor V has no art.

## Learned
- A bot skill must change a run, or it is filler: measure it on and off before keeping it (the guard and gate needed none).
- A "no hurt" check under RealPlay needs `safe = false`; prove it with a plant that only the hurt check can catch.
- A watcher off the screen needs a cue on the screen; look at the stills both ways before calling a watcher fair.

## Hours and cost
Started 7:25 PM. See the final message for the end time and get_session's cost.
