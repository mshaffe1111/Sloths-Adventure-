# DIRECT-59 (a): 5-9 "Table for One", every room drawn (10:25 AM ET, 12-22)

Pictures: plan/rooms-1-4.jpg, rooms-5-8.jpg, rooms-9-12.jpg, height-line.jpg (one scale, he is 89 tall; blue his way, red the likeliest miss).
CHECKED: each room's layout was laid through its own piece branch's maker (plan/try59.ts.txt), Normal and Easy, and every room's box and doors through
ENG-W5H's. Not checked: pieces and rooms together (needs the third join), any bot, any still. The seconds are paper numbers, not runs.

| # | room | rise | the question | he knows it | likeliest miss | the maker says |
|---|---|---|---|---|---|---|
| 1 | Seating | 220 (Easy 170) | turn your back and let the chair come | 9 s (the chair is there at 5.9 s, simulated) | stands still too far back, is seated | laid |
| 2 | Cakes | 240 | the cookie goes nowhere: stand on it | 6 s | jumps at the cliff; no cost, the jelly has him | laid |
| 3 | Silk, three notes | 165 | wait for the tune, walk it | 5.5 s | goes before note 2 | laid |
| 4 | Silk, five notes | 280 | three up, two back, one leap | 9 s | leaves the post as note 5 folds | REFUSED: fault 1 below |
| 5 | Tea, the cloth | 0 | over is his, under is yours | 4.5 s | hops onto the table | laid |
| 6 | Tea, the flower | 230 | be by the flower, then don't | 14 s | stays to watch | laid |
| 7 | The view, one flower | 190 | light, bark, dark | 8.5 s | leaves the bark with the light on | laid |
| 8 | The view, two flowers | 190 | one breathes in as the other breathes out | 8.5 s | stands on the petal | laid |
| 9 | THE EMPTY ROOM | 0 | a chair | 3 s | sits, to see what happens | laid (two low backs and a seat: an armchair) |
| | golden post | | take it or keep it | | | posts not tried |
| 10 | THE SAME ROOM | 220 | see "my own idea" | 8 s | laughs, stops, is seated | laid (chair starting at 220; there 3.7 s after he comes in, simulated) |
| 11 | Cookie and note | 170 | listen from the bark, not the biscuit | 8.5 s | waits for the tune on the cookie | laid, cookie and notes apart |
| 12 | Pour and moonlight | 110 | wait for the light, but don't stand still | 5 s | stands to watch the flower | laid, pour and moon apart |

Height (x: up): 0: 0, 400: 0, 1000: 135, 1440: 355, 1880: 595, 2200: 640, 2640: 805, 3080: 1085, 3960: 1315, 4260: 1375, 4700: 1565, 5140: 1755, 5580: 1755,
6060: 1795, 6500: 2015, 6940: 2185, 7380: 2295, 7860: 2395, 8360: 2395. Level stretches over 300 px: the foot, rooms 5 and 9, the top = 1,780 of 8,360 px, 21%.
Two roads only in room 5 (over or under): the one-screen rooms stand in for the rest. Flags x 900, 2040, 4110, 5660, 7560, the post 5930; widest gap 2,070.
Easy: chair ledges 170, one pour, slower breaths and longer leaves (the pieces' own). Nothing removed.

## My own idea for one room: THE SAME ROOM (10)
The empty room is a promise that nothing happens. The next room is the same picture: same chair, same spot, same card. Only the way out is high. He strolls
past, looks up at the door with his back to the chair, and it hops. The one time it matters, the joke lands, and the chair is the step he needs. No line.

## What does not fit the page
1. **Fault (ENG-W5E's piece):** in a room, a leaf group going left is refused, "no flag within 900 px before it", though the door is the way back. The
   moonflowers' check already lets a room stand in for the flag (moonFaults `inRoom`); padFaults needs the same. Rooms 4 and 11 use it (11 passes: floor under it).
2. **Two chairs:** legal, but no room to travel (180 of 196 px): the near one is under the door in 3.7 s and the other never matters. One chair is the question.
3. **Cloth, butler and flower in one room:** refused (the cloth needs 130 px of bark past each end, the flower must be clear of its mouth). Two rooms.
4. **Five notes** do not fit in one line (leaves are 88 px apart at least), so they go three up and two back.
5. **Length:** about 1:52 for someone who knows every room, with foot, landings, top and crowd in: UNDER the 2:00 floor. Easy is shorter by a pour or two.
   My fix: rooms 10 to 12 use their full 460 px, a second half climbing back over the first (as room 4 does), about +15 s, and the cup butler as maitre d' on
   the foot stairs, about +6 s and the first laugh. The bots decide; if still short, one more room, never a corridor.
6. **The golden orchid risks nothing here:** a miss in a room never goes back to a post. To give it teeth: take it, and the last three rooms become one, a miss in any
   of them goes back to room 10's door. That is an engine row for ENG-W5H (a room's door is another room's). Else it is simply a present for Meeca.
7. **The empty room is a hop, not a walk:** a still chair he can sit in is solid, 124 px wide and 56 up. One plain hop clears it. A chair beside the path cannot be sat in.
8. **No candle is painted:** no file in src or reference/art names one. The rooms want one each. The empty room's chair and room 10's must be the same picture.

## The old 5-9
- Keepsake: it holds w5_snail today (finds.ts FIND_STAGE_IN, 5: snail 9). It may leave only when 5-3 ships. If 5-9 ships first, the snail needs a spot here.
- Goal: "The Queen's Garden", a defeat-the-spiders stage with Easy's goal at 5 (EASY_GOAL_59, Matt's number). The new level has no such goal: that number retires with it.
- Tests naming it: goalsEasy, firstTimerBot, quotaReach, and in gen2 gameReal, game, feel, doubleTaught, pipeline, w5Arena. Also stageSheets, stageClue, pokeyJournal,
  generality.known.json. Each is re-found by property or moved when the level is laid. First lessons, medals and badges: not traced yet.

## Next
Rooms 7, 8 and the plain parts of 9 and 12 can be laid and played on this base now; the rest at the third join.
