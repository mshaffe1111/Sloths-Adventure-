# A story card he has read leaves the screen (ENG-W5T, 12-23, for the release after 0.10.21)

**The code:** `card-life/2-story-card-and-place-on-w6a.patch`, two commits on t-eng-w6a `8d03309806371de797f9f431805ad073bc883840` (it has `w6-piers/1-pier.patch` already): the story
card, and an aside that belongs to a place. `git am`. The lead ruled both differences below at 4:11 PM: yes, as built.

**The rule, every level.** A story line that has had its whole reading time leaves the screen at the first of: 160 px up or down from where it landed; he is on a vine or a
rope, or in the air with no floor within 260 px under him; the door within about 750 px. 600 px sideways is as it was. Standing still it keeps its three reading times.
No tip changes.

**Two things differ from the first proposal, both because the count showed a loss (ruled yes):**
- **The card leaves the screen, but the queue keeps its place.** Ended outright, the lines behind it moved up: 1-4's "A flag! Fall, and you start again here." was lost in
  2 of 8 plays, and 3-9's was cut at 2.8 s. Now no line moves.
- **"Tap here when you've read it. I'll wait!" stays where it is.** World 1 would still teach it on a tip, but that tip then holds 4 s longer and pushes the next lessons back
  (1-9, 2-2). So a card with those words still takes 4 s more to go, 6-3's among them: once a stage, until he has tapped a card once.

**The count** (`linesSaid.ts`, which now lists every card, tips too; 74 levels, 1-1 to 8-2, eight plays each: Normal and Easy, both shapes, new and played saves; `card-life/count.txt`):

| 592 plays, 4,333 cards | before | after |
|---|---|---|
| cards lost, or that came up at another moment | | 0 |
| tips up shorter | | 0 |
| story lines cut under their reading time that were not before | | 0 |
| plays that ended otherwise | | 0 |
| a read story card over a climb, a leap or the door (s) | 213 | 50 |

The 50 s left are cards with the tap's words. Card by card: `card-life/story-cards.tsv` (116 cards in 16 levels). Bots, not the page. Counted on `a1434ee22`; for about the first 40
levels one guard was written otherwise (a card cut short by a calmed animal's word), the same in every play without one.

**1-4's flag tip has its own test** (`storyReadPlays.test.ts`, the eight plays, 6 s; red with the card ended outright). What it can hold: four of the eight plays are new saves and all
four say the tip; a played save knows flags and has none. On Normal it is read whole. On Easy it is cut after 2 to 3 s by "Reach the shrine to finish the stage.", before my change
as after it: an old fault, not cured here.

**On the built page.** 6-8 and 6-3 as their builders have them (81b141e2d, 0e97a1bed), before and after, both shapes, to the door, drift 0 px:
- 6-8: before, "He saves Dot's spot..." stood 11.0 s and 7.2 s over the climb. After, it is tied to the shelf (below).
- 6-3: no difference. Its own lines are short now, and none stands at the door in the four plays.

**Checks:** tsc and generalitycheck clean; 111 test files that touch the guide, the asides or the lines tool, 1,075 cases, all pass; `storyRead` 15 cases, `waysidePlace` 4, `storyReadPlays` 1.
Drawcheck, alone, on the same two commits over 87a5ff69e: PASS, 58 of 58 (18 min). Then moved onto the newer head named above: tsc clean, the card, aside and pier tests pass there; drawcheck not run again.

**Tips over a climb, a leap or the door in World 6, for its builders** (seconds over eight plays): 6-8 "Spring tide! It's faster now." 23 and "A flag! ..." 12;
6-7 "Careful! That water's dirty and fast. ..." 10; 6-1 "Poison frog. ..." 7. Not split yet into which were at a DOOR.

## An aside that belongs to a place (DIRECT-68)
A row in `wayside.ts` takes `{ x0, x1, y0, y1 }` instead of a share of the road:
- said once he stands on a floor inside it;
- gone, up or waiting, about a second after his feet leave its height; said again there if he had not had time to read it, never twice once read;
- the fern's hint of that level is said there too, once the level's own line has been read, never at the start.

6-8's row: x 1815 to 2136, y 1170, both settings; DIRECT-68's own test holds the shelf there. On the page: `pics-cardlife/4-place-6-8-normal.jpg` and `3-place-6-8-easy.jpg` (he is
stood there by hand).

**Two things for 6-8's builder:**
- **Neither test player stands on the shelf.** Both leave from the hold under it (x 1835 to 2004, y 1260) and glide off left past its end, so they get neither line nor the shelf's flag.
- The fern's hint is said on Easy only. On Normal ("Tips") the game says no general hint, in any level.

6-8 on World 6's base is still the old level, with no such shelf, so its line is not said there until t-direct-68 joins.
