# Soft mud, Dot's place, the jackfruit, the lunch bell: for the level builder (ENG-W6MUD)

Every bad row throws as the level is laid and says what is wrong. Examples: `src/game/direct/softMudHarness.ts` (6-90, `#fixture=softmud`),
`dotPlaceHarness.ts` (6-91, `#fixture=dotplace`). All pictures and words are stand-ins.

## Soft mud: `digs: [{ id, kind, x0, x1, top, floor, holds? }]` on a beat
| kind | He | Limits |
|---|---|---|
| `wall` | walks into it, from either side, and keeps on | 60 to 180 px thick; hangs from a roof whose underside is at `top`, or stands 223 px high or more; 100 px or higher |
| `mound` | the same, or hops over it | 60 to 180 thick, 54 to 99 high |
| `plug` | stands on it, or within 48 px, and holds DOWN | 76 to 200 wide, 45 to 150 deep, level with the floor; 110 px of room under it; a floor or CLEAR water within 900 px |

- Three scoops, about 0.4 s each (Easy 0.34). It never hurts, never closes again: not after a fall, not after a lost life. A new start of the level makes it whole.
- 50 px of level floor on both sides; 60 px between two of them; never on a flag, the start or the way out.
- `holds`: `'petal'` (a pickup, shows in it), `'spoon'`, `'lunch'` (hops out, he takes it), `'crab'` (cross, walks off, harmless).
- Moments: `dug:<id>` at the first scoop, `open:<id>` when he is through, and `found:<id>` for a spoon or a lunch. A line waits on one with `on`; water waits with ENG-W6TIDE's row.
- A spoon or a lunch flies to him even when he runs on. `lies: { x, floor, top? }` with `holds: 'spoon'`: as he comes within 120 px of that place with the spoon, it hops over and lies
  there for good, `top` px (0 to 130) over that floor. He never dug it: the place stays empty.
- **He digs under water too**, swimming against it (a plug: down onto it): the same scoops and moments, brown clouds. `stays: true`: once the sea is over it, it bulges, bubbles
  and holds. On foot he digs it as any.
- Shut mud is a wall to every move. Under a rock it is shut all the way up through that rock, so the rock must cover it from edge to edge (checked: a roof, or 223 px high).
- `light: 'left' | 'right'` on a wall: once dug and wholly under CLEAR water, the evening's last light falls through its hole, a shaft leaning up out of it to that side.
  Put it on the walls the way home leads through. 60 px of water over the hole before it is full. Pokey crosses it as a dark shape.
- **Two moves, two lines.** Teach the push at the first wall and hold-down at the first plug.
- **Never:** a plug on or beside a root marked for the claw (hold down rolls him under there; NOT checked until ENG-STEPFOOT joins); a plug as the only way back up.
- The level check walks the level as if ALL mud is dug. So a plug in a road he must also cross is judged as a gap: keep it one he can jump.

## A teaching line says when he has DONE the thing, and where the thing is
- `unless: '<moment>'`: something in the level is done or changed (the first scoop of mud: `dug:<id>`; a tide moved). `does: '<move>'`: a move of his own, the same in every level (`swim`,
  `dive`, `leap`, the basket's `hide`, `still`, `over`, `line`). Either way: never said once done, and its card goes as he does it (a card up under 1.5 s stays till 1.5 s).
- And its place: `beforeX` (not said past it) and `passX` (goes once he stands on the ground past it). A place alone is not enough: hanging or riding he is never "past".
- `deeds: true` in the layout refuses a teaching line without them, by name. Lay the line about 480 px before its thing: her flight and his run take a second and a half.
- How long a card really stands: `node tools/inspect/cardTime.mjs <port> <toy> <plan.json>`, at the game's own speed.

## His footprints: `prints: [{ x0, x1, y0?, y1? }]`
- On every firm floor in the stretch (its top between `y0` and `y1`, if given) each step leaves a small claw print, 36 px apart, where he really stepped. None in the air.
- The first print on a spot stays: they point the way he first went, OUT. A fall leaves them; a new start of the level is smooth. They show through clear water, on the sand too.
- One row over the whole way out is enough; keep dry wood and stone out of it with `y0`/`y1` or separate rows. They read best on sand; on dark earth they are faint.

## Dot's place: `dot: [{ x0, x1, y0?, y1?, near }]`, or `first: [{ x, floor }, ...]`, or `sits: { x, floor }` in place of `near`
- `near`: px from him, 56 to 320: `NEAR.ear` 62, `NEAR.feet` 216 (nine feet; upright she is back AND up, or she would be off the picture). `'gone'`: no Dot at all.
- `first`: two places or more, each on firm floor 20 px or more in from its ends, at most 290 px on and 260 up or down from the last. She lands, waits for ever, flies on
  when he is there, stays at the last. After a fall she is at the next place on from him.
- `sits`: her one place, on firm floor 14 px or more in from its ends; there from the start. `sleeps: '<moment>'`: asleep once that has come (**only once ENG-W6TIDE's reader,
  `had`, is joined**). He comes within `wakes` px (150; 60 to 400) and she wakes with a hop, once: moment `dot:wakes`, for her line (`on: 'dot:wakes'`).
- **Over water, with any `near` row (nothing to set):** she keeps 40 px over the water's top while he swims or dives, a tide's moving top too. A root up to 150 px over the
  water she flies over; at taller rock she waits, at its edge, till he is out from under it. So every stretch of a World 6 level with water needs its `near` row.
- One row a stretch, none over another. Off the rows she is as always: there only when she speaks. In a row she does not fly off to point at things.

## Jackfruit: `jackfruit: [{ x, floor, way: 'up' | 'down' }]`
- `up`: he steps within 34 px of `x`. Floor 76 px each side, open sky 700 px. Moment `jackfruit:up`.
- `down`: starts as he comes within 230 px, whistles 2 s (Easy 2.8), lands 84 px or more from him. Floor 198 px each side. Moment `jackfruit:down`. Harmless, once.

## The lunch bell: `bell: { x, side?, birds?, on?, after? }`, one a beat
- Rings once as he passes `x`, from the left (-1), ahead (0) or right (1). `birds: true`: the place's sounds go for about 4 s and come back one by one.
- `on`: waits for a moment, he being past `x`; `after`: seconds later, 0 to 12. **`on` works only once ENG-W6TIDE's reader (`had`) is joined.** Moment `bell`.
- A pause, a put-back or leaving cuts it. 1500 px between two.

## Bots
`npx tsx tools/inspect/w6mudBots.ts --toy 6-90 --seeds 1-12`. `--nomud` turns the skill off. The hand on push and hold-down: `tools/inspect/mudHand.ts`.
