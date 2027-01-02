# From the tap to the level: where the time goes, and two cuts (ENG-W6A, Thu 12-31)

> **WHAT BECAME OF CUT 1 (Fri 1-1): THE COPIES ARE OUT, AND SHOULD NOT BE TRIED AGAIN.** Every sheet unpacked once, off the main thread, and drawn from that copy: built, drawn the same to the px at any size, and timed. It brought 0.1 s. Tap on CONTINUE to the card opening, seconds, middle of four starts each, in turns, screen fineness 2.6, processor x4:
>
> | level | 0.10.34 | without copies | with copies |
> |---|---|---|---|
> | 1-1 | 7.8 | 6.4 | 5.7 |
> | 1-6 | 8.3 | 7.1 | 6.7 |
> | 5-7 | 11.6 | 10.3 | 10.7 |
> | 9-3 | 6.6 | 5.8 | 5.4 |
> | 1-10 | 5.4 | 4.4 | 5.0 |
> | **mean won** | | **1.13** | **1.23** |
>
> One start differs from the next by more than that, and the copies cost up to 160 MB above today inside a level (the lead's limit: 60), in 40 files. My trial of 12-31 (the table further down: 1 to 2 s) was too good: its copies were drawn another way than the browser draws a picture, quicker and not the same. "Without copies" is cut 2 and the small version below, and helps every phone.
>
> **How a browser shrinks a picture** (found on the way, for whoever needs a bitmap to look like its picture): it halves the piece as long as the half still covers what is asked, rounding each half up, then draws that plainly ('low'); a bitmap drawn 'high' goes another way, up to a whole step of 255 apart on an edge. On a canvas: a half with an even side by an ordinary draw, one with an odd side with `globalCompositeOperation = 'copy'` (stripAside.ts makeHalf; asidecheck.mjs).
>
> **THE SMALL VERSION:** (1) the forest strips with an odd side are cut off the main thread like the others (one drawing of 2,830 differs, 0.015 px of 100, by 7 steps of 255); (2) a strip cut again in play waits for its copy: filmed in 5-7 and 9-3 while the phone is turned to its side and back and while the picture's quality steps down: no hole, no black, no old strip, the same changes from frame to frame as in 0.10.34; (3) the older Pokey and the action studies are out: 550 KB, 12 MB unpacked, 1,200 lines, no longer fetched. His new sheet held back 12 s: the card waited, and opened at 13.1 s with the painted Pokey.
>
> **Its own share, on top of cut 2** (four starts each in turns, as the table; a slower hour of this machine): 1-1 8.3 -> 7.4, 1-6 8.9 -> 8.0, 5-7 13.2 -> 11.7, 9-3 6.7 -> 6.4, 1-10 5.5 -> 5.2: **0.8 s in the mean.**
>
> **From the map** (0.10.34, then with cut 2; middle of three, one round): first start 1-6 6.1 and 5.1, 5-7 9.5 and 8.6, 9-3 4.5 and 4.4; the next level in the same sitting 3.3 and 2.7, 4.5 and 4.1, 3.3 and 3.0.

The lead's order of 4:29 PM. NOTHING OF THE GAME IS CHANGED: the savings were measured with trial cuts laid over a private build. On ENG-W6MUD's frozen 41abfe22f9, built as it ships, processor slowed 4 times, a fast line, a new browser for every run, upright. No phone.

## A figure of mine that was wrong
At 4:28 PM I wrote that he waits "3.5 to 4.6 s in all". That was only the long blocks added up. **From the tap until the title card is gone it is 5.0 to 10.2 s** (below, "today"). The longest single freezes I gave were right.

## Where it goes, in seconds (the middle of three traced runs; tracing itself adds up to 2 s)
"Fresh": the page opened and the button pressed as soon as it is there. "Continue": the title had stood for 12 s. 1-1 is a new player's Start Adventure; 1-10 is the guardian, from "Let's go!". Pictures are those unpacked on the main thread. "Game scripts" holds the menus and the memory's cleaning up; 5-7's 2.3 is mostly its night wood drawn into pictures of its own (`nightWood` 1.4).

| start | level | pictures unpacked | painting ground, forest, first frames | scripts read and compiled | game scripts | laying the level | sound | the browser's own | waiting | all |
|---|---|---|---|---|---|---|---|---|---|---|
| fresh | 1-1 | 3.1 | 1.2 | 0.3 | 0.6 | 0.2 | 0.0 | 0.8 | 0.6 | 6.9 |
| fresh | 1-6 | 2.9 | 1.7 | 0.4 | 0.8 | 0.3 | 0.0 | 0.9 | 0.6 | 7.7 |
| fresh | 5-7 | 4.7 | 1.8 | 0.5 | 2.3 | 0.1 | 0.0 | 1.1 | 0.6 | 11.1 |
| fresh | 9-3 | 2.6 | 1.2 | 0.3 | 0.6 | 0.0 | 0.1 | 0.9 | 0.6 | 6.3 |
| fresh | 1-10 | 2.3 | 1.0 | 0.4 | 0.3 | 0.0 | 0.0 | 0.4 | 0.6 | 5.1 |
| Continue | 1-1 | 3.3 | 1.5 | 0.4 | 0.7 | 0.3 | 0.0 | 0.8 | 0.6 | 7.7 |
| Continue | 1-6 | 3.2 | 2.1 | 0.5 | 0.8 | 0.4 | 0.0 | 0.7 | 0.6 | 8.7 |
| Continue | 5-7 | 5.7 | 1.8 | 0.5 | 2.4 | 0.1 | 0.0 | 0.8 | 0.6 | 11.9 |
| Continue | 9-3 | 3.3 | 1.2 | 0.4 | 0.6 | 0.0 | 0.0 | 0.6 | 0.5 | 6.7 |
| Continue | 1-10 | 2.3 | 1.0 | 0.4 | 0.4 | 0.0 | 0.0 | 0.4 | 0.5 | 4.9 |

(Each column is its own middle, so a row need not add up to the last one.)

**Opening the page, up to the button** (15 traced runs, 7.4 to 8.3 s): the title's own drawing 2.6, the browser's own 2.1, pictures unpacked 1.6, scripts 0.6, sound 0.2.
**A title that has stood for 12 s saves nothing:** Continue is no faster than fresh. Nothing of the level is made ready there.

## Why pictures cost so much
1. **Every sheet is unpacked twice.** `atlasLoader.ts` and `plainSheets.ts` wait for `img.decode()`, which unpacks it on another thread; then the first draw (`warmSheets`, `warmPlain`) unpacks it AGAIN on the main thread, because a canvas does not use the first one. In one trace of 1-6, 1.9 s were such second times. QA's old logs from real phones (376 to 472 ms at a sheet's first draw, though it was "decoded") fit it.
2. **The forest's strips are unpacked for a frame nobody sees.** They are already unpacked away from the main thread and cut to size from there (`stripAside.ts`). But the first frame drawn under the title card comes before that cut, so it draws the raw strips (`drawStrip`, `stripFoot`): 0.7 to 1.3 s.

