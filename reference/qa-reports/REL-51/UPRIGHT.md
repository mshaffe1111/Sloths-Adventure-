# REL-51: World 5 made light to draw, and no level opens on an empty sky (Wed 12-23)

Branch `t-eng-longframes`. What went to the join for release B: `6f791d1d93a495fe4b133f5e144fb5d4ff0c11c6`. Last night's work is in LONG-FRAMES.md.
Every number here is CHECKED on this machine unless it says otherwise. The machine draws WITHOUT a graphics chip: read ratios to 4-3, never the ms.

## 0. The head that ships 0.10.21, `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` (this table replaces the numbers of section 1 and the memory of section 5)

Middle / slowest twentieth of the frames, the whole level, in turns with 4-3 of the same head and, for 5-5 to 5-7, with live 0.10.20's own level. The bar is 1.2 of 4-3.

| level | upright, of 4-3 | upright, of live | sideways, of 4-3 | sideways, of live |
|---|---|---|---|---|
| 5-5 | 1.04 / 1.08 | 1.17 / **1.53** | 1.00 / 1.02 | 1.05 / 1.18 |
| 5-6 | 0.91 / 0.90 | 0.81 / 0.92 | 1.03 / 0.99 | 0.90 / 0.95 |
| 5-7 | 0.70 / 0.83 | 0.73 / 0.96 | 0.59 / 0.61 | 0.58 / 0.65 |
| 5-8 | 1.10 / 1.01 | not measured | 1.19 / 1.09 | not measured |
| 5-9 | 1.06 / 1.06 | not measured | 1.02 / 1.09 | not measured |

- **5-5 upright is heavier than the level it replaces**, which was unusually light. It costs what 4-3 costs. The lead's ruling: it does not hold the release, and the PR says it.
- 5-5's row is the first lap of each level. Live's is the longer walk, so the tool sends the new one round again, and putting him back from the end to the start in one step cost 322 ms: the tool, not play.
- Section 1's 5-7 (0.85 / 0.92 and 0.74 / 0.77) was measured with the evening missing (3b). In this walk it was there: `tools/lightInWalk.py` read the light asked and the light drawn at
  every frame, and at most 11 of 9,995 were more than 10% apart. Two lights at once cost 21.9 ms where one costs 13.6, upright; the level is lighter than before all the same, for the
  waiting light had asked for its strips again every frame.
- The stop near 5-7's top (x 2,399, y 890, 167 ms) is gone: it was the same fault as the stuck sky.

**5-4's pictures in memory, upright, on the real clock** (`tools/memreal.mjs`: open bitmaps, and pictures that something has drawn, so that are really unpacked):

| | most of the way | while the dusk comes in | after it |
|---|---|---|---|
| new | 334 MB | 396, for about a second and a half | 334 |
| live 0.10.20 | 350 | 412 | 412 |

Canvases come on top: at most 232 MB, live 216. Still over our own rule of 300. REL-52's `mem.mjs` reads 499 against 403 on the same two builds: it counts every picture by its size,
unpacked or not, so the coming dusk is in it twice, as the copies made beside the game and as the files that are no longer unpacked.

**Single stops on the real clock** (`realclock/realwalk.mjs`, one walk of each whole level, one page at a time): the longest, and how many of 80 ms or more.

| level | upright, new | upright, live | sideways, new | sideways, live |
|---|---|---|---|---|
| 5-5 | 133 ms, 6 | 117, 4 | 117 ms, 10 | 83, 1 |
| 5-6 | 117 ms, 1 | 100, 2 | 100 ms, 4 | 100, 2 |
| 5-7 | 100 ms, 3 | 67, 0 | 83 ms, 1 | 83, 2 |
| 5-8 | 83 ms, 4 | 200, 4 | 117 ms, 6 | 67, 0 |
| 5-9 | 133 ms, 6 | 100, 5 | 117 ms, 6 | 83, 7 |
| 4-3, same head | 133 ms, 10 | | 150 ms, 5 | |

None is longer than 4-3's own longest. Seven of the ten are longer than live's. The longest of 5-5 upright and of 5-9 in both shapes are the ground painted anew, square by square
(`drawGroundChunks`, 63 to 102 ms of the stop).

## 1. Frame time, against 4-3 beside it (middle / slowest twentieth)

`tools/perf/pairwalk.mjs` at `d2e19ce63`, every level walked whole, in turns with 4-3; f4dd3a127, and 5-9 on DIRECT-59's de5b7e9df with it merged in.

| level | upright, before | upright, now | sideways, now |
|---|---|---|---|
| 5-4 | 1.36 / 1.24 | 1.05 / 1.01 | 0.99 / 0.98 |
| 5-5 | 1.02 / 1.07 | 0.98 / 1.06 | 0.91 / 1.06 |
| 5-7 | 1.37 / 1.27 | 0.85 / 0.92 | 0.74 / 0.77 |
| 5-8 | 1.23 / 1.27 | 1.08 / 0.96 | 1.04 / 0.96 |
| 5-9 | 1.24 / 1.09 | 1.00 / 0.90 | 0.84 / 0.89 |

