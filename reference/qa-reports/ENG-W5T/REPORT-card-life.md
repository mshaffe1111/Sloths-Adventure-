# A story card he has read leaves the screen (ENG-W5T, 12-23, for the release after 0.10.21)

**WHERE I STOPPED, 2:54 PM ET, on the lead's word (machines full):** built, tested and counted on 74 of 102 levels; NOT yet looked at on the built page after the change.
**NEXT:** 1. DIRECT-68's aside tied to a place (6-8, see the end). 2. The page before and after, 6-8 and 6-3, both shapes. 3. The last 28 levels (8-3 to 10-10).

**The code:** `card-life/story-card-on-w6a.patch`, one commit on t-eng-w6a at `339733796069c1386e8e65031c5a777e47b06360`. Put it on with `git am`. It is a patch because this branch
stands on release B, and World 6's base does not.

**The rule, every level.** A story line that has had its whole reading time leaves the screen at the first of: 160 px up or down from where it landed; he is on a vine or a
rope, or in the air with no floor within 260 px under him; the door within about 750 px. 600 px sideways is as it was. Standing still it keeps its three reading times.
No tip changes.

**Two things differ from the proposal, both because the count showed a loss:**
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

**Checks:** `storyRead.test.ts` 15 cases (red with the card ended outright, and with it coming back after a calmed word); 88 test files that touch the guide, 850 cases, all pass on `339733796`; tsc clean. Not run: the whole suite, drawcheck, clipcheck.

**Tips over a climb, a leap or the door in World 6, for its builders** (seconds over eight plays): 6-8 "Spring tide! It's faster now." 23 and "A flag! ..." 12;
6-7 "Careful! That water's dirty and fast. ..." 10; 6-1 "Poison frog. ..." 7. Not split yet into which were at a DOOR.

## DIRECT-68's aside tied to a place (not begun)
A row in `wayside.ts` takes `at: { x0, x1, y0, y1 }`: said once his feet stand in the box; gone, up or waiting, once they have been out of its height about a second, and said
again if he comes back and had not had time to read it. The fern's line takes the same place, after the level's own aside, never at the start. 6-8: x 1750 to 2136, floor y 1170,
both settings, one layout.
