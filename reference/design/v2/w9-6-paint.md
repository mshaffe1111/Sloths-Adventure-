# 9-6 "Ash Fields": what it needs in paint (ENG-W9HEAT for ART-W6, Tue 12-29)

Everything in the level is gray or drawn in code, but Pokey himself, the petals and the words. Gray page: `python3 tools/testlink/build.py --toy w96` (branch t-eng-w7face). All of it on two sheets: `reference/qa-reports/ENG-W96/paint-upright.webp` and `paint-sideways.webp`; the letters below are the letters there.
**H is Pokey's height, 89 px.** All sizes are the gray level's and stay: where he can stand is known by the rules, not by the paint. Code that draws it now: `src/game/coatArt.ts`, one function a picture, so each can be replaced alone.

**The joke, and all paint serves it:** nobody wants Pokey, they want his mud. They are TOO HOT (never freezing): sweat, a tongue out, fanning themselves. Whoever has his coat looks like a sloth in it, and sleeps.
**Who they are:** the big ones jaguars, as in 9-1 (`w9-sleeper`: the same family); the little ones ocelots, if 9-2's can be used. The gray cats are stand-ins, their faces and what they do are not.

## 1. New, and the level stands on them

### The coat. Everybody wears the same one, so it is known again on everybody
Wet brown mud with a hood, and on the hood **two round ears low at the sides: a sloth's.** Drips at the hem.
| | Picture | Size | Notes |
|---|---|---|---|
| I, M | the coat alone, held up by its hood | 54 x 70 px (0.8 H) | in Pokey's paw, and in the big one's as he fishes it up |
| B, D | Pokey in it | | today his own picture tinted brown. It has to hold in every movement (run, hop, somersault, climb), so mud ON him, thick on the body, thin on his face, not new frames |

### Asleep in the coat. One is a step he stands on: **flat back, and its top edge is the rule's edge**
| | Who | Size (long x high) |
|---|---|---|
| K | big, head left or right | 172 x 98 px (1.9 x 1.1 H) |
| N | big, up on a ledge, head to the right; his **tail** comes from behind and hangs down | tail 200 px long, 11 to 17 px thick, rings on it. It is climbed: it must read as a tail and as a rope. Apart from the body, it slides down in 0.7 s |
| O | little | 112 x 52 px (1.3 x 0.6 H) |
| E | two little ones on each other, the lower one | 150 x 42 px, stretched out flat |
| E | the upper one | 104 x 96 px: he has to be a round rolled-up cat, not a tall bundle as in gray |
Under each lies dark shade, a patch of cool. Only the belly breathes; the back stays still, for he stands on it.

### The little ones (five pictures)
| | Picture | Size | Notes |
|---|---|---|---|
| A | the hump: gray ash, two ears and a brow out of it | ash 124 x 28, ears up to 44 px over it | it shivers before he pops up, so ash and ears apart. **He must see from afar that somebody is in there** |
| B | he pops out, arms up, hot, tongue out | 98 x 90 px over the ash | |
| C | he begs, big eyes on the coat, one paw stretched out that opens and shuts | body 56 x 84 px, the arm 76 px long, apart | the second one does the same with no arm out |
| D | he trots off in the coat, proud | about 90 x 65 px | two or three steps |
| O | too tired to grab: flat on his side, eyes half shut | 120 x 40 px | never frightening: he is tired and hot, not ill |

### The big ones (sitting: 96 to 105 px wide, 140 px high to the ears, 1.6 H). They never hurt, and that has to be seen from afar
| | Picture | Notes |
|---|---|---|
| F | shy: he wants to ask and does not dare; looks aside, a paw at his neck | the first thing anybody sees of him |
| G | he sees there is no mud: ears down, two empty paws | |
| H | he points to where there is mud, eyes that way, over Pokey's head | arm and finger apart: they jab twice; the finger down if the mud lies a floor lower |
| I to K | he puts it on, eyes shut, bliss | 1 s |
| L | he follows on all fours without a coat; R the same with the coat on his back | 160 x 140 px, a trot of four steps |
| O | he smiles, a paw on his heart: first over to the little one, then at Pokey | **the best face of the level** |
| P | he cups his paws, low, before him: step on | |
| Q | he lifts Pokey over his head: arms up, 212 px high to the paws (2.4 H) | Pokey stands on them |
| M | up on a ledge, one arm hanging down over the edge | the arm apart, 74 to 100 px down |

### Pokey without the coat
Big white **shorts with red spots**, 46 x 26 px (B, D, G, I). Today a drawing laid over him. Best on the hero's own pictures: runs, stands, hops, looks down at himself, looks at us.

### The end (S, T)
- A big paw comes up out of the ground behind him, 95 px wide, up to 150 px high, a clump of mud in it, and plops it on his head: he has a coat, from somebody else for once. SCOUT-W7: "Please don't touch those two any more" (this and the lift). So: the same movement, only in paint.
- The cloud that stands over him: 220 px wide, 180 px over the ground, and its light.

## 2. The world
- **Mud** (every place): 152 x 24 px, wet and brown, seen from afar as something good. Not lava, not water.
- **Hot ground and shade:** 9-1's (`drawHotW9`, `drawShadeW9`) are in the code already and come on with the World 9 paint. Not looked at in this level yet.
- **Ground, walls, one thin shelf** (24 px thick), ledges 218 and 258 px high: World 9's ground; here with ash on it, soft and pale. The ledge's edge has to be clear: it is what he wants.
- **Behind:** a wide field of ash, pale, a mountain far off, a little ash falling. Calm: the cats are the picture. Flags and door as in all of World 9.
- Small: a splash of mud (9 drops), z's over the sleepers.

## 3. In which order
1. Coat, K asleep, F shy, A hump, B pops out, shorts: with these the first two places are painted.
2. L follows, E pile, N tail, O to Q the lift, C begs, H points.
3. The end, the ground with its ash, the backdrop.

Two more places come into the level today (a shelf with a shy one on it; the two greedy ones as a pile below a shelf). They need nothing that is not on this list.