## The two cuts
Untraced, tap to card gone, seconds. "Today": the middle of six runs, three before the trials and three after; the trials: of three.

| level | today (least, most) | cut 1 alone | cut 2 alone | both, and the small one |
|---|---|---|---|---|
| 1-1 | 6.6 (6.4, 7.1) | 4.4 | 5.9 | **3.3** |
| 1-6 | 6.7 (6.6, 7.3) | 5.7 | 6.5 | **4.1** |
| 5-7 | 10.2 (9.4, 10.7) | 8.1 | 8.6 | **5.3** |
| 9-3 | 5.8 (5.4, 6.1) | 4.8 | 5.3 | **3.4** |
| 1-10 | 5.0 (4.3, 5.2) | 2.8 | 4.2 | **2.3** |

Longest single freeze, today (two batches) and with all: 1-1 1.9 and 2.5, then 1.0; 1-6 2.2 and 2.3, then 1.4; 5-7 2.3 and 2.5, then 1.3; 9-3 1.5 and 1.6, then 0.7; 1-10 1.4 and 1.5, then 0.6.

- **CUT 1: a sheet is unpacked once, away from the main thread, and drawn from that copy.** In the two loaders, for every level. Saves 1.0 to 2.3 s.
- **CUT 2: no raw forest in the frames under the title card.** They are drawn only to find out what else is needed; the strips come in cut, as they do now. Saves 0.2 to 1.6 s (1-6's 0.2 is within the scatter).
- **The small one:** the title's next cast sheet, still being unpacked on the main thread after the tap (0.6 s in the traces). Alone it gained nothing I could measure in three levels; it was in the "both" runs, so I cannot say what the two cuts give without it.

**Memory, the page's own process** (no slowdown, two runs each, most at any time, MB): 1-6 1,190 today, 934 with all; 5-7 1,228 and 1,004; 1-10 1,150 and 1,162. It did not grow.

## What could go wrong
- **A real phone decides cut 1.** This machine has no graphics chip, and only its main thread is slowed: the other threads run at full speed. The unpacking there is not new work (it is done there today), but the saving on a phone may differ.
- creatureAnim.ts warns that creatures went missing on Matt's Pixel (10-30) when a bitmap was RESIZED as it was made. Cut 1 does not resize, and strips and the title's casts already use plain bitmaps, but it must be seen on that phone before a release.
- **The same picture, px for px:** a bitmap drawn much smaller comes out a little different from an `<img>` (stripAside.ts has the road round it, and a check). The trial does not take that road; the real cut must, with the check over every sheet. My trial's pictures have not been compared.
- A bitmap stays in memory until it is let go: the loaders must close it where they let a sheet go today.

## Not among the two
- **ENG-W6LEAF's old builders** leaving what ships: reading and compiling scripts is 0.3 to 0.5 s after the tap and 0.6 s at the opening, all scripts together, so I expect little from it here; it helps the download. Not measured.
- 5-7's night wood, 1.4 s in one trace: baked at each start. A cut of its own, for World 5's night levels.
- Making the level ready while the title stands: saves most on Continue, but costs its memory on the title and would make the title stutter. After the two cuts.

## Work
Cut 2 is a few lines and a test. Cut 1 is the two loaders, the px check and a memory test. NOT RUN: sideways, a poor line, the pictures compared, a phone.
tools/: the tracer, its reader, the untraced clock, the memory reading and the trials.

---

# Cut 2 is built (Thu 12-31, 7:28 PM ET)
**3ff9ec1448**, on 0.10.33's tree; joined on cd6b8560d3 as **9e6ae2dfe85c7b1d631df0db5d71d0ab68a7f6ac**. The lead: it stays out of 0.10.34 and goes with cut 1 into the release after; both go on Matt's test link first.
Tap to card gone, processor 4 times slower, the middle of six runs each, in turns (cut2-before-after.txt): 1-1 6.3 to 5.8 s, 1-6 6.6 to 6.1, 5-7 9.6 to 8.6, 9-3 5.9 to 5.3, 1-10 5.0 to 4.5.
CHECKED: whole draw check 78 of 78 (on 0.10.33's tree); 58 test files that name its files, on the join; five levels looked at, both ways up, as the card opens and standing. NOT RUN: clip check, the other tests, a phone.
The small thing on the title is in it. The title's two idles are still fetched once each, on a fast line and a poor one; the page's early request had to ask the same way (index.html).

# Cut 1: what is known before it is built
**Which sheets** (tools/who: the first draw of each picture, 4 times slower, ms): the same dozen on every level. The world's kit (w1, w5, w9: 330 to 390), props-atlas 250, hero-standard 215 to 320, hero-atlas 215 to 260, dress 235, dressnew 200 to 225, hud-atlas 100, stage-art 90, touch-fx 85, flowers-atlas 70 to 85, hero-vine 55; then the level's own (5-7's soldier 950, its great tree 290; 9-3's canopy 420). 191 files ask for sheets; these dozen belong to a few of them. So: those modules changed one by one, not every draw in the game.
**MY TRIAL OF CUT 1 DID NOT LOOK THE SAME.** It drew the bitmap with the smoothing asked for ('high'): up to 255 steps apart on an edge, at every size. Found by tools/px (12 sheets, ten sizes from 1.3 to 0.2, against the picture as it is drawn today):
- drawn 'low', a bitmap is the same **to the pixel at every size over a half**, all 12 sheets, enlarged too;
- at a half or under it is not: there it must be drawn from a half made ready, as stripAside.ts does (even sides only; an odd side stays with the picture, as today).
So the times of the trial stand as a guide only; the real cut is measured again. This is this machine's browser, with no graphics chip: on a phone the two may be drawn another way, one more reason Matt's phone decides.
**Some strips are still unpacked on the main thread** after cut 2: those with an odd side (w1sun2-mid, 3729 wide: 384 ms; w9leaf-mid, 2113: 203). stripAside.ts has no half for them. Files with even sides would cure it: art, not code.

**Plan**
1. One helper beside heldSheet.ts: a sheet's copy, unpacked aside, with its half; it draws by the road above; where there is no copy (none yet, taken back, no memory) it draws the picture as today. heldSheet.ts and sheetBake.ts are the place to start: Pokey's clips already live so.
2. The dozen sheets' modules one at a time, each with px proof.
3. The lead's list: px for px in ten levels of ten worlds and one guardian, both ways up; memory over ten stages one after the other, and after the background and back; the copy taken away (a test: no creature may be missing); no resizing.
4. Lay cut 2 and it on the frozen hash of 0.10.34; Matt's test link; his phone.
