# All the scenes behind a guardian, and the next level before them (ENG-STEPFOOT, Fri 1-1; the lead's orders of 1:38 and 1:40 PM ET)

Code: `1ec915afd9ed37c8208a2453d4d8df1aeb004787`, twelve commits on 0.10.35 as it ships (e7d5b56912): ENG-W6LEAF's eight and my four (the last one a test's only). For 0.10.36.
All seconds: 1.6 Mbit/s, 300 ms, processor four times slower, HTTP/2, first visit, upright, ONE film each; a second more or less is scatter.

## What the lead and ENG-W6BASKET saw after the Drake's talk (9-10)

9-10 won at second 60, a page about every four seconds. Seconds from the moment the picture is asked for till it is in:

| | 0.10.34 | 0.10.35 | now |
|---|---|---|---|
| The Blessing, its painting | 22 | 7.5 | 0.5 |
| The Open Gates, its painting | 2.4 | 2.5 | 0.2 |
| the two soldiers | 12.2 | 12.8 | 0.2 |
| The Door, its painting | not reached | not reached | 0.4 |

Sheet: 9-10-the-scenes-behind.jpg. The last column was filmed on 22d92efbcf (the same work on the older base) and once more on the code above: 0.3, 0.2 and 0.1 s; that second film ended before The Door. The soldiers' fault is as old as 0.10.34.
**Cause:** each of these pictures was asked for on its own page, and World 10 came in beside them, four files at a time.
**Cure:** every scene a guardian leaves behind is walked (waitedFor.ts), and what it shows stands in a SIXTH group of his level's list. While such a scene is on the screen, a file is fetched ahead only when the page has all it asked for, and two at a time at most.

## Is the next level wholly there by second 120?

| | wholly in at second |
|---|---|
| 1-1 to 1-2, 6-5 to 6-6 | 60 |
| 7-5 to 7-6 | 61 |
| 9-5 to 9-6 | 68 |
| 9-10 to 10-1, as it was | NO: 13 files missing at 120 |
| 9-10 to 10-1, now | 109 |

The order on a guardian's level is now: his own files; who is in his talk; the next level; the scenes behind, in their order; the rest of the cast. Nothing that a level opens with was changed.

## The nine halfway scenes

nine-halfway-scenes.jpg. Won at 120 s. Painting and everybody in the first picture are in 0.4 to 2.5 s after the scene opens, behind its title. My first film of World 4's scene was wrong: the tool had started 4-1. The sheet shows the right one, after 4-D. The other eight were filmed on 22d92efbcf, the same work on the older base, before ENG-W6LEAF's last commit.

## The story before a guardian

| | painting, before | now | Pokey, before | now |
|---|---|---|---|---|
| 6-10 | 13.0 | 4.7 | 28 | 11.9 |
| 2-10 | 15.4 | 4.3 | 29 | 12.1 |

Seconds after the tap on the title. Sheet: 2-10-and-6-10-before-the-fight.jpg. Three things held them up: the level's files came in beside the story; everybody's pages came at once (ENG-W6LEAF's cure); and the story screen took an upright phone for one on its side for its very first picture, and asked for the world's own forest, which it then never showed.

## The stutter at 1-1 (34 gaps over 100 ms in one run)

It did not come back: three runs, nothing else running: 4, 3 and 3 gaps over 100 ms, longest 205, 199 and 198 ms.

## Checked on the code above

tsc, build, chunkcheck, artcheck, knowncheck, generality, filelist (171 pictures of no level, twelve fewer). 112 test files round the lists, the stories and the levels, 911 tests; the ten world walks (waitedForW1 to W10), 103 tests. None red at the end.
World 2's walk WAS red at first, and it was my own new check that was wrong: it took the town crier, who stands by the road in 2-6, for a page of the scene behind. Every list stands as it was; the check now asks the walk whether the level itself draws the page. I had not run the ten world walks on my first hash for 0.10.36 (b6f07202dc), and did not say so.
NOT RUN: the full list, drawcheck, a phone, sideways films.