"Before" is J8 (2aefee463) in walks of 1,750 frames, 5-5's from J7.1. A phone with a graphics chip stretches a picture for nearly nothing: it gains less
from the first cure's stretching part. It gains for certain where a picture is no longer painted and sent to it anew each frame, and on 5-7, one screen
of drawing where there were three.

### The cause, one for four levels
Upright, a piece that asks for room opens the camera wider, so the ZOOM MOVES (5-4: 1,188 of 1,750 frames; 5-9: 1,920 of 2,896; 4-3 and 5-6: none). While it
moved, the edge vignette, the wash, the sun or moon, the pool of light he walks in and the strips' feet were each painted for that frame's view and stretched
over the screen. It was found by switching one drawing off at a time (a side-by-side walk with a patched module). The CPU profile named `stampSoft`, but
half of what it charged there was other drawing being paid at a `save()`.

### The cures
- **Soft lights** (`stillView.ts`, `softStamp.ts`, `w5LightLook.ts` staySky, `scenery.ts` vignettePic): painted for the view he stood in and kept while the view moves; one that
  only changes size is stamped plainly from the kept picture, up to 1.25 times its size, and made at the new size once that has stood 12 frames, one a frame.
- **5-7's great tree and limbs** (`stillTiles.ts`): still paint kept in 256 px squares of the screen's own pixels. 14 MB at most.
- **Strips** (`stripAside.ts`): unpacked off the main thread, given up after 4 s.
- **5-8's fern** (`w3Art.ts` cutW3Ferns): one fern of 380 x 235 unpacked a sheet of 2048 x 2301 when he came to it, 133 to 149 ms.

