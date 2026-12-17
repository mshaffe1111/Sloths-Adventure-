# ENG-MIST: 4-3's mist room reads as a room, not a white screen

**ACCEPTED (the lead, 12-17 11:56 AM ET): code head 2fa86d215.**
- `accept: PASS ENG-MIST engine head 2fa86d215: touched logs/touched.txt (47 files, # tests 278 # pass 278 # fail 0); lock logs/lock.txt (lock: 102/102 stages unchanged)`. The lead ran it too: only reference/ changed after the head.
- The lead's rulings:
  - The billowed edge is accepted (round 2, dde67c4c8).
  - Thin rows: a few lumpy clouds, no beads.
  - The soft column low in the gorge, upright and shown, sits under the small fall and reads as its spray. It stays.
  - Stand upright render+flush at 1.47x 4-2 is CARRIED, not chased: render alone is within 1.25x everywhere, and the frames are under the 33 ms budget. The lead checks it on the release play.
  - Keep the 1.65 cap; Pokey never leaves the screen while it is framed (8:31 PM, 12-15).
- DIRECT-43 merges 2fa86d215 with ENG-QUEUE's final head. This lane is idle.


Branch `t-eng-mist`, base **5008aae64**, code head **2fa86d215** (job 2; the commits after it are this report and its logs). Round 1 ended at e66c5b396, round 2 (the billowed edge) at dde67c4c8, accepted by the lead 12-17.
Times are this container's `TZ=America/New_York date`. Lead: session_01FhBbYNaMzqjyr4Y3Ldjhke. Brief: reference/handoffs/briefs-1215/eng-mist.txt.

