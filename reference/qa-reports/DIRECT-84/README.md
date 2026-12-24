# 8-4, home by the flowers he did not pick: gray toy (DIRECT-68, 12-24, third hash and one line after it)

Page: `python3 tools/testlink/build.py --toy w84`. Played by a thumb: `node tools/testlink/homeplay.mjs <out> --take low|high|all|none [--slow] [--held] [--only upright|sideways]`.
Rule `src/game/homeFlowers.ts` (8 tests), piece `src/game/pieces/homeFlowersPiece.ts`, roads `src/game/direct/homeFlowersHarness.ts`. On only by the toy's own row (`Beat.homeFlowers`) and `DirectLayout.view`. Put back, he waits for a fresh thumb: DIRECT-59's `freshThumb.ts`, their commit ee7fe65a4, taken as it is.

## Not fun yet, first
1. **No real hand has felt the beat.** Scripts make it; whether it is a joy is still open.
2. **The beat has become easy.** With the wider window neither model hand misses, and the thumb on the page missed none of 13 in three plays. If a hand says so too, it can go a little quicker from stretch to stretch (the lead's plan).
3. **Upright the next head is in the picture late on some heads:** up to 0.23 s after he lands. Once he flicked 0.10 s after landing and only its near half was there.
4. **Still soft for a grown-up:** the 0.3 s model hand loses 0 tries, 2 only if it takes no flower at all (aim 2).

## What it is
- **The dead end** (5 s out, 5 to 6 s back): a flower just ahead, a step, a flower he hardly needs, one at the end, a trunk as wide as a wall. The dark never shuts on him here: the last light does not sleep, and by the trunk none does. If he left the middle flower it throws him, and he learns the beat there, one head.
- **The long road out:** seven lights, one nods off every 0.9 s (1.1 Easy). On each of three stretches a low flower, a high one, and one nobody can reach. High ones lean over to him who leaps.
- **The tree:** six lights go up to bed; the seventh sleeps on at the bottom of the jar, dark, until 8-9 (ruled 4:20 PM). Put right after the third hash, a drawing only; one more play with it, upright, home in 52 s, way home 16.6 s, 1 try lost on the way out.
- **Home, the flowers he left are the road:** a low one throws him to the head of a tall one; he sits, it bows, a flick throws him on. Four heads a stretch, twelve in all, 240 to 370 px apart. The high flowers he could take are no longer heads of it: taken, they left gaps of up to 830 px, too far to see over.
- **The beat:** a ring closes on the head while he is in the air (0.45 s), a tap sounds half way through it, and it is shut as he lands. A flick begun up to 0.43 s after landing always counted, 0.47 s three times in four, 0.53 s never (real touches on the page, 4 each, Normal). Easy has 0.22 s more, the first head of each stretch 0.4 s more.
- **The picture leads him:** while the flowers have him he goes to its back edge and it opens from 380 to between 410 and 453 upright; sideways it stays as it is. The next head opens and glows as he lands.
- **A miss** lets him down on the bough under it, and the next tall one bends down there and takes him up again.
- **A low one he took** does not bow and its tall ones stay shut: the low road, as it was.

## The way home, from the tree to the door (s)
| | careful (every low flower left) | greedy (every low one taken) |
|---|---|---|
| model hand 0.3 s, Normal, 24 goes | 14.7 | 22.4 |
| model hand 0.5 s, Normal, 24 goes | 15.7 | 25.3 |
| real touches, this build, one play each | 15.9 (upright, 0.3 s), 16.4 (upright, 0.5 s), 16.7 (sideways, 0.3 s) | 21.7 (upright, 0.3 s), 22.3 (sideways, 0.5 s) |

**One missed beat costs 0.8 to 1.7 s** (real engine, each of the twelve missed in turn, with the high flowers taken and with none taken); no try lost.

## A held thumb does not get him home
Real engine, 60 s, the thumb leaning home and never lifted, with and without jump held: one try lost, no beat made, still 4100 px from the door. On the page, 30 s: not home, one try lost.

## Tries lost, and the length
Model hands, Normal, 24 goes each, all home. "Takes all": 0.3 s hand 0, 55 s; 0.5 s hand 3.0, 62 s (aim 6). "The high ones": 0, 47 s; 0.9, 51 s. "None but the first": 2.0, 50 s; 3.0, 55 s. The longest wait for the thumb: 3.9 s.
Real touches on this build, five plays, all home, 55 to 66 s, no page errors: 0 to 2 tries lost, every one on the way out.
The model hands know where the edges are. A person in the dark will lose more; nobody has measured how much.

`toy-upright.jpg`, `toy-sideways.jpg`: stills of those plays. `toy-beat.jpg`: he sits, the ring in the air, he sits, let down after a miss, the next one bends to him; for this strip a script set him down at the start and before the last picture.
