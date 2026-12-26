# 9-7, step 1: one bent tree, two ledges, no steam (ENG-STEPFOOT, Fri 12-25)

Commit 35d1905f17e1fb71837fc6a85648cf81dc6f9858 on main f4ea3b3b5. Page: `python3 tools/testlink/build.py --toy bent`; played by `node tools/testlink/bentplay.mjs <out>`.

**Can a child say after three shots why it went where it went? YES, when the pull says only HOW FAR (and to which side). NO CHILD HAS PLAYED IT:** this is from the rule, the count and the pictures.

| Counted (learner.mts.txt; a made-up hand, not a child) | how far only | how far and which way |
|---|---|---|
| of two pulls, the longer flew further (the pull's direction loose by 8 / 15 / 25 degrees) | 100 / 99.9 / 97.2 % | 99.3 / 94.2 / 85.2 % |
| far ledge hit in three tries or fewer (grown-up / child / wild child) | 90 / 76 / 61 % | 89 / 75 / 62 % |

The aim that counts direction too is no harder to hit; it is harder to explain.

What made it readable, each found in the pictures: (1) a miss went black (the usual put-back), so nobody saw where he fell: now nothing goes dark; (2) the bends looked alike: the tip now goes evenly with the pull; (3) both ledges stay in view while he pulls; (4) a leaf lies where he let go last time (`leaf`): the next pull is measured against it.

Not good yet: upright he is small (view 838 wide), and the view slides off the tree while he flies. Played by a scripted touch only.

# The whole sketch, with the breath

Commit f2f5bf99d80ad87b4da63033bed2bd656e3b773e. Page: `python3 tools/testlink/build.py --toy bent`; thumbs: `node tools/testlink/bentplay.mjs <out> --thumb late|child|wild|look`; their runs: three-thumbs.txt. The test thumbs are programs, no child has played.

| Thumb (built page, real touches) | upright | sideways |
|---|---|---|
| late (lets go 0.35 s after it meant to) | 23 s, 2 misses | 23 s, 2 misses |
| a child's (15 % off, does not wait for the breath till it missed twice) | 19 s, 2 misses | 24 s, 4 misses |
| the same, Easy | 23 s, 3 misses | 23 s, 3 misses |
| never stops | 99 s, 42 misses (35 on the tree to the left) | 41 s, 14 misses (12 there) |

He is 52 px on the glass upright, 37 sideways. The high ledges want 1.13 to 1.15 of a full pull at the least; the breath gives that for 1.3 to 1.4 s of every 4.2.

# Second round (the lead, 3:43 PM)

Commit 52092b8bdc19c4ec4447a0319bb6b7ae565639b9. The smoke pulls and HOLDS before it lets go; the snore (`node tools/audio/mountainSnore.mjs`: loudest at 0.8 s out, 0.8 to 0.9 s in; the breath's height is 0.8 s); the whole day from the last tree; pictures round2-*.jpg, runs three-thumbs-round2.txt.

**A fault in f2f5bf99d, found now:** sideways, waiting without a pull on trees 4 to 6, he sank to the foot of the picture and partly out of it. My first pictures were all taken while he pulled, so they did not show it. Fixed; the player now looks at him every step: not whole in the picture in 0 of all looks, every thumb, both ways up. Nobody has HEARD the snore: it is given in numbers.

# Third round (the lead's five rulings after SCOUT-W7's cold play)

Commit ae20ac5aa4f621a4582636ebf740a3a0e862a853; the page on Matt's link stays 52092b8bd. Five trees. Runs: three-thumbs-round3.txt (`*`: into the leaves). Pictures: round3-*.jpg (the sheet was taken before the mountain's face got its long cliff).
It is SHORT now: 15 to 20 s for the late and the child's thumb, 12 to 20 s even for the one that never stops: the leaves forgive a lot.

# Fourth round: the old tree (the lead, 4:10 PM: hold the pull through a change of breath)

Commit f78fb04a75b83fde21f58d0b039d762f5b1dff5d. Six trees; the old one is the fifth, after the breath tree, not before it: he has to know that the wind helps before he can learn when it takes hold. Runs: three-thumbs-round4.txt; pictures: round4-*.jpg. At first the thumb that never stops never got off it (300 s, both ways up): so its wood tires after five misses, and it is home in 28 to 53 s.

# The cough, and short, short, long (the lead's go, 4:30 PM)

Commit 7d93dde1e724519234eee8e67c1a3e79c069e1e6, on the page's switch: "The cough", "Short, short, long". The start of the page is the six trees, as f78fb04a7 (which is untouched). Runs: three-thumbs-cough.txt; pictures: cough-upright.jpg, cough-sideways.jpg; sounds: the-whole-cough.mp3, short-short-long.mp3 (rendered by the game's own code; nobody has listened yet).
At first the thumb that never stops could not get out of "short, short, long" in 300 s: set back a tree at every miss. The stake now ends at the third miss on a tree; it is home in 40 to 62 s there, and in 83 to 158 s with the cough before it.

