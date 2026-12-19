# ENG-FERN: 4-3's fern bridge, baked (one image, no strip joins)

Base `a2f042a6d` (0.10.14 live). Head **`6ac769c46`** on `t-eng-fern` (report commit after it is report-only). Opus 5.5, high.
Started 11:19 AM ET, head with numbers 12:00 PM ET.

## What changed
- `src/game/w4Art.ts` `drawW4Bent` (the strip drawer) is replaced by a bake. `bentBake` makes it once per painting and deck curve:
  - the frame is drawn 2x (`BENT_SCALE`) into a scratch canvas;
  - then it is copied one 1-px column at a time (816 columns), each column lowered by the deck curve at that column (a smooth sub-pixel shift, not 3 px blocks), into a cached canvas of 816 x ~352 px, about 1.15 MB;
  - the scratch canvas is released, and no pixel is read back (PERFORMANCE §9).

  Each bridge is then drawn with ONE `drawImage` of that canvas, scaled and mirrored for a leftward frond. In the painting's own pixels the bend is the same for every bridge, whatever its width or the device scale, so all bridges share one bake. `bakeW4Bent` is the new export that bakes ahead of time.
- `src/game/w4Play.ts:281-282`: W4Play bakes the bridge as the stage starts, when the stage has a frond with a bridge. Measured on the page, the bake costs 16-107 ms the first time and 0 after, so it must not run on the frame the bridge first shows. `drawFrond` (:1525) passes the deck line and its y. `FROND_DECK.frameW` is gone (no longer used).
- `src/game/fix43.test.ts`:
  - **1c** now follows each world point back through every canvas it was drawn through (the screen, the bake, its scratch canvas) to the atlas pixel. The bar is the same: the painting within 8 px of his feet at 31 points, both ways.
  - **1d is new:** one unrolled bridge = 1 drawImage a frame, three frames running; the bake is made as the stage starts (2 canvases); there is no re-bake.

The strips ran only once a frond had fully unrolled (`u >= 1`). While it unrolls it is drawn as 3 whole pieces, so no strips are left anywhere.

## Proof
| Bar | Result (from the log) | Log |
|---|---|---|
| Test red on base | head's fix43 run on base: "# pass 5 # fail 2". 1d both ways, actual `[136,136,136]` vs `[1,1,1]` | `logs/fix43-headtest-on-base-a2f042a6d.txt` |
| Green on head | fix43 "# tests 7 # pass 7 # fail 0" (in the w4 run below) | `logs/w4tests-head-6ac769c46.txt` |
| Plants red (each restored after) | unbent bake (every column at one height): 1c red both ways. A bake with 2 of 3 columns missing: 1c red both ways. Re-bake every frame: 1d red, "6 canvases made over three frames". No bake at stage start: 1d red, "not baked as the stage starts" | run in the session, not logged |
| fix43 and every test of w4Art/w4Play (the 25 files that import them) | "# tests 220 # pass 220 # fail 0", EXIT 0, first line `head 6ac769c46...` | `logs/w4tests-head-6ac769c46.txt` |
| tsc | `npx tsc --noEmit -p .` exit 0 on 6ac769c46 | |
| Lock, 16 layouts | base record "lock: wrote 3264 builds of 102 stages" EXIT 0. Head vs that record: **"lock: 102/102 stages unchanged"**, EXIT 0 | `logs/lock-record-base-a2f042a6d.txt`, `logs/lock-check-head-6ac769c46.txt` |

**drawImage calls per frame, all contexts during `GameEngine.render`, 4-3 on the page, sideways:**

| | Base | Head |
|---|---|---|
| Device scale 2, worst stand (r2 quarter, bridges r2 and r2b both in view) | 389 | 119 |
| Device scale 2, highest stand on the head | (366 at that stand) | 163 (r2 three-quarters) |
| Device scale 3, worst stand | 356 | 91 |
| Upright, device scale 2, worst stand | 338 | 78 |

