# The landing help and a wall on the ledge (ENG-W6HERD, 12-23; one commit on main ba83039a1)

**The fault.** A jump that falls a few px short of a ledge is set on to it (FORGIVE.landPx: 8 px, Easy 12). Nobody asked what stands there. With a wall right at the edge he was set 4 to 8 px into it, and from inside a wall is no wall: he walked through. Found in 7-7's room 4.
**The cure.** `physics.ts setInWall`, asked by `engine.ts onFloor`: where the shift would set him, who was outside, into a wall he can't hoist himself over, the jump is just short. Left as they were: a drifting log against its bank, and a low step up to 40 px on the ledge (5-1's seats: the help carries him over it). `lipHasRoom` was not used as it is: it looks 24 px in, and would have taken good landings away.

## Where it changes anything on main
Every stage started, both settings, rolls 1 to 4; every ledge with a wall on its edge played with 48 short jumps, on main and with the cure: 33,776 jumps. **Every jump that ends differently ended inside a wall on main. None does now. No other jump changed.**

| stage | setting | places (per roll) | what stands there |
|---|---|---|---|
| 1-6 | Normal | 4 | cliffs of stacked blocks, flush at the front: he was set into the rock |
| 3-6 | Easy | 4 | 90 px walls on a ledge |
| 3-8 | Easy | 6 | the same |
| 4-1, 4-2 | Easy | 1 each | a wall at the far edge |
| 4-9 | Easy | 10 | the tower's 70 px walls, every ring |
| 5-4 | Easy | 1 | a wall at the far edge |
| 5-2 | Easy | 4 | logs on logs |
| 5-5 | Easy | 4 to 6 | posts under the long logs: he was set into the log |
| 5-9, 6-7, 7-3, 7-7, 8-1, 8-2, 8-3, 8-5 | Easy | 2 each, elsewhere on other rolls | 90 px walls on a ledge |

