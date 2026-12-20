# ENG-W4MID: does World 4 read Pokey's left edge as his middle? (REPORT)

**STATE (5:08 PM ET): checkpoint 1 sent; NO CODE CHANGED.** Base ef5b7fc68 (t-eng-waithelp), branch t-eng-w4mid.
The brief's premise does not hold: the engine's `p.x` is Pokey's MIDDLE and `p.y` his FEET, so every World 4 reader is right.
What makes a child "on the mark but not on the spot" is the mark drawn wider than the spot (brief item 3).
**NEXT STEP:** the lead's word on A, B or C (below). Nothing changes before it.

## Proof that p.x is his middle (CHECKED by ENG-W4MID, by reading the code)
- `heroSprite.ts:344`: he is drawn at `translate(p.x, p.y)`.
  - The shadow ellipse is centred on 0 (:349).
  - Facing flips about 0 (:353).
  - The frame is placed at `dx = -f.ax * k` (:460), and `heroStandardData.ts:1` says `ax`/`ay` are the FEET ANCHOR.
  - Idle: ax 57 of w 127, torso hx 65, k = 66 x 1.35 / 200 = 0.4455. So his drawn body runs about p.x-25 .. p.x+31, and his torso's middle is at p.x+3.6.
- `engine.ts:3296` (landing): "How far the player's CENTRE may hang past a ledge", tested as `p.x ± width*side`.
- `engine.ts:3284`: `playerFeet = p.y`; on landing `p.y = plat.y` (:3011, :3212, :3271, :3332).
- `width: 44` (:1522) is a box size. Nothing places that box from its left edge.

## Reader list (World 4): the point each reads, what it reads now, verdict
| Where | Means | Reads | Verdict |
|---|---|---|---|
| patience.ts:107 onSpot (frond, bud, mist; w4Play.ts:492) | middle x, feet y | p.x, p.y | right |
| w4Play.ts:494 bud over its pad; :526 the pad carries him | middle ± PAD_EDGE, feet | p.x, p.y | right |
| w4Kit.ts:244 nearSpot (frond w4Play.ts:518, ground knot :1219) | middle, feet | p.x, p.y | right |
| w4Kit.ts:261 underKnot (asking :644, tip :645, waits :1210 :1220, look :1296) | middle, feet | p.x, p.y | right |
| w4Kit.ts:177 besideDot (tangle :650, :1216) | middle x; his middle's height = feet - 45 | p.x, p.y | right |
| w4Net.ts:84 atSlit (:613, :627) vs slitSpot :72 | middle, feet | p.x, p.y | right |
| w4Net.ts:128 byFarKnot (:625) | middle x; hands = feet - NET.hands | p.x, p.y | right |
| w4Play.ts:637 scout | hands | {p.x, p.y - 70} | right (70 == NET.hands, typed by hand) |
| w4Play.ts look() :1276-1325 (engine passes p.x, p.y: engine.ts:7789) | middle, feet; :1302 his body's left edge = px - PLAYER_HALF (22) | px, feetY | right |
| w4Play.ts:403-414 floor, deep fall, trunk side | feet, middle | p.x, p.y | right |
| rocks: rockfall.ts:50 rockHits, w4Grit.ts:397 rockShake, w4Play.ts:421-479 | middle, feet | p.x, p.y | right |
| falls: waterfalls.ts:116 inFall, :132 inColumn (middle ± BODY.half), w4Play.ts:545-580 | middle, feet | p.x, p.y | right |
| chimes: w4Kit.ts:37, :42 (w4Play.ts:601, :606) | middle | p.x | right |
| capuchins: capuchin.ts:207 stepThief, stepLookout, :128 bristleGrace; w4Play.ts:749, :803, :819, :841 | middle, feet | p.x, p.y | right |
| net.ts:48 handsOf, :63 holdable, netGrab | feet; his hands over them | x, y | right |

(net.ts:160, :188 and :205 read platforms' x..x+width, and w4Play.ts:1824 reads a boulder platform: none of them is Pokey.)

## Where the mark and the spot disagree in size (item 3: not changed; the lead's word)
- **Ground knot, net knot, frond** (w4Play.ts:2046, :2127):
  - The glow's half-width is max(34, the spot's half + 16), and the rim sits 6 px inside the glow. So the glow reaches 16 px past each end of the spot, and the rim 10 px.
  - 4-3's frond at 4700-4820: glow 4684-4836, rim 4690-4830.
  - The castBots child stopped with his middle at 4676. That is 8 px left of the glow, but his drawn body (about 4651-4707) lies over the rim. That is the "drawn on the mark, not on the spot" picture.
- **Slit** (:2107): the same 16 px past the spot's ends, with `wider` included.
- **Tangle** (:2043): the mark is ±34 (rim ±28) at besidePlace, and the spot is a 72 px circle round her. Here the spot is BIGGER than the mark.
- **Mist** (:1501): the settle glow's half is the spot's half + 20.
- **Bud:** the pad is the place.

**Proposal (choose one):**
- **A:** no change; guard toys only.
- **B:** the rim drawn at the spot's own ends, the glow still soft past them; no spot changes size.
- **C:** widen each spot to its mark.

Recommended: B.

## Found, not mine
- engine.ts:750, :1774, :2157 and :7285 read `player.x + width / 2` as his middle. That is 22 px right of his real middle (the drum tick, Dot's anchor, the breath watch). It is outside World 4.
