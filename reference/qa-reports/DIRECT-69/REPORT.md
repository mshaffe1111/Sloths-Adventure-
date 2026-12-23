# 6-9 "Everybody Was There" (DIRECT-69, built by SCOUT-W6). State at 3:40 PM, 12-23: IN WORK

**One idea.** The roof of leaves is shut. He hangs on a vine, his weight folds a leaf as big as a house open, light falls in, the gray turns to water, and somebody was sitting there in the dark all along.
The level is `src/game/direct/level69.ts`, its test `src/game/directLevel69.test.ts`, the plan and the lead's rulings `PLAN.md`.

## The road
| Beat | What he does | Who was there |
|---|---|---|
| 1 under the lid | down out of the sun; one pool is clear already | |
| 2 the first leaf | the first vine, over solid ground | two turtles |
| 3 light to light | three vines, each lower; under the second flight something comes up: rings, he waits, he goes | an otter; nobody, only his shadow; the old manatee |
| 4 the long glide | a vine only a glide reaches; a lift to a ledge no jump makes | an otter with a basket; the heron |
| 5 it shuts behind you | a swim with the dark at his heels; a light on two backs | a turtle, the calf |
| 6 no leaf at all | Flicker goes first, root by root; a spear in two of the gaps | |
| 6b old friends | boards break, and he knows the water; a wall of mud | a crab |
| 7 the brightest shaft | the rest | the heron |
| 7b under the tree | a heavy leaf over a root he must go under | |
| 8 the crux | five heavy leaves: swim, run across, hang still, keep beside Flicker's little light, fly over what comes up | four backs in a row; the V |
| 9 everybody | the great leaf sticks; they come and pull, one after another; noon | all of them |
| 10 the bell | a jackfruit whistles down and lands before him; the walk to somebody's table; past the door one leaf stays shut | |

## Three holes found and shut, each held by a test
1. **Under two roots he swam past the next vine**, in beat 5 and in the crux: the crux's second question was never asked, and every bot count before 1:35 PM counted that. Both are banks down to the bed now.
2. **Over the top of the tree's root** he walked past the V in the crux, on dry bark. The trunk now leaves only the last 140 px free, to climb out by.
3. **A spear in a gap he climbs out of** cannot be read: the climb is longer than the quiet between two spears. ENG-BOTS2 found the first (x 11,052), my bots the second. None is left.

## Checks, on d0915a669 unless it says otherwise
| Check | Result |
|---|---|
| its own test | 13 of 13 |
| tsc | clean |
| the game's own check and the petal rules, both settings | 0 errors, 94 and 92 petals |
| bots, 12 whole runs, touch | 12 home, nobody lifted, 0 or 1 try lost; quickest 2:35 Normal, 2:26 Easy; BEFORE one gap went from 110 to 92 px and one ring moved 10 px (logs/bots-whole-row-5.txt) |
| let go of the vine after every wait, 22 waits | over what comes up: 4 lose in beat 3, 7 in the crux (Normal); 3 and 4 (Easy). logs/let-go-after-every-wait.txt |
| unit suite | running |
| paint check, drawing budget | PASS on earlier rows; to be run again |
| lines | to be run again |
| lock, bots 1-40 both inputs, frame time against 4-3, final stills | NOT DONE |

## How hard
ENG-BOTS2's reading of d0cdcbbdd (2:57 PM), tries a whole run, sure / ordinary / child: 0.1 / 0.1 / 1.3 for one who knows it, 0.4 / 0.4 / 2.4 for one who does not look: one of the easiest of World 6. The lead's mark: 3.0 to 3.5 for a child
on Normal, an ordinary hand under 1, harder by reading and never by wider hops. The rows since then are not read yet.

## Open, with others
1. The V notices Pokey too late to be a danger; the lead wants it sooner. One word on his row does it (tried in a scratch copy: hanging still loses 0, creeping on loses every time): ENG-W6A.
2. The heron, the turtles, the calf and the old manatee in the dark are drawn, not painted, and stand by painted ones: ART-W6's list.
3. `artUse.test.ts` is red on every World 6 branch (ENG-W6A's note): World 5's pictures.
