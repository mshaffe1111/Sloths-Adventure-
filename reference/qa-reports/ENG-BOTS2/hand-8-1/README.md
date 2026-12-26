# 8-1 has a quick player (ENG-BOTS2, Sat 12-26, 1:26 PM ET)

`1-the-hand-of-8-1.patch`, on t-eng-w5t fc88c8237. Test tools only: nothing in the game or the level is touched. ENG-W5T's own hand (sunHand.ts) plays 8-1 whole, in its place in the world, by the game's own touch, hearts on; `handMadePace` and `stageQuality` read it.

| who | Normal | Easy | hearts |
|---|---|---|---|
| quick, 8 plays | 122.8 to 125.4 s | 126.6 to 130.6 s | not read |
| ordinary, 4 plays | 150 to 156 s | 152 to 159 s | 0 |

- **What it adds:** `tools/difficulty/lightHand.ts`, a line in `wayHands.ts`, and the end of the level in `wayMovers.ts`.
- **The end of the level was red (5.1 s with nothing to do) and is now read as what it is:** he holds still in the last patch of light 0.9 s, which is what the level asks (a deed, as under the basket's ears); then 2 s of the sun going out and the star, which he set going (watching, 4 s at most). Beside the patch, walking through it, or with a leaf already open for him, standing there is still nothing; the test plants those. **This is my reading, for the lead to overrule.**
- **A fault of the hand, cured:** if he missed a leap inside the hollow trunk he ran against its wall for ever. He now hops up again from where he stands.
- **The margin is thin:** 2.8 s over the two minutes on Normal. A thumb of 0.07 s, quicker than any person's, needs 117 to 120 s (4 plays, in the toy).

CHECKED: tsc clean; sunLeaves and wayMovers 51 of 51; handMadePace, the whole file, 53 of 55. The two red are 8-6, whose own hand is on t-eng-swim and not on this branch; they go when the two meet (both add a line to `WAY_HANDS`: keep both). That whole-file run was before the hollow cure; 8-1's own eight plays and both sides were read again after it, the same to the tenth of a second.
CHECKED, `stageQuality` whole: 24 of 27, nothing of 8-1's. The three red: 8-6 twice (the same missing hand) and "a row of flowers is one species" (known, in ENG-W5T's turnover).
The lead, 1:35 PM: yes to the reading of the end.
