# ENG-W5T: 5-8's great moonflower, and his paws on a net (12-23)

Code `308f8e593de00e6bb1472ad4fe3517802a19e0e9`. The flower and its glow alone: `98e3edcb3cc4681ae9e2d37901b3f9a8f85aa5eb`.

**LIVE 4-5 CHANGES ON PURPOSE** (the lead's yes, 12-23): on every net his paws hold the rope, and he climbs over the edge on to a ledge. Picture only: his body, reach and routes are as they were.

## The moonflower
- **Why it was torn:** the only painting is a 256 px cell of the 5-M sheet, stretched to 370 x 420; the scraps were the glow ring painted round it. No large take was found.
- **Now:** the same flower and bud drawn again from that cell by `tools/art/w5moonflower/moonflower.py`: each line traced on to the painter's ink, each part filled with its own painted light. No Hugging Face.
- **Its glow** lies over the night's wash (`w5MoonLook.ts` `drawMoonHeart`); under the wash it only grayed the petals.
- **Memory:** 61 KB, 4.6 MB decoded, let go when a stage without a moonflower starts. It replaces a 6.5 MB sheet and a 2.5 MB copy.
- **Live levels:** none has one (all 102 stages built, Normal and Easy: only 5-8 and 5-9). 5-M keeps its own older painting.
- Stills: `pics-moon/`.

## The net
- **Why:** a net holds him 70 px over his feet; his upper paw is painted 98 to 115 px over them. At the top row it held the air.
- **Now** (`netPaws.ts`): his upper paw closes on the top rope, or, going across or hanging still, on the nearest cord (a cord, not always a knot).
- **No jump,** measured in the real engine, 4 nets each in 4-5 and 5-7: no more than 4.3 px a frame (a climbing step) up into the top row, down out of it, across, and catching it. Over the top the engine still sets his body on the ledge at once (12 to 104 px, as before); his picture is drawn up in 0.36 s, about 5 px a frame, 15 at most on 5-7's 104 px one.
- Films: `pics-net/film-*.jpg`. He was set on the nets by hand; not a played route.

## Checks
1068 of 1068 tests (every test file that touches nets, the climb or the moonflower); drawcheck 5-7, 4-5 and 5-8 PASS, both shapes, run alone (`logs/drawcheck-net-moon.txt`); tsc and generality PASS. Not run: the lock (drawing and loading only).

## Open, for J9
- 5-9 sideways, a card on his next landing spot, 0 -> 12 frames: to be counted again on J9.
- 48 of 236 lines never stand still long enough to read (0.6 s and 0.25 s a word, my own measure): 31 sideways, 17 upright. Most are up long enough but are moved part way; about a dozen are cut short. Likely cure: give a card its reading time again after it moves. That changes when lines are said, so it needs the lead's yes.
