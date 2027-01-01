# A story asks only for who is in it (ENG-W6LEAF, Fri 1-1; the lead's yes of 12-31; built on ENG-STEPFOOT's ad65e07e38)

**What was wrong.** Every story, and every picture held up in a World 4 stage, fetched and unpacked the whole cast as it opened: 18 files, 7.9 MB, 208 MiB of memory. Pokey, Meeca, Dot and the crowd, whoever was in it. On a poor line Dot stood in the queue behind Meeca, who was not coming.
And Pokey waited for all four of his pages and his two pages of big faces before he was drawn at all.

**What it does now.** `storyCast.ts` reads the story's pictures, names the pages its people are painted on, and `warmStoryCast` asks for those as it opens, the first picture's first. Nobody else. A figure is drawn once the pages for THIS picture are in, all of them, so nobody comes and goes with his poses.

## The poor line, before and after
1.6 Mbit/s, 300 ms, processor 4 times slower, upright 390x844, nothing cached, the story reader's own build (`storyopen.mjs` here). Seconds after the tap. One run each; the prologue's "before" was run three times, 0.2 s apart.

| story | everybody in the first picture is there | files, MB | unpacked, MiB |
|---|---|---|---|
| The prologue (his big face) | 18.5 -> 5.4 | 7.9 -> 5.1 | 208 -> 138 |
| ... its second picture (Pokey and Dot) | 32.6 -> 14.2 | | |
| World 1, arriving | 20.1 -> 13.2 | 7.9 -> 2.6 | 208 -> 69 |
| The talk after 3-10 | 35.4 -> 14.1 | 7.9 -> 1.9 | 208 -> 53 |
| The talk after 7-10 | 18.4 -> 13.2 | 7.9 -> 1.4 | 208 -> 42 |
| The talk after 9-10 | 33.6 -> 14.0 | 7.9 -> 1.9 | 208 -> 53 |
| World 8, arriving | 18.5 -> 13.1 | 7.9 -> 5.6 | 208 -> 140 |
| Grandma's Garden | 54.8 -> 21.4 | 7.9 -> 3.4 | 208 -> 87 |
| The Map (nobody in its first picture: the first page of the General) | 34.5 -> 12.8 | 7.9 -> 3.1 | 208 -> 71 |

Over all 72 stories and stage pictures: 1.9 MB in the middle, 2.2 on average. Only the ending needs nearly everybody (7.4).
In the game the talks after a guardian are better than this table on both sides: his level has fetched them while he played. The memory and the unpacking are saved there too.

**Later than before:** somebody who comes on late in a long story now waits behind those who come before him. In World 8's arrival Dot is in at 41 s and not at 32; she comes on in the thirteenth picture.

## Why the guardians' lists are as long as they were
A story no longer brings the others into the cache, so the guardians' lists do: plain files, fetched while he plays, no memory. "The Waiting", right after 2-10's talk, needs Meeca. With shorter lists she would come later than today. So `waitedFor.ts` asks for the talk's people first and then for everybody's; a new recording keeps them. Before 1-10 only
World 1's halfway scene needs a page no list has (Meeca in her cell), and that is its third picture.

## The test
`storyCast.test.ts` (6 seconds) draws every picture of every story with the story's own drawing, upright and sideways, through its slowest pose, with nothing fetched, and holds what the drawing asks for against what the opening asks for. Nothing missing, nothing too much, and each page asked for is really painted from. Red with each of these planted: no line-up, no card of the General, no
speaker's head, Meeca always, one of Meeca's pages left out, the mood after a walk left out, walking pages where nobody walks. Not red, because nothing in the game differs there today: the picture while he holds a hand out (the same people), the talking mouths (on the same page as the calm face).

## Polish check (11:04 AM ET, on ff5efbc567cde53c53c09d8a2c355c1cb07fa6e4)
- The same picture before and after, side by side, fourteen of them upright: no difference to see (`before-after-upright.jpg`). Sideways: 9-10's talk looked at.
- The cards in World 4's stage, five upright and two sideways, on the toy page with 4-1's five places (`in-stage-4-1.jpg`): right people, right poses. The sideways card with the horn was not shot (my time limit cut the tool off).
- CHECKED: tsc; the 231 test files that name a story, a figure or the lists (two needed a file of `reference/` or new wording, and pass); build, chunks, file list, artcheck, knowncheck, generality, proven lists; draw check of 4-1 and 9-10 both ways up, 4 of 4; the walker after 2-10 asks for all 17 as before.
- NOT CHECKED: a real phone; the poor line in the game itself (the table is the story reader); the clip check; the whole test list (the joined tree's).