## What changed (file:line on dde67c4c8)
- **src/game/w4Play.ts**, mist draw only:
  - :166-199: new constants. `MIST_THIN` 0.48 (open air is about half as thick as the rows that hold something). `MIST_OVER` 40 and `MIST_BODY` 120 (a hidden ledge's rows run from 40 px over its top to 120 px under it). `MIST_MIN_END` 40. `MIST_WAVE` [16, 8]. `MIST_LOOK` {hold 2.5 s, back 1 s, ahead 3, out 0.8 s}. `MistLook` (the look's type).
  - `bankShape` (~:747) is worked out once per band from the laid stage.
    - **The soft ends.** Where ground lies within 260 px of a band's end, with at least 40 px of clear air between it and the nearest hidden ledge, the end runs from that ground's edge to that ledge. The ground stays plain, and every hidden ledge stays in the thick. Otherwise the end fades out 260 px past the band, as before (4-9: checked on six layouts, both ends "as before").
    - **The rows it is thick over:** the hidden ledges' tops to their bodies, and any vine in the stretch. Elsewhere the wash is thin.
  - `drawBank` (~:779): the 20 strips are gone. Each end is now one baked ramp (`mistRamp`, painted once, so no new gradient a frame), drawn a 16 px slab at a time. Its outer edge wanders 0..24 px up the screen, so it is never a ruled line. Every join sits on a whole device pixel (`getTransform`); the first stills showed a hairline at a join that fell inside a pixel.
  - **The billows (round 2).** At an end beside ground, the ramp starts 55% of the way across (`MIST_RAMP_IN`). A column of soft, flat-topped puffs (`flatPuff`, baked once), one every 20 px up the screen (`MIST_BILLOW`), each reaches a different way toward the ground: 0-55% of the gap, stepping round the golden ratio so no two neighbours reach alike. Each billow's near side is never on the ground. So the edge bulges and draws back like a bank of fog, never a box, and the fade runs across the whole gap from his ground.
  - The drifting puffs stay off the ground beside an end.
  - Step (~:375): `mistShown`, the clock when the mist was fully shown while he stands on the spot.
  - `look` (~:862) also returns `ahead` (the next 3 hidden ledges' box) and `since`.
- **src/game/engine.ts**, the mist look's camera only:
  - `frameWideStep` (:7460) also reads `lookFrame`.
  - `updateCamera`'s look block (:7559-7605):
    - Where the run ahead and he fit the view together, the view moves just enough to hold both.
    - Where they do not fit, the view opens to the readable cap (GIANT_FRAME.max 1.65), with him at its near edge and as much of the run as fits. He never leaves the screen (the lead's change, 8:31 PM).
    - After `MIST_LOOK.hold` it eases back to the usual view.
    - A mist look lets go over `MIST_LOOK.out` instead of at once.
  - Reset at stage start (:1384-1386).
- **src/game/mistLook.test.ts** (new): the proof below.

## Job 2: the mist room's render cost (the lead's GO, 12-17 10:49 AM ET)
**The cause** (named to the lead at 11:10 AM, before any change): the bank's drifting-puff layer, w4Play.ts:867-888 on dde67c4c8 (:741-758 on 5008aae64).
- It drew a 300x92 puff for every 170x64 cell of the bank: about 61 alpha-blended images a frame, about 3.5 screens of blending over the screen of wash (1f measures 3.55).
- It drew them even in the thin rows, where each showed at about 9%.
- How it was found: the real game upright at q0, pinned on the ledge, with a 1-px readback forced around the mist draw. The bank rasterized in 37.6 ms; with the puff images alone skipped, 5.4 ms, and the frame fell from 54 to 18 ms.
- A plain CPU profile put the time on the hero's `restore`. That is only where Chromium flushes the queued raster.

**The change** (w4Play.ts, mist draw only):
- The puffs are one baked field (`puffField`: 680 x 256 px, repeating both ways; four rows of the same puffs, wrapped so it joins itself), drawn a 64-px row at a time. Each pixel is blended once, not three to four times.
- No row is drawn where it would show under `MIST_PUFF_MIN` (0.12): that is the thin rows over open air.
- Beside ground the field fades in over `PUFF_FADE` 240 px, in 12-px columns, starting 120 px off the ground, as the puffs' own fade did. An 80 px fade in 20 px steps had shown as a faint straight line in the thick rows.
- The beads (the lead's look): in the thin rows, every other billow is left out and the rest are 1.7x bigger, with lumpy outlines (`lumpyPuff`, baked once).

**Evidence**
| item | counts line | log |
|---|---|---|
| frameprof (logs/mistprof.scratch.mjs: CDP profile and timed sections, pinned in the room, q0, each run on its own port with a build check) | ledge upright, bank raster 64.0 -> 7.6 ms, frame 92.5 -> 23.3 ms; ledge sideways, 37.4 -> 11.3 ms, frame 56.3 -> 28.5 ms; stand upright, 10.8 -> 7.5 ms; stand sideways, 7.3 -> 7.5 ms | logs/frameprof-mist-room-before-after.txt |
| like for like, against 4-2 in the same harness run (render, the measure asked) | stand upright 1.09x, ledge upright 0.93x, stand sideways 1.06x, ledge sideways 0.05x. Before: 1.63x, 3.67x, 0.06x, 0.04x | logs/perf-mist-room-vs-4-2.txt |
| render+flush against 4-2, same runs | ledge upright 0.82x, stand sideways 0.97x, ledge sideways 1.07x. **Stand upright 1.47x (before 4.02x): OVER 1.25x**. Upright on the stand the view is widened for the framing (1.65), so more of the world is drawn; not chased in this job | same |
| the cost check, a plant that bites: mistLook 1f, over a view wholly inside the bank the mist blends at most 1.6 screens | head 1.27; on 5008aae64 3.55 (RED); the per-puff layer (dde67c4c8) 3.55 (RED); puffs in every row (P14) 2.00 (RED) | logs/mistLook-*.txt, logs/plants.txt |
| mistLook on 2fa86d215 | `# pass 9 / # fail 0` | logs/mistLook-head.txt |
| mistLook on 5008aae64 (2fa86d215's test file) | `# pass 2 / # fail 7` | logs/mistLook-RED-on-5008aae64.txt |
| touched (accept form, the tool's whole output) | `# touched 2fa86d215 base 5008aae64`, 47 files, `# tests 278 / # pass 278 / # fail 0`, EXIT 0 | logs/touched.txt |
| lock (lockall --layouts 16, 5008aae64 recorded, 2fa86d215 checked) | `lock: 102/102 stages unchanged`, EXIT 0 | logs/lock.txt |
| drawcheck 4-3 both ways (scratch merge 48e083cc2) | `✓ 4-3 port`, `✓ 4-3 land`, PASS (77 s) | logs/drawcheck-4-3.txt |
| stills retaken (scratch merge 48e083cc2), I looked at all | side-by-side-1/2/3 both shapes, after-crop-near-edge-{upright,sideways} | stills/ |

**Plants on 2fa86d215:** 10 of 12 bite (logs/plants.txt). P3 is retired (see round 2). P15, putting the beads back, does not bite: the beads are a look call, judged on the stills, and no test sees them.

**Looked at, plainly**
- Upright, the thin rows now show a few large lumpy clouds, not a string of beads.
- Sideways, the thick strip is one soft bank, with no field line.
- With the mist shown, upright, the faint haze billows leave a soft column low in the gorge (side-by-side-2-shown-upright, bottom).
- Process miss, caught and fixed: two of my earlier timing runs reused a port that a leftover dev server from my own earlier run still held, so the "after" read the old build. The scripts now kill the server's whole group and print which build they measured, and every number above is from runs with the right build named.

## The proof
| bar item | counts line | log |
|---|---|---|
| RED on 5008aae64 (dde67c4c8's test file, run on the base) | `# pass 2 / # fail 6`. 1a: his rock 1.00 thick. 1c: the backdrop keeps 1% of its contrast. 1d: a 0.17 step (the strips). 1e: a straight run at x 1500.0..1500.0. 2 upright: at most 1 ledge in view. 2 sideways: an 84 px jump in one frame. The two greens are guards: every call is drawn, and 1b's ledges were already hidden | logs/mistLook-RED-on-5008aae64.txt |
| GREEN on dde67c4c8 | `# pass 8 / # fail 0` | logs/mistLook-head.txt |
| 1 hidden: rock and cliff plain, ledges unreadable, backdrop faint, no flat white | tests 1a-1c green (rock under 0.12, every ledge 0.85 or more, backdrop 20% or more of its contrast over open air) | same |
| 3 no straight mist edge; the near edge billows (round 2) | 1d green: no step over 0.06 between device pixels; the half-thick line moves 12 px or more up the screen. 1e green: no run of 40 px up the screen where the half-thick line moves under 3 px; the fade's half-thick line sits on average in the first 60% of the gap from his ground, never in its last 30 px | same |
| 2 shown: framed, him in view at every frame, back the usual way | 2 upright and sideways green. In view at every frame; the next ledges that fit with him at the 1.65 cap (sideways 3, upright 2: the lead's ruling); no frame over 40 px (cameraTurn's camjump standard); back to the usual width while he still stands | same |
| plants (each check bites) | see "Plants" | logs/plants.txt |
| touched tests: accept form, the tool's own run written whole (first line `# touched dde67c4c8 base 5008aae64`, 47 `# file` lines, raw TAP) | `# tests 277`, `# pass 277`, `# fail 0`, `EXIT 0` | logs/touched.txt |
| tsc | 0 errors | - |
| generality check | `103 engine files ... 26 literals, 26 known` PASS | - |
| drawcheck 4-3 both ways (scratch merge 68d707f64 = t-direct-43 b7ed322ba + dde67c4c8) | `✓ 4-3 port`, `✓ 4-3 land`, `PASS (60 s)`; its 4 spots stop at x 7900, short of the band (see Found) | logs/drawcheck-4-3.txt |
| the mist room's draw and frame time vs 4-2's control (tools/perf/run.mjs pinned on the stand x 8640 and hidden ledge x 9190; before and after, each with 4-2's 8 spots in the same run, quiet machine) | see "Speed" | logs/perf-mist-room-vs-4-2.txt, perf-q-*.json |
| lock vs 5008aae64 (lockall --layouts 16: base recorded at 5008aae64 with --out, dde67c4c8 checked; first line names dde67c4c8) | `lock: 102/102 stages unchanged`, `EXIT 0` | logs/lock.txt |

### Speed (logs/perf-mist-room-vs-4-2.txt; headless Chromium, render+flush median ms; each build against ITS OWN run's 4-2, because 4-2's identical code read 25-35 ms in one run and 28-63 ms in the other)
- **Counts.** The mist draws 61 puffs plus 30-34 ramp slabs a frame (drawImage). Before, it was 83 puffs plus 9 strips.
  - Room total: drawImage 160 upright (133 before), 160 sideways (146 before); the limit is 400.
  - Gradients: 2 (limit 2), no new one; 0 readbacks; 0 clips.
  - Drawn area at the stand: 8.66M px (10.7M before).
- **At the stand (x 8640), against that run's 4-2:**
  - Upright: 40.8 ms after (4-2 about 35), 108.7 ms before (4-2 about 27).
  - Sideways: 62.0 ms after (4-2 about 49), 59.7 ms before (4-2 about 32).
- **On a hidden ledge (x 9190):**
  - Upright: 81.0 ms after, 79.3 ms before.
  - Sideways: 64.6 ms after, 56.1 ms before.
- My change does not make the room heavier beyond this noise.
- The room is heavier than 4-2 in both builds. Upright on the ledge, both builds spend about 72 ms of render CPU (see Found). That cost is inherited.
- Headless numbers cannot prove 30 fps on a phone (PERFORMANCE-RULES §5). The room needs a phone check, before and after alike.

### Plants (logs/plants.txt, logs/plants.sh), each on dde67c4c8, one at a time
- P1 thin = thick: 1c red (6%).
- P2 end past x0 (the old fade): 1a red (1.00) and 1d red.
- P3 no wander: green. RETIRED. The wander now shapes only ends not beside ground (4-9's), and this room has none; P11 replaces it here.
- P4 no ledge rows: 1b red (0.55).
- P5 no frame: 2 upright red (at most 1 ledge).
- P7 no hold: 2 upright red (still 726 wide at 14 s).
- P8 a mist look let go at once: 2 sideways red (the jump).
- P9 view centred on the ledges with keepHeroX off: 2 upright red (he leaves the view).
- P10 no snapping to device pixels: 1b and 1d red (a 0.29 step at the join).
- P11 no billows (round 2): 1d and 1e red.
- P12 ramp starting 75% across: green, and rightly so. With the billows still there the fade still runs across the gap; it is no fault. The fade check bites with P11.

## Pictures (stills/, the real game, 390x844 and 844x390 at 2x; AFTER: scratch merge 68d707f64 = t-direct-43 b7ed322ba + dde67c4c8; BEFORE: t-direct-43 b7ed322ba, whose engine is 5008aae64's (4-3 is not on 5008aae64 itself); I looked at every one)
Side by side, before | after: `side-by-side-1-hidden-*`, `side-by-side-2-shown-*`, `side-by-side-3-shown-later-*`.
- Hidden, upright.
  - Before: a white screen with vertical strip lines; his rock gone.
  - After: his rock, the near cliff and its foot are plain. The backdrop's rocks show faintly above and below the mist. The near edge billows: it bulges and draws back up the screen, with no hairline (crops: `before-crop-near-edge-upright`, `after-crop-near-edge-upright`, `after-crop-near-edge-sideways`).
- Hidden, sideways: the same. The middle band of the right half is fully thick: those are the rows the ledges are in, and thick is what hides them.
- Shown, upright.
  - Before: he is at the left edge with 1 ledge in view.
  - After: the view is 1.65 wide, he is at its near edge, ledge 1 is whole and ledge 2 is at about 92%.
  - Later (after the hold): the usual view, with him well inside.
- Shown, sideways: he and three ledges are in view, before and after.

### Rough spots, plainly
- In the ledge rows the mist stays fully thick, so that strip is white. Thinning it would let the ledges read.
- Upright, while it is framed, Pokey is drawn at the 1.65 cap's size (smaller). This is the lead's ruling.
- In the shown state, the haze ramp beside the cliff leaves a soft darker column of clear air next to the rock, about 60 px wide. It is soft, not a line.
- Upright, low in the gorge where the mist is thin, the billows read as soft round puffs stacked up the edge over the dark water. Two tries at blending them further each brought the straight edge back, and test 1e failed both: fainter billows there, and bigger ones there. So I kept the bumps. If you want them softer, the next step is a bigger puff in thin rows with an uneven, not round, outline.

## Found, not mine
- drawcheck's 4 spots on 4-3 stop at x 7900, short of the mist band (8720+). Its PASS does not cover the band; the room's own run (perf) does.
- `mistAt(y, x)` (the bots' and tests' read of the mist) still uses the old side fade; it draws nothing. Left as is, because the brief limits me to the draw and the camera.
- The 4-3 mist room upright on its hidden ledges (x 9190) costs about 72 ms of render CPU a frame in headless Chromium, in both builds (4-2's spots: about 20). This is inherited; the source is not traced. Worth a phone check and a profile (tools/perf/frameprof.cjs).
- Upright, while the view is widened for the framing, the camera's aim goes to the top of the world (cam y 0). The level is 2000 tall and the widened view about 1570, so there is a lot of sky over him. He and the ledges are in the middle of the screen; it looked fine in the still.

## Learned
- A software canvas in a unit test can only see seams at the phone's real scale (not a whole number) and with edge coverage. At 1:1 it hid a hairline that every still showed.
- A "no cut" camera check must judge every frame, from the start of the look, with the eased widening's own move taken out. The project already has the standard: 40 px a frame, cameraTurn.test.ts.

## Hours and cost
Started 8:21 PM, report 9:24 PM: about 1 h 05 of the 1 h 30 budget (by this container's clock). get_session reports no cost figure; model claude-opus-5-5, effort high.
