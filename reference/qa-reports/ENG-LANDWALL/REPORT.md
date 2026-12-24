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

# The second way: over the corner and into the cliff (a commit of its own on top)
**The fault, on Normal.** He creeps off a ledge, drops a few px with his middle just past the edge, pulls back within two or three frames, and walks on INTO THE CLIFF he has just left. The wall loop stops only one who comes from beside a wall; over its corner he never was beside it. 2-1's spot, named above as "still there", is one of these.
**The cure.** `physics.ts noDeeper`, asked in `engine.ts`'s wall loop: with his middle outside, he gets no deeper in. He is not pushed out. Nothing changes for: one who moves away; one still within what the landing catches (a foot on the corner lands as ever); a floor 40 px or less under that wall's top (a log at its bank: he walks up it); a slot narrower than he is; and World 5's lip, which takes him up first (240 drops at it: letter for letter as on main; my first version lost a third of them, and none of the 74,961 tries below showed it).

## Where it is on main
Every stage started, both settings, roll 1; at every free side of every solid he creeps off five ways and drops past the corner four: 74,961 tries. **On Normal it is in 73 stages: every one from World 2 to 9 with such edges but a few, and 1-6 and 1-8.** Of the 21,080 creeps on Normal, 8,574 ended in the cliff on main, 121 with the cure (the five paces were picked because they do it: this is how many EDGES have it, not how often a child meets it). On Easy 112 of 20,565, now 40.
The cure changes 9,119 of all tries. 8,812 of those had him in a wall on main. The other 307, each played again from a fresh start: 127 don't differ at all, and in 180 the first difference is him going some px deeper into the wall on main, then falling free.
Free of it on Normal in this count: 1-1 to 1-5, 1-7, 1-9 (the help on world 1 catches him sooner), 2-1 on roll 1, 5-8, 5-M, 7-2, 7-8, 8-7, 9-2, 9-7, 10-2, 10-4, 10-5, 10-8, and the boss stages of worlds 1, 2, 3, 5 to 10.
Still in a wall with the cure, 191 tries: low steps, as meant; ledges with a wall right on them, where only my test can stand him; and 3-9, x 3,947: there `stepWants` itself sets him 15 px into the wall. Not touched.

## Checked
`src/game/wallCorner.test.ts`, 5 tests, six planted faults red; `landingWall.test.ts` green; tsc, generality. NOT run on this second commit: the whole suite, the level bots on Normal (running), drawcheck.
