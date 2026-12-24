# 8-4, home by the flowers he did not pick: gray toy (DIRECT-68, 12-24, fourth hash: after W8-PITCH-1 played it cold)

Page: `python3 tools/testlink/build.py --toy w84`. Played by a thumb: `node tools/testlink/homeplay.mjs <out> --take low|high|all|none [--slow] [--held] [--only upright|sideways]`.
Rule `src/game/homeFlowers.ts` (12 tests), piece `src/game/pieces/homeFlowersPiece.ts`, roads `src/game/direct/homeFlowersHarness.ts`. On only by the toy's own row (`Beat.homeFlowers`) and `DirectLayout.view`. Put back, he waits for a fresh thumb: DIRECT-59's `freshThumb.ts`, their commit ee7fe65a4, taken as it is.

## Not fun yet, first
1. **Thrift pays little time now.** With the first ride for everybody and the double throw, careful is home 1.5 to 4.7 s before greedy (it was 7 s and more). What he gets for thrift is two more rides, not a shorter way.
2. **No real hand has felt the beat, nor the double throw.** Scripts make both; whether they are a joy is open.
3. **The beat is easy:** the thumb on the page missed none of 42 in four plays, and the model hands hardly any.
4. **Upright the next head comes into the picture late on some heads,** up to about a quarter of a second after he lands. In one play he flicked 0.13 s after landing and it stood half past the edge.
5. **Soft for a grown-up:** the 0.3 s model hand loses 0 tries, 2 only if it takes no flower at all (aim 2).

## What it is
- **The dead end** (5 s out, 5 to 6 s back): a flower just ahead, a step, a flower he hardly needs, one at the end, a trunk as wide as a wall. The dark never shuts on him here: the last light does not sleep, and by the trunk none does. If he left the middle flower it throws him, and he learns the beat there, one head.
- **The long road out:** seven lights, one nods off every 0.9 s (1.1 Easy). On each of three stretches a low flower, a high one, and one nobody can reach. High ones lean over to him who leaps.
- **The tree:** six lights go up to bed; the seventh sleeps on at the bottom of the jar, dark, until 8-9. **Then one of the six flies back:** down to him, once round before his face, and ahead to the nearest low flower, and lights it, whatever he took. So the first ride home is always there. The other two are for flowers he left.
- **Home, the flowers he left are the road:** a low one throws him to the head of a tall one; he sits, it bows, a flick throws him on. Four heads a stretch, 240 to 370 px apart. **The third is a double flower and throws him straight up first, and catches him:** one, two, three-three, four. Fifteen beats for who left all three. The high flowers he could take are no longer heads of it: taken, they left gaps of up to 830 px, too far to see over.
- **The beat:** a ring closes on the head while he is in the air (0.45 s), a tap sounds half way through it, and it is shut as he lands. A flick begun up to 0.43 s after landing always counted, 0.47 s three times in four, 0.53 s never (real touches on the page, 4 each, Normal). Easy has 0.22 s more, the first head of each stretch 0.4 s more.
- **The picture leads him:** while the flowers have him he goes to its back edge and it opens from 380 to between 410 and 453 upright; sideways it stays as it is. The next head opens and glows as he lands.
- **A miss** lets him down on the bough under it, and the next tall one bends down there and takes him up again. Where a ride or a miss has let him down he may stand as long as he likes, and a fall after it puts him back there.
- **A low flower is taken only by a hop from its own bough,** never by who flies over the gap and lands under it. One he has taken nods when he hops into it, no more.
- **A low one he took** does not bow and its tall ones stay shut: the low road, as it was.

## The way home, from the tree to the door (s)
| | careful (every low flower left) | greedy (every low one taken) |
|---|---|---|
| model hand 0.3 s, Normal, 24 goes | 16.9 | 19.8 |
| model hand 0.5 s, Normal, 24 goes | 18.0 | 22.7 |
| real touches, this build, one play each | 18.9 (upright, 0.3 s), 19.2 (sideways, 0.3 s) | 20.6 (upright, 0.3 s), 20.4 (upright, 0.5 s) |

**One missed beat costs 0 to 1.7 s** (real engine, each of the fifteen missed in turn); no try lost.

## The dark half of the way home (6:55 PM; the third choice on the switch: "The way home in the dark")
Not part of the toy Matt plays; the first try at the level's second half. He starts on the great flower of the quiet place. The highs are taken and the middle low one, so it is a ride, a stretch of low road, a ride.
- **Up there only two flowers glow:** the one under him, or the one he flies to, and the next, which opens out of a bud from a third of the way through his flight on. The light round him goes down to a glimmer, so that he is still seen.
- **He floats:** every throw takes a quarter longer than in the toy. The beat's window is the same.
- **A miss is the softest place in it:** he comes down on a lit bough, and the next flower bends to him. The low road is as it was.
- Real touches, 0.3 s upright and sideways, 0.5 s upright: home each time, 10 beats, none missed, 0 tries lost, 22 s from the great flower to the door. A held thumb: not home.
- **Not known: whether a small child finds it a dream or a worry.** Nobody has played it. It is dark, and quieter than anything else in the toy.
- `dark-upright.jpg`, `dark-sideways.jpg`.

## A held thumb does not get him home
Real engine, 60 s, the thumb leaning home and never lifted, with and without jump held: one try lost, no beat made, still 3760 px or more from the door. On the page, 30 s: not home, one try lost.

## Tries lost, and the length
Model hands, Normal, 24 goes each, all home. "Takes all": 0.3 s hand 0, 53 s; 0.5 s hand 2.5, 60 s (aim 6). "The high ones": 0, 49 s; 0.9, 53 s. "None but the first": 2.0, 53 s; 3.0, 57 s. The longest wait for the thumb: 3.9 s.
Real touches on this build, four plays, all home, 57 to 65 s, no page errors: 0 to 2 tries lost, every one on the way out.
The model hands know where the edges are. A person in the dark will lose more; nobody has measured how much.

`toy-upright.jpg`, `toy-sideways.jpg`: stills of those plays. `toy-first-ride.jpg`: the light that flies back, and the double throw; `toy-beat.jpg` (from the hash before): the ring, a miss, the flower that bends to him. For these two a script set him down in places.
