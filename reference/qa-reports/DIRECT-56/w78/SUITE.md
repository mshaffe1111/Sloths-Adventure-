# The whole suite on 1f42f8d56 (7-8 on t-eng-w6a 40f1b5c0f6), 12-24

**OUT OF DATE.** This is a list of an old tree. REL-52's whole list on the newer `db78a544e` counts. On t-eng-w6a `b0a965a38` stageQuality's time, climb and landing tests are green, and it reads 7-8 at 136.7 s. The two files that ran out of time here were stopped, not finished.

One process a file, two or three at a time, 1:33 to 5:20 PM ET. All 1,264 files had their run: 9,287 tests passed, 25 files are not green (23 red, 2 out of time). Two of those (`darkBots`, `w3Tower`) ran into my own limit of 1,700 s and say nothing yet; they run again alone.

The files that are not green, each with the first lines of its error. `darkBots` ran into my own limit of 1,700 s and says nothing yet.

## src/game/artUse.test.ts (1 red, 1 green, 77 s)
- every packed piece and art file is drawn, or on the reasoned allow-list (which only shrinks)

```
'bosses src/game/bossAtkData.ts#colCrystal'
```

## src/game/ciTests.test.ts (1 red, 3 green, 1 s)
- every test file is run by CI, or is on NOT_IN_CI with its reason (which only shrinks)

```
'src/game/pieces/pieceSounds.test.ts',
'src/game/pieces/stoneSays.test.ts'
```

## src/game/climbTime.test.ts (1 red, 4 green, 8 s)
- the route model agrees with the old chain model on the old builder's own climbs: within 10% each, and reads short on average

```
old climbs: 7
```

## src/game/directLevel32.test.ts (1 red, 21 green, 13 s)
- a stage that is not in the registry gets exactly the stage it got before (three samples, compared whole, both settings)

```
no hand-made climb is left on the old builder to sample
```

## src/game/fallEnds.test.ts (1 red, 6 green, 434 s)
- planted: one of the floors that keep a hole shut taken out: he comes down somewhere else and it is caught, on every level and both settings

```
7-10 normal
```

## src/game/findHints.test.ts (1 red, 1 green, 0 s)
- find hints: short (under 12 words, so two or three lines on a card), and no filler

```
w7_book: 12 words
```

## src/game/finds.test.ts (1 red, 8 green, 147 s)
- each find sits in its own stage, on ground the player can reach, clear of the start and exit

```
7-8: away from the start and the exit
```

## src/game/handMade.test.ts (1 red, 5 green, 26 s)
- from World 6 on: every climbing vine stands in front of a bough, never in it or on its face

```
'7-2 normal: the vine at 5139 tops out in the bough 5139-6465',
'7-2 easy: the vine at 5041 tops out in the bough 5041-6367',
'7-4 normal: the vine at 5816 tops out in the bough 5794-5824',
'7-4 easy: the vine at 5816 tops out in the bough 5794-5824'
```

## src/game/flowerReach.test.ts (1 red, 8 green, 176 s)
- every flower, fruit and leaf in every stage is somewhere he can get it

```
'7-5/1 flower (10060, 764)',
'7-5/2 flower (10060, 764)'
```

## src/game/handMadePace.test.ts (18 red, 27 green, 153 s)
- 7-1 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-1 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-2 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-2 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-3 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-3 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-4 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-4 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-5 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-5 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-6 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-6 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-7 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-7 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-9 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-9 easy: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-10 normal: two minutes or more for the quick player, and never over 4 s with nothing to do
- 7-10 easy: two minutes or more for the quick player, and never over 4 s with nothing to do

```
"the quick player's run ends shrine, lifted on 10 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 7 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 22 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 22 times: nothing can be read off it"
'52 s for a quick player: 120 or more',
'nothing to do for 5.4 s, from x 3840 to 3981 at y 1000 (45.2 s in): 4 at the most'
'51 s for a quick player: 120 or more',
'nothing to do for 5.8 s, from x 3743 to 3856 at y 1000 (43.5 s in): 4 at the most',
'nothing to do for 4.1 s, from x 3105 to 3540 at y 1681 (28 s in): 4 at the most'
"the quick player's run ends shrine, lifted on 10 times: nothing can be read off it"
"the quick player's run ends stranded, lifted on 13 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 4 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 4 times: nothing can be read off it"
"the quick player's run ends shrine, lifted on 3 times: nothing can be read off it"
```

