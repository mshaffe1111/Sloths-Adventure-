# From the tap to the level: where the time goes, and two cuts (ENG-W6A, Thu 12-31)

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
