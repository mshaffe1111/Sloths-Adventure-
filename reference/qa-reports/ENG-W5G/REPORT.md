# ENG-W5G: 5-6's and 5-7's pieces (the tablecloth, the butlers, tea for the flower, Dot's tug, the tagged pot, the sleepers' camp, the three-ways tree)

**STATE:** @@STATE@@
**EXACT NEXT STEP:** @@NEXT@@

## For the level builder: each piece, one row, its limits, what must never be set
Rows on a `DirectLayout` beat (`RudeBeat`, `src/game/w5RudeLay.ts`); rules and numbers in `src/game/w5Rude.ts`. The maker THROWS on a bad place (`rudeFaults`
w5RudeLay.ts). Never change a piece's numbers for one level. World px; `floor` is the road's y.
- **Long tablecloth**: `cloths: [{ x0: 700, x1: 1000, floor: 900, id: 'a' }]`. 72 high, solid from the sides, its top SOFT. Slide down near it (from 340 px off) and
  he creeps under at 95 px/s, low by himself; either end lets him out. Needs: 200 long; 130 bark past each mouth; 260 between two cloths; 110 clear over it, or
  `low: true` with a ceiling under 48 px over its top, which makes under the ONLY way. Never: a flag in it, soft ground or a gap under it, **a trolley's stretch
  through it** (it would roll onto him).
- **Pouring butler**: `butlers2: [{ kind: 'pour', x0: 2960, x1: 3440, floor: 900, perch: 715 }]`. x0..x1 = where his spout goes. He pours where Pokey was 0.4 s ago; a hit
  sits Pokey 1.2 s, never a heart. On a cloth's top he pours true. `perch` 175 to 215 over the road: his bough is his own picture, lay NO floor there.
  `stands: 'left'` when his range ends at a ledge. Needs 120 of range, 90 bark before it, 48 past it. **Keep about 250 px of earth under his road** (world height =
  floor + 250): with more, a sideways phone lifts the road and the HUD's plank covers him. Not a check, because a tall level cannot always do it.
- **Thirsty flower**: `thirsty: [{ x: 3355, floor: 900, id: 'f' }]`, in a pourer's range (36 px inside it), clear of a cloth's mouth. 3 pours on Normal, 1 on Easy, then a
  bounce bloom. Its ledge: up to 230 over the road, its face about 90 px past the flower (at 160 px the kid bot fell short). 28 s near it (Easy 14) and the butler waters it himself.
- **Butler with a cup**: `butlers2: [{ kind: 'cup', x: 1950, floor: 900, id: 'c' }]`; the last one `bow: true`. Stand still in front 0.8 s and he puts it away for good.
  Walked into, it is drunk (1.2 s sit). Never solid: hop him or walk by. Not where a butler pours.
- **Dot's tug**: `tugs: [{ kind: 'drawer', x: 960, floor: 1100, id: 'd' }]` (x = the chest's middle; the drawer comes out toward the way on; its top 78 up, 40 to 96) or
  `{ kind: 'cloth', cloth: 'a', id: 'whip' }`. Stand still within 150 px 0.8 s. Easy: Dot goes by herself after 4 s near it; Normal: after 5 s she waits at the ribbon.
  `refuse: true` (`say` if not "Not here. They'd wake."): she shakes her head. A ledge that NEEDS the drawer: 195 to 225 over the road, 80 to 90 px past the
  drawer's end. The chest is scenery, not a floor.
- **The trolley's silk rail**: `trolleys: [{ x0: 1190, x1: 2130, floor: 900, rail: 'only' }]` over ONE gap. It WAITS at the bank he is on, leaves 0.35 s after he steps on
  its TRAY, drives him over at 90 px/s, stands till he is off, and after a miss comes back beside him. `rail: 'only'` = the ride is the way: the gap must be 720 or
  wider (a perfect flight clears 620 on Normal, 680 on Easy). `rail: true` = he may also jump it. Clean at 340, 600, 720 and 800 px; wider not tried. Needs 92 of
  bank under its body at each end inside x0..x1, 180 bark past each end, and a pool (`softWater`) under the whole gap or a flag within 700 before it. 200 px back
  from the gap at both ends: no shy orchid (refused), nothing tall. Dot's line is the piece's own. Two in one level: fine.
- **Tagged pot**: `tagPots: [{ x: 620, floor: 900, tag: 'Mr. Pokey' }]`, 12 letters at most.
- **Sleepers**: `sleepers: [{ x: 2600, floor: 700, face: 'right' }, { x: 3000, floor: 700, note: 'w5_note' }]`. `note` = the empty chair, one a level; bark 90 px each side.
  Do not lay the note in `finds` too. **The bell** is drawn small toward its true place from up to 4,200 px off, whatever the height.
