# Where the paint drops in for 7-2's faces (ENG-W6LEAF, Wed 12-23)
Lay the pictures in **`src/assets/w7/faces/`** under these names (webp, clear background). The game finds them by itself: no line of code.

| Set, used only when all of it is there | Names | In the world | The point that lies on the game's own |
|---|---|---|---|
| the great face | `noseface` asleep, `noseopen` woken, `nosebreath`, `nosesneeze` | 370 x 270 | middle, 200 down: the upper side of the nose's tip, where he stands. The tip 140 wide |
| the small one (its nose off the middle) | the same four with `small` after the name: `nosefacesmall` ... | 265 x 270 | middle, 200 down; the tip still 140 wide |
| the three stones | `ledge1` round, `ledge2` square, `ledge3` sleepy; awake: `ledge1awake`, `ledge2awake`, `ledge3awake` (half open) | 84 x 34 | middle of its top |

- At twice that size or more: it is baked down to 2 to 1 once.
- **All pictures of one face on the same canvas,** or it jumps as it wakes.
- Cut to another size? One line in `faces.json` beside them: `{ "noseface": { "w": 380, "h": 276, "x": 190, "y": 204 } }`, px of the world.
- **The engine's own, do not paint them:** the drop at the nostril, the swelling and the shaking, the water, the stones' teeth, and the dark hole with eyes where a stone comes out next.
- The small face needs its own four: a face of 370 made narrower would make the nose narrower too, and he would stand beside it. Without them the small ones stay gray.

PROVEN with temporary pictures, taken out again: `nose/sockets-proof.jpg` (not art: flat shapes with the right names). CHECKED: 3 tests, types, no page error. A new picture still needs its row in the art inventory, as every shipped picture does.
