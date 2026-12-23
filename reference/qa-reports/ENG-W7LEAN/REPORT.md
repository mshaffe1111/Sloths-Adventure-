# 7-7, THE LEAN WITH EDGES: DIRECT-54's six rooms and the slope, on the gray toy (7-72; it was 7-87)

**STATE, 6:21 PM ET, 12-23.** The lead played 5ff589122 by touch and took it as 7-7's engine; DIRECT-54 has played it to the end by script. Their list is in: one breath, the hollow, the shorter long room, the right one stirs, the way off a vine. Nobody has played these five yet.
**EXACT NEXT STEP:** the arms (SCOUT-W7, t-w7-scout ad8d67fa3, reference/design/v2/w7-7-arms/README.md). Then he falls on his nose when the little one gets away.

## Worst first
1. **Room 3 catches a thumb.** Off the ledge's end with the thumb still down he sails past the big one's back into the hole behind it: the lead's twice, mine twice, the child's hand once a play. He gets round again in about four moves; the room then takes a child 52 s, not 32. DIRECT-54's to say if that is wanted.
2. A child who never lifts his thumb needs about half as long again in every room but 4 (last column below).
3. Room 5 (once 6) sideways: the game's progress board covers the top of the upper big stone at the door.
4. The level bots can't use these stones. The hand and the map stand in for them.

## Play it
`python3 tools/testlink/build.py --toy lean`, serve `tools/testlink/dist-toy-lean/`. It opens on room 1. Top left: Rooms / Lean / Catch, the room (1 to 6, slope), Normal / Easy, sound, the log. In a DEV build `?fixture=brink`.

## The rule, as it plays
- He leans: 2 s the first time on each stone (Easy 2.5), then 0.9 (1.2). It rolls while he leans; he lets go, it settles in the nearest cell. Off an edge it drops square into the next cell, and never comes up. With another on its back it won't move. It never drops on him.
- **A push the room can't be done from:** one breath (2 s, Easy 2.5), it laughs, and lies where it lay before THAT push. He leans on any stone sooner: it laughs now.
- **The hollow:** it rolls in, turns over once, breathes in, and sinks on one long breath out; the wall goes down on exactly that breath (3.1 s in all). Then a bubble at its nose, in and out. Asleep it is no wall: he walks by.
- **The right one stirs:** after two wrong pushes from one place (Easy one) the stone that is next opens one eye toward its edge (DIRECT-54's next.json).
- **Off a vine** a leap toward a ledge beside him lands on its near end. Before, it flew over the stone he came for. Where a big one fills that end and he is too low, the flick takes him on up. Only these rooms' vines have it (`Vine.step`).
- Out by the door he came in, 100 px and more: the whole room again. The slope: it gets away from him; missed, it laughs at once.

**For whoever lays a slope:** the last 48 px of the floor above it must be thin, or the engine lifts him back up. The layout is refused otherwise.

## CHECKED by me
| what | result |
|---|---|
| 1,440 scripted plays on foot (`logs/rooms.txt`) | none left in a room: 1,008 by the right rows, 288 of twelve random pushes, 144 with the thumb held through every drop; 0 frames inside a stone |
| a child's hand that knows the way, rooms 1 to 6, Normal | 19, 26, 32, 24, 39, 39 s; thumb held: 32, 43, 52, 30, 64, 56 |
| every arrangement times every place he can stand, 1,094 | it can always still be done from there |
| the built page by touch, both ways up | rooms 1, 2 (wrong first) and the slope to the end; room 3 to its second row; the leap in rooms 1, 4, 5, 6. Room 1 was played with its old vine, at the right end |
| `roller.test.ts` | 63 of 63 |
| planted faults (`logs/planted.txt`) | 33 of 33 red in the end; four were green at first |
| the lock, 16 layouts | 100 of 100 live stages unchanged, with the vine change in |
| tsc, generality, the audio tests | clean; PASS; 210 of 210 |
| 54 vine, climb, ledge, touch and swing test files | 390 tests, none red |
| stills looked at | `rooms-upright.webp`, `rooms-sideways.webp`, `the-hollow.webp`, `stirs.webp`, `edges-upright.webp` |

At 5ff589122 the 237 files that import the toy list were green (2,346 tests); not run again since. NOT RUN: the whole suite, drawcheck, clipcheck. I have not HEARD the sigh; it is made of the game's own tones.

## Found and fixed on the way
- A big one at rest right against the end wall was never judged, if he let go at that moment. The little one could sleep over its hollow and not be home. Both by the random hand, both have a test.
- A plain vine let him off where a stone lay, and shut him out: room 6 (once 5) could not be done. A vine now lets him off on that stone's back.

## Where
`roller.ts`, `pieces/rollerPiece.ts`, `rollerArt.ts`, `direct/brinkLay.ts` (layRoom: one call, a room at any x), `brinkHarness.ts` (the toy), `rooms77.ts` (DIRECT-54's numbers, my vines; room 1's is DIRECT-62's), `vineTop.ts` stepOff, `tools/difficulty/brinkHand.ts`, `brinkMap.ts`. Hooks marked ENG-W6HERD in `engine.ts`, `types.ts`, `lay.ts`, `stageGenerator.ts`, `sfx.ts`, `audio.ts`, `threadFixtureStage.ts`. The lean alone (7-70) and shove-and-catch (7-71) stay on the page for now.
