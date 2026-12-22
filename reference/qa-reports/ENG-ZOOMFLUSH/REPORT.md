# ENG-ZOOMFLUSH: one frame of 96-134 ms when the camera zooms back in on 4-9

## FIRST: state and the exact next step (5:55 PM ET)
- **FIXED. Bar (a)-(e) met as ruled by the lead (5:00 PM: pixels and memory ACCEPTED).** Lock 102/102 unchanged vs 590cd46b7. The slow frame was NOT the spire and NOT the zoom. It was **Pokey's idle yawn
  starting**: its sheet (idle-yawn.webp, 1712x2310, 15.8 MB decoded) was decoded a second time on the main thread, inside the canvas flush
  at his restore. Chrome had thrown away the copy decoded at stage ready, because 4-9's sheets overflow its decode cache. The yawn starts
  about 10 s after he stands still, which is when the look eases back in.
- Head **147af56ec** (code) on t-eng-zoomflush: Pokey's clip sheets and the HUD sheet's canvas draws are held as ImageBitmaps
  (PERFORMANCE-RULES §2.12, which already asked for this).
- Pixels (lead's ruling 5:00 PM, ACCEPTED as the same look): 1:1 identical; drawn scaled, Chrome's software rasteriser filters a bitmap
  differently from a picture, by up to 24/255 at edges (see "The look").
- Next step: the lead's review and merge of t-eng-zoomflush (code 147af56ec) with 4-9's lane. Nothing else open on this job.

## The cause (CHECKED, Chrome trace with cc/skia/raster categories, base 590cd46b7)
- In the slow frame (render 105 ms, zoom 0.599, sideways), `SoftwareImageDecodeCache::GetDecodedImageForDrawInternal` -> `Decode Image webp`
  84.6 ms on CrRendererMain, key `target_size[1712x2310]` = idle-yawn.webp (logs/trace-base-590cd46b7.txt).
- Traced from before the stage opens: the yawn sheet is decoded at stage ready (`src_rect[0,0 4x4]`, stageReady.ts's warm draw, 87 ms under
  the card) and again at the yawn (96.9 ms). On 1-1 it is decoded once and never again. On 4-9 about 939 MB of whole sheets is decoded
  (logs/trace-base-cache-4-9.txt), far past what the cache keeps, so a sheet warmed but unused for 10 s is evicted.
- Why the bisect pointed at the rock: taking the whole rock away eased the cache enough that the sheet survived. The hero's restore is only
  where the flush lands.
- The brief's three runs (logs/checkpoint-base-590cd46b7.txt): spire at quality 1, still 107.2 ms at 0.661. 1-1, the same zoom ease
  1 -> 0.6 -> 1 driven through applyZoom: worst 32.2 ms. DECISIVE: 4-9 with the four idle sheets re-drawn at 7 s, which cost
  95.0 / 70.8 / 33.4 / 76.2 ms (all four had been evicted); the zoom back then had no frame over 50 ms (worst 21.8).

## What changed (code)
- `src/game/heldSheet.ts` (new): `holdSheet(url)` = fetch -> blob -> `createImageBitmap` (decoded off the main thread, kept alive, no resize
  option); falls back to the plain picture where there is no createImageBitmap or the fetch fails. `sheetSize`, `isHeldSheet`.
- `src/game/heroClips.ts:42-87`: every clip sheet is held through holdSheet; `heroClipUrl`, `heroClipAt(url)` (the held copy, for the
  stage's wait and warm-up); `:263-277` the two-hand climb sheet too. `ClipFrame.img` is a HeldSheet.
- `src/game/plainSheets.ts:60-75, 95-105`: a hero clip address waits for and warms the held bitmap itself, never a second picture.
- `src/game/sheetBake.ts`, `src/game/heroTint.ts`, `src/game/heroSprite.ts`: take a bitmap where they took a picture (same bake, same tint,
  same draw).
- `src/components/hud/painted.tsx:56-80`: `hudArtImage()` (Dot's bubble, her flight panels) returns a held bitmap, asked for as soon as the
  picture loads; the CSS backgrounds keep the picture.
- Test `src/game/heldSheet.test.ts` (3 tests): RED on 590cd46b7, 3/3 fail ("19 plain pictures made for the clips", "the wait made a second,
  plain picture", "the HUD sheet was not fetched as bytes"; logs/test-red-base-590cd46b7.txt); GREEN on head.

## Proof table
| Bar item | Result | Log |
|---|---|---|
| (a) RED on 590cd46b7, 4-9 x 35200 sideways plain, 3 reps | worst after 1 s 116.8 / 108.0 / 107.6 ms, each at zoom 0.661, the frame idle-yawn.webp is first drawn | logs/bar-a-b.txt |
| (a) RED upright gpuprof, 3 reps | 120.5 / 121.2 / 111.9 ms at zoom 0.811 | logs/bar-a-b.txt |
| (b) GREEN head 2ad01c83d, sideways plain, 3 reps | 26.6 / 30.6 / 26.6 ms, over 50: 0 / 0 / 0; the yawn bitmap is first drawn at 10084 / 10080 / 10083 ms | logs/bar-a-b.txt |
| (b) GREEN upright gpuprof, 3 reps | 42.9 / 38.0 / 36.2 ms, over 50: 0 | logs/bar-a-b.txt |
| (b) no-spire stage 1-1, zoom ease, base vs head alternating, sideways | base 33.6 / 34.2 / 37.9, head 32.2 / 31.7 / 35.1, over 50: 0 | logs/ease-1-1-base-vs-head.txt |
| (b) 1-1 ease, head both shapes (bar.sh) | sideways 38.3 / **50.2** / 40.0; upright 36.8 / 44.8 / (rep 3 in log). The 50.2 is the frame where the driven ease snaps back to the usual zoom (7.16 s); the base pays 37.9 on that frame. Found, not mine | logs/bar-a-b.txt |
| Stages the fix's path draws | every stage draws Pokey and the HUD; measured: 4-9 and 1-1 (above); drawcheck full covers the gate's list | logs/drawcheck-full-head-147af56ec.txt |
| Re-decodes in play, 4-9 sideways (lead's item 1) | base: 4 re-decodes, 2 on the main thread (yawn 122.5 ms, hud-atlas 25.7 ms); head 147af56ec: 2, none on the main thread | logs/extra-items.txt |
| Memory (lead's item 1), memory-infra, 8 s in, single samples | renderer private footprint 4-9 base 549 / head 684 MB; 1-1 base 607 / head 686 MB. The head adds the held bitmaps: computed 97.3 MB (18 clip sheets) + 2.5 (climb) + 5.2 (HUD) ≈ 105 MB, seen as malloc +73 to +113 MB. Lead's ruling (5:00 PM, ACCEPTED): §2.12 asks for exactly this; the held 105 MB sits inside §2.13's ~300 MB for what one stage loads; the discardable decode cache (508-537 MB on both builds) is Chrome's to drop | logs/extra-items.txt |
| Load (lead's item 2), live from navigation, 3 reps | 1-1 land base 4857/4939/4892, head 4931/5242/5186 (+4.6% mean); 1-1 port base 6756/5681/5713, head 5455/5282/4551; 4-9 land base 5321/5237/5885, head 5442/4451/4174; 4-9 port base 5956/5392/6337, head 5526/5900/5748. Within +10% everywhere | logs/extra-items.txt |
| (c) look | the same look (lead ACCEPTED 5:00 PM); see "The look" | stills/ |
| (d) drawcheck full, alone | head 147af56ec `PASS (1152 s)` EXIT 0; base 590cd46b7 `PASS (1205 s)` EXIT 0 | logs/drawcheck-full-head-147af56ec.txt, logs/drawcheck-full-base-590cd46b7.txt |
| (d) drawcheck 4-9 both shapes, alone | head `✓ 4-9 port`, `✓ 4-9 land`, `PASS (71 s)`; base `PASS (68 s)`; every number identical base vs head (`diff exit 0`) | logs/drawcheck-4-9-*.txt |
| (d) uncut A/B, full list | 351 of 384 numbers equal; 33 differ by small amounts in BOTH directions, at the same call sites (sheetBake's two drawSheet lines appear the same 24 times in both, lines +2 from the import). NOISE, CHECKED: 2-9 alone, alternating: base 13.50 / 13.50, head 13.50 / 11.00 (shrunkOver2_5x land), while the base's full run gave 11.0, so this metric flips between the same two values on both builds. drawcheck's stills are not same-moment run to run (47 of 48 differ across the whole screen, base vs head), so they can't give a per-layer pixel A/B; the pixel proof is pixab/pixopts (The look) | logs/drawcheck-ab-full.txt, logs/drawcheck-ab-sheetbake.txt, logs/drawcheck-noise-2-9.txt |
| (e) tests of every file changed and every test importing them | 164/164 (23 files); tsc EXIT 0; generalitycheck PASS (26 literals, 26 known) | logs/tests-head.txt |
| (e) lock vs 590cd46b7 | `lock: 102/102 stages unchanged` EXIT 0 (816 builds recorded on the base; the "gained verdicts and drops (not hashed)" line is the same as SPIRE3's on its own check) | logs/lock-record-base-590cd46b7.txt, logs/lock-check-head-147af56ec.txt |
| Growth stage to stage (lead's 5:00 PM), one page 1-1 -> 4-9 -> 1-1 by __play | head footprint 735 / 751 / 700 MB, malloc 531 / 609 / 521; base 640 / 650 / 655, malloc 419 / 498 / 404. Clip sheet fetches 36 at every step on both builds (fetched once a session); hud-atlas requests 3 on the head throughout. No growth | logs/growth-1-1-4-9-1-1.txt (second pass; the first pass's fetch counts read 0 because the page's resource-timing buffer was full) |

## The look (bar c; the lead's item 4)
- 1:1, the bitmap gives the picture's exact pixels: 0 values differ for default, premultiply, no-colour-conversion and from-the-element
  bitmaps (only premultiplyAlpha 'none' differs) (logs/pixopts-idle-yawn.txt).
- Drawn scaled with smoothing 'high' (x1 with a sub-pixel offset, x0.661, x0.37, x1.32), over an opaque fill: every one of the 20 sheets
  differs by up to 10-24/255 per channel at edges (logs/pixab-over.txt). Chrome's software rasteriser samples a ready bitmap with a
  different filter than a lazily decoded picture (which goes through its decode cache's own scaling). The existing sheetBake copies (any
  sprite under 2/3 scale) already draw this way.
- Same-moment stills, base left, head right: stills/pair-yawn-915x412.png, stills/pair-yawn-412x915.png (held 0.6 game s after the yawn's
  first draw); stills/crop-yawn-915x412.png (Pokey at 2x). They read the same. In the 2x crop the head's outline may be a touch softer.
  stills/pair-look-*.png (held at +5.0 s and +10.4 s game time) read the same; their whole-screen pixel counts are mostly moving water,
  since the holds landed 0.03-0.7 s apart.
- The lead's ruling (5:00 PM): ACCEPTED as the same look ("same Pokey, the head's edge a touch smoother"). Largest value: 24/255 in one
  channel at x0.661 (idle-yawn, logs/pixab-over.txt).

## Found, not mine
- The end of a zoom change costs 32-50 ms on 1-1 on base and head alike (the frame the driven ease snaps back to the usual zoom).
- A story plate (2560x2720) is decoded on the main thread 0.9-1.5 s into 4-9's play, 57-65 ms, base and head alike (logs/extra-items.txt).
- About 136 modules load their sheets as plain `new Image()`s (logs/plain-images.txt); not converted, since none was measured re-decoding
  on the main thread in play. §2.12 says all should be bitmaps; the memory cost is the open question.
- The base's decoded-image memory (discardable cache 508-537 MB) is already over §2.13's ~300 MB on 1-1 and 4-9.

## Learned
- A frame spike that lands at a ctx.restore() or setTransform() in a software-canvas profile is the canvas's flush. Trace it with
  `cc`/`skia`/`disabled-by-default-devtools.timeline` and read the `SoftwareImageDecodeCache` key: its target_size names the sheet.
  Bisecting draw layers finds only what the flush lands on.
- A plain picture warmed at stage ready is not kept: Chrome may evict its decode. A sheet first used long after the start must be held
  (ImageBitmap) or it is decoded on the frame.

## My misses
- My first commit (6919e6782) carries the lead's session id in its Claude-Session trailer; history left alone, as the lead ruled.
- My first checkpoint gave a typed time (4:27 PM); it was sent about 4:22.

## Hours and cost
- 4:10 PM to 5:55 PM ET, about 1.8 h of a 2 h budget. get_session reports no cost figure for this session.
