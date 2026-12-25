# One card: ENG-W6BASKET's dodge (0a8af56c9) and mine, joined (12-23, 9:10 PM ET)

**What ships:** the placing already in the join (a card goes off Pokey in the same frame, by a little where that is enough, and past him, never across him), and new from
ENG-W6BASKET: a card that lies over his body all the same goes faint until it is off him.

**What I left out, and why.** The same plays on the built page, frame by frame, base c79b6238f3, before and with each part:

| play | card on him | places the card changes, before | with the early dodge | lines never still long enough, before | with it |
|---|---|---|---|---|---|
| 5-1 sideways | 0 in every version | 50 | 93, second try 110 | 5 of 14 | 8 of 13, second try 5 of 14 |
| 6-1 sideways | 0 in every version | 83 | 90, second try 94 | 7 of 12 | 7 of 12, second try 8 of 13 |

- **The early dodge** (going 0.3 s before he is under it): on World 6's tree it cured 6-1. Here the card is off him already, so it only sends the card out to one side, and the placing rule brings it back.
- **The longer stand** of a moved card: no line stands still longer for it, 21 lines of 5-1 and 6-1 compared one by one. With a line waiting it may do nothing (else level lines are lost), and one waits nearly always.
- Both are here as patches, should they be wanted.

**As it ships:** 5-1 and 6-1, both ways up: 0 frames on him, the same lines said, moves as before (49, 33, 83, 20; before 50, 31, 83, 15). Going faint never had to happen in these four plays;
its test is `dotCardOffHim.test.ts`. No code of the line queue changed, so linesSaid cannot differ and was not run on this version.

Pictures: `6-1-and-5-1-in-play.jpg` (second row: the leap of 6-1 where a line slid over him), `1-1-5-1-6-1.jpg`.
