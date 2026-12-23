# The neighbours and the herd: the page for level builders (ENG-W6HERD, piece 8)

Rules `src/game/neighbours.ts`, toys `#fixture=neighbours` (6-75) and `#fixture=herd` (6-76), rows to copy `src/game/direct/herdHarness.ts`.
Every row is checked as it is laid; a bad one throws and says why. `neighbours: [...]` and `herds: [...]` go in a beat, over ONE `water` row.

## One neighbour: `{ who, x, ... }` (x: the middle of its back)
| who | back wide | over water | its own |
|---|---|---|---|
| manatee | 156 | 26 | `breath`; `ride` |
| calf | 100 | 20 | drifts best |
| turtle | 108 | 28 | `hold` |
| heron | 78 (the room it takes; its floor is its painted head, 57 px, 8 px toward the nape) | 24, up to `high` (200 to 240, unset 226) | steps on low, off high |
| caiman | 124 + a 72 nose | 30 | `yawns: 'near'` or `'on'`: that nose is then no floor |

- `face: 'left'`, `up` (14 to 48), `id` (for another piece's `call`, `there`, `where`).
- `hold`: s it holds him, 2.2 to 9, the last second the warning (Easy 1.4 times). Unset: it never sinks. Never on a heron or a drifter.
- `to`: it swims there and back by itself, 60 px or more, 20 to 80 px/s, there and back in 5 s. With `ride: true` it waits for him, carries him, and comes back.
- Hop to and from each: 150 px at most on Normal, 132 on Easy, over gray. **An open caiman's nose counts as water**: its gap is 60 or less on Easy.
- Heron: its ledge is **239 or more over the water**, within 60 under to 50 over its `high`, and 120 px (Easy 108) from its head: its body needs the room.

## The herd: `{ x, lines, gap, hold, calf, breath, goodbye }`
- `x`: the lip of the bank he leaves. `herdPlan(row, easy).x1` is the far bank's lip: **use it, it differs on Easy**; its `arches` give the arches' places.
- `lines: [{ backs: ['manatee', 'turtle'], by: 260 }, ...]`: 1 to 10 backs (manatee, calf, turtle), how far the line strolls (0 to 900). Between two lines lies an arch; the line after it strolls 240 or more.
- A back may be a name, or have a way of its own: `{ who, hold, gap, late }`. `hold` 2.2 to 7: one that dives early. `gap` 50 to 150: one long leap (two backs and the gap still 440 or less, so a long leap goes to or from a calf or a turtle). `late`: it only starts up this long after he steps on the one before it; up takes 0.7 s, and it must be up 1 s before the one under him goes: **`late` + 1.7 or less than that one's `hold`**. Never the first of a line, nor the two that go by under an arch. On Easy nobody is late or tired, and every gap is the same.
- `tired` (1.6 to 3): **the choice**. From his step on the back before her she is up only that long, low and bubbling. Quick, on her and off; or two jumps right over her. So the water, her back and the water past her come to 240 or less (a calf with `gap: 66` before and after her: 232), and the one past her is up, not late, not tired. Never the first of a line, nor the second after an arch.
- `calm: true`: a practice herd. No birds, no trembling, no far herd, and none of `herd:near`, `herd:runs`, `herd:over` from it.
- `gap` 50 to 104 (unset 84, Easy 66). `hold` 3 to 7 (unset 4). `calf` 2.4 up to `hold`: she holds shorter.
- `breath`: 300 to 320 over the water; the last back must be a manatee. The bank is **241 or more over the water** and at least 64 under the breath: 242 to 256.
- `goodbye`: names left to right, or `{ who, x, apart, big }` (unset: 58 px short of the bank, 76 apart, 1.5 times life size). **This is the last picture: keep it clear of cards and of the door**, and under about 600 px from the first head to his feet, or upright loses the first yawner.
- By itself: 360 px before the bank the water trembles and birds go up; then more of them go by behind him and before him, far off and nearer, as thick on a long water as on a short one, with spray and small flights of birds. Pictures only, nothing to set. Leave that ground quiet, and nothing tall 10 to 75 px over the far water.

## What a line may wait on (`on`), or go on (`unless`)
`neighbours:yawned`, `neighbours:breathes`, `neighbours:lifted`, `herd:near`, `herd:runs`, `herd:over`, `herd:yawned`; and `on:manatee`, `on:calf`, `on:turtle`, `on:heron`, `on:caiman`, `on:ride`, `on:arch`: he has done it.
- A teaching line: `teach: true, passX, unless: 'on:turtle'`.
- The breath: `{ x, text, warn: true, on: 'neighbours:breathes', unless: 'neighbours:lifted' }`. Her first breath in lasts 2.2 s, long enough to read it.

## Never
- A bank or ledge that two jumps reach where she should lift him. It throws. Flown: 192 px over her back on Normal, **210 on Easy**.
- One wide ring by itself near a back: in World 6 that means somebody is coming up. **The one place for it in a herd is the gap between its last two backs**: `rings: [{ at: 'herd', herd: 1, x0, x1, up: 'otter' }]` in the beat (ringsUp.ts, ENG-W6A; `herd` counts from 0), and it goes along with them. The back he waits on there holds 3 s or more.
- A clock over his head, or a second danger, while a back counts under him.
- A back as the only way over clear water: he swims there, and she is a kindness.
- Anything of your own on `art: 'kit'` floors: they belong to the pieces.
