# DIRECT-68: 6-8 "Stilt Climb", his climb paints the picture

STATE, 6:05 PM: on World 6's last base 112f92b07. The road is done and the lead has played it whole, both ways up, and accepted it as a road and as a picture (4:29 PM ET, 12-23). Level: `src/game/direct/level68.ts`; its test: `src/game/directLevel68.test.ts` (12).

## The road, foot to door
| Beat | What he does | What is new in it |
|---|---|---|
| 1 ink | walks in; the line comes out of his foot | the line |
| 2 the line | hangs under his first pale root and lets go over a ledge; hops to the far left | the pale hold, over ground |
| 3 violet, herons | the whole width: hops, a second pale hold; two herons, a floor a hop under each | the bird that flies off |
| 4 lianas | one over a floor, then four in one long curve over nothing | let go and catch |
| 5 two ways | three cracked branches a breath each, or a whole pale root with a curl | the choice |
| 6, 7 under | roots with a broken tree on them: no way over, so he hangs, lets go where the curl is missing, catches the next | the letting go |
| 8 shelf | a pale root, its curl, up onto the rest | |
| 9 crux | liana, pale root, the third letting go over nothing, liana, a last root to round. Off the shelf's lip: the brave way and the album | all of it together |
| 10 holds | three small holds, the last branch, a twig a hop past it | |
| 11, 12 | the sea comes up clear and carries him to the ruins' steps; the door; the look back | |

## Numbers
Bots by touch, seeds 1 to 40, on 0c29afe5f:

| Bot | Home | Never lifted on | Seconds: least, middle, most | Hearts a run | Runs under 2:00 |
|---|---|---|---|---|---|
| child, Normal | 40 of 40 | 38 | 142, 165, 233 | 0.4 | 0 |
| kid, Normal | 40 of 40 | 39 | 113, 125, 159 | 1.3 | 9 |
| adult, Normal | 40 of 40 | 37 | 108, 121, 170 | 0.9 | 14 |
| child, Easy | 40 of 40 | 40 | 125, 153, 246 | 0 | 0 |

- **Not met for every hand:** "no run under 2:00". The rule's own quick player keeps it; the kid and the adult bot are sometimes quicker than he is.
- How hard (ENG-BOTS2's counted hand, on 1cd10dd0f): 0.5 / 2.3 / 3.7 tries a run, sure / ordinary / child. The lead's aims: 0.5 / 1.5 to 2 / about 4.

- The clock (`tools/inspect/wayPace.ts`, 4 seeds a setting): on 0c29afe5f's lay: Normal 123 to 162 s, Easy 130 to 141 s; longest with nothing to do 3.8 s.
- Drawing (`drawcheck`, 6-8 alone, 0c29afe5f): passes both ways up (on 534d609ef: 5.4 screens a frame upright, 5.2 sideways, the limit 7.5). Not known: whether its four spots saw the risen sea.
- Petals: 76 on Normal, never more than six on one screen. The brief's 90 to 130 does not fit with six.

## Wrong before, and corrected
- "A sure hand takes 140 s": that bot had turned back and fallen. Counted clean the level was 103 s (Easy 109). The first two storeys now run the whole width, both ways.
- Four runs lifted on by a floor with no way up (under the first heron): the floor is now a hop under the bird.
- The two first pale holds dropped him PAST the ledge, 1,200 of 1,200 (ENG-BOTS2 counted it): the ledges reach in under the root's end.
- The third letting go could be walked over: a broken tree stands there. Then the gray lay over his feet under the lower root: it now stays under them, and the level's test asks it.

- Two ways past the hardest part (skip test, every floor, both settings): a glide off the liana's bough onto the broken tree, and on Easy a jump from that bough to the third hold. The tree now grows up into the first hold, and the bough stands 16 px lower. The test finds neither any more.
- The flag before the shelf stands on the plank where everybody passes: the test players flew past the shelf and its flag. The shelf keeps its own.
- Stuck under wood in the risen sea? 1,116 goes from 480 to 1,700 across, six thumbs, both settings: all up within 12 s. Two bot runs of 160 swam past the steps to under the door; ENG-BOTS2 has that.

- After 12-23, 6:30 PM: in the risen sea a thumb held left with flicks ended at the world's edge, where 40 px had nothing over them to get onto (50 of 60 goes, tried by hand), and a thumb held right was kept under the first of the last holds, against its tree (30 of 60). The door's floor now runs to the edge, 16 px lower; the last storey stands a little further right. A test holds both (`NOWHERE IN THE RISEN SEA IS HE KEPT`). Still true: on a liana under water he holds on until he lets go.
- "It's coming out of your foot!" was gone after 1.5 s: its band was too low. `linesSaid`: all five lines read whole in 8 of 8 plays.
- The bots in the join (8d495191e) lose their way at 6-8's end. With the four bot files from just before it: 160 of 160 home, 154 never lifted on; the kid on Easy, on the lay a step before, 16 of 16 without a lift. The quick player: Normal 124 to 159 s, Easy 119 to 133 s, one of eight runs a second under 2:00.

- 12-23, evening: whoever swam straight at the door had no way up on that side (READ-1, SCOUT-W6). A stair of three small roots stands there now; a hand that knows no other way: 0 and 2 of 20 before, 20 and 20 of 20 now. The door moved 120 px right and 44 lower with it, and that silenced "She's waiting." for one hash (139877484): the band of a line is read 48 px under his feet. Cured; both ways in now have a test that asks the last two lines.
- The crux's liana took him through the board over it, 42 of 720 goes: its top hangs 50 px under the board, not 26; 0 now.

## Faults that are other builders'
| What | Where | With |
|---|---|---|
| A liana baked before its leaves are loaded hangs from a bare knot all play | `src/game/strokeArt.ts:329` | ENG-W6STROKE |
| The sea lays sand on the broken trees' tops and cuts the bed far below | `src/game/pieces/openWaterPiece.ts:839` | ENG-W6A |
| Dot's shelf line stands over the crux about 14 s | the card's rule | ENG-W5T |
| `fallEnds.test.ts`, `flowerReach.test.ts` cannot ask a climb with a gray that follows | the tests | ENG-W6MUD |

- Done since, in that base: the sand (ENG-W6A), the shelf line tied to its place (ENG-W5T: no card stood on the crux in the last play), `fallEnds` and `flowerReach` (ENG-W6MUD), the quiet door.
- After the last hash of 12-23 (432b0960e), its own small step: the sun's line is said on the first of the last holds, a storey before the sea, and "Sleep. I'll keep watch." from the steps on. Seen on the page in three plays (`play6/last-lines-three-plays.jpg`): the sun 129 to 139 s, sleep from the door to about 3 s into the look back, then "She's waiting." to the end.
- **Open:** the shy holds, the forest and the sun in the look back, the lianas' leaves: ENG-W6STROKE's work, not in this hash.

Sheets of a whole play, child, Normal, both ways up: `play6/all-upright.jpg`, `play6/all-sideways.jpg` (taken just before the heron's line was mended; nothing else moved).

## Learned (for the next builder of a climb)
1. Time a CLEAN run first. A bot that falls makes a short level look long.
2. A ledge after a hold must reach in under the hold's end. Hang there and let go by hand before anything stands on top of it.
3. Every floor laid to catch him needs its own way back up, with the gray where it stands by then.
4. A rising gray must be asked against where his FEET hang, not only against the floors.
5. If a lesson can be walked over, somebody will: look at the top of every root he is meant to hang under.
