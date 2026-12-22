# ENG-W5G: 5-6's and 5-7's pieces (the tablecloth, the butlers, tea for the flower, Dot's tug, the tagged pot, the sleepers' camp, the three-ways tree)

**STATE:** DONE. Code head 27c685ed6cc90644fb183d4faed2e1aaedbcff4e; after it 844c29657 (the lace off the art-use list; World 10's `w10b.json#crate` is back on it: the test had only matched a variable's name of mine, now `chestArt`), the touched-list tool, and the last commit (the tea toy's id 5-49, my folding toy's boughs 56 deep for ENG-AIRREACH's walk-under check: 11 of 11 on the join's J4 and here).
**EXACT NEXT STEP:** none here. ENG-W5JOIN takes the branch's head; in the join `dareBotStep(this)` becomes `treeOf(this) ? null : dareBotStep(this)` (firsttimer.ts). When ART-W5C's sheet lands: the OWED table.

## For the level builder: each piece, one row, its limits, what must never be set
Rows on a `DirectLayout` beat (`RudeBeat`, `src/game/w5RudeLay.ts`); rules and numbers in `src/game/w5Rude.ts`. The maker THROWS on a bad place (`rudeFaults`
w5RudeLay.ts). Never change a piece's numbers for one level. World px; `floor` is the road's y.
- **Long tablecloth**: `cloths: [{ x0: 700, x1: 1000, floor: 900, id: 'a' }]`. 72 high, solid from the sides, its top SOFT. Slide down near it (from 340 px off) and
  he creeps under at 95 px/s, low by himself; either end lets him out. Needs: 200 long; 130 bark past each mouth; 260 between two cloths; 110 clear over it, or
  `low: true` with a ceiling under 48 px over its top, which makes under the ONLY way. Never: a flag in it, soft ground or a gap under it, **a trolley's stretch
  through it** (it would roll onto him).
- **Pouring butler**: `butlers2: [{ kind: 'pour', x0: 2960, x1: 3440, floor: 900, perch: 715 }]`. x0..x1 = where his spout goes. He pours where Pokey was 0.4 s ago; a hit
  sits Pokey 1.2 s, never a heart. On a cloth's top he pours true. `perch` 175 to 215 over the road: his bough is his own picture, lay NO floor there.
  `stands: 'left'` when his range ends at a ledge. Needs 120 of range, 90 bark before it, 48 past it. Sideways the view
  looks up for him by itself, so the progress plank never covers him. **Hot tea**: add `hot: true`: caught = one heart on Normal and no sit, on Easy only the sit; under a
  table's cloth never a heart; seen from the moment he tips.
- **Thirsty flower**: `thirsty: [{ x: 3355, floor: 900, id: 'f' }]`, in a pourer's range (36 px inside it), clear of a cloth's mouth. 3 pours on Normal, 1 on Easy, then a
  bounce bloom. Its ledge: up to 230 over the road, its face about 90 px past the flower (at 160 px the kid bot fell short). 28 s near it (Easy 14) and the butler waters it himself.
- **Butler with a cup**: `butlers2: [{ kind: 'cup', x: 1950, floor: 900, id: 'c' }]`; the last one `bow: true`. Stand still in front 0.8 s and he puts it away for good.
  Walked into, it is drunk (1.2 s sit). Never solid: hop him or walk by. Not where a butler pours.
