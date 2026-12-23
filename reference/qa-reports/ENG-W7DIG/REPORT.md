# ENG-W7DIG: one carved picture that plays, and digging is its first rule (12-23)

Branch t-eng-w7face, base 967e46e5. **No person has played it yet.** CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy dig`, then serve `tools/testlink/dist-toy-dig/` (74 files, 20 MB). Built only, not put anywhere.
Walk to the big carving, stand still, and he is in. Thumb anywhere. The "•••" chip holds the pictures, stone or fireflies, sound, and the plays written down.

## Worst first
1. **Whether it is fun is unknown.** The practice hands finish every play (CHECKED, 360 of 360) but play it badly: rubbed out 1.6 to 3.6 times a play
   on the beasts' ending, both beasts at once in 10 of 240. More than half their beasts in the first picture leave out of kindness, not under a stone.
   If people play it that way, slow the beasts first (`DIG.beast`, 2.6 squares a second).
2. **Nothing tells him to wait under the stone** but the beasts coming. A quick thumb must wait 1 to 2 s there, a slow one half a second at most.
3. **The game's hearts and the picture have not been seen together.** Sideways the hearts should sit beside it. This page has none.
4. **Under the picture, upright, is a dark empty third of the screen.** It is his thumb's place, and nothing says so.
5. **Not in:** the sleeping face that is the way on, a tap as a tickle, and level bots that can play a picture. Nothing for World 8's list.

## Which ending: the beasts
| | practice hands, sure / ordinary / child | what it uses |
|---|---|---|
| The first picture, two sleepers | 60 / 44 / 52 s | waking them, leading them, the stone |
| The second, till the beasts are gone | 17 / 47 / 43 s | everything |
| The second, till he has the seeds | 7 / 7 / 10 s | nothing: the stones never matter. A finger on the page took 6.5 s |

Keep the seeds as something greedy to pick up, not as the ending.

## The thumb
CHECKED with a real touch on the built page, never lifted at a corner: about 0.13 s from the start of the bend till he goes that way, slowest 0.20 s,
the finger's own travel in it. It answers. Whether it feels good only a hand can say. 24 px is a way (the scout's guess, the lead's word).

## The lead's rulings
| Ruling | Now |
|---|---|
| one 9 by 9 board, turning restarts nothing | CHECKED on the page, turned mid-dig both ways. The two-layout code is deleted. He may leave and come back to it as he left it |
| rule and material are data | a level's row names both; stone and fireflies are in, fireflies only to prove it |
| one result shape for every picture | `squares`: those he dug, in order, each once |
| three rub-outs, one beast stays away; a way out always there | in, tested. Left alone, a beast goes home after 75 s (the last after 35), so it always ends |
| first ten seconds teach | the second picture's only way in runs under a stone that falls once he has passed. The first teaches by its shape |
| one switch by which a mode owns both thumbs | `InputEngine.takeThumbs(reader)` (src/game/thumbs.ts). With no owner the touch layer is as it was |

## Found and closed on the way
- **The beasts could not be led.** They chased in a straight line and climbed the wrong shaft: the first picture's road caught both in 1 to 3 plays of 60.
  They now take the shortest tunnel to him 8 times in 10. Over 150 plays at different paces: both 54, one 88, none 8.
- **It could go on for ever** once most of the earth was dug and no new stone could be carved.
- **A straight turn back took up to 47 px of thumb, not 24.** A flick over within one frame was lost. A turn flicked mid-square was lost.

## Checks
- `pictureDig.test.ts` 16 pass. Sixteen planted faults: 14 red at once, 2 green; both holes closed and those two now red.
- The lock: 100 of 100 stages unchanged (on 8a95b4269; since then only the hall's carving size and tests changed).
- The 64 touch and input test files: 637 pass, 0 fail. tsc and generalitycheck clean.
- The page by a finger, both ways up, the first picture's road and the second's seeds to the way out: no page errors.
- Still running as this is written: the 256 wider related files, the game build, the drawing check.

## Time
11:56 AM to 12:36 PM ET. Cost is not something I can see from here.

Pictures: `first-upright.jpg`, `first-sideways.jpg`, `second-fireflies-upright.jpg`.
