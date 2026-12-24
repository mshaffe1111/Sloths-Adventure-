# 2-8 on the built page, and the rooms nobody has played (ENG-W5T, 12-23)

Base: `8d5a191f1518d7e0690f3db93519b825a2514ec3`, built page, kid Normal seed 1. Live main: `ba83039a1`.

**The split at the first cage is not a fault of the release.** Our players do not solve puzzle rooms; they are put past each one. A tape held only thumbs,
so the page did not make that move. The same tape splits at the same place on live main. The tape now carries each such move, and the page makes it too.

**2-8 between the rooms, both shapes.** 3,566 of 3,566 frames, 118.1 s, drift 0 px, no page errors, 0 hearts lost, 1 life lost (a fall near x 5,690, the same
in the run without a page). He is put past 10 rooms; each is marked red on the sheets:

| frame | x from | x to | | frame | x from | x to |
|---|---|---|---|---|---|---|
| 190 | 806 | 916 | | 1162 | 5192 | 5246 |
| 396 | 1781 | 1866 | | 1784 | 8426 | 8753 |
| 557 | 2432 | 2492 | | 2331 | 11760 | 12147 |
| 797 | 3584 | 3694 | | 2572 | 13251 | 13559 |
| 911 | 3913 | 4080 | | 3077 | 16353 | 16681 |

Sheets: `pics-2-8/2-8-up.jpg`, `pics-2-8/2-8-side.jpg`.

**He ends at a sealed door, not through it.** The cages are inside the rooms, so a player put past them has 0 of 10. All 15 tried (five kinds, three seeds)
end there. This play proves the ways between the rooms, not the rooms.

**The rooms build the same as on live main** (32 builds: 16 layouts, Normal and Easy; platforms and everything else the same too). What differs is the
flags, in all 32 builds, and on Easy the spare hearts that stand by them. That is commit `d12060a0a7` (more flags in the long stretches), so it is meant.

**The tool.** `botTape.ts` writes `put`; `tapeplay.mjs` and `cover.mjs` make the move, print `PUT PAST N puzzle rooms, not played`, and end where the tape
ends when its player did not get in. Check that ordinary tapes are untouched: 5-9 upright, fresh tape, door reached, 3,822 of 3,822 frames, drift 0 px.
There is no unit test for this; the two plays are the proof.

## Job for after the release: levels with rooms no test player has solved

All 102 levels looked at, seed 1 (`npx tsx tools/inspect/roomsList.ts`). 15 have rooms, 29 rooms in all:

| level | rooms | which |
|---|---|---|
| 2-8 | 10 | cages |
| 3-5 | 1 | pebbles |
| 3-6 | 2 | fern doors |
| 3-8 | 1 | beads |
| 3-9 | 1 | give-mum |
| 5-M | 5 | sit, eat, silk, tea, look |
| 6-3, 6-6, 6-7 | 1 each | seesaw, dark, water |
| 7-3, 7-7 | 1 each | seal, lever |
| 8-1, 8-2, 8-3, 8-5 | 1 each | loft, hammock, pads, moon |

- The puzzle kit has its own unit tests. I have not checked how much of each room they prove.
- World 7's new levels are not designed yet and Matt's game picks are open. On the choice page (`reference/design/v2/w7-choice/`, the lead's branch) these
  would be rooms if picked, by my reading: 7-1 two crushers (Limbo), 7-3 the die and its squares (Gunstar Heroes) and the statue's crystal (Zelda II),
  7-7 the seal drawn by finger (Dawn of Sorrow), 7-8 the turning room (Super Castlevania IV).
- The job: a test player that solves a room from its own thumbs, room kind by room kind, starting with 2-8's cages (10 rooms, one kind, and they hold the
  door shut). A new room should come with its solver, so it is played to the door before Matt sees it.
