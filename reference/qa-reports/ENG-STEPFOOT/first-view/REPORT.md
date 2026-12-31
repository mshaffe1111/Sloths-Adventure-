# What stands before him comes first on a poor line (part B; ENG-STEPFOOT, Wed 12-30 and Thu 12-31)

On ENG-W6MUD's 39afc934b0, for the release after 0.10.32. The line in all films: 1.6 Mbit/s, 300 ms, processor 4 times slower, first visit, straight in by Continue. No phone.

## The films of 12-31, one each, on one machine in one afternoon

| level | card without B, s | with B | late without B | late with B |
|---|---|---|---|---|
| 5-7 | 45.3 | 47.3 | the soldier 18 s | nothing |
| 8-6 | 53.3 | 51.7 | nothing | nothing |
| 6-7 | 46.0 | 44.3 | nothing | nothing |
| 6-9 | 47.6 | 42.9 | Flicker 2 s | nothing |
| 7-8 | 44.4 | 39.5 | nothing | nothing |
| 10-10 | 50.8 | 41.3 | nothing | nothing |
| 3-10, 4-10 | | 39.3, 35.8 | | nothing |

(The machine was slower than on 12-30: only these are comparable with each other.) The heaviest first view is 5-7's, 4.7 MB: in 30 s after the tap.

**Who runs at once** (right and hopping from the first moment; all seconds by which a picture came later than he did): 5-7 26.8 without, 4.5 with. 6-9 0 and 0.

**A good line** (no limit; the middle of three each): the card's change with B -0.50 s (10-10) to +0.06 (9-6) in nine levels; 7-8 +0.32, and in six more tries each +0.07 (3.04 to 3.11 s).

## Since last night
- **Hidden dependencies are in the lists**: a first view that waits for a sheet which is never drawn itself. The search found them in 15 levels (3-1, 3-5, 3-8, 4-8, 5-7, 7-2, 7-3, 7-4, 7-6, 7-7, 7-8, 8-2, 8-5, 8-6, 8-10).
- **6-7 and 6-9 wait for nothing**: the walk had it wrong twice. A canvas whose size is set is empty; what only masks (destination-in) leaves nothing of itself.
- **3-3 on Easy**: its frogs are not in the view with the first files alone, and no single file is the reason. Not in the lists, not looked into; the search costs its test two minutes.
- S-1 is recorded like the rest.

CHECKED: all ten world tests on both settings (with the new questions: is all of the first view fetched first, does it wait for anything else), 378 neighbours on 848e30ad20 (stageQuality and those after it in the row were still running as this was written), tsc, generality, knowncheck, artcheck, chunkcheck, filelist.
NOT RUN: the full list, a phone.

Still open: a guardian's last round is walked by a random thumb only, not by the hand that wins (the lead, 12-30).

---

# The first evening (12-30), as it was written then

## Done
- **The walk says what reaches the SCREEN** while he only stands there, and how far along everything else first does (tools/inspect/waitedFor.ts `seen`). Two more groups on each level's list, `first` and `met`. No hand-kept list.
- **The order** (nextFiles.ts `turnOf`): the floor and the first view; its forest; his poses and the small things; then the nearest piece; what no walk has seen. The story's portraits (8 to 10 MB on a guardian's list) are no longer part of what a card waits for.
- **Nothing shares the line with the first view.** Four files used to; a big one then came at the last moment of all four.
- **The card holds up to 8 s longer, for the first view alone**, while bytes come.
- **The title screen asks for nothing while a level has the line** (line.ts `lineTaken`): a second after the tap it asked for its next forest and two clips, 1.8 MB.
- **One figure's sheets go together**: 7-8's guard is drawn only with both of his.
- **The walk's view was wrong** and is cured: its surface always said it stood at the level's start, so no petal was ever drawn in it.

## Numbers: seconds after he stands until the last thing of the first view is there (in brackets the card, s)
"Before" is when the file had come; the picture is usable then or later. "After" is when the page had the picture.

