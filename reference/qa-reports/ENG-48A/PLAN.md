# ENG-48A: 4-8 "Her Cliff, Floor by Floor" pieces. STEP 1, THE PLAN (no code). Base 5008aae64, branch t-eng-48a (was free; HEAD = base)

Every "exists" below was CHECKED by me in the code on 5008aae64 (file:line), unless it says 3d07379e7 (ENG-44A's accepted head).
Nothing is built yet. Rater 3's sketch read (floor III of V: "one collared monkey each. Never a punch."; the stairs are climbs, the
numeral on the rock beside each stair foot).

## What the engine already gives 4-8 (reuse as is)
- **The capuchins, pure** (capuchin.ts): `lookout` (capuchin.ts:155-211: sees him in x0..x1 when not hidden, stares CAP.stare 0.9 s,
  then screeches, rests 4 s; a fruit within CAP.lure 260 px lures it, it eats CAP.eat 6 s and sees nothing while eating) and `guard`
  (capuchin.ts:216-243: paces x0..x1 at 45 px/s; a gust >= CAP.knock 0.6 knocks it down for CAP.down 5 s; capBlocks:246 while pacing).
- **Run in the real game** by w4Play.ts:504-564 (fruit knocked down by a punch within 70 px of the hanging fruit, w4Play.ts:486-500;
  the guard reads the wind zone over it, w4Play.ts:543; a pacing guard bumps him back and a jump over it meets it, GUARD_LEAP 200,
  w4Play.ts:556-561) and engine.ts:10689-10725 (host: punch, hidden = bushes or behind a pouring fall, w4Play.ts:811).
- **Gust lanes with chimes** a level lays: lay.ts:286 Beat.gusts -> wind zones (lay.ts:518-521), gustFaults (lay.ts:1078). The guard
  reads exactly these zones, so "wait for a gust" needs no new wind.
- **Rocks**: rockfall.ts RockDrop/rockAt/rockHits (rockfall.ts:12-57), laid by lay.ts:290 Beat.rocks, stepped w4Play.ts:283, drawn with
  shadow and grit w4Play.ts:613. **The horn sound**: audio.ts:291 playHorn. **Dot lines**: lay.ts:172 Beat.says. **Flags, hearts**: Beat.
- **Falls you hide behind**: Waterfall.veil (waterfalls.ts:30-34), drawn (w4Play.ts:597, 799), hides him (w4Play.ts:811). Today only a
  toy's own hook lays them (lay.ts:404-415 ToyW4); lay.ts `cascades` (lay.ts:266) are art only and hide nothing.
- **Art already painted** (inventory w4.json): 13 capuchin poses w4-props#cap* (drawn 70 px wide = about 0.78 of Pokey's 89),
  fruitTree4/fruitTree1/orange/orangeEaten/fruitCliff, the veil hollow and falls art, W4 ledges (P-10-a dripping cliff ledge, N-05-d long
  cliff ledge), the terraces backdrop B3-w4terraces-*. On 3d07379e7: 4-4's w4-44#post, #pulley, #rope-taut.
- NOT reused: the old protoStage 4-8 "Nests on the Cliff" (w4Stage48.test.ts, w4Nests.ts): the generator being replaced. Its tests stay
  green (every change below is new data or a look; the lock proves it).

