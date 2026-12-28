# He drops into a rock through its edge: extent, cure, proof (ENG-BOTS2, Sun 12-27)

**The patch:** `rock-edge.patch`, one commit on 3c11ff9bd (0.10.29; main 4b212821e has the same tree, says the lead). Take it with `git am`. Tried on ENG-W6LEAF's f8cac8117 too: it applies, and the child who fell in at x 10605 gets through.

## What it was

1. **The edge.** Falling at full speed his feet pass a rock's top and the hoist's 26 px in one step. A few px over the end he is not on the top; and the side wall counts only for a body that was outside it a step before. Pressing back in, he went down through the rock.
2. **A push out of a moss run** (4-7, x 7250 and 39560, both settings) set him 40 px into the rock beside it.

## Extent on 3c11ff9bd (all 102 levels, both settings, `raw/tab.py` over `raw/sweep-3c11ff9bd.jsonl`)

| | Normal | Easy |
|---|---|---|
| free rock ends asked | 3,101 | 2,780 |
| he can drop in at | about 1,190, in 61 levels | 2, both in 4-7 |
| in how many ways of 268 | nearly always 1 | 2 and 8 |

What it cost at those on Normal: a life at about 490, a heart at about 430, out by himself or set back free at about 255, "held" at 22. Of the 22 he gets out of 21 by walking on, turning round or jumping; at one, the wall at the start of 7-9 (x 50), he did not in a minute of trying (`raw/held3.ts`). Its top is 420 px over the floor; whether a player can get up there is not proved either way.

The sweep puts him at each edge. It says where it can happen, not how often it does, nor that a player can reach that edge.

| ten worst (Normal) | |
|---|---|
| 7-9 x 50 | held |
| 7-4 x 4100 | a heart, 9.8 s |
| 4-7 x 7250 / 9030 / 11230 / 34950 | a life, 8.2 / 8.0 / 7.7 / 7.0 s |
| 4-1 x 20516 / 19996 | a life, 7.2 / 7.0 s |
| 4-6 x 18560 | a life, 7.1 s |
| 6-2 x 8978 | a heart, 6.8 s |

## The cure

`engine.ts`: who has come past a rock's top a few px over its end, and has not been set on top in that same step, is outside that end from then on: pressing in, the wall holds him (or, without the step help, the hoist takes him up). Who does not press in falls as before. The moss push stops at a rock beside it.

`realPlay.ts` (tests only): a play in which he still falls 30 s after a lost life stops and says FELL. 30, not less, because existing tests watch a fall for up to 20 s; none of them was changed.

## Proof

| | |
|---|---|
| the sweep again, all levels, both settings | **0 of 5,884 ends**, 7-9 x 50 and 4-7 included |
| the 320 recorded plays of 1-1 | **all replay exactly**; none changed |
| `rockEdge.test.ts`, `rockEdgeAll.test.ts` | red on the base, green on the cure; about 40 s together |
| the test suite (deploy.yml's list, 1,395 files) | 1,323 files run to the end: **no red that the base does not have.** 18 not finished (below), 54 not run because nothing they import reaches the two changed files |
| `generalitycheck`, `tsc` | pass |

**My first version moved 7 recorded plays:** child Normal 17 and 19, middle Easy 10 and 33, middle Normal 16, expert Normal 49 and 59. It acted in the step in which the landing help sets him on top, so seven honest landings failed. It now acts one step later. Those seven are frame for frame as on the base, and their seven moments are a test.

**The suite, plainly.** The files that were red the first time are in `raw/tests-red-first-time.txt`. Four of them (clawRootPlay, directLevel82, fallEnds, mossSlide) were red through my own harness rule while its limit was still 3 or 15 s; with 30 s they are green. One, w3Row31, fails on the base in the same way. The others only missed files under `reference/`, which my worktree leaves out; with those files there they are green. Most of the suite ran while the harness limit was lower than now, so stricter; the engine was the final one throughout.

**Not proven tonight:** 18 slow files, `raw/tests-not-finished.txt`: World 3's generator tests from w3Puff31 on, w6, w7, w8, w8Fair and yield, all in gen2. I stopped them before midnight. Whoever takes the patch lets CI run them.

**What the sweep still lists and is no fall into rock:** 8-10, five hidden posts 60 px wide, where he comes to stand on the big one's back; 2-4 x 8059 on Easy, once, not again in a new play.

**Not run:** `lockall` (the patch touches no code that builds a stage), the page, a phone, drawcheck, clipcheck.

## Not in this cure: World 2's logs

Standing on a drifting log and only pressing toward a bank, he is carried into the bank in 2,420 of 8,296 tries (`raw/logbank.ts`). What it costs is not measured yet; the tool is `raw/logcost.ts`, for tomorrow.
