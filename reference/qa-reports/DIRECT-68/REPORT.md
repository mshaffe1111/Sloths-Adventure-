# DIRECT-68: 6-8 "Stilt Climb", his climb paints the picture

STATE, 6:05 PM: on World 6's last base 112f92b07. The road is done and the lead has played it whole, both ways up, and accepted it as a road and as a picture (4:29 PM ET, 12-23). Level: `src/game/direct/level68.ts`; its test: `src/game/directLevel68.test.ts` (12).

## Newest: READ-1 played it again, and two small cures, 10:13 PM ET, 12-23
READ-1 ran the same 33 plays before and after (their report: t-read-1 a40d3fa71): 48 hearts before, 11 after, all home; the three finds are cured. Eight of the eleven lay at one place:
- **The lianas, turning back to the right:** he flew under his leaf over the ledge at x 1670 to 1856, up 1900, into the gray behind it. The ledge now goes on past the climb (x 2024 to 2200).
- **The last cracked branch:** the quick runner landed on its last 8 px and slid off (7 of 36 plays). It is 22 px longer.
- My 72 plays (child and kid; default, pad, touch; seeds 1 to 12, Normal): all home, 25 hearts before these two, **8 now**, no more than 3 at one place. The clock: Normal 131 to 135 s.
- **Not counted again: how hard it is now.** The lead's aim for an ordinary hand is 1.5 to 2 tries a run; ENG-BOTS2's counted hand gave 2.3 on an older lay. With so many traps gone it may be under the aim. It needs that hand once more.

## After READ-1's finds, 9:47 PM ET, 12-23 (newest; it wins over what stands below)
On ENG-W6A's b0ad9adb0. Hearts: 72 plays (child and kid by default, pad and touch, seeds 1 to 12, Normal), all home, 25 hearts in all.

| Find | Was | Is |
|---|---|---|
| The gray over the way on | he fell from the crux onto a ledge 10 px over the gray; the way on hung 34 px under it: four hearts and a life | the gray goes down with him (`tidePiece.ts` `goesDown`): when he stands or hangs lower and it is nearer than half its gap, it sinks to its whole gap under him, 260 px/s; at once when he is put back. A fall into it costs what it did |
| The cracked log, x 745, up 2366 | gone half a minute when he came round again | sound, and 50 px longer: with both jumps he flew over it. No floor under it: from that floor he lost more hearts than by the hops |
| The leap to the crux's liana | 17 hearts in 36 plays; 117 of 320 leaps at any moment caught it | two lianas hold each other still: 311 of 320, and no heart lost at that leap in 72 plays (3 were lost beside it, by who leapt from the top of the broken tree) |
| The same leap at beat 6's second hold (nobody had asked) | 155 of 240 | two lianas: 227 of 240 |

- The other three cracked branches: with all of them gone he gets onto the pale root over them, and from it past the bird, by buttons, both settings. A test asks that every cracked branch has such a root over it.
- Proven for every flag with the gray at every height, and for every floor he can fall to (`THE GRAY GOES DOWN WITH HIM`). The four new tests go red on the old piece and the old level.
- Checks: level check both settings; own test 18; tide's test 25; 178 tests in 14 files; every fall (6); drawing passes at all 4 spots, dry and with the sea in; the clock: Normal 133 to 138 s, Easy 108 to 185 s.
- **Most hearts now:** the last cracked branch before the paper bird (x 1710, up 2308): 9 of the 25. That is the brave way's own price, and the root over it is free.
- **Not mine, came with the join:** "That bit of paper just flew off." is read whole in 6 of 8 plays (8 of 8 on f5cb99c77): the lesson about cracked steps cuts it off after 1.7 s, child, Normal, new save. The same without my changes.
- Not looked at again: the ending on the page (nothing there was touched).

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
