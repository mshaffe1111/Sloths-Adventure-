# World 9 on the release 0.10.29

Main is 4b212821e69bde67614bc859b47349aa5072edbd (0.10.29, World 8 whole), and the toy build refuses a branch without it. Each lane's newest work, already settled with main:

    git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w9base/get.sh | bash -s -- 9-1

In your own checkout, on your own branch, everything committed; the word at the end is your lane. What you did since stays; nothing of another lane comes in; nothing is pushed.

| Lane | Branch | Its work inside | The join |
|---|---|---|---|
| 9-1 | t-eng-w6leaf | f8cac81171e5226f5c3a815d8cabb4a60a42ee01 | f35f6cd53afe13a958c9743e8a0783753119f93d |
| 9-2 | t-eng-w5g | 5f345daa0847b065505bceff8374cdb1d82615cc | d62ecc8303446c01b6b7dc9f3b120def02a64df6 |
| 9-8 (with 9-9's hand) | t-eng-w5d | 349bf723c90c10de9f1987433f47fc94fb769009 | c1801b87b99f635fd2098dea475109a51df72cb4 |
| 9-3, 9-4 | t-eng-w9fire | they joined main themselves, 4faaa6e21d | nothing to do; my own join of the same two came out the same, but for the place of two import lines |
| paint | t-art-w6 | its head is a carrier nobody may take | start a branch from t-eng-w9fire, which holds 19b9da60f |

## What was settled, please look at your own line

- **9-8: `host.flick` is `host.upHeld` now.** 0.10.29 brought a `flick` of its own (he flicked this frame, and which way: -1, 0, 1); yours meant "his thumb is still up". One use, in twoHandsPiece.ts.
- 9-8: src/game/stageFiles.json was joined by the pictures' names, not its numbers: 9-8's row is yours, 8-5, 8-9 and 8-10 are main's.
- 9-8: a level with `quietDoor` says no "CHECKPOINT!" (yours), and main's word waits till no piece speaks: both hold.
- 9-2 and 9-8: a room may have `land`, `far`, `out`, `in` (yours) and `roams` (8-10's).
- 9-1: ToyPage's second line gets where he stands (yours) beside main's `line` as a function and `lasts`.
- `setClearNight` and `isClearNight` came from both sides; they stand once.
- **The painted toys w91p, w92p and w98p carry the pictures every level draws** (dust and splash, faces, flowers; w98p World 7's vine and thorns). 0.10.29's toyblank.mjs opens the built page and names what is swapped for an empty pixel; the older check, blanks.mjs, was blind till now, because the empty pixels had lost their names.

**A GRAY toy ends red now** till its pictures are written down in tools/testlink/toyblank.json (gray on purpose, with the reason) and nothing swapped is drawn on the screen itself: seen on w94, w93, coal, w9heat and w99. For 9-9 (w99) that is for its lane to decide: 19 pictures, the tall living post, the leaves and World 7's vines among them.

## Checked

| | types | live levels against main (102, 4 layouts, Normal and Easy) | tests | its painted toy page |
|---|---|---|---|---|
| 9-1 | yes | 102 the same | 78 files, none red | w91p green |
| 9-2 | yes | 102 the same | 81 files, none red, levels.test.ts whole among them | w92p green |
| 9-8 | yes | 101 the same; the other is 9-8 itself, in its real place now | 91 files, three red, and the same three are red on the lane's own 349bf723c9 | w98p green |

**9-8's three reds, the lane's own** (9-8 took its real place): helpVoice.test.ts 3 (its list of levels whose card says their own end lacks 9-8), wayside.test.ts 6 (a plant or payoff on 9-8's old signs), zones.test.ts 7 (9-8 lays no geyser: World 9's own kind).

Tests: every test file that main or the lane changed since 0.10.28, and levels.test.ts, stripInk, dressLoad, stageBackdrops. They ran on the joins before the last commit of each, which changes only the toy page's list (its own tests, 18, green after). The command was tried on each lane's newest push at 10:24 PM ET, 12-27, types clean after it.
NOT RUN: the whole suite, draw check, clip check, paint check.

## Second step: THE ONE WORLD 9 TREE, a dry join (12-28, 1:03 PM ET)

`w9one.bundle`, name w9one, 002c310c91cc3689c28d6b68203737d43acbd8fc: main 4b212821e, the rock's edge (ENG-BOTS2's patch), 9-3 and 9-4 (3594f9e271), 9-1 (5054edd07c), 9-8 with 9-9's hand (54336bcc9c). 9-8 stands in its real place, the others are toys still. To look at it:

    git fetch -q origin release-0.10.20 t-eng-w9fire t-eng-w6leaf t-eng-w5d && git show origin/release-0.10.20:reference/qa-reports/REL-52/w9base/w9one.bundle > /tmp/w9one && git fetch /tmp/w9one w9one

| # | Where | What met | The cure, in the tree |
|---|---|---|---|
| 1 | pieces/index.ts | 9-1 and 9-4 each enter HEAT_PIECE, in two places: git keeps both, the heat ran twice and slowed him twice (heatGround and stick tests red; green on each lane alone) | entered once, before the ember branch; w5Joined.test.ts asks it of every piece |
| 2 | stickInsectPiece.ts, stickPiece.ts | both were `kind = 'stick'`: realReach.ts, asked about 9-1, takes 9-1's stick for 9-3's insects | the insects are `'stickInsect'` (8 files of 9-3); the test asks that no two have one name |
| 3 | direct/lay.ts | two functions `stickFaults` (stick.ts, stickInsect.ts) | the insects' comes in as `insectFaults` |
| 4 | direct/lay.ts | the check of the hot ground: 9-1's newer one (with a stick the next shade may be out of sight), the old one on 9-4 and 9-8 | 9-1's |
| 5 | heatArt.ts, heatPiece.ts, w9Paint.ts | 9-1's newer drawing, older copies on 9-4 and 9-8 | 9-1's |
| 6 | engine.ts, the leaf | 9-1: no leaf while his hands are full (`handsFull`); 9-8: none where a piece says so (`noLeaf`) | both asked |
| 7 | stagePiece.types.ts, engine.ts, twoHandsPiece.ts | `host.flick`: 0.10.29's flick and 9-8's "thumb still up" | 9-8's is `host.upHeld` |
| 8 | stageFiles.json, stripInkData.ts | numbers and rows written by tools | joined by name; written anew |
| 9 | stageBackdrops.ts, threadFixtureStage.ts, ToyPage.tsx, the toys' list | lines side by side; w9heat stood twice; w91p lacks dust, splash, faces, flowers | all kept, once; w91p's list filled |

Live levels against main, 4 layouts, Normal and Easy: 101 of 102 the same, the other is 9-8. Tests: 34 files the lanes and the rock's edge brought, green after the cures. **9-8's vine change in engine.ts (between two vines the nearer one) is a change of PLAY in live levels**, the lock cannot see it: 1-4, 1-10, 3-7, 10-2, ENG-W5D's own list.

Tools here: w9tree.sh with ground.py (joins a lane on a plain common ground, each file on the newest version both lanes share), w9lost.sh, w9done.sh, w9lane.sh (a lane's tip with main, word by word), both.sh (is the result exactly both sides' changes?), sfmerge.py, toycheck.py, duimp.py, w9lock.sh.
