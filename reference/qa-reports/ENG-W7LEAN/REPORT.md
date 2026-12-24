# 7-7, THE LEAN WITH EDGES: DIRECT-54's six rooms and the slope, on the gray toy (7-72; it was 7-87)

**STOPPED for the night, 11:56 PM ET, 12-23, on Matt's word. Everything is pushed; nothing is half done.** READ-1's finds 1 to 3 are in and joined with DIRECT-62's acebf0871 (find 4): 154 tests around it green, tsc, generality. One thumb played the whole road in the real game on e82605757, one step before this join: no fault, 5 hearts at the end.
**EXACT NEXT STEP (DIRECT-62's round on this hash):** draw check on 7-57; the lock; the road by thumb both ways up, Normal and Easy; look at the end with nobody brought along, and that the view does not open wide again as Pokey leaves the slope (he sits up in phase `in`, so their frame should end; not looked at on the join); then the one hash, and READ-1 reads the end again. **Places:** the hand and the pointing `stoneArms.ts` stepArms, stepPoint, nearOf, armsView, drawn in `stoneArmsArt.ts` drawPointing, gaze; sitting up `rollerPiece.ts` sits, lookOf, `roller.ts` SITS; the room going home `rollerPiece.ts` `outside`. Sounds not heard by anyone. The second wall cure: `../ENG-LANDWALL/REPORT.md`, after the pause.

## The level check sees the sleepers (Thu 12-24)
It said of 7-7 "exit platform is not reachable": it reads a stage standing still, with every wall up. Now nothing to say, both settings. `sleeperView.ts`, one line in `levelCheck.ts` beside climbView's.
**No wall is given.** Each room is read back from what is LAID in the stage (floors, ledges, vines, stones, hollow, never from the drawing) and played on the map my hand uses (`brinkMap.ts`, moved from tools into `src/game`; the old path hands it on). Its wall is down only if the little one gets home from the door. Slope and arms: only if the way goes down without a gap to its hollow. In the rest, the big stone is one step beside the shelf, if he can lean it there.
**Proof, 27 cuts:** in every room its vine, its ledge, each stone or the hollow taken away: that wall stands, that one alone, and the check says there is no way out. Seven planted faults red.
**The check itself was blind too:** two floors that meet at a wall's foot it walked along, right through the wall. Walls of these rooms that still stand are now handed to it as walls (`whole`). For other kinds of gate I have not looked.
**A find for the level:** with room 4's wall down, a double jump off its highest ledge lands on the shelf in the rest, without the big stone: 6 of 24 tries on Normal, 7 on Easy, in the engine. (The try: `RealPlay`, from the ledge's end, for instance the second jump 16 frames after the first on Normal, 12 on Easy.)
**On World 7's base (w7base-3rc10, 5f64c2b23), in 7-7's own place, by ENG-W6A's command:** OK, Normal and Easy; the line taken out: BAD, exit platform 203. Without the big stone of room 2, of room 3, one of room 6's, or without room 1's little one: the way out is out of reach again. It merges without a clash; 267 tests of 17 files around it green there. The bear's shelf in the rest stays in reach without its big stone, because of the flight above.
**The road by one thumb on aece38c11:** both ways up, 320 s and 340 s, 5 hearts at the end, no fault.
NOT covered: the level bots' own route (`tools/inspect/route.ts`) does not use this view; they can't lean stones.

## Leaned on, and nothing answers (Thu 12-24, on DIRECT-62's a371dfa7d)
DIRECT-62 went back from the giant and leaned on the little one from the wrong side: 5 s of nothing. Now he shakes his no (0.45 s), looks past Pokey down to the giant, leans that way and hops twice; pushed on, again every 1.5 s. `not-that-way.webp`; `NO=1 leanshoot.mjs <out> left`.

Then every stone of 7-7's nine rooms, in every arrangement, from both sides, both settings (a test now: it must answer within half a second). **Every sleeping stone answered already.** The other silences:

| where | before | now |
|---|---|---|
| the little one just home in his hollow, before the wall is down (every room, up to 3 s) | nothing | half opens his eyes, a small shake, sleeps on; the wall goes down at the same moment as before |
| the little one between the giant's hands, until they close (2 s) | nothing | the same |
| room 4: he waits at Pokey's feet or over him (2 s, Easy 2.5) | eyes shut, face on its side | after a quarter second he looks at Pokey, face upright, till he hops |
| NOT SILENCE, WORSE: leaned on uphill, on the slope and on the way down | thought about it 2 s, rolled one frame, slept, thought again, for ever | says no at once and lies where he lies |

Left as they are: a stone in the wrong hole with the thumb still on it from that push (it laughs within a breath); after its no a sleeping stone waits for a new shove; asleep in his hollow with the wall down he is no wall, Pokey walks by. Seven planted faults red. NOT RUN on this: draw check, the lock, the whole suite. No new sound.

