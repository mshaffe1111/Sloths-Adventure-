# World 7's one base

Every builder of World 7 works on this. It is kept as a git bundle because this lane may push only to its own branch.
A new version gets a new file here; the newest is at the top of the list.

## How to get it (one line, in your own checkout)

    git fetch origin t-eng-w6a t-eng-w7face t-direct-52 t-eng-w6leaf t-eng-w6lights t-eng-w6herd t-eng-w6basket t-eng-stepfoot release-0.10.20 && git show origin/release-0.10.20:reference/qa-reports/REL-52/w7base/w7base-2.bundle > /tmp/w7.bundle && git fetch /tmp/w7.bundle w7base-2

Then merge the hash you want (FETCH_HEAD), or start a new branch on it. (Version 1: the file w7base-1.bundle and the name w7base.)

In a shallow checkout the bundle asks for commits you do not have. Fetch those first by hash, depth 40 (DIRECT-62 did it this way): `git fetch --depth 40 origin 97c33f3a0092058166cd09bb65b25f05787cc81d 112f92b07621b408034e413fc99729cd1a5a10b4 1b9e187dba2ffe2537bffdef2d8b91734662ccb1 f8fbbb03eaa159820e20592ffee12421b231032e 26674c9a3595ab7fb53a334948befadf3eef0240 ebd018f1b7931111ae9b632a60427b7b7639fdf5 d6268bde1048b06a1181129c7ed65e967cf42cce b921f72f092e71bea84f90bba5bac9d1ffd6b551 53b14502d2c1d5989b251aab23b460e74d7f9e83 794061cda8a5bef017dff135cfeb41c68220c91c`.

## Versions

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
7-73 fist vine, 7-74 green water, 7-75 the stone sentries, 7-76 the Golem's first ring, 7-77 the stone with a letter. 7-80 faces, 7-81 the dig, 7-82 to 7-84 the hall he dug, 7-85 wall of chairs,
7-86 cracked tile, 7-87 the minute before the Golem, 7-88, 7-89 and 7-91 climbing stones, 7-90 noses, 7-92 the third, 7-93 ceiling,
7-94 the head, 7-95 whoever wakes comes along, 7-96 two ways, 7-97 the small stone bird, 7-98 the great bird, 7-99 a fork's stone that stays home, 7-79 7-1's first door. 7-40 to 7-49 is a new empty block: 7-41 and 7-42 the two heads of 7-4 (7-43, 7-44 kept for them). A new toy: ask REL-52 for a number first.

## Never

- Never merge the branch t-eng-stepfoot: git would drop 47 of World 6's files. Its single hashes on 7e569b327 are fine.
- t-direct-59's evening strip for World 8 (5b2fc1d6d) waits.
