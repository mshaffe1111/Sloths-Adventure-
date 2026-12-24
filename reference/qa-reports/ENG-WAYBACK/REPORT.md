# Is there a way back from where he falls? (ENG-W6HERD, Thu 12-24)

**The question** (the lead, 1:43 PM, after DIRECT-64 stood in 6-7's pocket): the level check walked the road and never asked about falling off it. Now it asks of every floor he can come to, by the road or by a fall: does anything lead from it to the door, or put him back at a flag? If not, the level is red, with the place and where he falls from. `src/game/wayBack.ts`; a level of many walks (water that moves) asks it of each walk.

## TAKEN BACK: "5-9 has a live trap" (I said so at 2:21 PM; withdrawn 2:36 PM)
There is none. I had PUT him at x 3,122, 8 px inside a rock that begins at 3,130, and from inside a rock the engine lets him through: he went through the earth into a pit nobody can get into. The page test put him on the same spot and so proved nothing.
- Walked there, he stops at x 3,111; 1,488 two-jump tries a setting from there and up to 80 px back: always on that same floor. From the road under the cliff, 648 a setting: never up it. Over the hole above the pit, five places a setting: a floor beside it, or put back at the room's door.
- The clue was in my numbers: it worked from one x only, 0 of 345 from further back.
- What changed: the check counted a World 5 room's foot only for what lies right under it; its foot and sides stop every fall now, and 5-9 is green. The test walks him to that rock. **The lesson, now in the tool: `RealPlay.put(x, y)` refuses a place inside a rock, loudly** (it caught me again within the minute: my own test had him inside a step on Easy). And a find counts only when he has WALKED or fallen there.
- Plain `stand` does not refuse yet: in the files I ran it is used with him in a rock by directLevel33 (3-3), 52 (5-2, two places), 54, 55 and 56, and by DIRECT-64's road71Stuck (7-1). Whether what they prove still holds has to be looked at one by one; I have touched none.

## What it says of the levels
| | |
|---|---|
| 6-7 as on main 406ed7d66 | **red, both settings, one place: x 5,416 to 5,568, y 1,500**, DIRECT-64's, which they walked into on the page |
| 6-7 with DIRECT-64's plank, and with ENG-W6A's longer one | green, both settings |
| Worlds 1 to 6, 8 to 10, layout 1, both settings | nothing named: 204 judged. NOT asked: the boss rooms 4-D and 5-M (the plain check finds no floor under their start or their door), and 1-1 Normal in this run (it needs its own arcs; levels.test.ts judges it with them) |
| World 7 on ENG-W6A's 7d6dd187e, all ten, both settings | green |
| the old 7-1 (toy 7-51, before DIRECT-64 shut R's gully) | red, their pocket |

Named at first and no trap, each looked at: 5-9 (above); 7-1, 7-2 (no fall leads there: the map let one through a floor); 7-3 (his own chair fills that shaft for good); 7-4 (the two who sit there hand him up); 7-9 (the great face holds him on it). The last three are named in `wayBack.ts` with who proves them. DIRECT-64 came to the same on 6-7, 7-1, 7-3 and 7-4 by a different way, played on the engine.

## Which check answers what
| Check | Its question | It does not know |
|---|---|---|
| level check, the road | can he walk from the start to the door, by jumps he makes every time, through no standing wall? | anything off the road |
| level check, the way back (this) | from where he falls, does any move the map knows lead on? | time, and anything he has to play for down there. A pit he could only just leave counts as left |
| 7-8's own check (waysCheck.ts) | the same, for each way the friend's stones can stand | time: not DIRECT-64's real one there, the window before the lift is up |
| `tools/engine/stuckcheck.ts` (DIRECT-64) | played on the engine from every place: does he get out? | moves it does not try; one lucky way out counts as a way |
| the page | is it real? Only if he walked there | the rest of the level |

## Checked
- `wayBack.test.ts`, 9 tests; sixteen planted faults, each red. One holds it against the engine, a pit from 60 to 320 px deep, both settings: where he gets out in play it never says he is held; from 260 px down it always does.
- **Every test file that asks the level check, 213 files, 2,468 tests, on World 7's tree (7d6dd187e with this): 14 red, and the very same 14 are red there without it** (stageQuality 4, validate 4, directLevel32, fallEnds, flowerReach, levels, stageModes, zones: World 7 against older tests).
- **Live levels: 3,264 builds (16 layouts, both settings), before and after: only 6-7 differs, by its plank.** The check takes no longer (22.1 s before, 20.8 s after, over all levels but 6-7 and 6-8, twice).
- `IN-ROCK.md`: the tests that stand him inside a rock, one by one.
- NOT RUN: the rest of the suite, draw check (nothing drawn changed but 6-7's plank, which is ENG-W6A's).
- This branch moves one live level, 6-7: it carries ENG-W6A's plank (their two files as in 7b221fdea).
