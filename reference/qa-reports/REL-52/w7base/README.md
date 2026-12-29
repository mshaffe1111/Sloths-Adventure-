# World 7: one tree for all

**Since 12-24, 1:20 PM ET (the lead's word): THE tree is the branch `t-eng-w6a`** (ENG-W6A): all ten levels in their real places, World 6 as released, main's 0.10.22 under it. Lanes build on it and send their hashes to ENG-W6A, who joins; REL-52 reads every join a second time. The base that was kept here is the same tree; w7base-last.bundle holds its last commit 9540925d7bdce866bf2151e0f420941bdb624584 (three identical tests and one engine line that stood twice are gone in it; ENG-W6A merges it).

**One command**, in your own checkout, on your own branch, everything committed:

    git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/get.sh | bash -s -- 7-5

(or by hand: `git fetch origin t-eng-w6a && git merge -m "World 7's one tree [skip ci]" FETCH_HEAD`; without [skip ci] in the merge's words GitHub starts a full run.)

What still waits, and everything below, is the diary of the base up to that hour.

# World 7's one base

Every builder of World 7 works on this. It is kept as a git bundle because this lane may push only to its own branch.
A new version gets a new file here; the newest is at the top of the list.

## WHERE IT STANDS (1:04 PM ET, Thu 12-24)

**The base:** dd88b0dee32999d1e42e831bda22fb02a18bce6c, file w7base-3rc14.bundle, name w7base-3rc14. ALL TEN levels are in it as the lead played and passed them: 7-1, 7-2, 7-3, 7-4 (1108e965ca41c9f48aa7ef40a011202d5b1eabc7), 7-5 (e4f4015fd3a52f95b740e55172e46a28f8dc1e76), 7-6, 7-7, 7-8 (5f87fea52807bd70aad5c563258bc85271c31847), 7-9, 7-10. 7-8 stands in the registry in its real place; the others are toys still, ENG-W6A puts the ten in their places. It holds main as Matt merged it: 0.10.22, World 6, 406ed7d663e88ba3d04d0516be646e91fecf8f25.
CHECKED: types; 50 test files, 620 cases, green on 4598ce3532ca6dcbfce949f06be0a060c7212470, then 46 of 46 with 7-10's hall walls and 115 of 115 with 7-3's stone wall, 68 of 68 with 7-9's last commit, 175 of 175 with World 6 in (artCutin among them), greencheck; quick gates; the shipped levels as below.
NOT RUN on it: the whole suite, GitHub's run, draw check, clipcheck, the bots over the live levels with 7-7's landing help (11eb0efa3) and with the boss fights' view.

**The whole suite is owed, before the base goes further.** On an earlier state (faf3b82ab, ENG-W6LEAF, REPORTED): 1,140 of 1,166 files ran, 8,304 tests passed, one red, artUse, cured since. 26 slow generator files never ran; their names and the command: reference/qa-reports/ENG-W6LEAF/tests/LIST-faf3b82ab.md on t-eng-w6leaf 89eea9c55131f4107ee44bb25983630b5a2e5e58.

**What waits, and for what**

| Level | Where | Waits for |
|---|---|---|
| 7-4, its speed | a small hash to come (the lead, 12-24) | the lead's word; the level itself is in |
| 7-7, two small commits | from ENG-W6HERD and DIRECT-62: the silence, the thorn gate (the lead, 12-24) | their hash; the level itself is in at a371dfa7d577c6c50b609a6557e68c2b580e98c9 |
| small last hashes | 7-2 9d1a11ce260c3a01a4446ede738199ca6a19d159 (t-direct-52, three floors shut in rock cured); 7-4 and 7-3 for speed (ONE cure for 7-4, DIRECT-58 and ENG-W6MUD); 7-7 painted (DIRECT-62, about 2:15 PM; nothing of 7-7 before it); 7-10 as the real boss (98407cbd86fb85c673704a8162315a9204e49b9a first, whole about 3:30 PM); 7-5's `keeps: true`; ENG-W6BASKET's ground cure (about 2:00 PM) | each on the lead's word, then "freeze" |
| four tests red since 7-8 has its real place | finds.test.ts 3 and 10 (7-8 hides no find), wayside.test.ts 16 (it expects a fern in 7-8), walkUnderSlot.test.ts (new walk-under slots in 7-8) | whoever puts 7-8 in its place: ENG-W6A with DIRECT-56 |
| Matt's word | the carved statues, urns and monkey (bdbce3f850be022078ace34cf92c7455310246c9 and the manifest commit after it) | in NO release before he has answered; the names of 7-2, 7-7 and 7-8 |
| the day the levels get their places | 7-9's walls 22 px wide between the halls (`paintcheck --fixture 7-59`); SCOUT-W7's level cards; ART-W6's catalog rows (t-art-w6 3d8b37d64, a row only with its picture) | World 7's release |

**How a level goes in:** `join.sh <hash>`, `lines.sh <base> <hash>` (nothing of either side may be missing), `jc.sh <hash> <who> <what>`, its tests and w5Joined.test.ts (two toys with one number). A lane that has met the base twice: `fside.sh` or `replay.sh`.

## How to get it: one command (since candidate 3)

In your own checkout, on your own branch, everything committed; the word at the end is your level (7-1 to 7-10, or `base`):

    git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/get.sh | bash -s -- 7-5

It fetches what your checkout lacks (a shallow one too), merges, says what it did, and pushes nothing. Never merge main itself into a World 7 branch: it clashes in seven to ten files; this base holds main already.

## Versions

### w7base-3rc8 (11:55 AM ET, 12-24)

b4d7f973645d15cd012ba8bfa5a800f3b22bfdf4. 7-8 whole is in, as the lead played it; World 6 hangs nothing from the screen's top either.

### w7base-3rc9 (12:00 PM ET, 12-24)

2e6e220a3aa61412b413476bb32745178f0f9be3. 7-4 whole is in, as the lead played it: nine of ten.

### w7base-3rc10 (12:20 PM ET, 12-24)

5f64c2b238691eca5018d860af17600fdf210d8c. 7-7's one hash is in, as the lead played it; nine of ten, 7-5 is the one missing.

### w7base-3rc11 (12:46 PM ET, 12-24)

7169858546a6e3e9015632cc7506d6b289019312. 7-5 whole is in, as the lead played it: ALL TEN are together.

### w7base-3rc12 (12:59 PM ET, 12-24)

0b29f6907dc12c3ce76bc80a331fdf3eae18e68d. All ten, with 7-1's two traps cured, 7-3's snail and 7-9's level check.

### w7base-3rc13 (1:00 PM ET, 12-24)

e66cbf9bedfdfda9f75cf1a28814f93a973aed7f. 7-2's three shut floors cured, and his line at the first wall's flag.

### w7base-3rc14 (1:04 PM ET, 12-24)

dd88b0dee32999d1e42e831bda22fb02a18bce6c. Main's 0.10.22 (406ed7d66) under it, so the test-link builder takes every lane; no file changed.

### 3, CANDIDATE 7, THE NEWEST

8fb9a5d7cec565b299d517ff5450a38638302a4e. File w7base-3rc7.bundle, name w7base-3rc7: World 6 as PR #99 brings it, over candidate 6: candidate 4 (9cded6b270eb4017bec5569b3158c953f7b55156), 7-3's stone wall and 7-9's 6 s of patience.
SEVEN of ten levels, as the lead played and passed them:
- 7-1 610110a8d1f7ddb64a9860ab2e8c82a00296dbe2 (both traps cured)
- 7-2 39ced0e3cef9b77654a4a7aba51e83839f688ba8 (from candidate 3)
- 7-3 e04287c2210c7689046114d7792265fd23adf66a (with its snail)
- 7-6 13f43088912b68d64eba0875284a5eb9937ee012, with the boss fights' view over the drawn buttons (an older 7-4 in gray came along in it, not passed yet)
- 7-7 a371dfa7d577c6c50b609a6557e68c2b580e98c9
- 7-9 fb9e809ecdb8eb04c153a5244ec4a8ac58d3c301
- 7-10 fb23261912fd8d47ea934fa755e9c29d09d942cf

And the engine part of 7-8's tower with 7-5's door cure, afbc50295a42218eb0725353b05685a050a11c03 (ENG-W6BASKET).
**Toy numbers changed here because two had the same:** Matt's slide is 7-92 (was 7-57), 7-4's two friends 7-47 (was 7-97), 7-8's tower 7-48 (was 7-96). Free now: 7-40, 7-49, 7-65, 7-78.
**Only with the carved statues, out together with them:** the commit after bdbce3f85 that names the new sizes of w7c.webp and w7c-b.webp in src/assets/w6to10/manifest.json.

Lock of a287365aeecdbc81f6cc3c4b417e8be99c49bcd1 (seven levels in) against World 6's head 6a522919172e312d994ffb815602969c296c9859, eight layouts, both settings: 100 of the 102 shipped levels are the same, and both others are known. 6-8: that head has one ledge more and a longer last branch than the World 6 inside this base (cured when World 6's proven head comes in). Today's 7-4: a fourth flag in Matt's slide, 1.2 s before the climax (ed5e7d5b7, the lead's order of 12-23); length, obstacles and petals are as they were.

### 3, CANDIDATE 3, older (written 10:19 PM ET, 12-23): main's last release is in it, so the test-link builder takes your branch again

14454885b6a2be518db06c0149f287bb662bed07. File w7base-3rc3.bundle, name w7base-3rc3.
It holds candidate 2 whole, **main e5ffee51bfb4151fccb9281b3a3a0d6dbf02b432** (0.10.21 as Matt merged it), 7-1 ff16a59c2a037fccb506145402208ebda856752c, 7-9 bd5740c972f8fdbf193c5d42927011b6f68d8fde, and World 6 as release 0.10.22 stood at 9cbaa5b5629ba8d99c28d226fb8a5e69678c6d6a (6-8's paper birds come later).
**Each lane's newest pushed work, already merged with it.** These are for the lane itself, to work on; they are NOT in the base before the lead has passed them:

| Level | Lane's hash inside | Merged |
|---|---|---|
| 7-2 | t-direct-52 39ced0e3cef9b77654a4a7aba51e83839f688ba8 is inside the base | the base itself |
| 7-3 | t-direct-61 b9c7a370e0366a73903300328d4991cc3ca04f49 | 9b4816fc0517fa41df0b965c3a9754e4029ee203 |
| 7-4 | t-direct-58 f771a0050f1062c92dd3e0fe5d0f7084ac96caa8 (with 7-6 as it stood there) | 1dd50505039eb31c56dd2f1e61cbdd5e42388f16 |
| 7-5 | t-direct-63 afd9078aa6180565ddd93960082f7038e391c7a4 | cf64cbb6b4f79cfdeef42a21f597beff2c639858 |
| 7-6 | t-eng-w7face 24630ca4193d657bf9a9213ad200941e8a4a6353 (with 7-4 as in the line above) | 2d0b78cc112924d94d9d4a81803ef3928e2ff7a7 |
| 7-7 | t-direct-62 ee205ef6d67c9b2ed033bb1734ee2b72ee565af7 | dedb59b60af18bf40e7b913a2aa262c25f85bf8a |
| 7-8 | the four commits a7263e918, 0dd8fde62, a2c70e642, 6db478f92 of t-direct-56, never its head | 424a5b932c51d8ccaee117f3b69a477a436f4867 |
| 7-9 | on bd5740c97 or later: the base merges without a clash | the base itself |
| 7-10 | t-direct-65 cc05ecd95298f72424ee67fcf301e10707eb7a77 | b5df5641086fa3b689430cf19ee5bfcb46b586a9 |

**What was settled on the way, please look at your own line**
- 7-10: the card's words are `goalWords` (7-9 had brought the same field under that name; your `goal` is gone from types.ts and goalInfo.ts, and the boss card reads `goalWords`). Your three sentries on the shoulder got the fields the newer `Man` asks for.
- 7-4 and 7-6: `BODIES` in direct/lay.ts is twoBodies' `TWO`; the picture and chair bots are ENG-BOTS2's newer ones, not your older copies.
- 7-3: chairLeaves, chairWall and their art are yours whole.
- 7-7: your landing help (11eb0efa3) and the view of the arms (750365574) lie on the newer engine; 6-2 is World 6's.

### 3, CANDIDATE 2, older (written 9:53 PM ET, 12-23): whoever is at a quiet moment may lay on it; nobody has to stop for it

5b1082375895967e45fbf7a496a8a40edac2e083. File w7base-3rc2.bundle, name w7base-3rc2. Fetch these branches first: t-eng-w6a t-eng-w7face t-direct-52 t-eng-w6leaf t-eng-w6lights t-eng-w6herd t-eng-w6basket t-eng-stepfoot t-direct-64 t-eng-w5t release-0.10.20.
It holds version 2 and the first candidate (8c634cfbe7d47f5c5f5e93ae0014fbe10115b3f0) whole; the final version 3 will hold it. What is missing to the final: World 6's proof (ENG-W6A), 7-9 (the lead's last yes), 7-4 and 7-6.
**New since the first candidate:** release 0.10.21 as it ships (bdaed9ed4) under World 6's newest; 7-1 whole (7-51) and 7-2 whole (7-52), as the lead passed them; 7-3's animals leave their chairs, each its own way; 7-4's painted beds,
heads and great face; 7-5's gallery and sill; the landing help is as it was on every level, only a shutting gate's top is no ledge (`Platform.shuts`); `paintcheck --fixture 7-5N` judges a level that is still a toy (please run it on yours);
`quietDoor` / `shrineQuiet`: a door that says nothing.
**Only in this working base, in NO release before Matt has answered:** carved statues, urns and the monkey over World 7's old pictures (bdbce3f850be022078ace34cf92c7455310246c9, one commit).

**What you may have to change in your own files**
- `stage.dug` and `stage.heavy` are lists now (a level may have several dug halls, plates and doors). In `direct/lay.ts` you still write them beat by beat.
- plankPiece's private `ends()` is `brokenEnds()`: `ends()` is a general hook now.
- Nobody has to do anything else. A level already laid on version 2 stays as it is.

**New, and for everyone**
- `endsSelf` in a layout, with `StagePiece.ends()`: a level that ends by itself, with no door (7-9's brow uses it).
- `StagePiece.holdsHim()`: his thumbs do nothing while it is true. Versions 1 and 2 had it in 7-9's halls, but the engine never asked.
- `StagePiece.more()`: one piece for each further thing of its kind (three dug halls). `StagePiece.layView()`: a played ending lays its own picture.
- THE LIT WORD: one row, `words` on a beat, for every level of 7-1 to 7-9 (toy 7-45). How: reference/qa-reports/ENG-W7LEAN/LIT-WORD.md on t-eng-w6herd.
- The landing help no longer nudges him on to a top another block stands on.
- Nothing hangs from the top of the screen in World 7: there only a vine he can climb is green.

**By level**

| Level | What is in |
| --- | --- |
| 7-1 | the first door and beats 1 to 7 (7-79), a gate's own time open (`answer.rest`) |
| 7-2 | a miss by height, the small bird (7-97), the great bird at the end (7-98), a fork's stone that stays home (7-99); ART-W6's painted stones, noses and great bird in place of every stand-in |
| 7-3 | a wall of chairs over water, the way down from a chair alone; bots that play a carving inside a run |
| 7-4 | two rolling heads (7-41 the ride with both, 7-42 the hard place alone); `StagePiece.carries()`: riding, he takes no vine he passes |
| 7-5 | the stone with a letter (7-77), several plates and doors, the friends' way round a hole; after a fall who was awake stays awake |
| 7-6 | three dug halls on one road, petals in the rock, the cracked roof as in version 2 |
| 7-7 | two faults cured (a stone at rest at the wall, one over its hollow), a leap off a vine on to the ledge beside him, the door, the arms (a row needs `word: 'NOT'`) and their curtain, `brinkLay.ts` |
| 7-6 whole, 7-4 begun | NOT in: the lead has 7-6 out for a cold reading |
| 7-9 | all halls (7-60 to 7-68) and the brow (7-69) |

**The nine older tests that were red in versions 1 and 2** (continueDoubleCountSaved 1, flagResumeRun 2, frameErrors 2, leftRunFiled 4): one line in engine.ts, `stop()`. It gave his
thumbs back on every level, `this.input.takeThumbs(null)`; those tests drive the engine with a plain stand-in for the input that has no such call. ENG-W6LEAF's cure (1c1456aebb6db2c84c1801d75285dbe853fd237d):
`if (this.input.thumbs) this.input.takeThumbs(null)`, so it runs only where somebody owns them. The tests themselves were not touched.

**Checked** on 9dd5b883044882ea7a4a14b391e91c541d31b9b3, two small joins before it: the lock against release 0.10.21, 93 of 102 stages the same, the nine others are 6-1 to 6-9, laid by hand now; 1,354 tests of Worlds 5, 6 and 7 in 118
files on the state before (0030c5f1b7fea625c8e78d5be35ba5b26717f360), and the 25 files that changed since. On the candidate itself: types, generality, known lists, picture sizes, time check, the last joins' own tests.
RED, known: stageQuality, five cases, the times of 6-2, 6-7 and 6-8 (World 6 has it). The paint check on 7-51: five walls narrower than Pokey (DIRECT-64 has them).
NOT RUN on it: the whole suite in one go, drawcheck, clipcheck.

**Play your level once in the REAL app** (`?fixture=...`), not only on its toy page (the lead, 12-23, over DIRECT-59). The toy page cannot show:
- the goal line ("Reach the shrine to finish the stage.") lying over a face or a picture;
- the goal sign covering a lit word, sideways;
- the bar at the top that never moves, on a level where he does not simply go right or up;
- petals that a piece hangs itself and that count for nothing.

**For 7-7 on version 2: merge ENG-W6HERD's ea1fa741b16218d5a6ac8a993767d834fa28013e on top** (two faults of 794061cda cured). Version 3 has it.

**Known in versions 1 and 2, cured in 3:** in 7-9's halls his thumb is not held while a door opens (the engine never asked for `holdsHim`); nine older tests are red in the whole suite (`takeThumbs`: continueDoubleCountSaved, flagResumeRun, frameErrors, leftRunFiled).

### 2 (written 6:19 PM ET, 12-23): build on this one

fa69c7ebd6b185ace4f37e10b05a85b6a5e6e0cd. It holds version 1 whole, and:

| Lane | Hash | What |
| --- | --- | --- |
| ENG-W6BASKET (W7HEAD, W7SENTRY) | 80428e25e5d880933e06e839a499f62e8ffa7567 | the rolling head, the stone sentries, whoever wakes comes along |
| ENG-W6HERD | 794061cda8a5bef017dff135cfeb41c68220c91c (the branch's tip; not yet confirmed by its owner) | 7-7: the lean, shove and catch, the lean with edges; World 6's heron floor, which ENG-W6A's join does not have yet |
| ENG-W6LEAF | ebd018f1b7931111ae9b632a60427b7b7639fdf5 | a miss that costs one heart, by height (7-2) |
| ENG-STEPFOOT | 53b14502d (a plain line on 7e569b327) | 7-1: a gate's line, the hard room, a face heard on a small phone |

Changed at the join: the sentries' toy is 7-75; the lean, the catch and the edges are 7-70, 7-71, 7-72; the sentries' hallArt.ts is `heavyHallArt.ts` (DIRECT-59's keeps the name).

CHECKED on exactly that hash: types; the lock, 102 of 102 live stages unchanged against 112f92b07 (4 screen sizes); all 34 test files the base adds or changes, 431 tests, green;
toys 7-70 to 7-75, 7-94 and 7-95 open by number; the generality, known-list and picture-size checks. No file lost at any join.
RED, known: the time check, one line of ENG-W6HERD's REPORT.md (5:15 PM in a commit of 5:09 PM); its owner puts it right.
NOT RUN: the whole suite, paintcheck, drawcheck, clipcheck.

### 1 (written 6:14 PM ET, 12-23)

f08bf35c1dd67bc369fb2cfcd6488c423f8306f0, on World 6's base 112f92b07621b408034e413fc99729cd1a5a10b4.

In it:

| Lane | Hash | What |
| --- | --- | --- |
| ENG-W7FACE (W7DIG, STEPFOOT to 719fd1186) | 1b9e187dba2ffe2537bffdef2d8b91734662ccb1 | faces, the digs, the General's copy hand, 7-1's beats |
| ENG-W6LIGHTS | 26674c9a3595ab7fb53a334948befadf3eef0240 | crossing, ceiling, beams, wall of chairs; 8-8's night tree |
| ENG-W6LEAF | d6268bde1048b06a1181129c7ed65e967cf42cce | climbing stones, nose, green water, fist vine |
| DIRECT-52 | f8fbbb03eaa159820e20592ffee12421b231032e | 7-2 |
| DIRECT-59 | 0db940e43555b074a668cdb11354e8ebf3e89436 (its own commits only, by hand) | 7-9's halls |

CHECKED on exactly that hash: types; the lock, 102 of 102 live stages unchanged against 112f92b07 (4 screen sizes; all 16 come with the last version).
CHECKED on the way there: no file lost at any join; each lane's own tests green; toys 7-73, 7-74, 7-80 to 7-93 opened by number on a phone-sized page.
NOT RUN: the whole suite, paintcheck, drawcheck, clipcheck.

## Toy numbers (the lead's yes, 12-23)

**A whole level that is not in the registry yet is 7-5N, N being the level** (7-2 is 7-52, 7-6 is 7-56; 7-10 is 7-50).

7-61 to 7-69 the halls (3, 6, 7, 8 are in as 7-63, 7-66, 7-67, 7-68). 7-70 the lean, 7-71 shove and catch, 7-72 the lean with edges.
7-45 the lit words, 7-73 fist vine, 7-74 green water, 7-75 the stone sentries, 7-76 the Golem's first ring, 7-77 the stone with a letter. 7-80 faces, 7-81 the dig, 7-82 to 7-84 the hall he dug, 7-85 wall of chairs,
7-86 cracked tile, 7-87 the minute before the Golem, 7-88, 7-89 and 7-91 climbing stones, 7-90 noses, 7-92 the third, 7-93 ceiling,
7-94 the head, 7-95 whoever wakes comes along, 7-96 the great hand's palm (7-6), 7-97 the small stone bird, 7-98 the great bird, 7-99 a fork's stone that stays home, 7-79 7-1's first door, 7-46 its tiles that go in a wave. 7-40 to 7-49 is a new empty block: 7-41 and 7-42 the two heads of 7-4 (7-43, 7-44 kept for them). A new toy: ask REL-52 for a number first.

## Never

- Never merge the branch t-eng-stepfoot: git would drop 47 of World 6's files. Its single hashes on 7e569b327 are fine.
- t-direct-59's evening strip for World 8 (5b2fc1d6d) waits.
