# 6-9: what the roof leaves cost to draw (ENG-W6LEAF, Wed 12-23)
SCOUT-W6's own script (DIRECT-69/logs/frame-steps.mjs.txt), on their level 305093fec, upright, 14 places, ms a frame:
| | before | after |
|---|---|---|
| roofLeaf `world` | 4.82 | **1.95** |
| the whole frame, that run | 40.8 | 32.4 |

One run each; the whole frame wanders from run to run (theirs 44.5), so trust the first row. Sideways after: under 0.8.
**Why:** more than half of it was the shut roof's own picture, 2 stamps a frame at 1.25 ms each, under the game's 'high' smoothing. World 4's falls had the same (ENG-FALLFRAME). Plain smoothing for the roof, its leaves and its vine. And I laid the roof a quarter of a picture past the right side: the view's size was divided by the zoom twice. The test that should have seen it had the same slip in it, and is mended.
**The picture:** `leafcost/before-after-difference.jpg`, before, after, and the difference six times over. Not a leaf moves; what differs are the hanging vines in front and Flicker, who move by themselves.
**For others:** the same cure is open to openWater's `back` (2.1 ms, the dearest piece now) and to anything big drawn at about its own size.
CHECKED: 19 roof leaf tests, types. NOT run here: the lock (no live stage lays a roof leaf), the frame bar against 4-3.
