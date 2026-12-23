# 6-9 "Everybody Was There" (DIRECT-69, built by SCOUT-W6). State at 2:48 PM, 12-23: IN WORK

**One idea.** The roof of leaves is shut. He hangs on a vine, his weight folds a leaf as big as a house open, light falls in, the gray turns to water, and somebody was sitting there in the dark all along.
The level is `src/game/direct/level69.ts`, its test `src/game/directLevel69.test.ts`, the plan and the lead's rulings `PLAN.md`.

## The road
| Beat | What he does | Who was there |
|---|---|---|
| 1 under the lid | down out of the sun; one pool is clear already | |
| 2 the first leaf | the first vine, over solid ground | two turtles |
| 3 light to light | three vines, each lower | an otter; nobody, only his shadow; the old manatee |
| 4 the long glide | a vine only a glide reaches; a lift to a ledge no jump makes | an otter with a basket; the heron |
| 5 it shuts behind you | a swim with the dark at his heels; a light on two backs | a turtle, the calf |
| 6 no leaf at all | Flicker goes first, root by root; a spear in two of the gaps | |
| 6b old friends | boards break, and he knows the water; a wall of mud | a crab |
| 7 the brightest shaft | the rest | the heron |
| 7b under the tree | a heavy leaf over a root he must go under | |
| 8 the crux | four heavy leaves: swim, run across, hang still, fly | four backs in a row; the V |
| 9 everybody | the great leaf sticks; they come and pull, one after another; noon | all of them |
| 10 the bell | the walk to somebody's table; past the door one leaf stays shut | |

## Two holes found and shut
**Under two roots he swam past the next vine**, in beat 5 and in the crux: the crux's second question was never asked, and every bot count before 1:35 PM was a count of that. Both are banks down to the bed now, and a test
holds it ("nobody swims past a leaf").

## Checks
SCRATCH = my copy with two builders' cures in it that the branch does not have yet: ENG-W6LEAF 33931837e and my trial cure for the light bot. Nothing marked SCRATCH counts for the final head.

| Check | Result | On |
|---|---|---|
| its own test, 11 tests | 11 pass | SCRATCH |
| the same on the branch | 9 pass, 2 red (the dark row's check; the light bot stands still) | d0cdcbbdd |
| tsc | clean | the tree of d0cdcbbdd before its commit |
| generality | PASS, 24 known | an earlier SCRATCH |
| registry, 6-9 | a hand-made level, its sheets registered | an earlier SCRATCH |
| paint check, 6-9, 32 builds | PASS | SCRATCH |
| drawing budget, 6-9, both shapes | PASS, 4 spots a shape | SCRATCH, before the last petals: logs/drawcheck-scratch.txt |
| bots, seeds 1-10, touch | 90 of 90 home; quickest 2:17 Normal (grown-up), 2:10 Easy | SCRATCH: logs/bots-1-10-touch-scratch-2.txt |
| lines | four of the five read whole in every play; "I'm helping." is up for 0 s in 8 of 8 | SCRATCH: logs/lines-scratch-1.txt |
| unit suite | running | d0cdcbbdd |
| lock, bots 1-40 both inputs, frame time against 4-3 | NOT DONE | |

## How hard: NOT proven
The bots misread nothing, so they lose next to nothing. Added up from the shared hand tool, a child loses about 2.5 tries and a grown-up about 1.2: rough, and a sum of hops measured one at a time. The lead's aims: 5.5 and 2.5.
Not measured by anybody: the V under the tree, the spear for one who does not look, a leaf let go too soon, the two swims. ENG-BOTS2 has been asked.

## Open, with others
1. "I'm helping." is wiped by the pull's own camera show: ENG-W6LEAF.
2. The earth at noon is cold and dark on this level's hour: ENG-W6LEAF.
3. The light bot's cure, and `fallEnds.test.ts` taking the bed under lit gray for a floor: ENG-W6A.
4. The mud wall looks like chocolate, in 6-4 it is gray: ENG-W6MUD.
5. The heron, the turtles, the calf and the old manatee in the dark are drawn, not painted, and stand by painted ones; the hanging jackfruit has no picture, so "There it is." is said of nothing you can see: ART-W6's list.
6. `artUse.test.ts` is red on every World 6 branch (ENG-W6A's note): World 5's pictures.
