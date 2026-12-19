# The rows of oval puffs over 4-94's lower half: whose they are (ENG-46A, written Thu 12/17 10:56 AM ET)

All on a8f2d4d04 (the code head before the fix), 4-94 greatspray (her great dive, phase dive at u 0.8), from tools/inspect/diveshoot.mjs
with a scratch switch in the page (the dive piece's draw replaced):
- `a8f2d4d04-on-*`: the game as it was: the ovals over the lower half;
- `a8f2d4d04-noscreen-*`: only the dive piece's 'screen' layer left out: no ovals;
- `a8f2d4d04-off-*`: the dive piece draws nothing: no ovals.

So they were mine: drawSprayScreen (src/game/pieces/divePiece.ts on a8f2d4d04) stamped 26 of falls.webp's mist1/mist2/plume over the
view, and each mist bit is one hard-rimmed oval cloud. Not World 4's deep mist.

The fix (4609d2d7a): the screen layer is one soft veil (a cached gradient, one fill, no picture), thickest at her water and clear a
third of a view under it; the spray's shapes are seven painted plumes rising only off her water, in the world. The retaken 4-94 stills
are `../toys/4-94-*` (both shapes). The test "her great dive's spray stamps no picture over the view" bites a8f2d4d04:
`../../plants/plant-P10-spray.txt`.
