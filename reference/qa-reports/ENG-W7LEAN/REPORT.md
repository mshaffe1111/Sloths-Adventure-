# 7-7, THE LEAN WITH EDGES: DIRECT-54's six rooms and the slope, on the gray toy (7-87)

**STATE, 4:52 PM ET, 12-23.** All six rooms (rooms.json, t-direct-54 80923b4cd) and the slope play from door to open wall on t-eng-w6herd. No person has played them yet.
**EXACT NEXT STEP:** DIRECT-54 and the lead play 1, 2 and the slope on the page. Then: the hollow opening under him, the arms.

## Worst first
1. **Does a child laugh once and then do it the other way?** No machine answers that. On Normal the laugh comes 4 s after the stone lies still; watch whether he waits or wanders.
2. The hollow holds the little one and nothing more happens: it is not yet "the better joke of the two". The way out is a wall going down.
3. Room 6 sideways: the game's progress board covers the top of the upper big stone at the door. Not on the page (no board there).
4. The level bots can't use these stones. The hand and the map below stand in for them.

## Play it
`python3 tools/testlink/build.py --toy lean`, serve `tools/testlink/dist-toy-lean/`. It opens on room 1. Top left: Rooms / Lean / Catch, the room (1 to 6, slope), Normal / Easy, sound, the log of plays. In a DEV build `?fixture=brink`.

## The rule, as it plays
- He leans: 2 s the first time on each stone (Easy 2.5), then 0.9 (1.2). It rolls while he leans; he lets go, it settles in the middle of the nearest cell.
- Off an edge it drops square into the next cell and lies there: a floor, a step, a lid. With another on its back it won't move. It never drops on him.
- A push the room can't be done from (`keeps`): it laughs, at once on Easy, after 4 s on Normal, and lies where it lay before THAT push. He leans on any stone before then, the same one too: it laughs now. So it is never more than one push.
- Out by the door he came in, 100 px and more: the whole room again.
- The slope: it gets away from his hands; he must be behind the hollow before it. Missed, it laughs at once.

## Mine to answer for: the vines
The solver takes it that he gets everywhere. With a plain vine at a ledge's end he did not: a stone on that end shut him out. Room 5 could not be done at all, 3 and 4 had dead ends. Now a vine ends on the back of a stone that lies across its foot, and lets him off on the back of one at its ledge's end. In all 1,672 arrangements of stones and him, over the six rooms, it can still be done from where he is.
**For whoever lays a slope:** the last 48 px of the floor above it must be thin, or the engine lifts him back up as he creeps on to it. The layout is refused otherwise.

## CHECKED by me
| what | result |
|---|---|
| 1,296 scripted plays on foot, three hands, both settings (`logs/rooms.txt`) | 1,008 by the right rows, all out; 288 of twelve pushes at random, after each the stones where the rules say or put back; 0 frames inside a stone |
| a right play, a child's hand, Normal | rooms 1 to 6: 21, 25, 31, 23, 38, 60 s; the slope 11 |
| the built page by touch, both ways up | room 1; room 2 wrong first, its laugh, then right; the slope. No page error |
| `roller.test.ts` | 56 of 56 |
| planted faults | 19 of 19 red in the end; two were green at first (`logs/planted.txt`) |
| tsc, generality | clean; PASS, none new |
| the lock, 16 layouts | 100 of 100 stages unchanged |
| the other tests that import these files, and ciTests | 237 files import the toy list; they are running, result to follow here |
| stills looked at | `rooms-upright.webp`, `rooms-sideways.webp`, `edges-upright.webp`: the whole room is in view from its door, both ways up |

REPORTED, not checked by me: the rooms' solutions and `keeps` are DIRECT-54's solver's; the engine agreed with them wherever the plays went.
NOT RUN: the whole test suite, drawcheck, clipcheck.

## Before this
The lean alone and shove-and-catch stay on the page until the rooms are played (494bb01e3; stills `one-breath`, `the-room`, `the-catch`).

## Where
`roller.ts`, `pieces/rollerPiece.ts`, `rollerArt.ts`, `direct/brinkHarness.ts` (lays a room), `direct/rooms77.ts` (his numbers, my vines), `tools/difficulty/brinkHand.ts` (the hand), `brinkMap.ts` (the map; is he stuck?).
