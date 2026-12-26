# DIRECT-61 REPORT: 6-1 "The Root Maze", the floor breaks

STATE: DONE. The level is 104a322064f772bbef550b93c5564cc4083d4ca1 on t-direct-61: 6-1 on World 6's last hash 112f92b07621b408034e413fc99729cd1a5a10b4. The lead played it whole,
both ways up, and ACCEPTED it as my last hash for the join (5:54 PM). Later commits on the branch are this report and stills only.
EXACT NEXT STEP: READ-2 reads the changed places; ENG-W6A joins 104a32206; the whole suite once on the joined head. The last section is how it stands, the rest is in the order it happened.

## The level (src/game/direct/level61.ts)
The floor breaks three times. A SURPRISE: he drops from a ledge onto a plank walk; it sags, he looks at us, all of it goes, and the water is clear. A CHOICE: he sees the clear
water under the next one. A DANGER: the fifth of the last six stumps is two of those planks, over gray.
Places one can name from a still: the braided gate, the high root, the plank walk under the great gate, the long pool, THE ROOT MAZE (braided roots over and under him), the reeds,
the old boathouse, the mud pool, the great root, the bare water of the crux, the last stair.

## The lead's six points of 11:33
1. **The crux must cost: half done.** It costs whoever reads badly, not whoever reads well. See below: it is your choice.
2. One picture for a minute: cured with the places above. The crux is bare on purpose.
3. The flat box at the start: now a deep clear pool with a sunken limb he wades across.
4. The mud's straight edge: gone (still 8a-in, sideways).
5. The bell's line goes on the bank after the first pool.
6. The drop: eight stills half a second apart, both shapes: stills/drop-and-crux-upright.webp and -sideways.webp. The music sinks away as he steps off the ledge.

## Counts, on this layout, touch
| Normal | plays | tries lost, median (least to most) | at the crux | lifted on by the tool | time |
|---|---|---|---|---|---|
| kid | 20 | 1 (0 to 3) | 0 (0 to 1) | 0 | 2:20 to 2:30 |
| adult | 20 | 0 | 0 | 0 | 2:23 to 2:33 |
| slow child | 5 | 2 (2 to 3) | 1 (0 to 1) | 0 | 3:42 to 4:19 |
| kid who never looks at the rings | 8 | 2 (1 to 5) | 0 (0 to 3) | 1 | 2:04 to 2:15 |

Easy, 6 plays each: kid 0 (0 to 1), adult 0 (0 to 2), 0 lifted. Easy's adult ran 2:07 to 2:09 on an earlier lay; not timed since.
- Your aim was child 3, grown-up 1. **Both are under it.** These bots read every ring without a mistake.
- What looked like the crux's cost at 11:20 was not fair: an otter that had not started when he looked, a wide gap before a narrow stump (two jumps carry him 270 to 300 px), and a high bough
  from which he glided over the flag. All three are gone.
- THE BREAKING WALK: 480 random thumbs, a third running back from the creak, all in the clear water (an earlier lay of the same walk); the level's test flies 80 more on this one.
- The shared hand (version 1.1) does not know water or rings. It is not run on this last crux.
- Straight running 11% of the level and one-road ground 37% (your 35%), both measured one lay earlier.
- Own test 9 of 9; tsc clean; generality PASS; heldcheck PASS; 100 petals (101 on Easy).

## YOUR CHOICE at the crux
There is a version where every kid and every adult lost exactly one try there (6 plays each, nobody lifted). Wider hops, stumps up and down. The try goes to an otter just past stump 3, and
**an upright phone does not show that otter from stump 2**. So it breaks your own order that each otter can be read from the stump before. I did not lay it. I would keep the fair one,
and let a real child tell us.

## Rough, plainly
- The otter who sits is not in yet: his stump is the third of the reeds, x 16,784 (Easy 16,052). His line is not said until he is.
- No caiman, and no tall stilts far off.
- Dot may say one of World 6's old lines after a fall ("Up, up, before the mangrove gets ideas."). It is not on your list. Keep it?

## The old 6-1
Its rolled layouts and its place on the rolled list are gone. Tests moved to a stage that has the thing: artDress (6-2, 6-3), settingDials, dark, walkedPath (6-3), vineFeel and camRepick (6-7).
Its row was dropped from game, w6Game, w6Swing and w6SwingRoute; pipeline and worlds/w6 use the id only to build a kit. All of these ran green, some of them while I was still merging:
they run again with the suite.

