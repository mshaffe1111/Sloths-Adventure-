# World 8's joiner: where it stands (ENG-W6MUD, Sun 12-27, afternoon)
**My part of 0.10.29: 2ac39e2134.** On GitHub through t-eng-w6mud: take that hash, never the branch's own tip. It is 3c2865141c (World 8 whole) with main e99c7d5618 (0.10.28; file for file the head 7f130bdda9 it already had) and ENG-LIGHT's speed cure 92d928d021 (four files, 15 lines). Its version still says 0.10.28: REL-52's patch.

## CHECKED on 2ac39e2134
- Types, generality; 600 tests in 36 files round the four files (levels, zones, dream, monarch, moths, flight): no red.
- Draw check of 8-2, 8-5, 8-6, 8-9, 8-10 both ways up: PASS. Paint check of 8-5, 8-6, 8-9, 8-10: PASS. Clip check: PASS (46 known, none new).
- The lock over ten worlds: only World 8 moved against the old base, and against 3c2865141c nothing.
- **The same picture, old tree (3c2865141c) beside new, px by px, clock held** (`same-picture/`): 8-9, 13 places both ways up: identical. 8-6, 16 crowns and the tree at the end both ways up: identical but for Dot's wingbeat, which runs on the page's own clock. 8-5, 13 places both ways up, its canopy in the first: the same. 8-10's dream circle at 12 sizes: identical. Its lids at 14 stages: the same but for ONE column of px at one edge of the glass (right upright, left sideways), where the old picture let a hair of the wood shine through and the new one is dark. Upright at 3 px a css px too.

## NOT run on it
The whole list and the shipping build (GitHub, on the final head); a real phone; the speed itself (ENG-LIGHT's numbers: lids 1.24, 8-5's start 1.22 to 1.24, her book not in the cure).

## The first step next time
On call for reds in the full run of 0.10.29. Then the open ones below, for the release after.

## CHECKED on 3c2865141c
Clip check: PASS (46 known, none new). 366 tests on what the last cures touch (components, saves, medals, the two guardians' levels, levels, Easy): no red. `endmedals.mjs`: 7-10 and 8-10 both ways up, 10-10 by Skip: no medal card over an ending; the old code is red. Types clean.

## CHECKED on 1c524200ee (since then: the medal rule, the Monarch's clock, tools and pictures)
Draw check of the ten levels, both ways up: PASS. Paint check of the ten: PASS. The lock over all ten worlds: only World 8 moved. 8-10 in the real game from the map to World 9, upright on Normal and sideways on Easy.

## NOT run
The whole list on this tree; the shipping build and its size checks (a recording build ran through on 57b5fb750f); a real phone; sounds by ear; a real old save (the save in the runs was a made-up one, 8-1 to 8-9 done); 8-5 and 8-9 by my own hand in the real game (8-5: ENG-W5F and the lead).

## Open
- **8-10's leftover door goes, after 0.10.29.** Proved on 7fb87697a over two whole plays, every frame: never seen (970 px and more outside the picture), never calls, nothing points to it. But the music swells within 900 px of an open exit (`engine.ts` musicState, by x alone), so it lifts in round three. Cure: `lay.ts` learns the Monarch as a level that ends by itself (`endsSelf`), then slab, door and swell go together; then the clip check, the lock and an ear.
- **8-2, 8-3 and 8-5 fetch `props/puzzle-kit.webp` (547 KB) for nothing** (found 12-27, for the release after 0.10.29): `stageSheets.ts` still counts them among the generator's room stages (`GEN2_ROOMS`), and laid by hand they have no puzzle room. Cure: leave a level laid by hand out of that line, then record the three lists again.
- Seven pictures of World 8's old generator ship and no level draws them (w8a-puzzle, w8b, w8c, w8c-b, w8fungus, w8glowcaps, w8var): ENG-W6A has them in `filelist.nolevel.json`; they go with the generator's kit.
- 8-10's end card shows the time, as those of 8-1 to 8-9 do; the map names no best time.
- 7-10's goal begins with a capital ("This stage: Find out what..."), all the others small. Shipped so.
- Testers' small ones, not cured by me: 8-2, the low road's wall at x 2741 (Dot's help points the wrong way); 8-2 at x 13761, he walks into the sleeping friend's head at the second mango; 8-1 at x 10810, Dot silent after four falls; 8-1 at x 3566, "Kicking the air?" after a proper climb; 8-1's dark crowns look like floors; 8-1's card shows no petals. ENG-W5T's last two hashes may hold some of 8-1's: ask, do not assume.
- One row for the haze and glow switches of World 8.
- The generator tests: the list for the day the old kits go is in `0.10.29.md`.

What is in the tree, what the join broke and its cures: `0.10.29.md`. How a level is joined: the PATTERN page. Merging in a container with a partial clone: git asks for missing files one at a time and stops; run the same merge again till it goes through.