# The row of three old trees, and the still tree with the smoke's table

Commit 0822c8f67c5e730c0d90c7627bb0fc1c4caaede8, on the page's switch: "Three old trees" (and the still one after them), "The still tree". Runs: three-thumbs-row.txt; pictures: smoke-table.jpg, smoke-table-and-row-upright.jpg and -sideways.jpg.
Whom he grows fond of, and the answer: the sloth of smoke gets up and gives him its chair: the visitor it was dreamt for has come.
The late and the child's thumb go through the row without a miss, but by accident: they pull in the middle of one breath, miss its height, and hold on till the next. So their runs do not say whether the row is read.

# For the page, after DIRECT-57's cold play

Commit 4a2e080724e9512629c4a42041aa7683df252058. The pull 75 px, less near an edge; the end answers; Dot names the breath; her line clear of the tree. Runs: three-thumbs-page.txt (thumbs resting 90 px from the left or the right edge); pictures: the-end-*.jpg.
**My miss:** my players' thumbs always came down with half a screen of room, so a pull of 150 px that no left thumb has upright looked fine for four rounds.

# The whole level laid (work in progress, on the page's switch: "The whole level")

Eighteen trees, five flags, the first half by itself (lowerTrees). A sure hand: **64 s**, not the 2:10 the plan had added up. Child 111 and 120 s, late 101 s, the one that never stops 221 and 239 s. Runs: three-thumbs-whole.txt.

# The whole level: 28 trees, three walks (Sat 12-26)

Commit 1207fdc4ec9caacba040b203471689549a53c4f2 on main b1670be5f, on the page's switch: "The whole level". Runs: three-thumbs-whole-12-26.txt; pictures: whole-upright.jpg, whole-sideways.jpg. The thumbs are programs; nobody has played this build by hand.

| Thumb | upright | sideways |
|---|---|---|
| sure (knows each bend; 4 % off), walks with one thumb | 124 s | 124 s |
| a child's (15 % off), one thumb | 180 s, 14 misses | 194 s, 18 misses |
| a child's, Easy, one thumb | 179 s | 179 s |
| late (98c6b2877, a little earlier today) | 151 s | 151 s |
| never stops (an earlier build of today, before the lead's three points) | 402 s | 352 s |

- **24 trees were 105 to 109 s**, so there are 28. No pull is held still longer than 3.8 s by the sure thumb (the limit is 4), after the pauses in the breath were cut by 0.15 s. The six trees on the page's start have those shorter pauses too.
- He is 49 px or more upright and 45 or more sideways at every throw, and whole in the picture at every look.
- **The lead's three (12-26):** (1) after two misses Dot says the cure of the last one, on every tree: let go too soon "Hold on tight... then it breathes." ("Wait... it breathes." on the first windy ones), flown over "Not so far..." (my draft). The fault: a miss that sets him a tree back wiped out why he had missed. (2) Who touches nothing at the smoke table sits down on the small chair, and the one of smoke takes the big one; the table stands; any touch takes him back up. His pose there is his crouch: a sitting picture comes with the paint. (3) The next tree's leaves are in the picture before he pulls: the camera goes ahead once his landing is certain, and after a fall it comes back while the mist still has him. Sideways, by the glass's own px at the first touch of a pull: at the worst 4 px of leaf are cut for the sure thumb, 34 for a child's that pulls again a quarter of a second after a fall (his own runs had 196 px cut before, the whole crown); by the time either lets go the way on is all there, at every throw. The one tree outside this is the one with the view over the day, when he pulls before that look is over (29 px sideways, 50 upright).
- **Changed outside 9-7's own files:** a frame may ask the camera to climb faster than 11 px a frame (`step`, engine.ts two lines, stagePiece.types.ts, cameraFollow.ts). Nothing else asks for it.

**CHECKED:** tsc 0; generality PASS; 478 tests of the trees, sounds, cameras and bosses pass; the page's smoke OK. **NOT RUN:** the full suite, drawcheck, clipcheck, paintcheck, the bots, the level check.