## Not run, plainly
The whole unit suite on this head (the lead, 3:57 PM: once for all of World 6, on ENG-W6A's joined head), the lines trace, a play on the built page.

## Learned
- A long breaking walk needs a drop onto it: a child who hears it creak runs back, and then stands over a hole.
- Test a danger with a bot that ignores it. If it does as well as one that looks, the danger is decoration.
- After a wide gap, a wide stump. No petal in a crux. No high ledge before one.
- Read WHERE a try is lost before calling it difficulty: three of mine were traps.

## After the lead's play of 67d706c93 (12:10 PM)
- **The crux, one step harder by what he sees.** An otter past stump 2, then the pair past stumps 3 and 4: both in view upright from the MIDDLE of stump 3, turn about, both down for one short moment a round. Stills `pair-upright.webp`, `pair-sideways.webp`.
  - 37 kids: median 1, mean 1.0 tries on the level (0 to 4). 37 grown-ups: mean 0.2 (0 to 1). **0 lifted.** Under the aim of 2 to 3 and 1.
  - Why not more: the tool lifts a bot after three falls from one place, so one place that costs 2 to 3 lifts somebody. Of 55 shapes searched 3 cost more than this one, and each of the 3 lifted 1 to 3 bots once played on enough seeds.
  - Bots that ignore the rings lose about 3 on the level, kid and grown-up (measured on the numbers just before the last two stumps were widened).
- **The otter who sat** (ENG-W6BASKET) sits on 6b's third stump with his line. Stills `sat-upright.webp`, `sat-sideways.webp`.
- **The blue fish is out**: an otter in each place it had.
- Learned: the stump after ANY leap he cannot look out from first must catch two jumps (gap and stump 260 or more); a tall stump (70) catches a kid's double jump that sails over a low one; look at a fall's last ten frames before blaming the danger beside it.

## The lead's three last things (1:00 PM), on World 6's third push 9c329d67d
- **The treasure under the second boards**: a heart under four petals, 80 deep. The walk hangs 112 up now (was 200), so a phone held sideways shows them too. Stills `second-boards-upright.webp`, `second-boards-sideways.webp`. No bot takes the swim still (0 of 30: child 6, kid 12, adult 12, counted just before a 10 px move of the petals): they run for the door. Whether a child does is Matt's or a child's play to say.
- **The early hard place**: one 150 px gap in the high root (Easy 96), an otter up through it. Whoever runs without reading loses a try there; the bots that read do not.
- **The world ends 290 px under the water's top** (was 700): upright the gray is about a third of the picture. The pools are 250 deep (were 330). Still `ends-sooner-upright.webp`.
- 6b's stumps 110 wide (were 106): one kid in 28 had been lifted there.
- "Hold your thumb where you want to swim." is in. So is "Slide down to dive. Let go to float." (both were over the 8 words of a move tip).

## After READ-2's cold read (1:44 PM), on World 6's fourth push 70fc7b877 with ENG-LIGHT, ENG-W6HERD and ENG-W6BASKET
- **Arches**: four, were twelve. One waded under, one climbed over, two swum through; each foot on the bed or a stump table; a test pins it.
- **Boards are safe**: a test walks every board against every otter. It found a second place, on Easy, by the first gap.
- **The blue turns** in a pool of its own (7b). Cause of the old fault: a front `from: 'right'` starts while he is SHORT of its point, so it had been coming since the boards. Now 3.5 to 4.8 s from Dot to the edge, a sunken limb under the first gaps, the last gaps deep.
- **The end**: three walks with a hop between them, and every piece falls; a glide; the claw root; the door. Normal: 10 of 10 kids and 10 of 10 grown-ups hang from it, 9 s from the flag to the door. A slow child mostly falls (5 of 6), swims, climbs the steps to the same door in 15 to 21 s, no heart.
- **The sitter** sits in front of him (`near: 1050, stay: 4`); **a sleeper** floats over the deep dive.
- **Pace** (ENG-W6MUD's wayPace, a134b67a4): whole on both settings (162 s and 151 s), before Easy's last gap went from 190 to 226 px.
- Learned: a hole he can hop back in front of holds him for good (twice in this level: the first bridge, the last): let every piece fall, or show him a way down. `from: 'right'` on mud is for one who swims left.
- OPEN, not the level's: `fallEnds.test` wants him standing on the bed of blue water, he swims; `heldcheck` does not know a claw root that grows out of a trunk (`stiltRoots`).

## After READ-2's second read (3:32 PM), with the gray's law ef97eb376
- **The gray costs everywhere** (the lead's law): the sunken limb is 40 deep and ends under the second gap, before a runner meets the gray. Dot speaks 2.5 s or more before it reaches him, at any speed. A test pins it.
- **The sitter** sits on the first stump, so his line comes while Pokey is on or over the bank's end, with no danger beside it. Seen in 23 of 23 plays, 2 s from his leap to Pokey passing (1.4 s of it sitting).
  Was the line the reason for the hearts there? The bots, who cannot see a card, lose the same with it and without it (10 falls in 24 kid plays, both ways): so the row was the reason too, and it has two otters now, was four.
- **The mud pillar** is a mound now: one hop over it, or three scoops through it. The board over it ends before it.
- Not the level's: the sand cut square at x 21,330 and 21,470 (ENG-STEPFOOT has it), the arch picture's soft purple edge.

## The short bars, on 63ba8f823381d510cc20877b7a26b0589e22f2a4 (4:50 PM)
- **The bars on 4c35331aa found two real faults of the level, both on Easy, so I changed it after it was accepted:**
  - 6c's high boards ended over a short ground: a runner cleared the ground and fell in the next gap, three times over. castBots, fake thumb: 12 of 40 kids and 15 of 40 grown-ups lifted on Easy, 1 of 40 grown-ups on Normal. The ground is 360 long now (was 260). Stills `two-roads-end-*.webp`.
  - Easy's quickest kids came in under two minutes (117.3 s; 12 of 40 by touch). Easy has one stump more in rows 3, 6b and 6c.
- castBots, seeds 1 to 40, fake and touch, both settings, all five tiers (the expert on Normal alone): **40 of 40 each, 0 lifted**, the quickest 123.4 s (kid, Easy, touch).
- The lock against ef97eb376, 16 layouts: 101 of 102 stages unchanged, only 6-1 moved. drawcheck 6-1 PASS both shapes. tsc clean. Own test, handMadePace, fallEnds, dotLines 38 of 38. heldcheck and generality PASS.
- **Frame time: RED, and World 6's own rolled 6-2 is red the same.** So most of it comes with the world's look. Against 4-3 (bar 1.2x), first walk, 1,500 frames upright and 700 sideways, on 4c35331aa: 1.29x upright, 1.37x sideways. Second walk, 700 frames, on 63ba8f823, with World 6's own rolled 6-2 beside it:

| middle ms (95th) | 6-1 | 6-2 | 4-3 |
|---|---|---|---|
| upright | 50.3 (87.6) = 1.43x | 55.2 (140.5) = 1.57x | 35.2 (79.1) |
| sideways | 49.1 (73.1) = 1.33x | 48.2 (102.5) = 1.31x | 36.8 (65.9) |

  What a frame paints upright, in whole screens: the far strips 2.56 in 6-1, 1.37 in 6-2, 1.46 in 4-3; the soil's shading 0.83, 1.19 and 0.34. These are this machine's times, not a phone's.
  Not known: why 6-1 paints nearly twice 6-2's far strips. The level names no strip; its height may be the reason.
- The one kid in 40 lifted at the crux on 4c35331aa (x 23,794, fake thumb) did not come back on these 40 seeds. The crux itself is unchanged, so another seed may show it.
- Learned: run castBots with the FAKE thumb as well as touch before calling a level done: the trap showed on the fake one only.

## The last bars, on 104a322064f772bbef550b93c5564cc4083d4ca1 (5:29 to 6:00 PM)
- The merge: one stop, `lay.ts`, the hash's side. No line of the level changed.
- castBots, seeds 1 to 40, fake and touch, both settings, five tiers (the expert on Normal alone): 40 of 40 each, **0 lifted**, the quickest 123.4 s. The same to the digit as before the merge.
- **Frame time against 4-3 (bar 1.2x): GREEN.** Upright 34.7 ms against 33.3 = 1.04x (95th 60.1 against 58); sideways 39.9 against 35.9 = 1.11x (95th 63.9 against 62.9). 1,008 and 708 frames. The bots were done, the lock ran beside it.
- drawcheck 6-1 PASS both shapes. The lock against 112f92b07, 16 layouts: 101 of 102 unchanged, only 6-1 moved. Types clean; 59 of 59 tests (own, handMadePace, fallEnds, heldUp, dotLines, w6Gray, flagSpan, flowerReach); heldcheck PASS, generality PASS, sandCuts: no ruled cut.
- 188 stills of every beat, Normal, both shapes, no page error; I looked at about 30 of them. Stills `final-upright.webp`, `final-sideways.webp`. The claw root's great trunk leans a little and stands well; no hollow or broken bough shows on it here.
- **Rough, still there:** sideways, the sitting otter's line slides over Pokey for a moment on the second leap (x about 14,500), no heart lost.
- NOT RUN: the whole unit suite (once on the joined head, the lead), the lines trace, a play on the built page.
- Time: the first draft was pushed 10:28 AM, the last hash 5:29 PM: seven hours, with waits for World 6's pushes in it.