## src/game/helpAt.test.ts (1 red, 2 green, 24 s)
- only the hand-made levels where a fall or the gray water takes a heart carry it, and they say 2; every other stage nothing

## src/game/levels.test.ts (3 red, 12 green, 232 s)
- every shipped level passes the reachability validator
- every level has a flag every ~1500px (never more than 2300 apart) and a lives-safe spawn
- random layout variants are always beatable, and the same variant gives the same layout

```
'flag gap 2419'
```

## src/game/petals.test.ts (2 red, 1 green, 236 s)
- every stage the game builds keeps the petal rules (Worlds 1-10, Normal and Easy, rolls 1-2)
- spread out (Matt, 2026-10-30): the long petal-free stretches are few; every world but its special stages runs at most 2 screens without a petal

```
'7-3 roll 1 normal: 13 petals on one screen at x=2970 (at most 6)',
'7-3 roll 1 easy: crowded',
'7-3 roll 2 normal: 13 petals on one screen at x=2970 (at most 6)',
'7-3 roll 2 easy: crowded',
'7-4 roll 1 normal: 2 petals stand in solid rows',
'7-4 roll 1 easy: rows',
'7-4 roll 2 normal: 2 petals stand in solid rows',
'7-4 roll 2 easy: rows',
"7-5 roll 1 normal: petal #19 at (18087, 866) hangs below a required jump's arc",
"7-5 roll 1 normal: petal #23 at (19407, 766) hangs below a required jump's arc",
"7-5 roll 2 normal: petal #19 at (18087, 866) hangs below a required jump's arc",
"7-5 roll 2 normal: petal #23 at (19407, 766) hangs below a required jump's arc"
'7-1: 7265 px from 5270',
'7-1: 4770 px from 500',
```

## src/game/roadBots.test.ts (1 red, 9 green, 30 s)
- a child who is put out of a carving goes in again, and comes to the door

```
he was put out of none: take another seed
```

## src/game/sleeperView.test.ts (1 red, 5 green, 4 s)
- the rest: the big one is a step beside the shelf, if it can be leaned there, and by its back he gets on to the shelf; without it the shelf is out of reach

## src/game/stageModes.test.ts (1 red, 8 green, 5 s)
- the data: a stage laid down reads down, every climb reads up, the rest name nothing (right); and the data agrees with what the builders lay

```
'down'
```

## src/game/skills.test.ts (1 red, 7 green, 378 s)
- no stage needs a rope before the skill is guaranteed, and every stage stays beatable

## src/game/w5Draw.test.ts (1 red, 6 green, 1 s)
- ENG-W5D: no box stands in a hollow any more (the lead, 12-22: flat brown see-through boxes behind the jellies), and the far table is behind the ground

```
"render(): the far things 10059, the engine's own ground -1, World 5's back layer 25186 (in that order)"
```

