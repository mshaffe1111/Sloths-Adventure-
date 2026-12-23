# DIRECT-61 REPORT: 6-1 "The Root Maze", the floor breaks

STATE, checkpoint (b): playable from start to door on both settings, on World 6's base 393b8e97795d14279a67d455ceca75b7452d6361.
EXACT NEXT STEP: merge the join with the lunch bell, the soft mud and the look-along when ENG-W6A names its hash; lay the three rows (places below); then the long bars on one head.

## The level (src/game/direct/level61.ts)
The floor breaks three times. A SURPRISE: he drops from a ledge onto a long limb, it goes 1.1 s later, all of it, and the water is clear. A CHOICE: he sees the clear water under
the next one and may stand still on purpose. A DANGER: the fifth of the last six stumps is one, over gray.
Clear water comes before any gray (the lead, 12-23): a knee-deep pool on the only road, about two seconds from the start. He wades there and never swims, so his surprise is whole.

## Counts (copied from the logs beside this page)
**Nobody was lifted on by the tool: 0 of 72 plays**, 8 seeds a bot, touch (cost-normal.txt, cost-easy.txt; on the head before the merge).
| Tries lost, median (least to most) | kid | adult | slow child | middle | expert |
|---|---|---|---|---|---|
| Normal | 1.5 (0 to 4) | 1 (1 to 2) | 2 (0 to 4) | 0.5 (0 to 3) | 0 (0 to 3) |
| Easy | 0 (0 to 0) | 0 (0 to 1) | 1 (0 to 2) | 0.5 (0 to 1) | no such bot |
On the merge, 4 seeds a bot, Normal: 0 of 20 lifted; kid 1, adult 0, slow child 2.
The grown-up is on target (1). **The kid is under it (1.5, asked 3).** I would leave it: the bots read rings without a mistake, a child will not.
- Time: kid on Normal 2:23 to 2:29 (4 plays), adult on Easy 2:07 to 2:09 (3 plays). Nothing under 2:00 in the plays I timed.
- A kid who never looks at the rings: 1 to 4 tries on both settings (6 plays, an earlier lay). Before I set the rhythm he lost no more than one who looked, so the otters did nothing.
- THE BREAKING WALK, flown by 480 random thumbs (walk.mts), a third of them running back from the creak: 480 in the clear water. In the level's test, 80 more.
- The two shallow pools: one flick gets him out within 3.5 s from anywhere; he never swims there (pools.mts).
- The shared hand, version 1.1 (40 to 60 a crossing): sure 0 everywhere. Child: about 10 in 100 at the first gray and on the stairs, 15 at the first leap of 6b, 8 out of the mud, 0 at the crux.
  It does not know water or rings: it calls the hop into the second shallow pool impossible (pools.mts shows it is not), and it says nothing about the otters. The crux is hard by its otters, not by its leaps.
- Straight running, Normal: 15% of the level, five stretches over 700 px. The two rests are the high root (6.1 s) and the last ledge (4 s); 5.2 s at the start is the first clear pool.
- Ground with one road: 37%, against your 35%. Held 500 px or more on one height: 4%.
- Its own test 9 of 9; tsc clean; generality PASS; heldcheck 0 RED; 107 petals (108 on Easy).

## Marked and waiting (MARKS_61)
- The bell and the hushed birds, x 240. Dot's line is there already.
- The soft wall of the brave way, the hollow's far side: x 15,492 (Easy 15,054).
- The otter who sits: the third stump of 6b, x 16,602 (Easy 16,052). His line is in the list of words and is not said until he is there.
- The one slow look along the crux. Until then Dot flies to stump 4 and back.

## Rough, plainly
- The gate is a hanging block of earth. ART-W6 has cut a black gate; nothing in the level's rows can place that picture.
- Nothing in 6-1 yet shows the caiman sliding in, or the tall stilts far off.
- Upright, not all of the crux is in view from the flag (from the flag to the second otter it is about 1,210 px; the view shows 440).
- In beat 7 the boards look much like the boughs beside them. Only the missing stilts tell them apart.

## The old 6-1
Its rolled layouts and its place on the rolled list are gone. Tests moved to a stage that has the thing: artDress (6-2, 6-3), settingDials, dark, walkedPath (6-3), vineFeel and camRepick (6-7).
Its row was dropped from the lists in game, w6Game, w6Swing and w6SwingRoute. pipeline and worlds/w6 use the id only to build a kit; I left them.
Run so far, all green: artDress, settingDials, w6Swing, w6Game, seeds, stageBackdrops, game. **Not run since the change: vineFeel and camRepick whole, dark, walkedPath, w6SwingRoute, pipeline, worlds/w6.**

## Not run, plainly
The whole suite, the lock, castBots seeds 1 to 40, drawcheck, frame time against 4-3, the lines trace, a play on the built page.

## Learned
- A long breaking walk needs a drop onto it. A child who hears it creak runs back, and then stands over a hole.
- Test a danger with a bot that ignores it. If it does as well as one that looks, the danger is decoration.
- Whoever leaps in a fright leaps twice: the landing after a breaking step must be broad.
- Never edit a source file while the still tool is loading the page.