Paper only (such a ledge is there, no jump of mine got in, or 5-1's low seats, as on main): 5-1, 2-1, 2-2, 2-4, 2-5, 2-7, 2-9.

On a bare ledge with a wall (600 short jumps, Normal): through the wall 96 times in 1-1, 78 in 1-6, 9 in 4-3 (the first stages help more); cured 0.

## Not this, and still there
In 2-1 (Easy, 3614,789, roll 2) he comes over a corner with his middle past the edge, slides down inside the face, and walks out through it. Another cause: the walls push back only who comes from outside. 20 of 1,200 jumps there. I have not looked for more places.

## Checked
- `src/game/landingWall.test.ts`, 6 tests: 4 red with main's behaviour, all green cured; five planted faults red (not asked; one side only; too wide; a wall that is down; the low step).
- The whole suite, over the cure as it was before low steps were left out: 2,318 tests green, all of `src/game/*.test.ts` among them, none red; the generators' tests were still running when this was written.
- tsc, generality. Rolls 5 to 16 of worlds 1 to 3: the same stages, no new one (on paper, not played).
- NOT run: drawcheck, clipcheck (nothing drawn changed), the level bots.

## The bots over the first cure (the lead's ask)
684 runs: child, middle and kid on the 16 Easy stages, 6 or 20 seeds each, and 1-6 on Normal, 20. main against the cure: **not one run differs**, in falls, hits, seconds or ending. No ledge to name.

# The second way: over the corner and into the cliff
**STATE, 11:35 PM ET, 12-23: NOT IN THE GAME. It waits till after the pause (the lead).** The code is two patches here, `git apply`: `second-cure.patch` on 11eb0efa3, `second-cure-on-world-6.patch` on my branch with the rebuilt World 6 in it. **Still to do: the slow half of the whole suite.** 2,318 tests had passed, none red, when it was stopped among the generator tests (`gen2/dark*.test.ts` on); drawcheck and Easy bots not run.

**The fault, on Normal.** He creeps off a ledge, drops a few px with his middle just past the edge, pulls back within two or three frames, and walks on INTO THE CLIFF he has just left. The wall loop stops only one who comes from beside a wall; over its corner he never was beside it. 2-1's spot, named above as "still there", is one of these.
**The cure.** `physics.ts noDeeper`, asked in `engine.ts`'s wall loop: with his middle outside, he gets no deeper in. He is not pushed out. Nothing changes for:
- one who moves away, or is still within what the landing catches (a foot on the corner lands as ever);
- a floor 40 px or less under that wall's top (a log at its bank: he walks up it), or a slot narrower than he is;
- World 5's lip, which takes him up first;
- one who rises and will be over that wall's top (let go of a liana by the bank, 2-1).

**This is the third version.** The first cost landings 6 to 12 px. The second (0af086a8a, WITHDRAWN: don't take it) stopped a leap off a liana by the bank in 2-1; the bots found that, 9 of its 13 changed runs.

## Where it is on main
Every stage started, both settings, roll 1; at every free side of every solid he creeps off five ways and drops past the corner four: 74,961 tries. **On Normal it is in 73 stages: nearly every one from World 2 on, and 1-6 and 1-8.** Of the 21,080 creeps on Normal 8,574 ended in the cliff on main, 127 with the cure (the paces were picked because they do it: this is how many EDGES have it, not how often a child meets it). On Easy 112 of 20,565, now 40.
The cure changes 9,112 of all tries; 8,812 of those had him in a wall on main. Still in a wall with the cure, 197 tries: low steps, as meant; ledges with a wall right on them, where only my test can stand him; and 3-9, x 3,947, where `stepWants` itself sets him 15 px in (not touched).

## The bots, main against the cure
**1,026 runs on Normal, 74 stages, child, middle and kid: 1,020 are the same to the last fall, hit and second. Six differ, and in all six main puts him into something solid.** `six-runs.webp`: red the solid, white his body, main left, the cure right.

| run | where they part | main | with the cure | the end, main / cure |
|---|---|---|---|---|
| 3-1 kid 4 | x 653, y 10,902 | walks in under a block 38 px over the floor, his head in it | stops before it | shrine, 193.5 / 193.6 s |
| 4-8 middle 3 | x 9,452, y 1,371 | slips under a door still rising, his head in its points | waits a third of a second till it is clear | shrine, 159.8 / 159.9 |
| 6-3 kid 3 | x 4,845, y 621 | off a ledge, pulls back, into the bank | stays at its face | shrine, 194 / 190.9 |
| 6-5 child 1 | x 15,982, y 598 | is carried back into the bank | stays at its face | the same sealed door, 251.6 / 243.5 |
| 6-6 kid 6 | x 10,317, y 631 | as 6-3 | stays at its face | shrine, 166.2 / 173.9 |
| 8-1 child 3 | x 20,669, y 795 | his head goes 40 px into the end of a log | stays beside it | shrine, 646.1 / 598.4 |

All the runs together: falls 4,588 / 4,581, hits 5,052 / 5,047, home without a rescue 691 / 692. (6-3, 6-5 and 6-6 are main's World 6, the one 0.10.23 replaces; the new World 6 is below.)

**The rebuilt World 6** (t-direct-62's, with this commit merged in): 162 runs, 6-1 to 6-9, 6 seeds each. 154 the same, 8 differ, all 8 home both ways, and in all 8 he was inside something solid without the cure (`world6-runs.webp`).
- 6-4, seven runs, x 677 to 640, y 744 (child 3, 4, 6; middle 1, 3, 5, 6): he jumps up beside a ledge. Without the cure his head goes into its side and bumps on its underside; with it he rises past it. All seven are home sooner, by 1 to 38 s.
- 6-2 child 3, x 15,190, y 703: jumps with his head into a wall that hangs over the way, and through under it with his head in the rock. With the cure he drops, and does it again lower: one fall more, 10 s longer.
- Not from this: the kid bot is stranded in 6-4 on 4 seeds of 6, with the cure and without.

## Checked
`src/game/wallCorner.test.ts`, 6 tests, planted faults red; `landingWall.test.ts` green; tsc, generality.