| level | before (30a811268b) | after (that tree with B, 9:21 PM) |
|---|---|---|
| 5-10 (old fight) | queen: not in 40 s (41.2) | at once (39.0) |
| 5-7 | soldier: not in 40 s (38.7) | at once (37.0) |
| 6-9 | Flicker: not in 40 s (39.5) | at once (32.8) |
| 6-7 | Flicker 40 (39.4) | at once (33.3) |
| 7-8 | guard 38, hall 20 (35.3) | at once (35.2) |
| 10-10 | Ironclaw 22 (36.4) | at once (33.2) |
| 2-10 (old fight) | Croc 17 (38.6) | at once (40.0: 1.4 s longer) |
| 3-10 (old fight) | Prowler 6 (46.7) | at once (39.4) |

Sheets: eight-1.jpg, eight-2.jpg. They show a fault that is cured since: 6-7 and 6-9 stood on plain brown ground for the first moment, because the sheet all painted ground waited for had been moved back. The floor is always first now; 6-9 filmed again (6-9-floor.jpg), 6-7 not.

**The new guardians, joined tree without B and with it** (guardians-joined.jpg):

| level | without | with |
|---|---|---|
| 1-10 | a gray cone in the snake's place, 6.3 (38.2) | at once (33.5) |
| 2-10 | he is there; the petals on the water 16 (33.6) | at once; the petals' sheet is not marked as in by the film's log, the picture shows petals (33.3) |
| 9-10 | at once (29.8) | at once (28.4) |
| 5-10 | at once (33.9) | not filmed |

So of the four new guardians filmed, only 1-10 suffers without B. 3-10, 4-10 and S-1 (new) are not filmed.

**Who runs at once** (runner.txt; right and hopping from the first moment; all seconds added up by which a picture came later than he did):
5-7: 406 before, 106 after. 6-9: 43 before, 38 after, BUT his swimming picture came 20 s late there, which it did not before. His poses have been moved up since (right after the first view); not filmed again.

## CHECKED on the joined tree
tsc 0; nextFiles, titleLine, line, waitedFor tests 27 of 27; the order, the line that is not shared, the longer card and the silent title each have a test; only the one on sharing was seen red without its cure. `together` (one figure's sheets) and `needs` have none yet. generalitycheck and knowncheck PASS.

## NOT RUN
The ten world tests (waitedForW1 to W10): they now also ask for Open 1 and WILL BE RED until it is recorded. Title cards on a good line. The full list, clipcheck, drawcheck, paintcheck, filelist, a phone.

## Open, in this order
1. **Hidden dependencies.** Some first views wait for a sheet that is never drawn itself (7-8's faces for w7/ways.webp; 5-7's net for nine others; 8-6's sky for seven). `needs` in wholeLevel.ts finds them by halves. Its run was cut off by my own time limit before it was saved: NOT in the lists yet. In the first look, 16 levels had something missing with their first files alone: 3-1, 3-5, 3-8, 5-7, 6-7, 6-9, 7-1, 7-3, 7-5, 7-6, 7-7, 7-8, 8-2, 8-5, 8-6, 8-10 among the 94 read.
2. **6-7 and 6-9** wait for EVERYTHING: World 6's kit seems to be drawn only once nothing is on its way. `needs` now gives up after 14 files and says so; that giving up has not been seen to work yet (the run was stopped). Look at why the kit waits.
3. Then `npx tsx tools/perf/wholeLevel.ts --write` for all: about 15 minutes for the walk, and the search on top: let it run in the background, WITHOUT a time limit; it saves the walk first, and what the search found only at the very end.
4. Films again: 5-7, 6-7, 6-9, 7-8, 1-10, 3-10, 4-10, 5-10; the runner in 5-7 and 6-9; title cards on a good line (tools/cards.mjs: take `nextfiles=0&` out of its address, or the new order is not in it).
5. World tests, neighbours, full list.
6. **A guardian's last round** (the lead): walk each with the hand of guardianPlay.ts to the win, so that the list holds every round's pictures, and the world's test is red for one that is on no list.
7. **S-1 is on no list at all** (`every()` has the 102 levels of the worlds): nothing of it is fetched ahead.

## The recipe for the joiner
On the joined tree, in this order: `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`; `node tools/perf/recordfiles.mjs <dist>` (it calls anyLayout and wholeLevel --write itself; `--only 1-10,2-10` for some); build again; `node tools/perf/filelist.mjs <dist> --write`. `wholeLevel.ts --write` alone does not know a picture that is asked for under the card and waited for.

tools/: the film scripts as used (paths to be set).
