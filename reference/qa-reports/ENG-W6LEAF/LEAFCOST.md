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

# The sea (openWater), 4:47 to 5:03 PM
**I was wrong about 6-9's back layer:** its builder had already given it the plain smoothing. Nothing is left there of that kind; each picture in it is seen (0.4 of a screen in all). The other layers had the fine one still.
ms a frame over 14 places, quiet machine, one run each, a few tenths of wander:
| openWater | under | back | world | front | together |
|---|---|---|---|---|---|
| 6-1 upright, before | 1.54 | 0.94 | 1.00 | 0.72 | **4.20** |
| 6-1 upright, after | 1.18 | 0.83 | 0.54 | 0.52 | **3.07** |
| 6-1 sideways, before | 1.19 | 0.90 | 0.74 | 0.58 | 3.41 |
| 6-1 sideways, after | 1.09 | 1.11 | 0.56 | 0.39 | 3.15 |
| 6-9 upright, before | 0.61 | 2.23 | 0.69 | 0.10 | 3.63 |
| 6-9 upright, after | 0.53 | 2.47 | 0.42 | 0.08 | 3.50 |

6-4: under 0.4, back 0.2 before; 6-8: nothing (its water is hardly in view). Neither gains anything to speak of.
**The picture:** the same frozen frame drawn both ways in one page, 18 places (6-1 both ways up, 6-9 upright): at most 16 steps of 255 apart, about 1% of the pixels more than 2 apart; old against old 0. One place first showed 42: the ground's own picture was still settling in that shot; settled, it is 13. `leafcost/sea-before-after-difference.jpg` (difference six times over). What a water is dressed in (reeds, at a third of their size) keeps the fine smoothing.
CHECKED: 82 tests of water, light, tide and rings; types; generality.
