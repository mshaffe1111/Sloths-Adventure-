# 10-10, General Iron-Claw: can an ordinary player win it, and is it told how? (ENG-W5G, Thu 12-31)

Played on 89d4e7a24617995d375ce4b36c3fb37480e33c52, built here, opened from the map, real touches, 390 x 844 both ways up. Nothing in the game was changed.

## How he is hit
Only while the gold ring glows on him: 1.0 to 1.5 s after each of his moves, 1.8 s when his charge ends in the wall. After each move the ring is somewhere else.
Its lower edge is 65 to 123 px over the floor; a punch from the ground reaches 62 at most. So: jump, and tap in the air. One ring is low (his foot), and only in his last third.
26 hits on Normal, 18 on Easy. A life or a Continue keeps what he has lost.

## What the screen says
- the last line of the talk: "The glow shows where his last move left him bare. Hit the glow." (told.jpg)
- his card: "My last giant. Hit whatever glows!"
- over a blow that does nothing: "TOO TOUGH! HIT THE GLOW", gray, small, over his dark fur, at most every 0.6 s
- nowhere that it takes a jump.

## Real touches (plays.txt; openings.txt)
| who | plays | time | lives lost | continues | won |
|---|---|---|---|---|---|
| ordinary, Normal | 7 | 113 to 228 s, middle 139 | 4 to 8 | 1, 1, 1, 1, 1, 2, 2 | 7 of 7 |
| child, Easy | 2 played to the end | 343 and 489 s | 13 and 18 | 4 and 6 | 2 of 2 |
| child, Easy, no Continue taken | 1 (film) | out of lives at 73 s, 1 hit of 18 | 3 | | no |
| jumps and kicks beside him all the time, never looks at the ring | 2 | 44 and 62 s | 2 and 4 | 0 and 1 | 2 of 2 |
| only punches when near, Normal and Easy | 3 | 204, 109, 105 s | 15, 8, 7 | | never: 0 hits |

Two of the seven ordinary plays (113 and 228 s) were trial films; their logs were written over, their lines were read. The 204 s punches-only play is from an earlier run of the hand.

## Fewer hits, and his switch
| | real touches | bare engine, 30 fights each (middle) |
|---|---|---|
| ordinary, 26 | 113 to 228 s | 173 s, 5 lives, 1 continue |
| ordinary, 18 | 67 and 94 s | 115 s, 3 lives, 1 continue |
| child on Easy, 18 as it is | 343 and 489 s | 222 s, 8 lives, 2 continues |
| child on Easy, 13 | 214 and 185 s | 179 s, 6 lives, 2 continues |
| child on Easy, 18, `openCue` on | 135, 176 and 182 s; 5, 7, 5 lives; 1, 2, 1 continues | 116 s, 3 lives, 1 continue |
| child on Easy, 13, `openCue` on | not played | 97 s, 3 lives, 1 continue |

`openCue` is a switch the engine already has (bossAI.ts): a chime and "NOW!" as the ring opens, a flicker before it closes, and ON EASY EVERY RING 1.25 TIMES AS LONG. No boss sets it any more, so on Easy the General's rings are no longer than on Normal. It was set from outside in a scratch run only, with the longer rings checked (his roar's ring 1.63 s instead of 1.30). A first try had the chime but not the longer rings; those plays are not counted.
What else the switch would touch (tests, the draw check, Normal's look) is NOT CHECKED.

## The cure, in words
1. The blow that does nothing, by what is so at that moment. The ring is there: "JUMP AT THE GLOW!" It is not: "WAIT FOR THE GLOW!" Today it says "HIT THE GLOW" two times out of three while there is no glow (808 of 1192, bare engine, punches only). In the gold of his other words, not gray.
2. The first time at once, then not again for 4 s: he opens about every 4 s, so once a turn. The spark and the clang stay on every blow.
3. His card: "My last giant. Jump and hit whatever glows!" Fits at 320 upright, three lines.
4. For the child on Easy: `openCue` on for him.

## Of the openings that brought nothing (ordinary 223 openings, child 325, the 18- and 13-hit plays among them)
| | ordinary | child |
|---|---|---|
| hit | 49% | 17% |
| not there in time | 19% | 33% |
| struck just before or during it | 16% | 26% |
| hanging on the middle chain, which had caught them | 8% | 8% |
| the kick met his body, not the ring | 2% | 4% |
The rest: down, or a kick that met nothing.

## What the hands are, and are not
They read the ring, his red wind-up and what comes along the floor off the running engine, as eyes would, and act late (ordinary 0.3 s, child 0.5 s; the child also misses one ring in five and half of what comes at them). They do not get better as they go. They are my guess at a person, not a person.
FAULT OF MINE, mended: the first hand waited for the browser after every touch; its kick came 0.65 s after the jump. Every time and continue from it is thrown away.

## Seen by the way
- club-cut.jpg: in his staff blow and his last blow the top of the club is cut off flat, and there is a torn white edge round most of his pictures.
- upright at 390 his name is cut short on the bar ("GENERAL IRON-CLA...") while two figures stand in "26 hits left"; at 320 it is whole.
- after him, "Hold on with both thumbs." goes on only with two thumbs, or by Skip.

Films: won.mp4 (ordinary, upright, 139 s, one continue; won.jpg), lost.mp4 (child on Easy, sideways, all three lives in 73 s; lost.jpg). words-at-320.jpg: the two new lines on a 320 x 568 phone, from a scratch build that is not pushed.

## Built (Thu 12-31, evening): 8fdf11ff4c2e641619ba63d4c6be9d8c634895d8, one commit on the join cd6b8560d35a551c746e9f88060832d71909402a
Waits for Matt's yes. The words and the card as above; each of the two shouts has its own 4 s, so "jump" is never kept back by "wait". Where the ring is in a fist's reach (his foot; or from a ledge) it says "HIT THE GLOW!".
On Easy only, his rings a quarter longer, with the chime and "NOW!". On Normal four whole fights, frame by frame, are the same with and without it (the shouts left out of the count).
Seen on the built page at 320 x 568 and 390 x 844 both ways up: new-words-upright.jpg, new-words-sideways-and-title-568.jpg. "JUMP AT THE GLOW!" stands its 2 s, so it can outlast the ring by about a second.
Real touches on it: child on Easy 173 and 186 s, 7 lives and 2 continues each (343 and 489 s, 4 and 6 before); ordinary on Normal 139 s, 1 continue.

Seen by the way: the white edge is gone in the join; the club is still cut off flat in his staff blow (club-still-cut.jpg). On a 568 x 320 phone held sideways the title's "Refresh game" lies over "World Map".
