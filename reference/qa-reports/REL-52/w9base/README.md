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

## Second step, not begun: one World 9 tree of all four

Between the lanes these clash: direct/lay.ts, direct/registry.ts, engine.ts, pieces/index.ts, stageBackdrops.ts, stageGenerator.ts, ToyPage.tsx, vite.testlink.config.ts, and one or two more each. Two toys have the number 9-92 (9-2's sky w9dawn, 9-1's w9rose).

Tools here: w9lane.sh (a lane's tip with main, word by word), both.sh (is the result exactly both sides' changes?), sfmerge.py, toycheck.py, duimp.py, w9lock.sh.
