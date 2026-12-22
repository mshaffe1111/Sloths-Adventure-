# Two painted backdrop sets for World 5's light: HALL (5-6) and CANDLES (5-9)

For the lead and Matt to decide on; for the painter to paint from. Nothing here has been made. World 5 has seven strip sets (gold x2, dusk
x2, twilight x2, night) and none shows an indoors or a long table; the two 5-10 arena paintings do, but they are single pictures that do not
repeat sideways.

## What is the same for both sets
- **Four strips a set, eight pictures in all.** Every one repeats sideways, unflipped: its right end must run into its left end.

| strip | delivered px | cut out? | scrolls | what it is for |
|---|---|---|---|---|
| `far` | 2640 x 1302 | no, opaque to every edge | 0.05 of his walk | the deep distance; the calmest of the four |
| `mid` | about 2400 x 1302 | yes, flat magenta, clear top | 0.2 | the furniture and trunks that name the place |
| `near` | 3520 x 1736 | yes, flat magenta, clear top | 0.42 | low things just behind the ground; only its lower third is filled |
| `sky` | 2640 x 513 | no | with `far` | what is over `far`, seen only upright; its bottom must fade into `far`'s top |

- **File names:** `w5hall-far.webp`, `w5candles-mid.webp` and so on, in `src/assets/backdrops/`. Sizes to match today's: 100 to 310 KB each.
- **In w5's own likeness:** start each from the strip named below (img2img, then the native-resolution pass of `tools/art/hfbatch/
  make_hdset_spec.py`), with the house style line: *slothadv style, painted storybook illustration, a wide side-scrolling game background
  layer, soft cel shading, thin dark outline, crisp clean hand-painted gouache brushwork with fine detail, light from the upper left*.
- **The band he walks in stays quiet.** Pokey (89 px, warm brown and cream) crosses the lower third of `far` and `mid`. Behind him: cool
  or dark, soft edges, low contrast, no brown and no cream at his size, no faces, nothing that looks like a step he could stand on.
- **Lights are painted small and dim.** The game lays its own glow over real lamps and candles; a bright painted flame would look like one
  he can reach. No lamp or flame in `near`.
- **Never:** people, animals, creatures, text, letters, cards with writing, frames, borders, a horizon line that jumps at the join.
- **Three seeds a strip;** `far` and `mid` first, since they decide the look.

## HALL: long tables under low leaves, lamps, a hush, seen from floor height (5-6, "No tea. Be rude.")
Feeling: you are small, it is after hours, and somebody still expects you to sit. Dim and warm, not frightening. Palette: umber and moss
shadow, plum dark, old-gold lamplight, cloth in dusty rose and grey-cream. Darkest set after `candles`, but he must still read at a glance.

- **`w5hall-far`** (start: `w5dusk2-far`). *The far end of a great outdoor dining hall under a low roof of leaves: rows of dark tree trunks
  standing like pillars, going back into warm brown dusk, a long pale table far away between them with small empty chairs, a few tiny
  hanging lamps glowing dim gold, soft mist along the floor, plum and umber shadow, quiet, no sky.*
- **`w5hall-mid`** (start: `w5dusk2-mid`; magenta behind). *Seen from the floor, looking up: the undersides and carved legs of long dining
  tables, lace tablecloths hanging low in dusty rose and grey cream, the backs of tall wooden chairs, thick tree trunks between them with a
  few closed white orchids, a small brass lamp hanging from a bough, leaves hanging in at the top.* Tables at about 2.5 times Pokey's
  height, so they are plainly too big to be his; at most three in the width, unevenly spaced.
- **`w5hall-near`** (start: `w5dusk2-near`; magenta behind). *A dark mossy floor at the foot of the tables: roots, ferns, a dropped
  napkin, a fallen teaspoon, a few pink petals, closed white orchid buds, deep shadow.* Low: nothing over a third of the strip's height.
- **`w5hall-sky`** (from `w5hall-far` itself). *A low roof of dark leaves and boughs going up into shadow, a few dim gold chinks of light.*

## CANDLES: the parlour stairs, dark carved wood, lace, small flames (5-9, the climb to the Queen)
Feeling: indoors at last, grand and dusty, one flight from the top. Palette: dark walnut with red in it, wine and plum hangings, ivory lace,
small honey-gold flames. The browns here are the trap: he is brown. The wood behind him goes DARK and toward red-violet, never mid-brown.

- **`w5candles-far`** (start: the `w5arena-webs` painting for its drapes and arches). *Inside a grand old parlour grown out of a hollow
  tree: a wide carved wooden staircase going up and away in shadow, tall arches of dark walnut, wine-coloured curtains tied back, cobweb
  lace in the corners, a few tiny candle flames far off, soft honey haze, very dark and calm.*
- **`w5candles-mid`** (start: `w5twi1-mid` for the spacing of its trunks; magenta behind). *Tall carved newel posts and banisters of dark
  walnut with orchid carvings, lace runners hanging over the rail, wine velvet drapes, a slim wall sconce with one small candle, thin
  cobwebs, a dried white orchid.* Uprights only, spaced like trees: no stair treads in this strip, because a tread reads as a step.
- **`w5candles-near`** (start: `w5twi1-near`; magenta behind). *The foot of a dark panelled wall: carved skirting board, the fringe of a
  wine carpet, a fold of lace, dust, two or three dried petals, a cobweb.* Low, as above.
- **`w5candles-sky`** (from `w5candles-far` itself). *Dark carved ceiling beams going up into shadow, lace cobwebs, no lights.*

5-9 is climbed: its rooms stack upward. `far` and `sky` are what he sees most of, so if money is short, paint `far`, `sky` and `mid`, and
the engine runs without a `near` (it already allows a set with none).

## One prop, only for CANDLES
World 5 has painted lanterns (`lantern`, `lantern2`) but no candle. Wanted: `candle` (a short candle in a brass saucer, 26 px tall in play)
and `candelabra` (three arms on dark wood, 80 px tall), both unlit wax plus a separate small flame (12 px), at 3x, on flat grey. The game
adds the glow and the breathing. Until then the small lantern stands in, named so in the REPORT.

## If only one set is painted
Paint HALL. 5-6 is about hiding under tables, and no World 5 set has a table in it. 5-9 has more to lean on: short dark rooms, its doors,
its candles.
