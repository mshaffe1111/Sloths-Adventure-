# Green water inside an old wall (7-2; ENG-W6LEAF, Wed 12-23)
Look only. Toy 7-87 (`?fixture=wall-water`). Stills: `water/upright.jpg`, `water/sideways.jpg`, `water/both-ways.jpg`, `water/close.jpg`.

**A level lays** a beat's `wallWater: [{ x0, x1, top, bottom, foot: 'pool' | 'off', stone: [left, right] }]`: 50 to 180 px wide, at least three times as tall. `stone` is how far the old wall reaches either side; for no seam between two waters leave whole strips of 220 px between them. Every thin floor that stands across it breaks it by itself; one that goes lets it run again.
**Made from** World 4's own falling water (its middle and its inked edges, its whites turned to moss green, 130 px a second where World 4's runs 300) and World 7's old temple wall. The strip with the sloth's face is left out: in this world a stone with a face hears him. Stand-ins, through one lookup.

| Cost to draw, counted on the real page | upright | sideways |
|---|---|---|
| This: two waters AND the whole old wall behind them | 1.27 screens at worst, 18 to 22 pictures | 1.19, 18 to 29 |
| World 4's fall (4-5, the tall one) | 2.16, 15 to 16 | 1.89, 18 to 22 |
| The whole frame in the drawing check (limit 7.5) | passes | 5.77, passes |

CHECKED: 4 tests (one plays it with and without the water on both settings: he moves the same to the last number), types, generality, drawing check, no page error.
NOT done: the lock. OPEN, for whoever lays the level: its two sheets are fetched as the stage starts, not on the map before it, so on a slow phone the wall could come in a moment late; they join the preload list with the level. A phone that throws baked pictures away while the game is in the background is not handled yet.