## THE RULING I NEED FIRST (it shapes P1, P4, P5)
**What does a 4-8 lookout seeing him COST?** Today a screech calls the Sovereign's pass (engine.ts:10718: only where `proto.watch` is
set); on a new-maker stage it does nothing but "EEK EEK!" and a tip. Mix ruling 2 forbids her before 4-10. So floor I has no teeth.
- **A (my pick): the collared lookout is a GATEKEEPER at its stair-head.** New lookout data `stair` (the stair foot's x range): while it
  is not eating it sits there and will not let him by (capBlocks, as the guard: a bump back, no hurt); seen in the open within its
  stretch it bristles (the fair warning), then screeches and he is shooed back a step. Knock the fruit down, it goes to eat (it sees
  nothing), he slips up the stair. Matches "every floor has one of the General's lookouts to get past", Easy's "one gatekeeper per
  floor" and "Never a punch".
- B: its screech fires rocks like floor V (then floors I and V are the same idea).
- C: nothing happens (no lesson).

## The pieces
**P1 THE COLLARED LOOKOUT (exists: capuchin.ts lookout; NEW: gatekeeper, rows, Easy bristle, the look).**
New: `Capuchin.stair` (A above); `Capuchin.stare` (seconds of bristle; the lay doubles it on Easy, "longer bristle warnings", as
4-4's lay doubles its horn warn); Beat.monkeys `{job, x, floor, x0, x1, stair?, aside?, horn?}` and Beat.fruit `{x, y, floor, trunk?}`
-> proto.w4.monkeys/fruit (no level can lay a monkey or a fruit tree today). Lay check monkeyFaults: on a floor; the fruit's fall spot
within CAP.lure of its lookout and on the far side from its stair (so eating draws it off the stair); he can reach the stair from the
tree before it finishes eating (6 s at his walk, on Easy and Normal, flown); the stretch in view before the stair. The bristle is a
painted pose (art list), drawn for the whole stare; the "?" text goes. Tips: the first lookout's teach is Dot's ("Knock some fruit
down..."; w4Play.ts:525-532's words, keyed so a 4-5 veil line never plays here). Dot "That collar. That's his." is level data (Beat.says).
- RED on base: lookoutRow.test.ts, real engine on toy 4-60: (a) unfed, he cannot walk up the stair past it; (b) punch the tree, while
  it eats he climbs past; (c) Easy's bristle is twice Normal's; (d) the row lays it (base: no row). Plant: drop the stair block -> (a) RED.
- Toy 4-60: a floor, a fruit tree behind, the lookout at a stair (a climb) to a ledge, the shrine.
- Bot skill "fruit": a gatekeeper in view and not eating: go to its tree, stop, punch (CAGE_SKILL's stop and punch, firsttimer.ts:337),
  wait till it eats, go. First-timers only after Dot's fruit line has shown (as the hide skill, firsttimer.ts:4090).
- Size M.

**P2 THE GUARD AT THE STAIR-HEAD (exists: capuchin.ts guard + 4-2's gusts; NEW: tumbles ASIDE on its ledge).**
Today knocked down it is drawn flying off 300 px/s and fading (w4Play.ts:1542-1543, 1556-1560) and pops back at its post 5 s later: it reads as blown
over the drop, which the mix forbids. New: `Capuchin.aside` (x on its own ledge, the wind's way): it tumbles there (capStartled rolling),
sits dazed on the ledge (new pose), then walks back to its beat (capWalk) and only blocks once pacing. Replaces the fly-off look for
every non-blowOff guard (new replaces old; 4-9's blowOff unchanged). Lay check guardFaults: its beat and its aside spot over floor
(never over a drop), a gust lane with chimes covers its beat, he can get past (its down time against his walk past it, flown).
- RED on base: guardRow.test.ts: during the whole tumble the guard's drawn x stays over its ledge (base: leaves it), and a row lays it.
  Plant: the old fly-off -> RED.
- Toy 4-61: chimes, a gust lane over a ledge, the guard at the stair-head, a climb, the shrine. Both wind directions.
- Bot skill "gust": a pacing guard ahead blocks his way: stop outside its beat, wait for `blown`, walk past. Size S.

**P3 THE WINCH-GATE ON THE HORN CLOCK (NEW).** Beat.gates `{x, floor, h, period, warn, open, offset}`: a solid gate (a platform, as the
want's lifting wall lay.ts:570-575) across the floor; on its clock: the horn (playHorn, Dot looks up: 4-4's warn), the gate lifts (about
0.6 s), stays up `open` s, comes down. It NEVER comes down on him: while he is under it, it holds. Easy: open twice as long. Lay check
gateFaults: on a floor, clear headroom under it when up (his height + margin), open long enough to walk under at his walk (flown).
**Built on 4-4's horn clock** (pieces/winchPiece.ts winchPhase + Dot's look, 3d07379e7), NOT on my base. Ruling needed: my branch
starts from a merge of 5008aae64 + 3d07379e7 (I tried it: 5 conflicts, all additive or generated: CATALOG-MASTER.csv, inventory
cast.json/w4.json, threadFixtureStage.ts TOYS, types.ts), or the lead names a base that has both. I would not copy the clock.
- RED: gateRow.test.ts, real engine on toy 4-62: shut, he cannot pass; after the horn he walks under; standing under it at closing
  time it holds; the horn sounds once per cycle. Plant: no hold -> RED (he is caught under it).
- Toy 4-62: a floor, the gate, the post and pulley above, the shrine. Bot skill "gate": stop before it, go when it is up and will
  stay up while he crosses. Size S (on 4-4's clock).

**P4 TWO ON ONE LEDGE (data on P1 + P2).** A lookout and a guard on one ledge, a tree, a gust lane. No new engine expected; the lay
checks of P1 and P2 hold together (the gust does not knock the lookout, the fruit does not lure the guard: capuchin.ts as today).
"The right order" = the order the ledge puts them in; the check flies both orders and says which one works.
- Test twoRow.test.ts on toy 4-63 (real engine, both settings); Easy lays only one (data). Bot: fruit then gust, in their order. Size S.

**P5 THE HORN LOOKOUT (NEW).** `Capuchin.horn {drops: [{x, floor}], fumble: {x}}`, a lookout with a horn on its collar:
- It watches on a LOOK CLOCK (new: watches N s, turns away to the gorge M s, bristles before it turns back; without it, a lookout that
  never looks away cannot be got past except through its 4 s rests). Seen in the open while it watches: it blows (playHorn), and each
  drop point fires one rock: the shadow first (the warn), then the rock (a RockDrop whose clock starts at the horn; rockfall.ts read
  only, no addition to it: ENG-47A's file). Behind a fall he is hidden (w4Play.ts:811, today's) and no drop is ever laid in a fall.
- Beat.veils `{x, width, top, floor}` -> proto.w4.falls veils (the only way a level gets a fall he hides behind). Tip keyed for a
  lookout ("nobody can see you"), not 4-5's "while she goes by".
- THE FUMBLE (a played beat, once a visit): he reaches the top (`fumble.x`): it reaches for the horn, fumbles it, the horn drops off
  the ledge into the mist and is gone; it never blows again on this visit (a respawn keeps it gone).
- Lay check: every drop point on a floor, never in a veil, clear of shelves (rockRowFaults); the walk from veil to veil fits inside
  one turn-away (flown, both settings).
- RED: hornLookout.test.ts on toy 4-64: seen, the horn and rocks; hidden in a veil, no horn; the fumble plays once and the horn never
  sounds after. Plant: rocks into a veil -> the lay check RED. Bot skill "hide": the lookout is about to turn back: get into the nearest
  veil and stay until it turns away; go veil to veil. Size M.

**P6 FLOOR NOTCHES I-V (art + data).** Beat.notches `{x, y, n: 1..5}`, drawn on the rock beside each stair foot (under him, no hit box,
no HUD). Lay check: n climbing I..V in the level's order, each beside a climb. Test notchRow.test.ts: laid and drawn (base: no row).
Shown on every toy above and a five-floor toy 4-65 for the stills. Size S.

**P7 THE BOTS.** Four skills in firsttimer.ts (fruit, gust, gate, hide), each with its planted-off RED (as cageBot.test.ts). Proven
with castBots' bots (kid, adult, child, middle, expert) on each toy, both settings, both shapes (upright, sideways) by
tools/inspect/bots48.ts (fallsBots.ts's pattern), and the page bot (4-4's pagebot44.mjs pattern) on each toy. Size M.

**Toy ids** 4-60..4-65: free on the base and on t-eng-44a/44b/45a/46a/47a (taken: 4-30..35, 4-50..54, 4-70..74, 4-79..95).

## ART LIST (sizes against Pokey's 89; the inventory checked; the lead's Hugging Face call)
1. **The General's collar on the capuchins**: an iron collar with his mark, about 0.3 Pokey wide on the monkey (the monkey stays 0.78
   Pokey). My pick: repaint the poses 4-8 uses WITH the collar (capPoint, capSitBranch, capWorried, capScreech, capEat, capWalk,
   capGuard, capStartled: same frames, same feet), not a pasted-on overlay (cheaper, but it will look stuck on in 8 poses).
2. **New poses, collared**: the bristle (fur on end, staring; the fair warning), the dazed sit (after the tumble), and for the horn
   lookout: sitting with the horn on its collar, blowing it, fumbling it. Each about 0.8 Pokey.
3. **The horn on its collar cord**, alone, for the fall: about 0.35 Pokey long (30 px).
4. **The winch-gate**: lashed poles in the soldiers' make, about 1.6 Pokey tall x 0.6 wide; its post, pulley and rope REUSE 4-4's
   w4-44#post/#pulley/#rope-taut (3d07379e7). Only the gate panel is new.
5. **Floor notches I-V**: five numerals carved in the W4 cliff rock, about 0.5 Pokey tall (45 px), one sheet.
6. **The cliff floors**: REUSE W4 ledges (P-10-a, N-05-d) and B3-w4terraces; nothing new unless the lead wants a floor set.
   Fruit trees, oranges, veils, rocks, vines: REUSE.
Not mine, found: the 4-9 spire seen across the gap (the mix's floor V) has no art yet; it is 4-9's spire strip.

## Risks
- The lookout ruling (A/B/C) above. The collar: repaint vs overlay. The gate's base (merge or a lead-named base).
- A moving solid gate: crush and snag; held open while he is under it; flown on Easy and Normal.
- Lanes: w4Play.ts is also touched by ENG-44A (hunks at 12, 1145) and ENG-45A (small hunks at 23-236, then 426-486, 584, 728-840, draw 1229-1437); mine are the monkey
  step (w4Play.ts:503-571) and drawMonkey (w4Play.ts:1520-1600): separate hunks. lay.ts/types.ts/engine.ts: additive like every lane.
  I do not touch dotGuide.ts's queue, StageHint.thing, nets, dive.ts/lifts, the moss slide, rockfall.ts, cameraFollow.ts or linePlan.
- First-timers learn only from what Dot says: each skill keyed on its tip, so the teach line must show first (the level's job to lay it
  before the first of each).

## Size and order
P2 (S) -> P1 (M) -> P4 (S) -> P6 (S) -> P5 (M) -> P3 (S, after the base ruling) -> P7 across each. About 7-9 hours with proofs,
plus the art the lead orders (the pieces run on today's poses until it lands; the stills are redone with it).
