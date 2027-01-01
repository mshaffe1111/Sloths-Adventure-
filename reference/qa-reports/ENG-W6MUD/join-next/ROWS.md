# The release after 0.10.35: the rows so far (joiner: ENG-W6MUD)

| Who | Hash | What | State |
|---|---|---|---|
| ENG-W5G | 8fdf11ff4c2e641619ba63d4c6be9d8c634895d8 | 10-10: the shouts and the card say jump at the glow; on Easy his rings stand 1.25 times as long; What's New: "The General glows when it's time. Jump at it!" | WAITS FOR MATT'S YES |
| ENG-W6LEAF, ENG-STEPFOOT, ENG-W6BASKET | d6b41d62ca2bec2cc90acad60a2e03c5811ed6e1, FINAL, all three in it (one commit on 649982a871; never the tip of t-eng-w6basket) | a story asks only for who is in it; the halfway scenes | takes the place of ALL earlier story hashes (b6f07202dc, f121661337, 22d92efbcf, 4385c81d4c, bd361c8a0b; e8c74db4d9, a5356b029d, ff5efbc567 were withdrawn). Before it 1ec915afd9 (its clip check: PASS). stageFiles.json whole, never by rows. The new hash's clip check comes about 4:47 PM, 1-1 |
| ENG-W6MUD | f33352b6a7dab26ca9da79de95f365eef816c4aa | 9-5 and 9-7 with the pad and the keys | taken by the lead on the word of the whole test list, which runs; the pause leaf's own commit comes on top of it |
| ENG-W6A (cut 1) | a69ff6e4ddde43a33045167f38562872c65ce8e0 (in place of ddfffc4a71, dfe3233d2f) = main 85371ac5ba + MENUS e6b935c183 + four of theirs: f1d0ad57bc, cf88e3a3c9, 986dd9e88e, e6340dc091 (to be picked in that order if MENUS comes alone) | WAIT for their word, about 5:45 PM, 1-1 | stamp unmoved. MENUS on main: one clash in clipcheck.mjs, both new steps stay (e6d30ff7aa). FRONT (f39e46ec2c) on top: TitleScene.tsx and index.html FRONT's (titleGo.test's last test asks for its way); title/pairLife.ts MUST be main's (holdSheet), no clash shows it; clipcheck.mjs both sides, 5 places; index.css 0.10.35's numbers. After the join: `grep -n "function loadSheet" -A6 src/components/title/*.ts*` must show holdSheet |
| FRONT | f39e46ec2c | the new front page | ONLY with the lead's word that Matt said yes |
| MENUS | e6b935c1836a6ae53d99b537d9a12a0bcc897ec1 (all of it under ENG-W6A's hash: nothing to lay on); menuTaps.ts hears the finger in MenuPage and StoryPlayer, ENG-W6MUD's tapLift.ts on five buttons over the game: never both on one | the menus, How to Play | |
| 4-4's words; ENG-W9HEAT's board | come | | named by the lead 1-1 |
| | | 6-10 sideways: the words' box stands over the otter's mouth in his talk | first on the lead's list of 12-31 |

Mine to do: wholeLevel.ts --write leaves a picture's name in stageFiles.json when no level asks for it any more; keep only the names some level lists.

Small faults found while 0.10.35 was checked, all old, none owned yet unless named:
- the scenes after a guardian on a poor line: the two soldiers of The Open Gates never show, The Blessing and The Door begin without their painting: ENG-STEPFOOT builds the cure for 0.10.36 (the next scenes' pictures before the next world's).
- 3-1 upright: the level's board stands over Pokey for about 4 s, the rest black; 50 to 67 ms of black with scraps of the heart bar after the tap on Play (ENG-W9HEAT, pictures in t-eng-w7face 0711842432).
- the title at 341 and 342 px wide: How to Play 2.2 and 2.7 px from the side, under the clip check's 3 (REL-52); at 568 x 320 with a notch the version's tag lies over both faces (W8-PITCH-2).
- chaseBots.test test 5 passes now: may its to-do go (R-165.206)?

How the pieces of 0.10.36 meet, as their builders say (ENG-W6LEAF, 1-1):
- The story row on ENG-W6A's: two clashes, src/components/HowToPlay.tsx and src/game/journalScenes.ts: both from ENG-W6A, whole. Then reference/qa-reports/ENG-W6LEAF/story-cast/howto-join.patch (t-eng-w6leaf e0cd996b7433fa7323fc3743b456f5e55bd8ab72): one check of storyCast.test.ts turned to askScene; without it tsc is red. To be read before it is laid on: it changes a test.
- FRONT on the story row: title/pairLife.ts playPair() and the offline store's registration in main.tsx wait for prologueIn() (nextFiles.ts), or 20 s; titleLine.test.ts goes red till then. Tried by nobody yet; FRONT knows both places.

## Tree A, a trial (everything but FRONT), 1-1: c1b2df43bd0b6e46a34753a4af12077fcfb6658c on main 85371ac5ba
In it: ENG-W6A a69ff6e4dd (their word still to come), stories 7d646ee51f, board b008fc2794, MENUS daf4088b3c with after-f33352b6a.patch, ENG-W6MUD 875d27b5c9, W8-PITCH-1's 4-4-rope.patch. Stamp 48c1a5e71748 (the rope line moved it; the 18 kept lists letter for letter the same but for it).
Checked on eada0ec360, two small commits before it: types, quick gates, build check, the 40 test files any piece touched. Running on c1b2df43bd: build, clip in both letterings, draw of six levels. Not yet: the whole list, the rest of draw, paint, lock, the plays.
Tree B = A + FRONT, apart till the lead writes Matt's yes.
