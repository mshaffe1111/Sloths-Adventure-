# 9-2 Rising Heat, the whole level in ten lines (ENG-W5G, Sat 12-26). A PLAN: nothing new in it is built or played
"Every hole lets the heat in!" One shaft, each stretch one new question. Seconds are for a sure thumb: 1, 2, 3 and 10 from the sketch's plays, the rest a guess.

1. **Can I make a line?** (10 s, built) Two holes in one line throw him through a roof he can't knock. His puff goes up; a sausage lands at his feet.
2. **Can I make it THERE?** (8 s, built) The roof is thin in one place only. A square comes back.
3. **Who is stuck in it?** (8 s, built) The ocelot, cross, a cork. Pop: he goes through the roof and opens it for Pokey.
4. **Which two?** (11 s) Three low floors under the roof, and the lowest is thin only on the wrong side. So the line starts one floor up: the first hole is just his way up.
5. **Where? Ask up there!** (13 s) No place in the roof looks thin. He makes a puff, and the answer comes down THROUGH the thin place. The first time that looking up is worth something.
6. **Rest, outside.** (8 s) A gap in the wall, cool wind, a flag, the valley far below. Three or four failed smoke rings hang in the treetops: somebody has been practicing.
7. **Quick!** (12 s) From here crust grows back over a hole after 4 s (Easy 6), and he sees it close in. A line in a hurry; too slow costs a hole, never a heart.
8. **Down to go up?** (13 s) A wall cuts the lowest floor in two, and the roof is thin on the other side. Up, over the wall, and down on purpose through a hole that was always there.
9. **I can't. Who can?** (17 s) The roof is too thick for Pokey: bonk. The ocelot sits there, glad to see him. Pokey builds the line under HIM, on purpose this time, and up he goes: the friend opens it.
10. **All of it, and out.** (24 s) Crust grows back, no place looks thin, the last floor is too thick. The answer from above shows where; he cracks it; the ring, round at last, lies down on the crack, and the heat lifts both. The ocelot sits down in the hole he hated, and waves.

Together about 2:05 for a sure thumb. If it plays shorter, another question goes in, never another floor.

**Harder than 9-1 how?** He has more to think of and less time, from 7 on. No hearts: a line lost costs one floor or two. Mashing still gets out, helped after three short lifts.
**New to build:** a hole that is always there; thin rock that looks like the rest; crust that grows back; a wall in one storey; the gap in the wall with its flag; a roof only the ocelot breaks; the answer coming down at a given place. No new kind of piece: all of it in riseHeat.ts and risePiece.ts.
**Least sure of:** 5 (does a child link the falling shape with the place?) and 8 (does anybody drop on purpose?). I build those two first, each as one chimney, before the rest.

## Where it stands (Sat 12-26): the whole level stands in one piece, gray, to the door
Page: `python3 tools/testlink/build.py --toy w92` opens on it; the switch has each new stretch by itself. Order: 1, 2, 3, 4, 5, A, 6, 7, 8, B, 9, 10. Pictures in level/.
- **A, he copies me, the wrong way round:** the roof is solid; 0.7 s after each hole of his somebody makes one in it, mirrored. Daylight falls through at once, so held sideways it is seen on the floors. Only in the middle do they meet.
- **B, who needs it first:** a nest hangs in the one thin place, its chick sits two floors down on the other side. A line under the chick, and it flies home; the nest is drawn up, day falls in, the next line is his.
- **6, the rest:** solid rock over him, the wall open on the left; a balcony, a flag, two stairs, and in again one floor up. On the far treetops lie the practiced rings.

**Seconds, one finger on the built page:** sure 98 upright, 96 sideways; child upright 156, 176 and 193, sideways 192. Before the two cures below: child upright 262, 297 and 340, and one that was still inside after 500. No heart lost, never out of the picture. (Never stops, 363 and 267, and the child on Easy, 256 and 220, are from before the cures.)

**Where a child's time went, upright, question by question** (seconds; before: two plays; now: three)
| | before | now |
|---|---|---|
| 1 a line | 8, 8 | 8, 8, 8 |
| 2 there | 14, 8 | 10, 7, 7 |
| 3 the ocelot, a cork | 5, 9 | 11, 15, 9 |
| 4 which two | 24, 34 | 31, 14, 12 |
| 5 ask up there | 12, 18 | 10, 7, 24 |
| A he copies me | **40, 74** | **28, 41, 21** |
| 6 the rest | 3, 3 | 3, 3, 3 |
| 7 quick | **84, 22** | 14, 19, 11 |
| 8 down to go up | 33, 25 | 12, 9, 11 |
| B who first | 22, 15 | 19, 14, 14 |
| 9 who can | 24, 20 | 13, 42, 13 |
| 10 all of it | 27, 26 | 16, 14, 23 |

**It was no wrong answer that cost the time.** The thumb ran a little past its own hole, hopped, and broke the crust beside it: one hole a floor, so the good one was gone, up to thirty times over. **Now a hop that comes up just beside his own hole (46 px from its cell at the most) slides him into it.** Further off he makes the next one, as he means to.
**And one child stood still for good** on an upper floor: every hole had grown shut, and nothing said that the dark patch was the way down. **Now it shivers and gives by itself after 3 s.**
**Hands that see nothing:** 60 of 60 Normal, 60 of 60 Easy, about 5 minutes (the middle one), slowest 424 s, no fall over two floors. No stretch is a wall; B takes longest (46 s, the middle one).
**Checks:** 69 of 69 in riseHeat, pieceSounds, heatGround, ceilingStone, lookAlong; each new rule seen red with a planted fault; tsc 0, generality PASS, smoke OK. Not run: the full suite, the lock, the draw check.
**What I do not trust:** the length (a thumb that knows every answer is under 2:00); A, whether a child sees that it is mirrored or only tries till it fits; the chick, whether anybody helps it on purpose; no ear, no child, no phone yet.
The branch holds main's release 0.10.26 (b1670be5f).