- **Dot's tug**: `tugs: [{ kind: 'drawer', x: 960, floor: 1100, id: 'd' }]` (x = the chest's middle; the drawer comes out toward the way on; its top 78 up, 40 to 96) or
  `{ kind: 'cloth', cloth: 'a', id: 'whip' }`. Stand still within 150 px 0.8 s. Easy: Dot goes by herself after 4 s near it; Normal: after 5 s she waits at the ribbon.
  `refuse: true` (`say` if not "Not here. They'd wake."): she shakes her head. A ledge that NEEDS the drawer: 195 to 225 over the road, 80 to 90 px past the
  drawer's end. The chest is scenery, not a floor.
  **Unasked** (the lead's ruling, 12-22, 1:07 PM ET: a piece never holds a player for good): near it (320 px along, on its floor), standing or hopping, Normal: she
  shows the ribbon at 5 s and it is out between 10 and 11 s; Easy: she sets off at 4 s as before; a refused ribbon stays refused. Before, Normal needed him to
  stand still, and DIRECT-56's expert hopped at 5-6's first drawer for 140 s. Two old tests changed with it: "unasked" states the new rule (the lead's yes); "not from further off" now watches 8.5 s, not 12, so her own clock does not run into it.
- **The trolley's silk rail**: `trolleys: [{ x0: 1190, x1: 2130, floor: 900, rail: 'only' }]` over ONE gap. It WAITS at the bank he is on, leaves 0.35 s after he steps on
  its TRAY, drives him over at 90 px/s, stands till he is off, and after a miss comes back beside him. `rail: 'only'` = the ride is the way: the gap must be 720 or
  wider (a perfect flight clears 620 on Normal, 680 on Easy). `rail: true` = he may also jump it. Clean at 340, 600, 720 and 800 px; wider not tried. Needs 92 of
  bank under its body at each end inside x0..x1, 180 bark past each end, and a pool (`softWater`) under the whole gap or a flag within 700 before it. 200 px back
  from the gap at both ends: no shy orchid (refused), nothing tall. Dot's line is the piece's own. Two in one level: fine.
- **A butler over a rail**: `butlers2: [{ kind: 'railpour', x: 1660, floor: 900, perch: 715, hot: true, start: 0 }]`. He pours on his own beat (3.4 s, Easy 3.8) at one x;
  ducked on the tray Pokey is never caught (his leaf over his head), standing he is caught at half of the beat or more. 150 px or more from each bank, 300 between two.
- **Tagged pot**: `tagPots: [{ x: 620, floor: 900, tag: 'Mr. Pokey' }]`, 12 letters at most.
- **Sleepers**: `sleepers: [{ x: 2600, floor: 700, face: 'right' }, { x: 3000, floor: 700, note: 'w5_note' }]`. `note` = the empty chair, one a level; bark 90 px each side.
  Do not lay the note in `finds` too. **The bell** is drawn small toward its true place from up to 4,200 px off, whatever the height.
- **A line that waits on a piece**: `says: [{ x, text, on: 'rude:whip' }]` (a named tug, cup or flower; `rude:note`). For "Sorry! Not sorry." and "No tea. Thank you."
- **The tree with three ways** needs no new piece: `nets`, `climbs` and thin `floors`. Copy `TREE_ROW` / `treeToyLayout` (`src/game/direct/rudeHarness.ts`): net, vine and first
  bough within 435 px, so all three show on one upright screen (about 440 px). The config must say `travel: 'up'`, or a wall stops him 35 px past the shrine. Each way
  ends ON the deck. **Mind the join's walk-under check**: he must not be able to walk in under a higher bough
  and fall far. A wide road bough: 50 deep or more. A small one: never deep (it is painted as a floating stump), let the stair fold back so a slip lands on the bough below, as `TREE_ROW` does. **A crumbling bough is never the only way** (it grows back only after 30 s and only off his screen; on a tree a miss is no respawn). A net hung over a break:
  the far floor at least 58 under its top. Storeys may fold back: the bots read the way off your nets, climbs and floors (`tools/inspect/treePlan.ts`): also
  a vine hung 10 to 125 px past a broken end, a pot's steam, leaf pads. Keep one net AND vine between the same two floors, or the bots do not read it as a tree. A net's top 70 over its deck, its side at the deck's end. **Never boughs over a net**: a jump there grabs the net.

## What the brief asked and what changed
- **Step 0: the engine had NO floor creep** (engine.ts:3092: a held duck brakes him to a stop). Built: his duck, moving, only at a cloth.
- 5-6's "creep under to let the trolley by" cannot be built (the trolley would roll through the table onto him). In its place, by the lead's word: the silk rail.
- The pour does not reuse SOFT's sit: its pop arc is 46 px and would throw him through a table (the lead agreed, 9:31 AM).
- The brief's beetle and eagles are the live lilac Butler and the General's sloth soldiers (the lead's corrections).

## OWED (art: every stand-in goes through one lookup, `drawRude`, w5RudeLook.ts; a painted frame drops in by name in RUDE_FRAMES)
The cloth and the table and the bough are made in `tablePic` / `boughPic` instead (they tile), and need a few lines when their frames land.
| Frame | Stand-in now |
|---|---|
| cloth (mid, ends) | the lace `doilyLong`, stretched |
| bare table; butler's bough | Meeca's trunks laid on their sides (the joins show) |
| butler lift, tip, pour, rest, cup, tuck | the live Butler's poses with the W5 teapot or cup over his tray (the cake shows at its edge) |
| butler bow 1, 2 | his 'hurt' pose, tipped: it reads as sorry, NOT as a real bow |
| tea, splash | World 4's fall and splash, tinted amber, bent and thinned by code (this loads that 2048x1384 sheet) |
| chest, drawer | World 10's crate, stretched |
| ribbon; note | the satchel's ribbon and scroll, cut off their cards by code |
| flower wilted, standing | the closed orchid and the pink orchid in a teacup |
| tagged pot; sleeper, two breaths | teapot on the doily stool; a sloth soldier sunk in the lilac chair |
When a painted frame replaces the lace (`doilyLong`), `artUse.test.ts` will call that old picture unused again: its allow-list only shrinks, so take the picture out or draw it elsewhere in the same commit.
The tail tip behind the hem and the pot's tag are small code-drawn touches. Also owed: Pokey's sleepy sit frame (ENG-W5A's, still his 'blink' standing). The sheets above are asked for as the stage starts, not in stagePreload.ts: add the painted sheet there.

## The bar, at code head 27c685ed6cc90644fb183d4faed2e1aaedbcff4e unless a line names another (clean worktrees; the code head named at the top)
| line | result | log |
|---|---|---|
| tsc; generality check | EXIT 0; PASS | logs/tsc, generality |
| toys 5-50 to 5-54 and 5-65 (the tea; 5-49 since the join), seeds 1-12, every bot tier, both settings | 648 runs, bad 0 (no rescue, life or heart, never inside a table) | logs/toybar |
| lock against the base 8b4c8a2d0 | 3264 builds, 102/102 stages unchanged, moved 0 | logs/lockdiff |
| touched tests, each its own process, at f549dd397 (after it only the tea's look, one line's kind, one sound and bot tools changed; their own tests rerun) | 260 of 261 files green; padRide #27 red, below | logs/touched |
| tests that read a file as text, or a folder, or run a tool (55 more files) | green, but for zones (below) and sfxGame's `roll` (cured by ENG-W5T's fce58fe58) | logs/read-as-text |
| draw check, both shapes, 4 standing spots a toy | PASS, 12 of 12. Worst: pictures a frame 101.00 of 400; fills and strokes 629.00 of 1800; screens of paint 5.62 of 7.5; gradients 1.00 of 2; shrunk pictures 16.25 of 32 | logs/drawcheck |

Not run: the gen2 bot files (darkBots, lureBots, moonBots, rootBots, sporeBots), as the brief allows. Not measured by the draw check, which stands still: the cloth's bump while he creeps (about 52 small
pictures a frame, by its strip width) and the longest hot pour (about 32 slices, 36 steam puffs, 12 beads); added to the worst spot both stay far under 400 pictures.

**OPEN FAULTS, not mine:** red on my base 8b4c8a2d0 before my first commit, green on live main db5991b36, each run alone: `zones.test.ts` ("4-7: its layout declares no zone") and
`padRide.test.ts` #27 (the breath toy). The lead placed both (12-22, 11:48): the old base lacks 4-7's last data and ENG-BREATH's a7ea1247d; both are in the join.

## What changed (file:line)
- New: `src/game/w5Rude.ts` (rules: stepCloth, stepPourer, stepThirsty, stepCupper, stepTug, stepCamp, bellSeen), `w5RudeLay.ts`, `w5RudePlay.ts`
  (controls, step, restartRoom), `w5RudeLook.ts`, `direct/rudeHarness.ts`, `tools/inspect/rudeBot.ts`, `tools/engine/w5gtoybar.ts`, `w5gshoot.mjs`.
- Hook lines, each marked ENG-W5G: engine.ts :2261 (the slide down at a cloth's mouth), :3092-3096 (the creep), :8539 (one Dot), :11655, :11695; w5Play.ts; w5Kit.ts `rude`;
  w5Lines.ts; dotTips.ts; lay.ts :53, :282, :1387; threadFixtureStage.ts; firsttimer.ts (the rude hook in pad(); no "fell back" while a rude piece has him; trolleyPad skips a rail) (a rude piece at work is no "fell back").
- The rail (b2e97b7fb; it waits: 096de8c0c; its look: 6503b7276): w5Kit.ts `Trolley.rail`, `RAIL`, `stepRail`, `onLanding`; lay.ts `trolleyFaults`; w5Play.ts; `drawRail` in w5RudeLook.ts; test `trolleyRail.test.ts`.
- The bots up a folding tree (95ab62534): `tools/inspect/treePlan.ts`, rudeBot.ts `waysUp`, firsttimer.ts `treeFell`; test `treeFold.test.ts`. Only on a tree (a net and a vine between the same two floors). His way along the ground is the plan's, not the shrine's side (`wayOn`), a drawer's side is his at a ribbon, and no hop is planned through a solid piece (DIRECT-57's two finds, 12:42 PM).
- Hot tea and the butler over the rail (f549dd397, its look 099d7373b and f33fbd276): w5Rude.ts `RAIL_POUR`, `pourAt`; w5RudePlay.ts `camTop`, the leaf; engine.ts updateCamera, `hurt`; test `w5HotTea.test.ts`; toy 5-49 (it was 5-65 till the join).
- A room he is not in may be put back every frame (3c5c4b262): w5RudePlay.ts `restartRoom`.
- `tools/team/touched.ts` + `touchedReads.ts` (cc41ad98c, adf344e41): the list also names tests that read a changed file as text. Test: `touchedReads.test.ts`.
- Tests: `w5Rude.test.ts`, `w5RudePlay.test.ts`, `rudeRow.test.ts`. RED on the base because the files do not exist there.
- Plants that go RED: the trolley's old round in place of the wait, the tree's plan off, the ride skill off (the kid falls), the pour ahead of him, no ease from the drawer, a kept count through a restart, each bot skill off, 20 bad placements refused.
- ROOM-RESTART: `w5.rude.restartRoom(box, t)`. The camp's note is not restarted (a note given stays given).

## Pictures (upright 390x844 and sideways 844x390, 2x, saved as JPEG)
`pics-rail/` (what the lead asked for by name), `pics-tea/` (hot tea, the butler over the rail, the leaf), `pics-cloth/`, `pics-tugs/`, `pics-butlers/`, `pics-flower/`, `pics-camp/`, `pics-tree/`: every state, both shapes. The tea is
from 099d7373b, cloth and butlers sideways from f549dd397, rail and tugs from 6503b7276, flower, camp, tree and butlers upright from 28e1a4fef. The safe tea is paler now than in the butlers' and
flower's stills. I looked at every one, the butlers' sideways 3 to 9 only as they were before the view looked up.
**Rough, said plainly:** 1. The last butler's bow is his hurt pose. 2. The cake shows beside the pot in his rest. 3. The bough
is trunks end to end, the joins show. 4. The chest is a stretched crate. 5. A flat edge at the sleepers' laps. 6. He is poured on in his 'blink' standing frame, not a sit. 1 to 6 wait on ART-W5C and ENG-W5A.

## Found, not mine
- In `pics-tree` the deck's and the vine's trunk pictures show a cut end where a climb stops (the engine's trunk art, the same on World 4's climbs). Not traced.

## Learned
- Never shoot stills from the tree you are editing: the page server reloads and half the shots die. A clean worktree fixed it.
- **My worst miss**: the tree's bots took over every climb that travels up (4-5's nets among them). I had searched for `travel: 'up'` with one spelling and told the join session it was safe. The touched tests
  caught it. Ask the running game which stages a rule meets, never a text search.
- An import list is not all a change can reach: two reds of mine (`patter`, the art-use list) were found by others because those tests read my files as text or run a tool.
- A cure that passes the check can still look absurd: my 50 deep boughs were green everywhere and painted as floating stumps. Look before pushing.
- To stop a program, stop its own id: a sweep by name also killed my new draw check.
- Red tea is blood to a child's parent. Look at a colour as a stranger would.
- Save a set of stills only when the shooter says it is done; one old red still went out in a new set.
- A bot that fails is not always the bot: my folding toy had a crumbling bough as the only way, which would have stranded a child too.
- A check that compares nothing passes: `sim.p.lives` does not exist, and undefined equals undefined. The type checker caught it; I had run the test first.
- I told the lead the fern at the landing was the bank's; it was the trolley's own. Find the line that draws a thing before naming its owner.
- A time typed ahead of the clock went to the lead ("10:25", the clock said 10:22). Paste it from `date`.
- Bots passed the butler while his whole count was off the top of a sideways screen. Only the stills showed it.

## Hours
Start line 9:27 AM ET; finished 12:06 PM. Cost: not read.

## 5-7's frame: the great tree (12-22, for J6.1)
- **The tree is smoothed `low`** as it is drawn (greatTreeArt.ts): its picture is enlarged about three times on a phone, and `high` was more than half its cost.
- **Nothing of the backdrop is drawn behind its solid trunk** (backdropOpen.ts; engine.ts `behindTrunk`; the strips and pool in scenery.ts, the sky light in w5LightLook.ts). The
  trunk's solid columns are a table read off the picture (`TRUNK_SOLID`, by tools/art/w5/trunksolid.py); a new picture fails greatTree.test.ts until its table is made again.
  Each picture is cut by its source box, with no clip (PERFORMANCE-RULES: rectangles only). Off while the view shakes.
- **Measured** (logs/tree-frame.txt): upright 15.3 to 20.5 ms down to 10.8 to 13.8, sideways 15.5 to 19.6 down to 10.0 to 14.4; 4-3 on the same page 8.5 to 9.6 upright, 11.3 to 13.7
  sideways. ENG-LAIRDRAW's worst place, 995@1996, gains least, since little trunk is in view: 19.8 to 16.9 upright, 18.0 to 15.8 sideways. So 5-7 is NOT under 1.2 times 4-3 everywhere.
- **What he sees**: the cut changes no pixel in 8 views; the smoothing changes none by more than 13 of 255, 0.13 to 0.45 on average (pics-treeframe/, before and after).
- **What is left there** is not the tree: two lights at once (the backdrop and the light row each drawn twice) and the swaying leaves.