- **A line that waits on a piece**: `says: [{ x, text, on: 'rude:whip' }]` (a named tug, cup or flower; `rude:note`). For "Sorry! Not sorry." and "No tea. Thank you."
- **The tree with three ways** needs no new piece: `nets`, `climbs` and thin `floors`. Copy `TREE_ROW` / `treeToyLayout` (`src/game/direct/rudeHarness.ts`): net, vine and first
  bough within 435 px, so all three show on one upright screen (about 440 px). The config must say `travel: 'up'`, or a wall stops him 35 px past the shrine. Each way
  ends ON the deck. **A crumbling bough is never the only way** (it grows back only after 30 s and only off his screen; on a tree a miss is no respawn). A net hung over a break:
  the far floor at least 58 under its top. Storeys may fold back: the bots read the way off your nets, climbs and floors (`tools/inspect/treePlan.ts`). A net's top 70 over its deck, its side at the deck's end. **Never boughs over a net**: a jump there grabs the net.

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
The tail tip behind the hem and the pot's tag are small code-drawn touches. Also owed: Pokey's sleepy sit frame (ENG-W5A's, still his 'blink' standing). The sheets above are asked for as the stage starts, not in stagePreload.ts: add the painted sheet there.

## The bar, at code head 6503b72762e0d36cd552530f8e70ad73ce67a111 (clean worktree; later commits hold only stills, logs and this page)
| line | result | log |
|---|---|---|
@@BAR@@

## What changed (file:line)
- New: `src/game/w5Rude.ts` (rules: stepCloth, stepPourer, stepThirsty, stepCupper, stepTug, stepCamp, bellSeen), `w5RudeLay.ts`, `w5RudePlay.ts`
  (controls, step, restartRoom), `w5RudeLook.ts`, `direct/rudeHarness.ts`, `tools/inspect/rudeBot.ts`, `tools/engine/w5gtoybar.ts`, `w5gshoot.mjs`.
- Hook lines, each marked ENG-W5G: engine.ts :2261 (the slide down at a cloth's mouth), :3092-3096 (the creep), :8539 (one Dot), :11655, :11695; w5Play.ts; w5Kit.ts `rude`;
  w5Lines.ts; dotTips.ts; lay.ts :53, :282, :1387; threadFixtureStage.ts; firsttimer.ts (the rude hook in pad(); no "fell back" while a rude piece has him; trolleyPad skips a rail) (a rude piece at work is no "fell back").
- The rail (b2e97b7fb; it waits: 096de8c0c; its look: 6503b7276): w5Kit.ts `Trolley.rail`, `RAIL`, `stepRail`, `onLanding`; lay.ts `trolleyFaults`; w5Play.ts; `drawRail` in w5RudeLook.ts; test `trolleyRail.test.ts`.
- The bots up a folding tree (95ab62534): `tools/inspect/treePlan.ts`, rudeBot.ts `waysUp`, firsttimer.ts `treeFell`; test `treeFold.test.ts`. Only on a stage that travels UP by config.
- Tests: `w5Rude.test.ts`, `w5RudePlay.test.ts`, `rudeRow.test.ts`. RED on the base because the files do not exist there.
- Plants that go RED: the trolley's old round in place of the wait, the tree's plan off, the ride skill off (the kid falls), the pour ahead of him, no ease from the drawer, a kept count through a restart, each bot skill off, 20 bad placements refused.
- ROOM-RESTART: `w5.rude.restartRoom(box, t)`. The camp's note is not restarted (a note given stays given).

## Pictures (upright 390x844 and sideways 844x390, 2x, saved as JPEG)
`pics-rail/` (what the lead asked for by name), `pics-cloth/`, `pics-tugs/`, `pics-butlers/`, `pics-flower/`, `pics-camp/`, `pics-tree/`: every state, both shapes. Cloth, tugs and
rail are from the final code; butlers, flower, camp and tree from 28e1a4fef (their code has not changed since; the bump did, and is not in them). I looked at every one.
**Rough, said plainly:** 1. **Sideways, on a road with much earth under it, the progress plank hides the pouring butler** (`pics-butlers/2-poured-on-he-sits-sideways.jpg`): the pour still shows, he does
not. The fix today is the 250 px of earth; a tall level needs a look up from the camera, not built. 2. The last butler's bow is his hurt pose. 3. The cake shows beside the pot in his rest. 4. The bough
is trunks end to end, the joins show. 5. The chest is a stretched crate. 6. A flat edge at the sleepers' laps. 7. He is poured on in his 'blink' standing frame, not a sit. 2 to 7 wait on ART-W5C and ENG-W5A.

## Found, not mine
- In `pics-tree` the deck's and the vine's trunk pictures show a cut end where a climb stops (the engine's trunk art, the same on World 4's climbs). Not traced.

## Learned
- Never shoot stills from the tree you are editing: the page server reloads and half the shots die. A clean worktree fixed it.
- A bot that fails is not always the bot: my folding toy had a crumbling bough as the only way, which would have stranded a child too.
- A check that compares nothing passes: `sim.p.lives` does not exist, and undefined equals undefined. The type checker caught it; I had run the test first.
- I told the lead the fern at the landing was the bank's; it was the trolley's own. Find the line that draws a thing before naming its owner.
- A time typed ahead of the clock went to the lead ("10:25", the clock said 10:22). Paste it from `date`.
- Bots passed the butler while his whole count was off the top of a sideways screen. Only the stills showed it.

## Hours
Start line 9:27 AM ET; @@END@@. Cost: not read.
