# ENG-CAM39 job 21: ROOM UP: sideways, the way up over him is in view

Branch t-eng-cam42up. Code head **f5ec3c4fa**; accept head **1c59a01d3** (code as f5ec3c4fa plus pictures and measures), vs base
**c80536218** (job 19, accepted). It lands after 4-2 ships. Brief: the lead's job 21 message. Checkpoint to the lead 11:17 AM ET;
ruled A with three additions; gates ended 12:23 PM ET.

## What it does
Sideways the view keeps only ~140 px clear over his feet under the HUD band (540 world px tall, feet 55% down, the band 155), so a shelf
just out of a jump's reach, the way up a spray or a double jump takes him, sat under the HUD or off the top (DIRECT-42's way-back spray
door). **ROOM UP** (cameraFollow.ts ROOM_UP / roomUpShelf / roomUpY; engine.ts updateCamera, after the frame/focus boxes, before the
glowworm sky-look):
- **When:** sideways, grounded, after he has stood still (|vx| < 30) **0.4 s** on that ledge (job 17's dwell: walking on never triggers it,
  so a run of shelves never bobs the view).
- **What counts:** a shelf over his feet, or starting within 200 px ahead the way he faces, whose top is more than a plain jump's rise
  (JUMP_RISE ~108) and at most a double's + 80 (DOUBLE_RISE + 80 ~265) over his feet; the first one up. Hidden pieces are skipped.
- **How:** the view LOOKS UP (glowSky.ts skyLook's way: no pull-out, painted art and Pokey keep their size) until the shelf's top is 20 px
  under the HUD band, his feet kept at least 0.14 of the view over its foot; eased at 4/s, out and back. State resets at stage start and
  respawn.
- **Upright: unchanged.** The guard is sideways-only, and upright already has ~410 px clear over his feet, more than the rule's range.
- Not covered (as ruled): 4-2's far shelf 460 over the low road (out of any jump's reach; only a pull-out could show it).

## Counts
| check | result |
|---|---|
| roomUp.test.ts RED on c80536218 | 1 of 3 red: "after 3 s still, the shelf's top 56 css px from the top, under the HUD band 112" (red-c80536218.txt) |
| plant 1: the look never starts | the shelf test red (plant1-never.txt) |
| plant 2: the dwell counts while he walks | the no-bobbing test red (plant2-bob.txt) |
| plant 3: the sideways-only guard dropped | stays green, as it must: upright never reaches the rule's range (plant3-upright-guard.txt). The upright pin (camera y and zoom identical with and without the shelf, 120 frames) passes |
| GREEN roomUp + roomUpUnit | 5/5 |
| camera tests whole (every src/game test named cam / view / frame / landing / swing / shelter / lead / ahead / zoom / follow / roomUp) | 248/248, EXIT 0 (camera-tests.txt) |
| tsc | 0 |
| touched vs c80536218 (4 chunks, 48 files) | 269 pass, 0 fail, every chunk EXIT 0 (touched-1c59a01d3.txt) |
| lock vs the record on c80536218 | lock: 102/102 stages unchanged, EXIT 0 (lock-1c59a01d3.txt, lock-record-c80536218.txt) |
| drawcheck 1-1, 1-4, 2-7, 3-1, both ways | PASS, 8 of 8 played, EXIT 0; only the usual shrunkOver2_5x art notes (drawcheck.txt) |

## No bobbing: the camera on a bot run (expert, Normal, seed 1, 60 s, sideways 844x390; camwalk-before-after.txt, j21m.mts)
| stage | camera y travel (px/s) before → after | largest frame step before → after | frames looked up |
|---|---|---|---|
| 1-1 (plain W1) | 58.2 → 58.2 | 217.3 → 217.3 (a cut) | 0 |
| 1-4 (tower) | 87.9 → 87.9 | 29.1 → 29.1 | 61 (no move: already in view) |
| 2-7 (stacked leg, tower) | 27.9 → 27.9 | 12.1 → 12.1 | 0 |
| 3-1 (tower) | 138.3 → 141.1 | 1263 → 1263 (a respawn cut) | 158 |

## Pictures (stills/): looked at
Stepped, deterministic shots (m21s.mjs: 150 frames stepped at once with him pinned, then the game held still): the live page's own timing
made the SAME build differ by up to 85 px run to run on 3-1, so before/after from live shots would not have been a fair compare.
Sheets `m21s-sheet-*.jpg` (BEFORE left, AFTER right, sideways); every single still is there as before-*/after-*.

| spot (sideways) | shelf top, css px from the top (band 112) before → after | feet (of 390) before → after |
|---|---|---|
| 4-2 spray door, basin east end (scratch merge with t-direct-42, Easy) | 56 → 126 | 214 → 285 |
| 4-2 low road (the basin's floor 240 over him) | 41 → 126 | 215 → 300 |
| 3-1 tower | 59 → 123 | 187 → 251 |
| 1-1 plain | identical | identical |

Upright: identical at every spot (m21s-*.json). In the sheets the shelf's grass and edge sit clear under the HUD after; Pokey stays well
inside the view's foot.

## Rough, plainly
- Upright at the 3-1 spot the shelf top sits 129 css px down, under the upright band (140): upright is untouched by the ruling.
- Plant 3 cannot go red: the upright pin holds by the numbers, and the guard is a backstop.

## Lessons applied
Plan and checkpoint before code; the dwell from job 17 so nothing bobs; RED on the base, a plant per claim (and the one that cannot go
red said so); real-page numbers only from deterministic frames after finding the live ones varied; every gate, long runs one after
another, at most 2 worktrees; no stamp later than its commit.
