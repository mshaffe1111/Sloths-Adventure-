# The scene that comes straight after a level is there when it opens (ENG-STEPFOOT, Fri 1-1; the lead's orders of 10:02 and 11:21 AM)

`b6f07202dccdf8082362d0405b9e756c664adb19`, one commit on ENG-W6LEAF's e8c74db4d9 (NOT yet on bd361c8a0b and what comes after it). For the release after 0.10.35.

**Which scenes:** all ten halfway scenes (World 4's after 4-D), the gate after 10-9, the first note after 1-1, and the first flashback behind a guardian's talk. Which one follows which level stands in one place, src/game/afterLevel.ts.
**How:** their pictures stand on the list of the level BEFORE the scene, as what comes later: who is in it (castOf), its painting, and what its pictures draw besides. 2 to 5 MB for a halfway scene.

## Seconds after the scene is asked for. Poor line (1.6 Mbit/s, 300 ms, processor four times slower), HTTP/2, first visit

| | its painting, before | Pokey, before | Dot, before | all of it, now |
|---|---|---|---|---|
| The First Note, after 1-1 | 9 | 15 | later in it | 0.5 |
| The Last Note, after 6-5 | 5 | 13 | 13 | 0.8 |

"Before" is with ENG-W6LEAF's e8c74db4d9; without it Dot came at 26 (HTTP/1.1). Sheet, the same seconds before and after: first-note-and-last-note.jpg. He stood 120 s in both levels, then the win was given, not played. Gate and flashback were filmed on HTTP/1.1 only: 0.6 s each.

## What it costs the level: nothing it opens with

- What is asked for before the card of 1-1 goes: the same 161 files, before and after; the code is 28 bytes longer. What the nineteen changed levels open with, on Normal and Easy, and what comes first and next into view: not changed by a single file.
- 1-1's card, seven runs each by turns: 30.76 s before, 30.88 after (single runs 30.4 to 31.4). THE CLOCK ALONE CANNOT SHOW A TENTH: the runs scatter more than that. The files show it.
- 1-1's first 30 s, he runs and hops: longest gap between two pictures 212, 242, 176, 213 ms before, 212, 175, 204, 217 after (HTTP/1.1); 190, 217, 216 before, 241, 225, 213 after (HTTP/2). One run of "now" had 34 gaps over a tenth of a second where the others had 4 to 19; the two after it did not.
- On the line at 1-1: the level's own files first, the scene's from second 34 to 55, then the next level's, which so begin about 20 s later than before.

## The test

Every level with such a scene is walked, and the scene is asked as its own screen asks. Red before the lists were mended (looked at 1-1, 6-5, 9-10, 10-9). It also says: none of the story's pages is in an opening, and nothing of the level's own stands behind the scene's files. That found one old thing: a small page (crier-under, 6 KB) stood before seven of Pokey's clips on the guardians' lists. It goes with the crowd now.

CHECKED: 112 files round the lists, the stories and the worlds, 900 tests, none red. tsc, build, chunkcheck, artcheck, filelist (twelve pictures off the "no level" list), knowncheck, generality. clipcheck PASS (30 known).
NOT RUN: the full list, drawcheck, a phone. The other nine halfway scenes were filmed later on 1-1: see THE-SCENES-BEHIND.md, with the next level's seconds and the three runs for the stutter.
ALL MY EARLIER FILMS of this week ran over HTTP/1.1, and the live site speaks HTTP/2: their "before" seconds are too kind. Where things are fetched one after another while he plays it makes no difference.
