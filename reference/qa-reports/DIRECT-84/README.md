# 8-4, home by the flowers he did not pick: gray toy (DIRECT-68, 12-24, second hash)

Page: `python3 tools/testlink/build.py --toy w84`. Played by a thumb: `node tools/testlink/homeplay.mjs <out> --take low|high|all|none [--slow] [--held] [--only upright|sideways]`.
Rule `src/game/homeFlowers.ts` (7 tests), piece `src/game/pieces/homeFlowersPiece.ts`, roads `src/game/direct/homeFlowersHarness.ts`. On only by the toy's own row (`Beat.homeFlowers`) and `DirectLayout.view`. Put back, he waits for a fresh thumb: DIRECT-59's `freshThumb.ts`, their commit ee7fe65a4, taken as it is.

## Not fun yet, first
1. **Nobody has said yet how the beat feels.** The hands show it can be done, not that it is a joy. Upright he does not see the next head while he sits: it stands about 300 px on, past the picture's edge. He is thrown right to it, so it is no blind leap, but it is a surprise each time.
2. **A missed beat costs nearly the whole gain.** One miss and the rest of that stretch is the low road. With two or three beats missed a careful play came home in 20 s, and a greedy one takes 22.
3. **Still soft for a grown-up:** the 0.3 s model hand loses 0 tries, and 2 only if it takes no flower at all (aim: 2). It hardly misses a beat either; the thumb on the page missed 0 to 2 of 9 or 10.
4. The end is short: thrown to the door's bough, then a look back along the road while the ones he left lift their heads.

## What it is
- **The dead end** (about 5 s out, 6 s back): a flower just ahead, a step, a flower he hardly needs, one at the end, and a trunk as wide as a wall, lit, going up out of the picture. The jar tugs home at once. If he left the middle flower it throws him, and he learns the beat there, one head.
- **The long road out:** seven lights, one nods off every 0.9 s (1.1 Easy). On each of three stretches a low flower, a high one, and one nobody can reach.
- **The high flowers** lean over to him who leaps. Two flicks from 240 to 40 px before it have it (tried at six distances with the second flick after 0.2 and 0.33 s: all; after 0.5 s: from 240 to 80). One hop never has it. The first one hangs past the end of a bough, where he leaps anyway.
- **Home, the flowers he left are the road:** a low one throws him to the head of a tall one; he sits, it bows, a flick throws him on: 4, 3 and 3 heads, less the high ones he took (8 or 9 for most). He has 0.42 s for a flick (0.64 Easy), and 0.4 s more on the first head of each stretch. No flick, and it lets him down on the bough under it, never in a gap. The last one throws him to the door's bough.
- **A low one he took** does not bow and its tall ones stay shut: he goes the low road, slower in the black, the rims dim until he is near.

## The way home, from the tree to the door (s)
| | careful (every low flower left) | greedy (every low one taken) |
|---|---|---|
| model hand 0.3 s, Normal, 24 goes | 12.4 | 22.4 |
| model hand 0.5 s, Normal, 24 goes | 15.2 | 24.6 |
| real touches, this build, one play each | 20.1 (upright, 0.3 s, 2 beats missed), 16.9 (upright, 0.5 s, 1 missed), 20.3 (sideways, 0.3 s, 2 missed) | 22.0 (upright, 0.5 s), 21.9 (sideways, 0.5 s) |

With no beat missed real touches took 13.4 to 14.7 s (four plays on the builds just before this one, the long road the same).
The sixth play, upright 0.3 s "takes all", missed one low flower on the way out and was home in 18.9 s.

## A held thumb does not get him home
- Real engine, 60 s, the thumb leaning home and never lifted, with and without jump held: one try lost, no beat made, still 4140 px from the door, standing where he was put back.
- On the page, 30 s, the same: not home, one try lost.

## Tries lost, and the length
Model hands, Normal, 24 goes each, all home. "Takes all": 0.3 s hand 0, 56 s; 0.5 s hand 2.5, 62 s (aim 6). "The high ones": 0, 44 s; 1.0, 50 s. "None but the first": 2.0, 49 s; 3.7, 56 s. The longest wait for the thumb: 3.9 s.
Real touches on this build, six plays, all home, 57 to 65 s, no page errors: 0 to 3 tries lost, every one on the way out.
The model hands know where the edges are. A person in the dark will lose more; nobody has measured how much.

## Cured on the way
- First gap after the first flower: about 0.35 s after landing; the 0.5 s hand fell there twice. The bough is 80 px longer.
- The 165 px gap going home, which needed both jumps up: 110 now. One hop does for every gap.
- The words "Hop into a flower." go at the first flower: seen on this build's stills.

`toy-upright.jpg`, `toy-sideways.jpg`: stills of those plays.
