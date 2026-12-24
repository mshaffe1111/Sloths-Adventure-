# 8-4, home by the flowers he did not pick: gray toy (DIRECT-68, 12-24)

Page: `python3 tools/testlink/build.py --toy w84`. Played by a thumb: `node tools/testlink/homeplay.mjs <out> --take low|high|all|none [--slow] [--only upright|sideways]`.
Rule `src/game/homeFlowers.ts` (6 tests), piece `src/game/pieces/homeFlowersPiece.ts`, roads `src/game/direct/homeFlowersHarness.ts`. On only by the toy's own row (`Beat.homeFlowers`) and `DirectLayout.view`.

## Not fun yet, first
1. **Too soft for a grown-up on the way home.** The model hand at 0.3 s loses 0 tries home, and 0 to 2 on the whole toy (aim: 2). It loses 2 only if it takes no flower at all.
2. **The high road is a run and no more.** It is bright and quick, but there is nothing to do on it. The model hands' longest wait between two jumps is 4.1 s (0.3 s hand) and 4.4 s (0.5 s hand), over the 4 s limit, when he leaves the low flowers. Sleepers up there were tried and taken out: about 0.4 s of warning upright.
3. **The high flower asks for an early leap**, about 190 px before it, both jumps. A thumb that leaps late misses, and the first miss on the long road ends in the dark or in a gap (a try).
4. The end is a look back and nothing else: the picture goes along the road and the ones he left bow. No surprise beyond that.

## What it is
- **The dead end** (about 5 s out, 5 s back): the first flower just ahead, a step, a flower he hardly needs, one at the end, a trunk. He takes that one, turns, and what he took is dark.
- **The long road out:** seven lights, one nods off every 0.9 s (1.1 Easy). On each of three stretches one low flower, one high one, and one nobody can reach.
- **The tree:** the lights go up to bed; the trunk ends the road; the empty jar lifts off his hip and tugs the way he came.
- **Home:** a low flower he left bows, he steps on it, it lifts him to the high road. One he took does not: he goes round by the low road, slower in the black, four leaps a stretch, the rims dim until he is near.
- The dark shut (or a second fall from the same light): a light comes down into a low flower he took, twice at the most.

## The two numbers: the way home, from the tree to the door (s)
| | careful (every low flower left) | greedy (every low flower taken) |
|---|---|---|
| model hand 0.3 s, Normal, 24 goes | 16.8 | 24.0 |
| model hand 0.5 s, Normal, 24 goes | 17.1 | 27.9 |
| real touches 0.3 s, upright, one play each | 16.3 | 23.4 |
| real touches 0.3 s sideways (greedy), 0.5 s sideways (careful), one play each | 16.4 | 23.2 |
| real touches 0.5 s, upright, one play each | 16.2 | 20.7 (it missed the first low flower on the way out, so it was lifted once) |

## Tries lost, and the length
Model hands, Normal, 24 goes each, all home. "Takes all": 0.3 s hand 0 lost, 58 s; 0.5 s hand 2.8 lost (1.0 out, 1.7 home; rounded), 65 s. "The high ones": 0 lost, 49 s; 1.1 lost, 53 s. "None but the first": 2.0 lost, 54 s; 3.3 lost, 59 s. Easy is within 0.9 of a try of these.
Real touches on the final build, six plays, all home, 55 to 64 s, no page errors: upright 0.3 s takes all 0, takes high 1; upright 0.5 s takes all 1, takes high 3; sideways 0.3 s takes all 0; sideways 0.5 s takes high 1. All of these on the way out, none on the way home.
The model hands do not see the dark as a person does: they know where the edges are. A person will lose more on the low road; how much, nobody has measured.

## Changed in the idea, and why
- **The view is 380 wide upright, not a third nearer (about 330)**: at 330 a runner has some 0.7 s of warning (reckoned, not played).
- **In the black he feels his way** (70 px/s slower on the ground); on the high road the light runs with him (290 px/s quicker). That is what makes greed cost time.
- **The steps are 200 wide**: at 110 to 145 an ordinary thumb's jump down flew over them, again and again.
- **The high flower stands 250 px past the low one**: nearer, one leap took both.
- **The dead end has no tree.** With one, the lights went to bed twice and the big moment was spent early.

`toy-upright.jpg`, `toy-sideways.jpg`: stills of those plays. `toy-light-comes-down.jpg`: he was set down in the dark by a script, nearly out of breath, to see that one; no play of the six came to it.