**EARLIER, 8:54 PM ET, 12-23.** DIRECT-62's whole road (toy 7-57, their 52993c205) is played by one thumb on the built page from the great hand to the word NOT, never put anywhere, a wrong push in rooms 1, 3 and 5: upright 337 s, sideways 389 s, no fault (`logs/road-7-57.txt`); Easy too, on the code before the walls. The thumb knows the answers: it proves that it can be done, not that a child will.
**THE WALLS HOLD NOW.** With a double jump he could skip every room but the last (DIRECT-62's find; my hands only hop once). A restless double-jumper (40 players, two minutes in each room, both settings) found two more ways through a wall and one through a stone. All mended (`rollerPiece.ts`, `brinkLay.ts` wallH). No room gets shorter by jumping: the fewest pushes are the same wherever he can stand.
**OPEN, NOT MINE:** the engine's landing help (`engine.ts` `p.x += missL + 1`) draws him in over an edge without asking whether a wall stands there; I guard my own piece only.

## Worst first
1. Room 3's hole catches a thumb held off the ledge's end. It stays: DIRECT-54 and the lead want it there.
2. A child who never lifts his thumb needs about half as long again in every room but 4 (last column below).
3. Room 5 (once 6) sideways: the game's progress board covers the top of the upper big stone at the door.
4. The level bots can't use these stones. The hand and the map stand in for them.

## Play it
`python3 tools/testlink/build.py --toy lean`, serve `tools/testlink/dist-toy-lean/`. It opens on room 1. Top left: Rooms / Lean / Catch, the room (1 to 6, slope), Normal / Easy, sound, the log. In a DEV build `?fixture=brink`.

## The rule, as it plays
- He leans: 2 s the first time on each stone (Easy 2.5), then 0.9 (1.2). It rolls while he leans; he lets go, it settles in the nearest cell. Off an edge it drops square into the next cell, and never comes up. With another on its back it won't move. It never drops on him.
- **A push the room can't be done from:** one breath (2 s, Easy 2.5), it laughs, and lies where it lay before THAT push. He leans on any stone sooner: it laughs now.
- **The laugh is whole only the first time in a room** (SCOUT-W7): 5.5 s from the edge till it lies where it lay (Easy 6.0). From the second wrong push on 3.2 s (Easy 3.4): half the breath, a chuckle, home at double speed. Out of the room and in again: whole.
- **The little one's run** (`runs: true` on a room; 7-7's room 4): one lean a floor, he rolls on without the thumb, over the edge, lies where he falls; a wall turns him round, once a lean, so nothing in that room is wrong. The view holds the two of them and comes nearer as they come down; home, he looks up at Pokey 0.8 s before he breathes in. `little-ones-run.webp`, toy 7-72, room "run".
- **His wait at Pokey's feet ends** (ENG-BOTS2's dead end, 113 of 240 plays; the lead's yes, 10:59 PM, 12-23). Pokey in his way: he waits one breath (2 s, Easy 2.5), opens his eyes, hops over him and rolls on. The thumb changes nothing, and wriggling about does not start the breath again. Pokey in the hollow, or right at an edge: he makes room as the little one comes down. No room behind Pokey: the little one takes him for the wall and turns. Pokey under the edge: after the breath he comes down anyway, and Pokey is eased out in front. `waits.webp`; `leanshoot.mjs <out> waits`.
- **The hollow:** it rolls in, turns over once, breathes in, and sinks on one long breath out; the wall goes down on exactly that breath (3.1 s in all). Then a bubble at its nose, in and out. Asleep it is no wall: he walks by.
- **The right one stirs:** after two wrong pushes from one place (Easy one) the stone that is next opens one eye toward its edge (DIRECT-54's next.json).
- **Off a vine** a leap toward a ledge beside him lands on its near end. Before, it flew over the stone he came for. Where a big one fills that end and he is too low, the flick takes him on up. Only these rooms' vines have it (`Vine.step`).
- **Out by the door he came in,** 100 px and more, ALL of the room off the screen, and it stays so for one breath (2 s, Easy 2.5): the whole room again. While he can see any of it, nothing moves (READ-1). Carried out by a thumb still down and back at once, all his work is kept (DIRECT-54's find). The slope: it gets away from him; missed, it laughs at once.

- **The arms** (`stoneArms.ts`, SCOUT-W7's plan; film `arms-upright.mp4`): behind the slope he leans it once more, it rolls away down a long way, he runs ahead, and where his feet belong a hand is lying. The bump 6.9 s after the shove (Easy 8.3), two seconds of nothing, the other hand comes over in one, the word 3.6 s after the bump, the wall. It can't be missed. It takes him from anywhere on Pokey's side, from 480 px before the hollow up to the wall beyond; whoever stands on the palm, on the stone or in its way is set down before it as it comes up (READ-1: only a strip of 37 px worked). A curtain of creeper hides whose hands they are till he has come past it, or till the hand comes up for him.
- **Left behind under the slope** (READ-1: 98 s of nothing): the wall down and Pokey 60 px past him, the little one sits up, both eyes open, and looks after him till he is leaned on; one small sound, a blink, a little hop. Pokey before the giant with nobody: after 1.5 s the open hand lifts and points back up the way, one finger beckoning, and there are eyes in the giant's shadow: up the way, at Pokey, up the way. It goes on till Pokey goes or the little one is coming. `left-behind.webp`; `leanshoot.mjs <out> left`.
- **On his nose:** as it gets away on the slope he falls flat, lies half a second and is up again; a hop, and he is up at once. Not at the arms: there he lets it go.
- **A room of big ones only** (`layRoom` with no little one and no hollow; `BIG_ROOM`): for him to stand on. Nobody laughs at him, no wall. The shelf must lie over 200, or he gets there by a double jump from the ground (DIRECT-62's find; my map knows the single hop only).
- **The lit word** is one row for all nine levels now: `LIT-WORD.md`, `nine-words.webp`.

**For whoever lays a slope:** the last 48 px of the floor above it must be thin, or the engine lifts him back up. The layout is refused otherwise.

## CHECKED by me
| what | result |
|---|---|
| 1,440 scripted plays on foot (`logs/rooms.txt`) | none left in a room: 1,008 by the right rows, 288 of twelve random pushes, 144 with the thumb held through every drop; 0 frames inside a stone |
| a child's hand that knows the way, rooms 1 to 6, Normal | 19, 26, 32, 24, 39, 39 s; thumb held: 32, 43, 52, 30, 64, 56 |
| every arrangement times every place he can stand, 1,094 | it can always still be done from there |
| DIRECT-62's road by one thumb, `python3 tools/testlink/build.py --toy heavy && npx tsx tools/testlink/leanplay.mjs --road` | above. Sideways it needs up to 17 s more a room: that is the script finding its place behind a stone; walking, leaning, hopping and the stones take the same time both ways up (`logs/room5-timed.txt`) |
| the built page by one thumb, `npx tsx tools/testlink/leanplay.mjs`, both ways up, Normal and Easy | all six rooms (2 with the wrong push first), the slope and the arms to the way out: 28 of 28, no page error. That was before the curtain and the slab of stone |
| `roller.test.ts`, `stoneArms.test.ts` | 73 of 73, 16 of 16; `litWord.test.ts` 7 of 7 |
| planted faults (`logs/planted.txt`) | 64 of 64 red in the end; five were green at first |
| the lock, 16 layouts | 100 of 100 live stages unchanged, with the vine change in |
| tsc, generality, the audio tests | clean; PASS; 210 of 210 |
| 54 vine, climb, ledge, touch and swing test files | 390 tests, none red |
| stills looked at | `rooms-upright.webp`, `rooms-sideways.webp`, `the-hollow.webp`, `stirs.webp`, `edges-upright.webp`, `nine-words.webp`, the film in pictures |

**The wait that ends (11 PM, 12-23).** New test, red first: five thumbs (none, against him, away, to and fro, ducking), Pokey at eight places on the ground and six on and under the ledges, both settings: always home, never longer than the breath, never left inside Pokey. Three planted faults red, and one (Pokey not making room) green at first, so the test was tightened. Then 1,200 rough plays of two minutes: 330 hops, no wait over a breath, nobody stuck, nobody laughs. Two faults of mine found on the way: at a ledge's edge the breath took 7 s, and he twitched 4 px there as he waited. At 11:29 PM a third: with the thumb pressed into him wherever he went, he came down on nothing and hung in the hop for ever (25ef2cc4f has it; found by letting DIRECT-62's proof run on past the hop; cured, and in both tests). LEFT AS IT WAS: Pokey hopping down right in front of a rolling one is in the same place as it for a few frames.

**READ-1's points (11:52 PM, 12-23).** Tests first, red. The hand: every 10 px from 480 before the hollow to the wall, on the slope, the floor, the palm and the stone, thumb still and to either side: it closes at every one, never through him, no jerk over 22 px a frame. The room: in every room, ten seconds with 2 px of it still in the picture: nothing moves. The little one and the giant: one test each. Eight planted faults, all red; one of them only after its test was tightened. NOT RUN on this: the whole suite, drawcheck, Easy on the page. Nobody has heard the two sounds. By my choice: the giant points only to one who has come through the curtain; before that he sees two hands and no giant.

At 5ff589122 the 237 files that import the toy list were green (2,346 tests); not run again since. NOT RUN: the whole suite, drawcheck, clipcheck. I have not HEARD the sigh; it is made of the game's own tones.

## Found and fixed on the way
- A big one at rest right against the end wall was never judged, if he let go at that moment. The little one could sleep over its hollow and not be home. Both by the random hand, both have a test.
- A plain vine let him off where a stone lay, and shut him out: room 6 (once 5) could not be done. A vine now lets him off on that stone's back.

## Where
`roller.ts`, `pieces/rollerPiece.ts`, `rollerArt.ts`, `direct/brinkLay.ts` (layRoom: one call, a room at any x), `brinkHarness.ts` (the toy), `rooms77.ts` (DIRECT-54's numbers, my vines; room 1's is DIRECT-62's), `vineTop.ts` stepOff, `tools/difficulty/brinkHand.ts`, `brinkMap.ts`. Hooks marked ENG-W6HERD in `engine.ts`, `types.ts`, `lay.ts`, `stageGenerator.ts`, `sfx.ts`, `audio.ts`, `threadFixtureStage.ts`. The lean alone (7-70) and shove-and-catch (7-71) stay on the page for now.
