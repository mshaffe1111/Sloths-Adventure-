# World 8's joiner: where it stands (ENG-W6MUD, Sat 12-26, evening)
**The tree: 3c2865141c, World 8 whole, all ten levels laid by hand, for 0.10.29.** On GitHub through t-eng-w6mud: take that hash, never the branch's own tip. Its twin is /root/w87, branch `w8next` (the container may be gone). It holds 0.10.28's release head 7f130bdda9. Its version still says 0.10.28.

## The first step next time
1. **ENG-LIGHT's cure for the speed of 8-10 and 8-5**: `pictures/monarchArt.ts`, `pieces/monarchPiece.ts`, `pieces/dreamPiece.ts`, `swoopTops.ts`, 15 lines, on bdfd7e3640. Measured beside 4-3, over 1.2 for more than a second: 8-10's lids 1.7 to 1.9 for 2.4 to 3 s upright, the dream circle 1.5 to 1.6 for up to 1.9 s, her book 1.4 for 5 s; 8-5's first 3.4 s 1.57. Those four files are left alone since. **It has come: 92d928d021c2a356c532b9a62f698b18c6b5635f** (t-eng-light, one commit on bdfd7e3640; not joined, and not tried on 3c2865141c). Theirs, upright: lids 1.24, dream circle 1.11 to 1.13, 8-5's start 1.22 to 1.24, so lids and 8-5's start are still a little over 1.2; her book is not in the cure. 256 tests of theirs green; not run by them: build, draw check, lock, and 8-6 not looked at. Numbers: 4df7acd03f, `reference/qa-reports/ENG-LIGHT/w8/PRICE.md`. Join it, then the draw check of 8-5, 8-6, 8-2 and 8-10, and look at 8-10's lids and dream circle again.
2. If main has 0.10.28 by then: merge it (it should be the same tree as 7f130bdda9).
3. The hash to REL-52 for the read and the version patch, and to the lead, who plays it before it goes out. The whole list runs once, on GitHub, on the final head.

## CHECKED on 3c2865141c
Clip check: PASS (46 known, none new). 366 tests on what the last cures touch (components, saves, medals, the two guardians' levels, levels, Easy): no red. `endmedals.mjs`: 7-10 and 8-10 both ways up, 10-10 by Skip: no medal card over an ending; the old code is red. Types clean.

## CHECKED on 1c524200ee (since then: the medal rule, the Monarch's clock, tools and pictures)
Draw check of the ten levels, both ways up: PASS. Paint check of the ten: PASS. The lock over all ten worlds: only World 8 moved. 8-10 in the real game from the map to World 9, upright on Normal and sideways on Easy.

## NOT run
The whole list on this tree; the shipping build and its size checks (a recording build ran through on 57b5fb750f); a real phone; sounds by ear; a real old save (the save in the runs was a made-up one, 8-1 to 8-9 done); 8-5 and 8-9 by my own hand in the real game (8-5: ENG-W5F and the lead).

## Open
- 8-10's end card shows the time, as those of 8-1 to 8-9 do; the map names no best time.
- 7-10's goal begins with a capital ("This stage: Find out what..."), all the others small. Shipped so.
- Testers' small ones, not cured by me: 8-2, the low road's wall at x 2741 (Dot's help points the wrong way); 8-2 at x 13761, he walks into the sleeping friend's head at the second mango; 8-1 at x 10810, Dot silent after four falls; 8-1 at x 3566, "Kicking the air?" after a proper climb; 8-1's dark crowns look like floors; 8-1's card shows no petals. ENG-W5T's last two hashes may hold some of 8-1's: ask, do not assume.
- One row for the haze and glow switches of World 8.
- The generator tests: the list for the day the old kits go is in `0.10.29.md`.

What is in the tree, what the join broke and its cures: `0.10.29.md`. How a level is joined: the PATTERN page. Merging in a container with a partial clone: git asks for missing files one at a time and stops; run the same merge again till it goes through.
