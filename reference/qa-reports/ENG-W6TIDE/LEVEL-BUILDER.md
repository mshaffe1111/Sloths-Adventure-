# Water that moves, wheels, the wreck, and one slow look (ENG-W6TIDE), for the level builder

A piece is a row on a beat. A bad row throws as the level is laid and says what is wrong. Working rows: `src/game/direct/tideHarness.ts` (`#fixture=lowtide` 6-72,
`#fixture=marks` 6-73) and `millHarness.ts` (`#fixture=mill` 6-74). `y`, `floor`, `to` are world px, down is more. Pokey is 89 px tall.

| I want | Row | Numbers that hold |
|---|---|---|
| **Water that comes, goes or clears** when he does a thing | `tides: [{ id, x0, x1, bed, from: 'dry', fish, moves: [{ when, to }] }]` | 240 wide or more; one move at most 1,050 px (he never waits over 5 s); a bank at both ends |
| ... when he digs it open / turns a wheel / turns n / climbs over a height | `when: { open: 'sea', at: { x, floor } }` / `{ wheel }` / `{ wheels, n }` / `{ above, x0, x1 }` | |
| ... and a flag of his goes under | `back: { x, floor }` on that move | a dry floor |
| **The gray after him** through it | `mud: { from: 'right', at, start }` on the move | `start`: begin in the middle of a long water |
| **Gray that climbs as he climbs** | `gray: true, follows: { gap, top }` | `gap` 300 or more; it rests when he rests |
| **Gray that goes clear** | `clear: 'bed'`, or a y, on a move | 150 deep or more, or he cannot swim |
| **What floats up with it** | `floats: [{ kind: 'raft', x, w, on }]`; also `barrel`, `canoe`, `boat` | least width 110, 66, 150, 180 |
| **A ship's mast** that lies, then stands: its nest is a floor | `masts: [{ x, floor, long, lies: 1, w }]` | `long` 160-520, `w` 96-200 |
| **A gray puddle** in the sea's own stretch | a `water` row of `kind: 'gray'` inside it | gone once the sea is over it, and what lives in it too; 40 px or more between the two tops |
| **A flag a swimmer takes** | `flags: [{ x, floor, swim: true }]` | at the water's top; any depth |
| **A wheel** | `wheels: [{ id, x, floor, pipe, shows, then }]` | the look is 2.5 s at most; `then`, a second place, at most 1,600 px from the first |
| **Buckets** a wheel sets going | `buckets: [{ id, wheel, x, w, bottom, top }]` | he steps off 118 to 378 px under where they go over |
| **A raft in a tank**, going because he is on it | `tanks: [{ id, wheel?, x0, x1, low, high, door }]` | 150-280 wide, 180-900 up; a hop off must be free on the other side |
| **Thorns** in a gap | `thorns: [{ x0, x1, floor }]` | 60-130 wide; a swimmer over them is safe |
| **A vine that swings with no tempo** | `lianas: [{ x, top, bottom, free: true }]` | 200 long or more; one of 380 carries him over 640 |
| **A step that is held up** | `boards: true` on a thin floor | 60 wide or more. A wall within 120 px holds it, else posts to the ground |
| **A wreck** | `hull: true` on a piece `thin` 90 or more | pieces that touch are one ship. End it on the sand, not in it |
| **One slow look** | `lookAlong: [{ at, floor, path }]` | below |

**Rules that cost us time**
- A thin floor is under 50 px, earth 90 or more. Between them it was drawn as a black box to the picture's foot: refused.
- What hangs in the water: 90 px deep or more. Joined to the bank at the water's end and standing out of it, it is land; out in the water it stands in the sea.
- A water in the air (a channel) needs a floor of its own as its bed. What lies under it is a floor like any other.
- No light on a water that moves: its pictures would be baked anew each frame. Refused.
- Nothing starts by itself. If he does nothing, no water moves.
- The way back after the water has come: walk it once at each mark. The level check does it for every order he can do things in (`tideCheck.ts`, ENG-W6MUD).
- Bots: `npx tsx tools/inspect/swimBots.ts --toy 6-74 --seeds 1-12 --input touch [--order high,cellar,reed]`; `--notide` is the control. A hand on the buckets:
  `npx tsx tools/difficulty/tideHand.ts`.

## One slow look along it: `lookAlong` on a beat

As he **stands** at a flag the picture leaves him once, goes along a stretch, and comes back.

```ts
flags: [{ x: 2620, floor: 640 }],
lookAlong: [{ at: 2620, floor: 640, path: [[3060, 580], [3470, 700]] }],
```

- `at`, `floor`: the flag, exactly as its own row has it, or the level's start. `path`: where the **middle of the picture** goes. `speed` 400 to 760 (640 unset). `sideways: true`: held
  sideways too, if the stretch does not fit there either.
- It starts when he has stood still for a quarter of a second, within 90 px of the flag. One who runs on is not stopped. A tap or a step ends it at once.
- The world is held: nothing can touch him, no beat moves on. Once for each flag, never on a put-back, never if all of it is in his picture already.
- At most 2.6 s there and back: the last point about 900 px from the flag.
- **Put the points where the wood is, not where the water is:** a phone held upright shows 440 px across.
- **Never set:** a look where something could be on its way to him that he should watch; a look where the way on is one screen away.