## src/game/w5Lips.test.ts (1 red, 4 green, 8 s)
- 7-1 in the real engine: every lip in the stage (its soft pits' steps and banks, its stumps) is climbed by a flick leaning either way

```
7-1 seed 1: 19 lips
```

## src/game/waysCheck.test.ts (2 red, 4 green, 33 s)
- planted: whoever can come by the last face untrodden and over the top is shut in with his friend, and it is named; a face he cannot come by is none
- a walk-under slot counts on a floor he comes to while it stands so, and a stage without a tower is not its business

```

and without its rows the tower cannot be climbed
```

## src/game/zones.test.ts (2 red, 20 green, 200 s)
- every ordinary World 3 to 10 stage has its zones, and Worlds 1 and 2 have none
- every zone stage passes the validator (waitable, jumpable, nothing hostile inside)

## src/game/gen2/darkBots.test.ts (? red, 0 green, 1700 s)

## src/game/stageQuality.test.ts
- every ordinary stage takes the typical player at least 125 s and the quick player at least 95 s (all 100 stages, several layouts)
- the stages AS PLAYED grow from about two and a quarter minutes in World 1 to about four in World 10, and none runs past five
- ascents take at least two minutes and ten seconds from World 1 on, and every ascent in every layout has a route up
- animals stand clear of take-offs and landings; narrow landings are rare and late
- every kind of animal the game defines turns up in the stages (the frog too: the Naturalist badge needs it)

```
'7-1 played: typical NaN s',
'7-1 played: fast NaN s',
'7-2@null: typical 121 s',
'7-2@371001: typical 121 s',
'7-2@664213: typical 121 s',
'7-3@null: typical 23 s',
'7-3@null: fast 18 s',
'7-3@371001: typical 23 s',
'7-3@371001: fast 18 s',
'7-3@664213: typical 23 s',
'7-3@664213: fast 18 s',
'7-4@null: typical 98 s',
'7-4@null: fast 86 s',
'7-4@371001: typical 98 s',
'7-4@371001: fast 86 s',
'7-4@664213: typical 98 s',
'7-4@664213: fast 86 s',
'7-5@null: typical 120 s',
'7-5@371001: typical 120 s',
'7-5@664213: typical 120 s',
'7-6@null: typical 82 s',
'7-6@null: fast 67 s',
'7-6@371001: typical 82 s',
'7-6@371001: fast 67 s',
'7-6@664213: typical 82 s',
'7-6@664213: fast 67 s',
'7-7@null: typical 71 s',
'7-7@null: fast 59 s',
'7-7@371001: typical 71 s',
'7-7@371001: fast 59 s',
'7-7@664213: typical 71 s',
'7-7@664213: fast 59 s',
'7-8@null: typical 16 s',
'7-8@null: fast 13 s',
'7-8@371001: typical 16 s',
'7-8@371001: fast 13 s',
'7-8@664213: typical 16 s',
'7-8@664213: fast 13 s',
'7-9@null: typical 106 s',
'7-9@null: fast 86 s',
'7-9@371001: typical 106 s',
'7-9@371001: fast 86 s',
'7-9@664213: typical 106 s',
'7-9@664213: fast 86 s'
'7-1'
7-2@null: climbs in 121 s
frog never spawns
```

## src/game/walkUnderSlot.test.ts
- the known list: exact on layouts 1-2 of every live stage (a NEW slot and a listed one gone both fail); never 3-6, 3-7 or 3-8. Layouts 1-16: tools/engine/slotcheck.ts (CI)

```
'7-4|x5236|right|shelf x5236-5794 y700 normal L1',
'7-4|x6132|left|shelf x5574-6132 y1045 normal L1',
'7-4|x6280|right|shelf x6280-6838 y2425 normal L1',
'7-4|x6280|right|shelf x6280-6838 y3115 normal L1',
'7-4|x7176|left|shelf x6618-7176 y3460 normal L1',
'7-4|x6280|right|shelf x6280-6838 y3805 normal L1',
'7-4|x6628|right|shelf x6628-7186 y5185 normal L1',
'7-4|x5236|right|shelf x5236-5794 y700 normal L2',
'7-4|x6132|left|shelf x5574-6132 y1045 normal L2',
'7-4|x6280|right|shelf x6280-6838 y2425 normal L2',
'7-4|x6280|right|shelf x6280-6838 y3115 normal L2',
'7-4|x7176|left|shelf x6618-7176 y3460 normal L2',
'7-4|x6280|right|shelf x6280-6838 y3805 normal L2',
'7-4|x6628|right|shelf x6628-7186 y5185 normal L2',
'7-4|x5236|right|shelf x5236-5794 y700 easy L1',
'7-4|x6132|left|shelf x5574-6132 y1045 easy L1',
'7-4|x6280|right|shelf x6280-6838 y2425 easy L1',
'7-4|x6280|right|shelf x6280-6838 y3115 easy L1',
'7-4|x7176|left|shelf x6618-7176 y3460 easy L1',
'7-4|x6280|right|shelf x6280-6838 y3805 easy L1',
'7-4|x6628|right|shelf x6628-7186 y5185 easy L1',
'7-4|x5236|right|shelf x5236-5794 y700 easy L2',
'7-4|x6132|left|shelf x5574-6132 y1045 easy L2',
'7-4|x6280|right|shelf x6280-6838 y2425 easy L2',
'7-4|x6280|right|shelf x6280-6838 y3115 easy L2',
'7-4|x7176|left|shelf x6618-7176 y3460 easy L2',
'7-4|x6280|right|shelf x6280-6838 y3805 easy L2',
'7-4|x6628|right|shelf x6628-7186 y5185 easy L2'
```

## src/game/gen2/worlds/w3Tower.test.ts

