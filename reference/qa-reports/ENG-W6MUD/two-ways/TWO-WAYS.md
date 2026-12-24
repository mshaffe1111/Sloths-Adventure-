# You go one way, he goes the other: a toy for 7-8 (ENG-W6MUD, SCOUT-W7's plan)

Toy 7-96 (`?fixture=ways`), as a page: `python3 tools/testlink/build.py --toy ways`. Matt has not picked 7-8's main idea; nothing of the level is laid by this.
Pictures, taken by a thumb that played the built page: `played-upright.jpg`, `played-sideways.jpg`.

**Knock on the wall, and a breath later he pushes a stone through: your step up. Tread on a face, and a breath later his floor goes up: his step up.** The same two sentences on all three storeys.

## Worst first
- **No person has played it.** Hands on the engine and a thumb on the page have.
- **On Normal a child falls 2 to 5 times a climb,** three in four of them off the cracked tile; on Easy 0.3 times. A fall costs a climb back up, never a heart (none lost in 96 climbs), and the way is always open.
- **The wind blows a child off the face about once a climb on Normal,** hardly ever on Easy (0.1). The ordinary hand is never blown off on Normal and 0.2 times on Easy.
- **On Easy his floor goes 0.4 s before the breath is over,** so that nobody waits long. Everything else on Easy keeps the whole breath.
- All of it is drawn in code. His stone, the faces, the shutter and the two sides want paint.

## Numbers (24 plays each, on the engine)
| Hand | Time, Normal (middle) | Time, Easy (middle) | Falls (Normal, Easy) | Tile gone (Normal, Easy) | Thumb still at most (Normal, Easy) |
|---|---|---|---|---|---|
| sure, goes on while his friend is still on his way | 34 to 35 s (35) | 36 s (36) | 0, 0 | 1.0, none | 2.7, 2.7 s |
| ordinary | 45 to 56 s (47) | 49 to 58 s (50) | 0.1, 0 | 1.2, none | 3.1, 3.2 s |
| child, knocks as he lands on the tile | 58 to 107 s (68) | 58 to 90 s (63) | 2.5, 0.3 | 1.8, none | 3.8, 3.9 s |
| child, lands on the tile, lets go and thinks | 63 to 137 s (79) | 59 to 85 s (64) | 4.9, 0.3 | 3.5, none | 3.8, 3.9 s |
| after 15 to 60 s of nonsense, a sure hand goes on | up, 24 of 24 | up, 24 of 24 | | | |

Falls and tiles are a climb's average. All 240 get up.
On the built page, by real touch, Normal and Easy, both ways up: up in all six plays, 45 to 53 s (the last two, on Normal, after the bend was redrawn).

## Changed after SCOUT-W7's and the lead's words (6 PM)
- **On Easy the sill where he knocks is plain stone** (the lead, after playing it): whoever lands and thinks first may. With the cracked tile there on Easy too, that child fell 3.5 times a climb; now 0.3.
- **The cracked tile is where he knocks on storey 2,** and the first ledge is plain. It is 88 px wide, wider than asked and toward the gap, so that a child has room to land. A knock counts even if the tile goes at once. It is whole again after 2.5 s.
- **Nobody's thumb is still for 4 s.** It was 4.2 on Normal and 4.7 on Easy: the breath, his ride and the child's own delay. A storey's ride is now 0.6 s, not 1, and on Easy he is up 2.7 s after the tread at the latest.
- **The wind is seen at once:** it bends Pokey, leaves and streaks go by, dust at his feet. 60 px a second on Normal, 45 on Easy.
- **The face in the wind says "stay" without a word** (READ-2 found that nothing did). It looks into the wind with both eyes, never at Pokey. Once he has been blown off it, his friend leans into the wind and stands firm, then waves him on, over and over, till he tries again. Picture: `he-shows-him.jpg`.
- **Five petals,** each over the way to the next thing. The page draws them itself: a gray toy's backdrop covers the game's own.
- **Pokey has his light in the dark,** as his friend has.
- **Who is who** is the first line on the page.

## For DIRECT-68, who lays 7-8 on it (8:33 PM)
- **The slot a stone will come out of is lit from the knock,** half at once, whole as the breath ends, dark again as the stone moves. A knock that is kept lights it half until his friend has come. Picture: `the-slot-is-lit.jpg`.
- `ahead: true` on a stone lets it be called from further down than one hop.
- They may change sides more than once in a row: proven on the rule and on the engine, a second window shutting behind both.
- On a beat the rows are called `twoWays`; `ways` means something else in World 7's base.

## Changed from the plan, and why
- Once he has gone up from a storey its stone stays out: else a fall below him is for good.
- The window shuts behind them, at once and not a breath later: in that breath Pokey, leaning on the spot to knock, would walk out through it. The worn spot is on the shutter.
- A slim pole up the outer side instead of parapets of 30: two hops with the thumb held went clean over them.
- The wind reaches past the ledge's end: a calm strip there was a place to stand off the face for ever.
- His floor goes at 400 px a second, not 160, for the thumb that waits.

## The tests
`src/game/twoWays.test.ts`, 21 tests. 30 planted faults, all red in the end; five got by at first, and the tests were sharpened for them. `tools/difficulty/waysHand.ts` has the hands, `tools/testlink/waysplay.mjs` the thumb.
My first Easy numbers were Normal's: the hands had never been on Easy. Seen because both rows were the same to the tenth.
