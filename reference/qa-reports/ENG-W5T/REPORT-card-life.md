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

**The count, all 102 levels** (`linesSaid.ts`, which now lists every card, tips too; eight plays each: Normal and Easy, both shapes, new and played saves; on `8d0330980`; "before" is
the same build with only this rule off; `card-life/count.txt`):

| 816 plays, 4,896 cards | before | after |
|---|---|---|
| cards lost, or that came up at another moment | | 0 |
| tips up shorter | | 0 |
| story cards that left before their reading time | | 0 |
| plays that ended otherwise | | 0 |
| a read story card over a climb, a leap or the door (s) | 197 | 52 |

Of the 52 s left, 48 are cards with the tap's words (3-7 and 2-1 the most); the other 4 are three cards I have not looked into (6-3, 3-4, 5-2). Bots, not the page.

**THE LIVE LEVELS, BEFORE AND AFTER: every line that now leaves earlier** (107 cards in 13 levels; the seconds are the average of the plays where it does; play by play:
`card-life/story-cards.tsv`). In every other level nothing changes. World 5 here is as it stands on World 6's base, not release B's.

| level | line | to read (s) | up before | up after | plays of 8 |
|---|---|---|---|---|---|
| 1-4 | Meeca climbs this every Sunday. I waved from below. | 6 | 14.1 | 6.0 | 4 |
| 2-2 | Sit tight! The pads come back up. | 5 | 8.7 | 6.5 | 1 |
| 2-6 | Every house in the bank has a round door, and every door says PLEASE BE PATIENT. I'm climbing past them very patiently. | 12.5 | 26.4 | 12.5 | 7 |
| 2-6 | Look at it all. Didn't lift a claw. | 5.5 | 12.3 | 5.7 | 7 |
| 3-2 | Her note! Too dark for me. You read it. | 6 | 7.1 | 6.0 | 2 |
| 3-8 | Throw it up! It knows the way. | 5 | 6.2 | 5.0 | 4 |
| 3-8 | It goes the speed it goes. So do I. | 6 | 8.8 | 6.0 | 8 |
| 3-8 | Did... the dark just blink? | 4 | 10.6 | 4.6 | 8 |
| 3-8 | It always was. | 4 | 12.0 | 4.7 | 8 |
| 3-9 | It's scared of us. Let's show it we're not scary. | 6.5 | 19.5 | 7.8 | 4 |
| 3-9 | Pokey. He's wearing one. He's only little. | 5 | 7.1 | 5.1 | 7 |
| 3-9 | They came back. For us! | 4 | 4.5 | 4.0 | 3 |
| 4-4 | Somebody's on the other end of that. | 5 | 7.5 | 5.0 | 8 |
| 4-7 | Dot flies with her bare patch to the wind, so it won't show. It shows. | 9 | 12.0 | 9.0 | 3 |
| 5-2 | I keep thinking about that table, set for two. A trap only needs one cup. | 9 | 9.7 | 9.5 | 1 |
| 5-4 | Hands off the silk. | 4 | 7.0 | 4.0 | 4 |
| 5-4 | Did you hear that? Something heard that. | 5 | 9.4 | 6.0 | 4 |
| 5-4 | Don't admire it, either. | 4 | 6.3 | 4.2 | 2 |
| 5-4 | Hm, hm, hmm. | 4 | 12.0 | 7.8 | 3 |
| 5-4 | Just one little ring. | 4 | 5.6 | 4.2 | 2 |
| 5-4 | You're admiring it. | 4 | 4.6 | 4.3 | 1 |
| 5-5 | My aunt nested in a teapot once. Very warm. | 6 | 13.3 | 8.5 | 6 |
| 5-5 | The lid rattles first. Then whoosh. | 4.5 | 12.6 | 8.9 | 1 |
| 5-8 | See what? | 4 | 11.6 | 10.3 | 4 |
| 5-8 | Anyway! Did I tell you about my cousin's nest? | 6 | 14.0 | 11.8 | 1 |
| 5-8 | It's a very bad nest. Keep walking. | 5 | 9.3 | 7.9 | 2 |
| 5-9 | That's it? It's just a chair? | 4.5 | 8.6 | 8.5 | 1 |
| 5-9 | Look at them all. Look at you. | 5 | 5.3 | 5.0 | 1 |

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
