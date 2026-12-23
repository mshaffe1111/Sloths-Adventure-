# ENG-W7DIG: one carved picture that plays, and digging is its first rule (12-23)

Branch t-eng-w7face, base 967e46e5. **No person has played it yet.** CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy dig`, then serve `tools/testlink/dist-toy-dig/` (74 files, 20 MB). Built only, not put anywhere.
Walk to the big carving, stand still, and he is in. Thumb anywhere. The "•••" chip holds the pictures, stone or fireflies, sound, and the plays written down.

## Worst first
1. **Whether it is fun is unknown.** The lead has played the first picture twice; nobody else has. Practice hands finish every play (CHECKED, 900 of 900
   on the beasts' ending). They say whether it can be done, not whether anybody wants to.
2. **The second picture is still my own, and rougher.** Both beasts go under a stone in 228 of 450 plays there and he is caught 2 to 3 times a play.
   SCOUT-W7 has a better one ready (two sleepers in one room), which should replace it.
3. **A finger that plays by a plain script** on the real page did worse than the practice hands: over its last four plays 4 of 8 beasts went under a
   stone and he was caught 2 to 6 times a play. After the first stone it runs into the second beast. A child may too.
4. **The hearts and the picture have not been seen together** sideways, where they should sit beside it. This page has none.
5. **Not in:** a sleeper nobody can pass, a tap as a tickle, level bots that can play a picture, anything for World 8's list.

## The lead's four notes after playing (12:35 PM)
| Note | Now |
|---|---|
| He holds the stone up; it falls soon | Both paws up under it, knees bent, he and the stone shake more the longer he stands. It falls 0.5 s after he steps out. A beast 2 to 3.5 squares off as he steps is under it; nearer, it is past the stone and after him. A stone he only runs under keeps its 1.2 s |
| A held thumb threw him out | Only a push that begins at the edge takes him out. Tested with the thumb held left through a rub-out for 20 s |
| Drawn again into their arms | The beasts go back to their rooms as he is rubbed out and yawn once more. Standing at the edge for 20 s he is touched at most twice more, where it was five |
| The player sends them home | First picture, both under a stone, of 150 plays each: sure 150, ordinary 129, child 96. That is 375 of 450 (aim: over half). Typical play 22, 31 and 43 s (aim 25 to 40) |

What made the last one work was not only the stone: beasts he had led out kept diving through the earth. Now a beast goes through the earth only
when no tunnel leads from it to him.

**The sleeping face** sits in the wall right of the right-hand room. It can't be dug. When the last beast has gone it opens its eyes and smiles.
Also mine: the picture never ends while he is rubbed out, so being caught is never how it is won.

## Which ending: the beasts (ruled by the lead)
The seeds alone take 7 to 11 s and the stones never matter. They stay as something greedy.

## The thumb
CHECKED with a real touch on the built page, never lifted at a corner: about 0.14 s from the start of the bend till he goes that way, slowest 0.20 s,
the finger's own travel in it. It answers. Whether it feels good only a hand can say. 24 px is a way (the scout's guess, the lead's word).

## The rulings before that
| Ruling | Now |
|---|---|
| one 9 by 9 board, turning restarts nothing | CHECKED on the page, turned mid-dig both ways. He may leave and come back to it as he left it |
| rule and material are data | a level's row names both; stone and fireflies are in |
| one result shape for every picture | `squares`: those he dug and the rooms he opened, in order, each once |
| three rub-outs, one beast stays away; a way out always there | in, tested. Left alone, a beast goes home after 75 s (the last after 35), so it always ends |
| one switch by which a mode owns both thumbs | `InputEngine.takeThumbs(reader)` (src/game/thumbs.ts). With no owner the touch layer is as it was |

## Checks
- `pictureDig.test.ts` 19 pass. Planted faults: 27, of which 3 stayed green at first; the three holes are closed and those now go red.
- The lock: 100 of 100 stages unchanged (on 8a95b4269; since then only files under src/game/pictures, the hall's carving size and tests changed).
- The 64 touch and input test files: 637 pass, 0 fail (on 31411435f; the thumb has not changed since). tsc and generalitycheck clean.
- The page by a finger, first picture, both ways up, both materials: done, no page errors.
- Still running as this is written: the 256 wider related files, the game build, the drawing check.

## Time
11:56 AM to 12:50 PM ET so far. Cost is not something I can see from here.

Pictures: `first-stone-upright.jpg`, `first-fireflies-upright.jpg` (in, holding it, the face awake), `first-stone-sideways.jpg`.
