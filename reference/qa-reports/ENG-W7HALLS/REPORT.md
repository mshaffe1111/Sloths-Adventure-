# 7-9's halls on the engine (DIRECT-59, 12-23)

**6:00 PM: ALL SEVEN HALLS STAND, gray, one after the other** (1, 2, 3, 4, 6, 7, 8), through each door into the next. By real touches both ways up: **108 s from the first step to the last door**, 6 petals, the longest stand
with the thumb off 3.8 s. A headless hand that never waits: 94 s (6, 9, 6, 18, 19, 14, 20 a hall). The brow (hall 9) is not built. Stills: `hall1-and-doors.jpg`, `halls-2-and-4.jpg`, `halls-7-and-8.jpg`.

- **Hall 1:** the three stand on guard, awake. He passes them, their moss goes up, they fall in, late. The door has a light for each of the four and opens to all four.
- **Hall 2:** hands out of the pillars; the broken ledge with two petals that only he can hop to.
- **Hall 4:** the floor shuts where a piece went down; a stair behind the wall leads back up, shut when nobody is left up there to ride.
- **From hall to hall:** he goes through the lit door, it is dark for a quarter of a second, and he stands in the next one with the three coming in behind him. MY CHOICE, not the plan's: doors 3, 4 and 7 lead back out on the side he came in by, so the halls can't lie side by side.
- **Near the edge of a piece** (the lead, 5:38 PM): after 1.0 s those with no room behind him go round to his other side, then it goes. Wherever he stops: 3.7 s at the most.
- The toys are 7-60 (all) and 7-61, 62, 63, 64, 66, 67, 68, REL-52's numbers.
- Every hall has its 100 hands in the ordinary test. 4,000 hands: halls 3 and 6 only, before the last changes.

What follows is the 5:40 PM report on halls 3 and 6.

# Hall 3 and hall 6

**What it is.** The floors of a hall are pieces of the golem. When all four, Pokey and the three stone sentries, are on a piece, it goes: down a floor if there is air under it (a hand beside it and it stays; none and
it closes on air twice and carries everybody back), or up on four fingers if there is floor under it. The plan is DIRECT-54's (qa-reports/DIRECT-79/PLAN.md, points 8 to 10), the gray page SCOUT-W7's (b87c687f1).

**To play it:** `python3 tools/testlink/build.py --toy hall3`, then open `tools/testlink/dist-toy-hall3/index.html` from a web server. It starts with all seven in a row; each hall alone is under the three dots. Not published.

| | Hall 3 | Hall 6 |
|---|---|---|
| Out, by a hand that knows (real touches in Chromium, both ways up) | about 12 s | about 26 s |
| Longest stand with the thumb off (the bar is 4 s) | 2.9 s | 3.7 s |
| Petals | 1, on the way up | 1 to set off the first ride, 2 for "again!", and one floats by on every ride |

Stills: `halls-upright.jpg`, `halls-sideways.jpg`. What the touch runs said: `touch.txt`; the 8,000 hands: `hands.txt`.

## What "never in his way, never lost, never stuck" rests on (src/game/hall.test.ts)
- **The rule** is the gray page's own for all 722 places the pieces of halls 3, 6 and 8 can be in (`hall.book.json`, written by that page).
- **Never in his way:** 60 hands played twice, with the three and without: till the first ride he is in the same place on every step. They are never solid.
- **Never lost, never stuck:** 4,000 hands a hall that try anything for 5 to 35 s, a quarter of them on Easy (`HALL_PLAYS=4000`; 200 a hall in the ordinary test). On every step: no heart lost, no sentry over nothing or in a wall or two steps at once, no hole between the three. Then he stands
  still for 5 s and they are with him (or at the edge of the hole he hopped over). Then a hand that knows gets out from there, every time.
- **The view:** upright the whole hall is in the picture and stands still while a floor rides (360 x 640, 390 x 844, 430 x 932). Sideways it draws back each time everybody has come to rest.
- **Planted faults** (`planted.txt`): 36 plants in two rounds, 28 red. The other eight: "over an edge", "far apart", "again" and "floors open from below" are red now, after better tests or with hall 6. "A seam in the wall" was red in the first round and does no harm since his head stops at the floor over him. The last three need two pieces riding as a stack, which only hall 8 has: NOT PROVEN until then.

## Found by those hands, and mended
1. **Run right till the wall stops you, and nothing happened.** He stood on the 22 px ledge beside the piece, the three on it. The gray page has this too. Now a foot past its end counts as on it.
2. **On Easy he climbed to the next floor alone.** The second jump reaches it. In a hall he now goes no higher than a hand short of the lip, and his head stops at a floor over him.
3. He could step off a rising piece on to the floor beside it. He is now kept 40 px from its ends while it rides.
4. A second jump begun while the piece still felt for a hand took him to the floor it came from (hand 3,835 of 4,000). The same cap holds on a ride now, and a test of its own goes red without it.
5. The picture went along with him, so the floor stood still and the hall ran past. Now the hall stands still.

## The right one stirs (the lead, 5:14 PM)
After two wrong rides from the same place (Easy: one) the piece that is next lifts one finger, 0.9 s of every 2.4: `stirs.jpg`. Never the one he stands on. Which piece is next the hall works out itself, and it is
DIRECT-54's table (06ee3ceb69) in all 61 places of halls 3, 6, 7 and 8.

## For DIRECT-54
- **What counts as wrong when he goes there and straight back:** of the two rides, the one that took them further from the door. A down and A up again in hall 6 is wrong from the lower floor, so there B stirs. Say if you meant the other.
- Where he may stand: anywhere now (above).
- In hall 6 no hand of the 4,000 ever had a ride that closed on air. The only wrong thing he can do there is ride back, or drop through a hole.

## Touched in the engine
One word, `still`, on a piece's frame (stagePiece.types.ts, cameraFollow.ts, and three lines of engine.ts). **Lock: 816 of 816 builds of 102 stages unchanged** on 358dcdde0d; since then only the halls' own files and the gray toy's drawing have changed.

## Not done
- **A person's thumb, a child, a real phone.** The brow (hall 9).
- The sentries, the golem and the sounds are stand-ins (stone and landing sounds the game already has). drawcheck, paintcheck and clipcheck NOT RUN: no live level has changed.
