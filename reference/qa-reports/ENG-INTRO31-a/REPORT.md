# ENG-INTRO31-a: R-165.663, the first climb-down TAUGHT BY SHAPE (an introduce beat) on every down tower

## EXACT NEXT STEP (stamped 2:38 PM ET, Thu 12/3)
The lead's GO arrived this box, with these rulings. (a) BUILD A, RISE 110: down on the floor where a CLIMBABLE trunk passes his feet
climbs it, scoped to climbables only. The top is not cut flat, and the light is drawn at the risen top. (b) EVERY way-down trunk rises;
the first is also the introduce beat. (c) The first way-down trunk he MEETS is the introduce (the start ledge's optional turn trunk at
x 1077/1085 comes before n3's): ruled in the generator, refused by name. Kit side, named for the kit and not edited by me: Dot's
climb-down lesson picks the marked introduce trunk, and 'tip-still' moves to the first shelf. No src change yet; the box ran out after
the base logs.
THE NEXT BOX, in order (branch t-eng-intro31 at this commit; the base is 1451a3bfa):
1. RED toys first, each run on 1451a3bfa, logs as .txt ending EXIT n:
   - T0 realPlay (engine.ts): on a down-tower toy, Pokey stands where a tree_climb trunk passes his feet and goes on down (top 110 px
     over his floor) and holds DOWN: he climbs down to the storey below. It is RED today: downAtTop needs `p.y <= nearTreeVine.topY + 14`
     (engine.ts around 2297). The other way, both must do exactly what they did: DOWN on plain floor, and DOWN in a bush.
   - T1 (tower.ts): on the down fixture (toyTower.ts towerCfg('5-93', 'sprint', 'down'), upKit, seeds 1-6; it lays way-down trunks with
     floors at their tops, e.g. seed 1: x 1236 1337-2010 on floor 212-1280), EVERY way-down trunk's top is RISE (TOWER.rise = 110) over
     its floor, and its bottom still reaches the storey below (stopVines does not cut it at the floor it rises out of).
     "Way-down trunk" means a tree_climb whose top is level (2 px) with wood he stands on and which goes on down. RED today: flush.
   - T2: the up fixture changes nothing, and neither do vines that are not way-down trunks.
   - T3: the introduce is the FIRST MET way-down trunk (route order: tower.ts firstMet/routeAt, never "highest" or "first by x", D130).
     It is marked on the stage. Plant a hurt bed on its storey, a tip socket within one view of it, or a first mechanic there: each is
     refused by name (a TowerRefusal). A closed storey with no trunk reaching below is refused by name.
   - T4 walledEnd: a risen trunk is a Vine (vineType 'tree_climb'), never a Platform. walledEnd (tower.ts:1475) reads platforms only, so
     it cannot read the trunk as a wall. A toy proves it, and so do ENG-WALL31-a's readers on the merge. No platform is added for the
     trunk; if the art needs one, ASK the lead first.
2. The fix: TOWER.rise, a raise pass next to stopVines (pipeline.ts:3389-3390, both the routed and the unrouted way), the stopVines/
   vineCuts skip for the trunk's own floor, the introduce pick and its verdict, the engine.ts down rule (climbables only), and the
   renderer: the trunk-top cut and the lit hole at the risen top.
3. Proof: the D168 text-readers (gates.md D168: the readFileSync grep set plus src/game/gen2/hurtFloor.test.ts) before the FIRST push of
   ANY edit to src/game/gen2/*.ts or src/game/engine.ts (the lead's correction, CI #126) (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt
   on origin/t-batch-1202). Every engine.ts and tower.ts reader alone, against the base counts below. Then the lock: --check against
   base-1451a3bfa/lock-base-1451a3bfa.json (committed: `lockall --layouts 16 --out` on 1451a3bfa, 'wrote 3264 builds of 102 stages',
   EXIT 0, log base-1451a3bfa/lockall-base.txt). SHIPPED stages where a trunk passes a floor at his feet (found BY DATA over every listed stage,
   not by memory) each get seedlist --check and castBots before/after. Then the kit merge: the finish verdict on 3-1's list (Normal and
   Easy), and AFTER stills at the same spots.

BASE COUNTS on 1451a3bfa (every test that imports tower.ts, each alone, base-1451a3bfa/*.txt, readers.txt): 20 files, 187 pass, 0 fail,
0 todo, 20 EXIT 0. engine.ts readers: not yet run (next box, before the engine.ts edit).

## 1. What was looked at (BEFORE: fresh loads of the BUILT page)
Build: a development build (NODE_ENV=development, --mode development, for the __engine hook) of a scratch merge of t-eng-intro31
(= 1451a3bfa, no changes yet) into origin/t-kit-w3a 708789804. The merge is never pushed. Shooter: `shots31.mjs` here (KIT-W3a-as's,
plus a `trunk0rise` mock mode). Stills are DPR 2 at 390x844 upright and 844x390 sideways, Normal.

| still | what it shows |
|---|---|
| before/l1-up-trunk0.jpg, l1-side-trunk0.jpg, l4-up-trunk0.jpg, l4-side-trunk0.jpg | Pokey at the FIRST CLOSED FLOOR (y 1772/1771), 62 px from its way-down trunk (x 1236, by the right wall). The trunk top is FLUSH with the floor, so it reads as a stump at the floor's end. Sideways, the trunk below the floor is barely seen in the dark. Lessons off. |
| before/l1-*-cd-{1,3,6,9}s.jpg, l4-*-cd-*.jpg | Dot's climb-down lesson spot (the lesson's own pick: the highest trunk with a floor at its top). That pick is NOT the closed floor. It is the start ledge's turn trunk (x 1077/1085, 580-753, by the arrival ledge 640-1051 y 580). 'Stand still. Glowworms wake for still sloths!' holds the bubble at 1-9 s with +1/+2 queued, both layouts, both ways (R-165.664's collision, reproduced). |
| mock/l{1,4}-{up,side}-rise110.jpg | THE MOCK-UP: the same spot with that trunk's top raised 110 px at run time (the engine's own trunk drawing; nothing built). |

The finish probe on the kit (before/firstDown-l1-l4.txt, `firstDown.mts`), list index 1 = roll 4 and index 4 = roll 17000:
- Normal and Easy agree: the first floor he can leave only by climbing down is the floor at y 1772 (roll 4) and y 1771 (roll 17000).
  Its way on is the trunk at x 1236, from the top 1772 down to 2119. The taught moves reach 22 pieces on every run. No refusal.
- Climb-downs on the way: roll 4 has 5 on Normal and 7 on Easy; roll 17000 has 8 on Normal and 6 on Easy.
- That floor (secs.mts, roll 4) is n3's floor (the plan's third node, w3-two-roots, the kit's beat 2: moss_stone 556-839). Boughs carry it
  wall to wall: 0-40, 40-143, 143-556, 839-1210 and 1210-1280. Piece 69 (1210-1280) lies under the trunk's top at x 1236.

## 2. What is wrong (judged on the stills, the way Matt sees them)
- At the closed floor, the only way on is a flat stump at the floor's end. Nothing about its shape says "this goes down". Upright, the
  trunk below can be seen if you look. Sideways it is lost in the dark under the floor.
- Dot's climb-down lesson is spent on the wrong trunk: the start ledge's turn trunk. He never needs that one (the drop off the ledge's end
  is a taught way). It is also the spot where Stand still speaks. So two first-time lessons share one spot, and the lesson he needs is
  not where he needs it.

## 3. THE PLAN
**Which storey becomes the introduce beat.** In general terms (no stage ids in engine code): the down tower's FIRST CLOSED STOREY. That is
the storey whose run of wood spans wall to wall (or has no taught way off), so its turn trunk is its only way off. The wall-to-wall guard
(towerCatches -> downInvariant) already counts that turn as the storey's way off. On 3-1 today that is n3's floor (the turn into n4) on
every layout I ran. The generator marks that ONE turn `intro` and lays it as the introduce beat.

**What moves, on that one turn only (every later trunk-down is left as it is in this lane):**
1. THE SHAPE: the trunk rises out of its floor by RISE px (proposed 110 px, about Pokey's height plus a head. RISE is a game number, so
   it is the Designer's call: the lead to rule) and goes on down to the storey below. The mock shows it reads at once, both ways, as one
   tree going down past the floor's end.
   - Polish owed in the build (both are visible in the mock): (a) the risen top is cut flat and square. It gets the trunk-top cut drawn
     at the risen top. (b) The way-down light (the lit hole, already shipped for flush tops) goes with it to the risen top, so it still
     shows in the dark.
   - Build A (MY PICK: the floor stays whole, so he cannot fall past the trunk; needs the one engine.ts down rule in step 1): the floor stays. stopVines/vineCuts skip the wood the
     trunk rises out of, so it is not cut to a 110 px stub. Without that skip, piece 69 would cut it, because vineCuts counts wood
     strictly inside the vine's span.
   - Build B (no engine.ts edit, but a gap at the floor's end: only if the lead rules out the engine rule): the wood under the trunk (piece 69's kind, the stub to the wall) is trimmed back to the trunk's
     near face. The trunk then stands in the floor's end gap with no wood across it, and the gap past it to the wall stays narrower than
     Pokey (44 px), so nobody falls through. Climbing down through no wood is today's move.
2. SAFE AND ALONE: the storey has no hurt place and none under the trunk, and the trunk top is on the view from where he lands. These are
   the probe's introduceMiss rules, moved INTO the generator as a check: a breach refuses the roll by name at build, as a TowerRefusal.
   The verdict stays on the list as the gate. NEW, one new thing per spot: no tip socket (teach card) and no first appearance of any
   mechanic within one view of the trunk on that storey. That is a by-name refusal too.
3. NO FLOOR WITHOUT A WAY OFF: unchanged as the gate (the finish verdict refuses by name, and the list has 0). The new refusal names a
   closed storey whose turn has no trunk reaching the storey below.

**The functions I change:** tower.ts `stopVines`/`vineCuts` (skip a risen trunk's own floor); a new tower.ts `introTurn(...)` (picks the
first closed storey's turn from the turns and the downInvariant reading, and raises it) and `towerIntroduce(...)` (the by-name verdict).
engine.ts `downAtTop` (build A: down on the floor where a trunk passes his feet and goes on below climbs it; every test that reads
engine.ts run alone, base counts first). pipeline.ts gets ONE call next to stopVines at pipeline.ts:3389-3390, both the routed and the unrouted way. The renderer's trunk top
draws the cap and the light at a risen top. Not touched: easyMode.ts, the run-on-to-the-wall rule, walledEnd and handOn (the neighbours'
lanes).

**The 'Stand still' socket (w3.ts is the kit's data: named, not edited):** with the introduce on n3's floor, Stand still on the arrival
ledge (w3Arrive31 'tip-still', t 0.2) no longer shares a spot with a needed climb-down. The kit change I name is in lessons.ts / Dot's
pick, not the socket: Dot's climb-down lesson picks the INTRODUCE trunk (the generator exports the marked turn on the stage), not "the
highest trunk with a floor at its top". If the lead wants the start clean too, the socket can move to w3StillDark31's first shelf (the T,
where the glowworms are), with 3-1.teach.drop after it on 'b'. That is the kit's call; I recommend the lesson-pick change alone first.

**One question for the lead (direction):** should the rise go on EVERY way-down trunk, not just the first? The same shape every time is
learned once. That moves every trunk-down on every down tower (a bigger lock move). My recommendation: the first only in this lane, then
all of them in the next lane once Matt has seen the first.

**Tests first (each RED on 1451a3bfa, GREEN on the fix):**
- T1 toy (the defect): a down-tower toy whose first closed storey's trunk top is flush. RED: no rise, so the shape does not teach.
  GREEN: its trunk rises RISE over its floor, still reaches the storey below (not cut), and is marked intro.
- T2 toy (the other way): a down tower whose first turns are all walk-offs. Only the first CLOSED storey's turn rises. An up tower
  changes nothing, and nor does a storey with a taught way off.
- T3 toy: a hurt bed or a tip socket planted on that storey is refused by name. A closed storey with no trunk is refused by name.
- T4 realPlay: on the toy, Pokey walks to the risen trunk, grabs it the taught way, holds down, and stands on the storey below.

**The proof:** the lock (lockall --layouts 16) on the base and on the fix, naming every moved stage. 3-1 and every other down tower move
(one turn per roll). 1-x, 2-x and the up towers should not move. Any shipped stage that moves gets seedlist --check and castBots
before/after. Then a scratch merge into origin/t-kit-w3a: the finish verdict on 3-1's list, Normal and Easy, and AFTER stills of the
same four spots.

## Polish check (BEFORE and mock only; no build yet)
- before/l1-up-trunk0.jpg (upright): the stump reads as the floor's end, not a way down. FAILS the bar. This is the defect.
- before/l4-side-trunk0.jpg (sideways): the stump is lit at its hole, but the trunk below is lost in the dark. FAILS. This is the defect.
- before/l1-up-cd-3s.jpg and l4-side-cd-3s.jpg: Stand still holds the bubble at the start ledge's turn trunk. FAILS: two lessons on
  one spot (R-165.664).
- mock/l1-up-rise110.jpg (upright): reads as a tree going down past the floor. Rough: the top is cut flat, and the lit hole is gone.
  Both are named build items, not hidden.
- mock/l4-side-rise110.jpg (sideways): the same read, a strong vertical against the wall. Same two rough spots.

## Learned
- The "first trunk-down" has two meanings in our tools. Dot's lesson pick and the shooter's firstClimbDown mean the highest trunk
  with a floor at its top, which is the start ledge's optional turn trunk. The finish probe means the first CLOSED floor, the one he must
  climb down from. The introduce beat must be keyed to the probe's meaning. Any tool that says "first trunk-down" should say which one.

- Twelve headless phones at once crash the page ('Target crashed'), so two shot logs were lost; four at a time ran clean. I also ran the
  base tests three at a time beside lockall, more than the two heavy runs D123 allows. None timed out (20 of 20 EXIT 0), but the next box
  keeps to two.

## Lessons applied
Show first (no build before the lead's go). Check the fact before acting: the closed floor was traced on the real engine (the probe),
not taken from the brief's "near y 2600". The brief's y matches neither layout; the real first is y 1771-1772. D173: every still is from a fresh load of a built page. D159: the lock base is named by hash (1451a3bfa). D130: the
introduce is picked by route order (first met), not by height or x. D168: whole reader files, each alone, base first.
