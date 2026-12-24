# Is there a way back from where he falls? (ENG-W6HERD, Thu 12-24)

**The question** (the lead, 1:43 PM, after DIRECT-64 stood in 6-7's pocket): the level check walked the road and never asked about falling off it. Now it asks of every floor he can come to, by the road or by a fall: does anything lead from it to the door, or put him back at a flag? If not, the level is red, with the place and where he falls from. `src/game/wayBack.ts`; a level of many walks (water that moves) asks it of each walk.

## A LIVE TRAP: 5-9, Normal and Easy
'The turn': a pit, x 3,890 to 4,120, y 4,906 (Easy 4,956), rock on both sides. From the right end of the floor before it (x 3,122, y 3,739): run right, jump at the very edge, jump again and hold it (the leaf).
- On the page, by keys, put on that floor: in the pit on try 1, 1, 1 and 3 (two settings, both ways up). 24 double jumps and 8 s: still in it, all four. No heart lost, nothing puts him back. `5-9-held.jpg`, `page59.mjs`.
- On the engine, from that edge: 40 of 69 timings on Normal, 34 of 69 on Easy; from 12 px further back or more: none of 345. `how-often-59.ts.txt`.
- Nothing in 5-9 is changed by me. It stands on `wayBack.known.json` (2 lines, can only shrink) till it is mended.

## What it says of the levels
| | |
|---|---|
| 6-7 as on main 406ed7d66 | **red, both settings, one place: x 5,416 to 5,568, y 1,500**, DIRECT-64's |
| 6-7 with DIRECT-64's plank, and with ENG-W6A's longer one | green, both settings |
| Worlds 1 to 6, 8 to 10, layout 1, both settings | 5-9 and nothing else. NOT judged: 1-1 (it needs its own arcs, my run did not give them), 4-D |
| World 7 on ENG-W6A's 7d6dd187e, all ten, both settings | green |
| the old 7-1 (toy 7-51, before DIRECT-64 shut R's gully) | red, his pocket |

It first named five more, and each was looked at on the engine and is no trap: 7-1, 7-2 (no fall leads there: the map let one through a floor), 7-3 (his own chair fills that shaft for good), 7-4 (the two who sit there hand him up), 7-9 (the great face holds him on it). The last three are named in `wayBack.ts` with who proves them.

## Which check answers what
| Check | Its question | It does not know |
|---|---|---|
| level check, the road | can he walk from the start to the door, by jumps he makes every time, through no standing wall? | anything off the road |
| level check, the way back (this) | from where he falls, does any move the map knows lead on? | time, and anything he has to play for down there. A pit he could only just leave counts as left |
| 7-8's own check (waysCheck.ts) | the same, for each way the friend's stones can stand | time: DIRECT-64's window before the lift is up |
| `tools/engine/stuckcheck.ts` (DIRECT-64) | played on the engine from every place: does he get out? | moves it does not try. It has no second jump held with the leaf, and so missed 5-9 |
| the page | is it real? | the rest of the level |

## Checked
- `wayBack.test.ts`, 8 tests, thirteen planted faults, each red. One holds it against the engine, a pit from 60 to 320 px deep, both settings: where he gets out in play it never says he is held; from 260 px down it always does.
- **Live levels: 3,264 builds (16 layouts, both settings), before and after: not one differs.** 6-7 here carries ENG-W6A's plank (their two files as they are in 7b221fdea), the only live level this branch moves; the 3,264 were counted before it.