Each bridge on screen saves 135 calls (136 strips become 1). Full rows: `data/*.json`.

**Render time** (CPU time inside `render()`, headless Chromium with software drawing) is too noisy to judge here. On a quiet box, two passes each at r2/r2b quarter:

| | Median ms |
|---|---|
| Base | 14.9 / 17.0 / 21.4 / 23.7 |
| Head | 14.3 / 1.3 / 13.5 / 1.1 |

Both swing between about 1 and 24 ms from window to window, so I claim no speed-up from these. The drawImage count is the hard number (`data/timing-*.json`).

## The lead's three conditions (11:25 AM, read 12:01 PM)
1. **Bake only once the atlas is really loaded.**
   - `bentBake` runs only behind `w4ArtReady()`, which is true only after the image's `onload` AND its `decode()` (atlasLoader.ts:36-37, `ready()` sets the flag).
   - Before that, `bakeW4Bent` and `drawW4Bent` return false and cache nothing.
   - The bake is tied to the image it was made from (`of === img`). A sheet that is dropped and loaded again (a new image object) is baked again; a blank bake is never reused.
2. **1c keeps the same assertion**: the painting within 8 px of his feet at 31 points, both ways. The plant the lead named, `FROND_DECK.top` off by 20 px (135.1 to 155.1), turns 1c red both ways (`not ok 4`, `not ok 6`, "# pass 5 # fail 2"). Restored, it is "# pass 7 # fail 0".
3. **The draw-count test (1d)**: red on base (136), green on head (1), plants red (see Proof).

## Pictures (PLACED, NOT PLAYED: all five fronds set unrolled, Pokey stood still at each point on the real page)
Made by `tools/frondshots.mjs`, with Pokey stood at 20, 175, 350, 525 and 680 px across each 700 px bridge (start, quarter, half, three-quarters, far end):
- `stills/sheet-<frond>-<shape>-dsf2.jpg`: every 4-3 frond (r1, r2, r2b, A, r8f), all five points, base left and head right, both shapes.
- `stills/sheet-*-dsf3.jpg`: the half point at device scale 3.
- `stills/edge-1to1-*` and `stills/edge-3x-*` (3x nearest): the deck's lower edge under his feet, base above, head below.

What I see:
- The same look on head: the frond is whole at every point and his feet are on the painted deck at every stand, both shapes.
- Base's lower edge has the bead-dotted magenta line, and its stem line is stepped. On head both edges are one continuous line, at device scale 2 and 3.
- 0 page errors in every run.

Best single crops: `stills/edge-3x-r2b-upright-dsf2.png` and `stills/edge-3x-r2-sideways-dsf3.png`.

## Polish check
- Dotted lower edge gone at device scale 2: `edge-3x-r2b-upright-dsf2.png`.
- Gone at device scale 3: `edge-3x-r2-sideways-dsf3.png`.
- Feet on the deck end to end: `sheet-r2-sideways-dsf2.jpg` and `sheet-A-upright-dsf2.jpg` (at A's far end, checked at full size: on the deck at the rock).
- Nothing rough found.

## Found, not mine
- On this page the Dot card "A curled fern! ..." stays until tapped, and covers the lower third sideways (cards are as designed).
- `lockall --check` prints "gen2 gained verdicts and drops (not hashed)" for 41 stages. It is a note the tool prints against a record it wrote itself; it is not a change.

## Learned
- A bend that only lives in the painting's own pixels (a uniform scale) bakes ONCE for every placement. Check that before baking per instance.
- A vite dev server whose worktree is moved with `git checkout` serves timestamped (`?t=`) copies of the changed modules. A page hook that does `import('/src/game/engine.ts')` then patches a different copy, and never fires. Restart the dev server after a checkout. This cost about 15 min.

Hours: about 0.75 (11:19 AM to 12:00 PM ET, the report push). Cost: get_session shows no dollar figure.
