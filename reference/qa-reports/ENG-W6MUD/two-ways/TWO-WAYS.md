# You go one way, he goes the other: a toy for 7-8 (ENG-W6MUD, SCOUT-W7's plan)

Toy 7-96 (`?fixture=ways`), as a page: `python3 tools/testlink/build.py --toy ways`. Matt has not picked 7-8's main idea; nothing of the level is laid by this.
Pictures, taken by a thumb that played the built page: `played-upright.jpg`, `played-sideways.jpg`.

**Knock on the wall, and a breath later he pushes a stone through: your step up. Tread on a face, and a breath later his floor goes up: his step up.** The same two sentences on all three storeys.

## Worst first
- **No person has played it.** Hands on the engine and a thumb on the page have.
- **On Easy a child who only watches keeps his thumb still for up to 4.7 s** (4.2 on Normal; the aim is 4). It is a breath, his ride and the child's own delay, after a face. Whoever goes straight on never waits so long.
- **The cracked tile goes in every play,** because everybody runs over it on the way to the first face, before it means anything. It has cost nobody a fall in the sure hand's plays, but it may teach "tiles just fall". SCOUT-W7 to say.
- **The wind on the face catches few** (0 to 0.3 times a play). It is gentle: 45 px a second.
- All of it is drawn in code. His stone, the faces, the shutter and the two sides want paint.

## Numbers (24 plays each, on the engine)
| Hand | Normal | Easy | Falls a play (Normal, Easy) |
|---|---|---|---|
| sure, goes on while his friend is still on his way | 35 to 36 s | 39 s | 0, 0 |
| ordinary | 48 to 56 s | 51 to 62 s | 0.1, 0 |
| child | 57 to 128 s, the middle one 73 | 61 to 107 s, the middle one 75 | 1.4, 0.9 |
| after 15 to 60 s of nonsense, a sure hand goes on | up, 24 of 24 | up, 24 of 24 | |

All 192 get up. A sure hand is about 13 s quicker than an ordinary one; how much of that is the kept knock and how much his quicker thumb is not measured apart.
On the page, by real touch, Normal and Easy, both ways up: up every time with the last version, 46 to 58 s (the fourth run, sideways on Easy, was still going when this was written; the version before it took 51 s there).

## Changed from the plan, and why
- Once he has gone up from a storey its stone stays out: else a fall below him is for good.
- The window shuts behind them, at once and not a breath later: in that breath Pokey, leaning on the spot to knock, would walk out through it. The worn spot is on the shutter.
- A slim pole up the outer side instead of parapets of 30: two hops with the thumb held went clean over them.
- The wind reaches past the ledge's end: a calm strip there was a place to stand off the face for ever.
- His floor goes at 240 px a second, not 160, for the thumb that waits.

## The tests
`src/game/twoWays.test.ts`, 12 tests; 15 planted faults, all red (three got by at first; the tests were sharpened, and one line of code was not needed at all). `tools/difficulty/waysHand.ts` has the hands, `tools/testlink/waysplay.mjs` the thumb.
My first Easy numbers were Normal's: the hands had never been on Easy. Seen because both rows were the same to the tenth.
