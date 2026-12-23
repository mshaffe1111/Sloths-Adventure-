# ENG-W7DIG: carved pictures that play: the three digs and the two crossings (12-23)

Branch t-eng-w7face, base 967e46e5, and since 88f121346 World 6's base too (t-eng-w6lights 76bcbeefd merged in). The lead has played the first two digs
and both crossings and accepted them; Matt has the first two digs and the first crossing on private pages. **What Matt thinks is not known yet.** CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy dig`, then serve `tools/testlink/dist-toy-dig/` (74 files, 20 MB). Built only, not put anywhere.
A page that opens on the crossing, for Matt: `--toy dig --first cross`, in `dist-toy-dig-cross/`: the feet, then straight on to
the water. Matt's is built at 7062a1498.
Walk to the big carving, stand still, and he is in. Thumb anywhere. The "•••" chip holds the pictures, stone or fireflies, sound, and the plays written down.

## Worst first
1. **Whether any of it is fun is unknown.** Practice hands say it can be done, not that anybody wants to.
2. **On the first dig my scripted finger does badly:** one beast under a stone, then caught three times, and kindness takes the other. The practice
   hands do far better. Watch where Matt goes after the first stone.
3. **On the second dig most practice hands go round the pair** and never settle them (ordinary and child settle two or more in 25 and 21 of 150). Allowed.
4. **Upright, the whole hall is a band across the phone** (97% of the width, a sixth of the height, all below it plain stone in this toy): that is
   as big as all of it can be on a screen that narrow. Sideways it fills the screen.
5. **While the view is out he and his carving are small**, and sideways the "•••" chip sits over the carving's corner. The chip is the toy's, not the game's.
6. **The hearts and the picture have not been seen together** sideways, where they should sit beside it.
7. **Not in:** the petals and the heart on dig 3's hall and on its picture's top line, a tap as a tickle, the giants looking away while he sits in the eleventh
   chair, level bots that can play a picture, anything for World 8's list. **Nobody has played dig 3 or the fall.**

## He digs, and it falls (7-6; joined with ENG-W6LIGHTS's hall, 2:00 PM)
The carving hangs over the sill of the hall. Done, it does not go back into its wall. **The view draws back** as the picture goes down on the hall, all of
it on the screen from the first moment until the last shaft has fallen, both ways up, 4.3 s: down in a second, there white for most of another, then it
settles into the stone and the shafts fall one after another from the first he dug, each leaving the white shape he dug. Only then in to him (0.8 s); a
press brings it home sooner. A den he never opened is not on it: the hall has rock there. Sheets, a still each third of a second, from the page:
`fall-dig-upright.jpg`, `fall-dig-sideways.jpg`, the same for `dig-second` and `dig-deep`.
The picture hands its squares to every piece on the stage (`PieceHost.handOut`, `StagePiece.takeSquares`); the court's wall can take the same.
CHECKED for the view, both ways up: never a corner off the screen and never a frame without it until the last shaft is down; it starts where the picture stood,
lies square on bay, lets go within half a px of where the stage is framed, and leaves the canvas as it found it. Ten faults planted in it: nine red at once, the
tenth (it went home before the last shaft was down) found nothing watching; now it does. My first test of it gave the piece a screen the engine never gives,
so it was green while the view was drawn a fifth too small; the test now hands over what the engine does.
CHECKED on the engine (`src/game/digFalls.test.ts`), all three digs played by a hand, Normal and Easy: every square he hollowed is air, every other rock; it falls
without a step from him; a road out of every dig tried; out by thumb at all three doors; not one frame without his picture; left unfinished, the hall stands.
By a finger on the page: all three dug, and down into the hall, both ways up. It walks and drops; the claw by real touch is ENG-W6LIGHTS's to look over.

## The crossing (7-3, first carving), SCOUT-W7's page square by square
He carries one small animal at a time under four rows of giants' feet into five chairs. Feet go by whole squares; the shadow falls 0.5 s before
the foot (Easy 0.75, everybody a quarter slower). One slide of the thumb is one square; held, he goes on after a rest. Three tries for each animal
(ruled by the lead, 1:36 PM): three dots over the little one on his back, whole again with the next. The third chip with the same one: out of the wall.

| Practice hands, 200 plays | sure | ordinary | child | child, Easy |
|---|---|---|---|---|
| typical play | 25 s | 34 s | 50 s | 44 s |
| chips a play | 0.0 | 0.6 | 2.4 | 0.4 |
| put out by a third chip, a play | 0 | 0.01 | 0.22 | 0 |

**The lead's three notes (1:19 PM), in:** the last row before the chairs is a quarter faster, and from the third chair on every row is a tenth faster
again (that cost a child's hand 0.3 chips more, nearly all at the fifth chair). The next one waiting stretches both arms up to him, and all of them watch
him. And the flick: timed inside the page (`tools/testlink/flicktime.mjs`), finger down to the hop is 30 to 57 ms in the middle, slowest 68. It was 37 to 90;
the 226 ms the lead saw was mostly the finger script's own slowness. A plain flick is now believed at 12 px. One flick is kept in hand while he hops.

The scout's model said 25, 32 and 42 s and 0, 0.3 and 1.4 chips. Left to right costs no more than nearest first. By a finger on the real page: all five,
both ways up, 0 to 2 chips in seven of eight plays; in the eighth the third chip put him out with four chairs filled, as it should.
**It hands back the chairs in the order he filled them** (`squares`, the same list the digs hand back). ENG-W6MUD has the shape.
**Mine, not the scout's:** a foot that is standing there only blocks him. It is a chip only when it comes down on him.

## The crossing over the water (7-3, second carving), SCOUT-W7's page square by square
Two rows of giants, a bank, then slabs of four, slabs of three and turtles in pairs. They carry him a square on their beat, with a ripple first. A turtle he stands
on for 2.4 s goes under with its pair. A chip puts him back on the last bank he stood on. He stands still on a bank for 1.2 s and the giants before him stop,
once a row for each animal. The corner chair keeps its back to him till the other four are filled. The eleventh chair is only a chair: he sits, everything
stands still, he hops out.

| Practice hands, 200 plays | sure | ordinary | child | child, Easy |
|---|---|---|---|---|
| typical play | 41 s | 53 s | 81 s | 77 s |
| chips a play (at the tenth chair) | 0.6 (0.5) | 1.9 (0.8) | 5.2 (2.7) | 2.5 (1.1) |
| put out by a third chip, a play | 0.07 | 0.14 | 0.69 | 0.23 |

**Both crossings together: a child is put out 0.91 times.** The lead's aim is about one heart. (Counting three chips a carving it was 1.9.) No carving takes a
heart yet: that belongs with the level.

The scout's model said 56, 80 and 91 s and 0.2, 1.8 and 3.7 chips. Six child plays of 200 were not done in four minutes; given ten, 25 of 25 were.
By a finger on the real page: all five, both ways up, 0 or 1 chips when it was done; one earlier play was put out once.

## The three digs, all SCOUT-W7's
| Practice hands, 150 plays | sure | ordinary | child |
|---|---|---|---|
| first: both beasts under a stone | 150 | 147 | 94 |
| first: typical play | 17 s | 23 s | 38 s |
| second: typical play | 12 s | 20 s | 27 s |

- A beast always takes the shortest road he has dug. Before, it could not turn back on itself: that was the lead's "second beast" walking away.
- Second: held about a second, the stone takes both of the pair at any thumb speed; let go at once, neither. A finger on the page settles all three.
- Third, the lock: every hand finishes it in every way of playing, 1,350 of 1,350 (table below). A finger on the page: the lock down on both who followed him
  in, up through where it was, the face awake, both ways up, never caught.

| The lock, 150 plays each, yawn 1.5 s | sure | ordinary | child |
|---|---|---|---|
| short, straight to the lock: typical play, times caught | 7 s, 0 | 8 s, 0.1 | 11 s, 0.8 |
| neat, a stone on each sleeper first | 13 s, 0.3 | 14 s, 0.5 | 21 s, 1.4 |
| greedy, every seed first | 15 s, 0 | 13 s, 0.2 | 21 s, 1.2 |

These hands know the picture; a person has to find it. The greedy ones get 4.7 to 5 of the 5 seeds. **The yawn hardly matters to them:** at 1 s a child is caught 1.0, 1.7
and 1.2 times, about the same; at 0.5 s everybody is, 1 to 2 times. So the page's 1 s would do too, though a thumb that never reacts fails at 1.

- A stone he comes up to from below falls 0.5 s after he steps out; one he only runs across under, 1.2 s.
- Caught, the beasts go home and yawn. Only a new push from the edge leaves. A picture is never won while he is rubbed out.

## The thumb
CHECKED with a real touch on the built page: a corner without lifting takes about 0.14 s from the start of the bend till he goes that way, slowest 0.27 s
on a busy machine. It answers. Whether it feels good only a hand can say.

## The frame
One 9 by 9 board both ways up; turned mid-dig on the page, nothing restarts. The hall he stands in lies round it, dimmed; upright he stands whole under it. He may leave and come back to a picture as he left it, and one step away is
enough for the wall to take him again. A level's row names the rule and the material. Two rules are in (dig, cross), five pictures and Easy's two.
One switch by which a mode owns both thumbs: `InputEngine.takeThumbs(reader)` (src/game/thumbs.ts). With no owner the touch layer is as it was.

## Checks
- `pictureDig.test.ts` 23 pass, `pictureCross.test.ts` 14, `digFalls.test.ts` 4, and ENG-W6LIGHTS's `dugHall.test.ts` with them. Planted faults: 61 in the pictures. Five stayed
  green at first: four were holes in my tests, now closed, and one a line that did nothing, now gone. Seven more in the join: all red at once.
- **On the merged branch** the lock, the drawing check and the game build have not been run; every game test is running as this is written.
Before the merge:
- The lock: 100 of 100 stages unchanged (on 8a95b4269; since then only the pictures' own files, their wall piece, src/game/thumbs.ts, the toy and tests changed).
- The drawing check: PASS (on a65561712, before the crossings; no level has a carving, so it does not measure one).
- The wider files, on 86ff92f05: 2,416 pass, 1 fail (LINK-ROOM, red before I started). 
- tsc and generalitycheck clean. The game build and its size check passed on 2d175afcf.

## Time
11:56 AM to 2:02 PM ET. Cost is not something I can see from here.

Pictures: `first-stone-upright.jpg`, `first-fireflies-upright.jpg`, `first-stone-sideways.jpg`, `second-upright.jpg`, `second-sideways.jpg`,
`crossing-upright.jpg`, `crossing-sideways.jpg`, `water-upright.jpg`, `water-sideways.jpg`, `third-upright.jpg`,
`third-sideways.jpg`, `hall-round-it.jpg`, the six `fall-*.jpg`.