### The picture
- `softcheck.mjs`, whole screens drawn both ways while the zoom moves: at most 7 of 255 off, 0.29% of the screen by over 2; the old drawing differed from itself one
  frame on by 6 and 0.43% (its gradients' grain was new each frame). At the very widest views of 5-4 and 5-9, both shapes: at most 5. Stills: `upright/widest-*`.
- `tilecheck.mjs`, 5-7, 54 places a shape, 70 million px: at most 11 of 255 off, as the live drawing from itself with the view 7 px on; 0.006% by over 2.
- `asidecheck.mjs`: 202 strips, 2,020 drawings, 0 px differ.
- The fern: 45 sizes and sways, 76 of 703,908 px off by over 2, 8 at most.

## 2. No level opens on an empty sky (READ-2 saw it on 5-9)

Before a level is built, the card waited 2.5 s for the strips that go with the stage's NUMBER. A World 5 level with its own light never shows those. Its real ones were asked for
only after the build, and on a slow phone the card's time was up first. J8, 5-9 slowed 4 times: 2.9 to 4.6 s of bare sky, three loads of three.

Now `stageBackdrops.ts` OPENS_IN names the light each level opens in (`firstView.test.ts` holds it to the levels' own rows), so the right strips load from the start; when the time is
up and their files are in hand they stand, unpacked or not (`standNow`); files on their way are waited for 4 s more at most; the veil opens when the level is ready.

`opencheck.mjs`: 0 frames without the forest at the opening, after a death far on, and when he is set down at four far places: 5-9 and 5-4 slowed 4 times, both shapes; 5-5 slowed, sideways;
5-9 and 5-7 at full speed. The start: 3.4 s (was 3.7); slowed 10.4 s (was 10.2). Files 9 s late: 9.8 s, forest there. Files 25 s late: 10.8 s, on the drawn hills.

## 3. The wrong light's forest at a quality step (live main has it)

When the picture's quality steps down, the strips are cut anew in slices while the old cut is shown, scaled. Each slice said there was no old cut; so, where two lights are held, the
OTHER light's forest stood on the screen for some twenty frames. `stepcheck.mjs`, 5-4 upright at x 9,700: 12.5 of 255 off its own picture on live main (ba83039a1) and J8, 2 now, where
the screen moves by 1.3 by itself. It also ends a stop of about 170 ms at a step: the strip is unpacked aside there too.

At rest nothing changed: the backdrop on a clean canvas, 5-3 and 5-4 upright, six places, 0 px differ from the join; 5-1 and 5-2 at most 3 of 255, as one start of one build from another.

## 3b. My own fault, found by READ-2 on the candidate: 5-7 stood at dusk nearly to the top, 5-6 never came to its late light

In `b3ffceed2` (my `6f791d1d9` in it). Cured in `9f86d4d5d599c0e2d044917be98cbfb2e19a0c34`, before release B was cut. Nobody playing the live game had it.

- **Why did the sky stand still?** The next light's strips were never cut to size.
- **Why not?** They waited for their unpacked copies, and those never came to stay.
- **Why not?** The light already finished let go of its copies every frame, and two lights can be the SAME pictures in two grades (5-7's dusk and evening; 5-6's hall, clearing and late).
- **Why was that written?** "This set is finished, so its copies may go" was asked of one set by itself. The copies belong to the picture, and two sets can hold one picture.
- **Why did my checks not see it?** I walked levels by x and stood at single places; at 5-7 I never climbed from the floor to the top, and I read a 167 ms stop near the top as the evening's strips
  having nothing to stand on yet, without asking why they had nothing after four thousand px of climbing. The number was the fault showing itself.

**The cure.** Copies go after both lights are planned, and never a picture the other one has still to cut from (`stripAside.ts` spentCopies). A light on its way sends for all its strips together.

**The countermeasure.** A unit test for one set in two grades, and `tools/perf/risecheck.mjs`: a climb on the real clock, the light asked beside the light shown. ENG-W5JOIN's
`sky57/lights.cjs` does the same by x. Proposed to the lead: one of the two becomes a gate for every level with a row of lights.

| CHECKED, 5-7 climbed on the real clock | the longest at the wrong light | lights shown |
|---|---|---|
| `b3ffceed2`, upright | 89.2 s | dusk |
| the cure, upright | 0.0 s (at most 7% of a passage off) | dusk, evening, moon |
| the cure, sideways | 0.0 s (at most 8%) | dusk, evening, moon |
| the cure, upright, processor slowed 4 times | 0.0 s (at most 7%) | dusk, evening, moon |

lights.cjs: 5-4, 5-5, 5-6, 5-7, 5-8, 5-9, both shapes, PASS (5-5 and 5-6 on the cure before the join was merged in). drawcheck 5-4 to 5-9, both shapes, PASS. stepcheck 5-4, both shapes, PASS.
opencheck slowed 4 times, upright, 5-6, 5-7, 5-9: PASS. REPORTED: ENG-LIGHT read the code and walked 5-6 and 5-7; READ-2 has 5-1, 5-2, 5-4 to 5-7 green in both shapes.
5-7 at six heights: `light57/upright.webp`, `light57/sideways.webp`.

## 4. Single stops, on the real clock (one page, the whole level at his running pace; 6f791d1d9)

The worst gap between two screen frames, and how many of 80 ms or more:

| level | upright | sideways | last night (J7.1/J8) |
|---|---|---|---|
| 5-4 | 100 ms, 5 | 100 ms, 3 | strips unpacked in play, 100 to 130 ms |
| 5-5 | 67 ms, 0 | 100 ms, 4 | 133 ms; sideways five of 100 at x 10,857 |
| 5-6 | 67 ms, 0 | 83 ms, 2 | none |
| 5-7 | 167 ms, 3 | 100 ms, 1 | 167 ms sideways |
| 5-8 | 83 ms, 4 | 100 ms, 8 | 133 ms twice (the fern at 10,506) |
| 5-9 | 83 ms, 3 | 83 ms, 3 | 100 ms |

The fern's stop and the five at 10,857 are gone. What is left, by cause, none of it in release B's way:
- **The ground's own squares** (protoArt.ts drawGroundChunks): up to three painted in a frame, and all in view painted anew when the zoom comes to rest (60 to 100 ms on this machine). ENG-LIGHT
  saw the same on 5-9. Next: those made only for a new zoom, one a frame, the old ones shown meanwhile.
- **5-7 near its top** (x 2,399, y 890): 167 and 117 ms, once: the evening's strips have no cut in that light yet and are cut at once from their full pictures. The same when he is set
  down there from far off (190 ms). Next: cut in slices with the other light's cut shown.
- **World 5's props drawn from their whole sheet** (w5Art.ts drawW5: a pennant, the camp's bell): about 20 ms in a frame now and then, 6 ms a frame at 5-7's camp by the profile. Next: cut out once, as the fern.
- ENG-LIGHT's forest tops in 5-9, cut in play once (78 ms): theirs, after B.

The 184 ms frame a stepped walk once showed on 5-7 (x 780, y 5,744) did not come back in four more walks of that stretch, nor on the real clock.

## 5. 5-4's pictures in memory (the lead: 404 MB, our rule 300)

The 404 counted every picture by its size, unpacked or not; the same count here reads 395. Of those, 109 MB are Pokey's own movements (23 pictures, the same on every level) and 61 MB are
the strips of a light still to come, which since the first cure are never unpacked as pictures at all. So 334 MB can be unpacked at once, 282 once the strips of a light he has left go too.
What to let go next: those (52 MB), and about 20 MB of canvases nothing in play draws (the title's, and the foreground frame a World 5 level never shows).

## 6. Learned
- A CPU profile of a canvas game names the call that PAYS, not the drawing that COSTS. Switch drawings off one at a time and walk side by side.
- Before a compare counts, draw the same frame twice: if that differs, find why first (the ground's squares, a gradient's grain).
- Never edit the worktree a gate runs on. Two draw checks were lost to it; gates now run on a frozen worktree at the hash.
- `drawcheck` on its whole list takes over 25 minutes with other work beside it. Give it an hour, or split it.
