# 9-10 read cold (DIRECT-63, Wed 12-30)

Build: t-eng-w5f 6144769c7d2c24503c544291ce00fafe16fbaec3, the shipped build, Normal, phone sizes 390x844 and 844x390.
Played in turns with keys; not with a thumb, not on a real phone, no sound heard. I read nothing about him before the first two runs.

| run | way in | save | time | stars | hits |
|---|---|---|---|---|---|
| 1 upright | World Map, Play | finished levels, Dot remembers nothing | 2:59 | 2 | 2 |
| 2 sideways | Continue | the same | 3:00 | 3 | 1 |
| 3 sideways | Continue | the same, with Dot's lessons learned | 3:38 | not noted | 2 |

No page errors in any run.

**May it go out: yes, once these three are cured.**

1. `1-grey-square.jpg`: as the lava closes, a flat grey square lies over the rock for about 0.6 s (all three runs), and the lava is rock in one frame. `src/game/drakeWallArt.ts:155` `cools()` fills with `G.lava` '#8e8e98' (line 12), the drawing-board colour.
2. `2-card-on-his-face.jpg`: sideways, Pokey's "It starts with..." lies across his face for about 3.5 s, as he shows it for the first time (both sideways runs).
3. `3-third-arm.jpg`: he drinks with a third arm, from under his chin and across the lava crack, while his own two stand beside it. It is the last picture, under WELCOME. The cup is another cup in his hand than in Pokey's.

Next, not needed for the release:

4. `4-hit-it-and-red.jpg`: he heads the ball back, and the sparks redden my own plate although I hit it in time. It cost me a heart in both sideways runs, the first time I met it. It is meant (`drakeFloor.ts` `struck()`); I would make the first one free.
5. `6-late-ow-new-phone.jpg`: when Dot remembers nothing (runs 1 and 2; a save loaded on a new phone, `saveFile.ts:67`, by reading), her beginner tips fill the queue: "Ow!" comes 10 s late as he first hops with me, "Hop! He'll copy you." comes in the ending, "You sound terrible" answers "That is my pot.", and "It says for visitors. So sit down." is never shown. In run 3 all of these were right. The fight hands the words on at `pieces/guardianPiece.ts:58`; behind that nothing drops them for being late.
6. `5-talk-picture.jpg`: in the talk he is a grey figure smaller than Pokey, right after filling half the cave.
7. After "Now me. Is this anything?" he ducks and waits; I stood 8 s and nobody helped. Any move is accepted.

## Second look, Wed 12-30: t-eng-w5f b0557a20f909424796a43563f4cb05d6d466aea5

One run sideways (2:39, no hit) and one upright (to WELCOME, two hearts lost), Normal, Dot's lessons learned; and the opening once more to leave the hot coals alone. No page errors in the runs. Keys, in turns; no thumb, no sound.

- Points 1 to 3 are cured, both ways up (`7-second-look-three-cured.jpg`): the rock closes over the lava in columns; Pokey's card lies on the Drake's chest and his face is free (sideways; upright I did not catch the card in a picture); he sits up and drinks with his own two arms, from the cup Pokey held up.
- Also cured, seen on the way: the first ball he heads back leaves my own plate black; "Ow!" comes at once; Dot says "Look what he does!" about 3 s after "Now me. Is this anything?".
- `9-the-hot-coal.jpg`: he asks something now. From his third coal on it swells as it flies and bursts about 0.5 s after it is down; the first burst cost nothing, the second a heart, and the next coal was a small one again.
- STILL THERE, and mine to have said in the afternoon: `8-the-copied-punch.jpg`. If Pokey PUNCHES at "Do something. I am not looking.", the Drake copies it with a plain green tube out of his forehead (`drakeWallArt.ts:71`, `drakeArm` by `pose.paw`). Who hops never sees it. I had it in my notes of the first read and left it out of the list above.

## Third look, Wed 12-30: t-eng-w5f 8e1de6b1471c6b0da5d1ca16e56ad2c402df277f

Normal, once upright and once sideways, both to the card, Dot's lessons learned. Only his arm was looked for. No page errors. Keys, in turns; no thumb, no sound.

- The arm is gone in all three places, both ways up (`10-third-look-no-arm.jpg`): he copies the punch by leaning over the wall and butting with his nose, eyes shut and beaming; he goes for the high coal with his nose; the cold one comes from under his nose. The punch and the cold coal were seen in frames 250 ms apart, the coal he reaches for alone the same, the strike together 100 ms apart.
- The cup at the end is as it was in the second look: his own two arms.
- Tapping alone (every 0.25 s, no steering) goes through rounds one and two: 2:24 and 1 hit, both ways up.
- `11-neck-and-shoulder.jpg`, small: where the neck meets the shoulder its outline fades out for a finger's breadth, and a pale rectangle shows on his upper arm. The rectangles were in my notes of the first read, and I had not passed them on.
