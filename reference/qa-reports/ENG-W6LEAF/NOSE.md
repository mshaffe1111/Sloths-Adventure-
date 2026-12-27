# The nose that sneezes (7-2; ENG-W6LEAF, Wed 12-23)
Gray toy 7-90 (`?fixture=sneeze`): DIRECT-52's three noses, one storey over another. LOOK: `nose/moments.jpg`: asleep, a drop at its nose / trodden on / it swells and sniffs the drop up / it tickles / the sneeze / up he goes / the small face, for a nose off the middle.

**A level lays** a beat's `noses: [{ x, y, rise, w?, small? }]`: the nose's middle and top, how far over it he goes (220 to 640), and the face's size where the shaft has no room. The lay refuses a throw with nothing to come down on (a climbing stone's place counts), rock in his way, or ground within 40 px of height beside it.
**The rule:** he treads on it, one breath (2.0 s, Easy 2.5), it sneezes. On it, he goes up and is unhurt; hopped off, it sneezes without him; asked again, for ever.
- **He goes as far up as the row says,** to within 8 px, both settings (the plain sum fell 21 px short: the game moves in 30 steps a second). He has no second jump on the way.
- **Let go of, his drift stops.** In every other jump of the game a lifted thumb does not brake him, and in a flight this long one short lean carried him to the wall, past the ledge he meant. In a sneeze's flight only, it does.
- **With the climbing stones** (DIRECT-52, 4:18 PM): landing on a nose leaves every stone of that storey where it is. Their storey 14 is a test: he sends the round stone up, hops to the nose, is thrown, and the stone catches him, both settings.

**The level check knows both now** (`climbView.ts`): every place of a stone is a ledge to it, a nose throws as far as its row says. It climbs a shaft with no plain ledge in it, says there is no way when a stone or the noses are taken out, and never credits a throw with more than the engine flies. A stage with neither is handed to it untouched.

| Drawing cost, counted, worst spot | upright | sideways |
|---|---|---|
| The three stones | 0.04 screens, 12 pictures | 0.03, 12 |
| A nose and its sneeze | 0.66, 24 | 0.22, 24 |
| The great fall with its wall | 1.85, 35 | 1.32, 32 |

CHECKED: 27 tests (stones, nose, level check) on the real engine; 8 of 8 planted faults caught (`nose/plants.txt`; two slipped through at first, and their tests were sharpened); types, generality; stills both ways, no page error.
NOT done: nobody has played it. The green water does not yet run out of its mouth: that is a `wallWater` row the level lays from there.
