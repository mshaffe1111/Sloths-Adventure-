# ENG-W4MID: Pokey's middle, read one way everywhere (REPORT)

**STATE (TIME_STATE ET): STATE_LINE** Base ef5b7fc68 (t-eng-waithelp), branch t-eng-w4mid, code head 1e4f9913e.
**NEXT STEP:** NEXT_LINE

## The finding that turned the job
The brief's premise did not hold. The engine's player x IS Pokey's middle and y his feet (CHECKED, code and stills):
- `heroSprite.ts:344` draws him at `translate(p.x, p.y)`:
  - his shadow is centred on that point (:349) and his facing flips about it (:353);
  - each frame is placed at its FEET ANCHOR (`heroStandardData.ts:1` ax/ay; :460).
- Idle: his body runs about p.x-25..p.x+31, and his torso's middle is p.x+3.6.
- `engine.ts:3296` tests a ledge by "the player's CENTRE"; landing sets `p.y = plat.y`.
- Every still below has a magenta tick at the engine's own x: it runs through his middle.

So every World 4 reader was right (the list is in checkpoint 1, kept below). What was wrong:
1. Each wait place's MARK was drawn wider than the place: its rim reached 10 px past each end and its glow 16. The child's 4-3 frond wait at 4676 (spot 4700..4820) drew him over the rim, off the place.
2. The readers elsewhere that took `x + width / 2` as his middle, 22 px ahead of him: engine.ts and the page's GuideView box (whose own comment said "x is his left edge").

## What changed (the lead's rulings 5:10, 5:16, 5:18 PM)
- **The marks tell the truth** (rule B). `w4Kit.ts` `SPOT_MARK` / `spotGlow`; `w4Play.ts` `drawSpotMark(.., rim, .., glow = spotGlow(rim))`.
  - The rim is drawn at the place's own ends for the knot over the ground, the knot on a net, the frond, and the slit (Easy's `wider` included).
  - The glow is the same size as before.
  - The mist's settle glow gained a faint rim at its spot's ends (`drawSettleGlow`, now exported for its test).
  - The tangle is as it was (rim 28, glow 34): its place, a 72 px circle, is bigger than its mark.
  - No place changed size, so play is untouched (castBots below).
- **One helper:** `src/game/heroPoint.ts`.
  - `heroMid`/`heroFeet`/`heroLeft`/`heroRight` read the engine's player.
  - `viewMid`/`viewLeft`/`viewRight` read the page's GuideView / AheadProbe box.
- **engine.ts, routed through it:**

| Line | Reader | What it does | Was |
|---|---|---|---|
| :751 | drum doubling | sound | +22 |
| :1775 | heroScreenPoint | the HUD's pickup flight | +22 |
| :2158 | breath arrivals | the breath watch: decides play | +22 |
| :7286 | breath aim | the breath watch: decides play | +22 |
| :7548 | water sign rattle | draw | x +22, feet as y+48 |
| :7599/:7604 | water over him | draw | his box x-40..x+84 |
| :7777 | camera chase/tip `mid` | view | +22 |
| :8389 | off-screen thing marks | draw | +22 |
| :9712 | slide overlay | draw | +22 |
| :9835/:9837 | Meeca's thought-box keep-out | draw | x-10..x+54 |

- **The page, through the view helpers (draw only):**
  - `dotGuidePerch.ts`, all 12 (findTarget :102, choosePerch :260, pokeyRect :481, landingRects :603/:609/:614, aheadZone :671/:672, actionRects :732/:741/:750/:765);
  - `DotGuide.tsx:1295`;
  - `seeThrough.ts:42` (the HUD's fade-under-him box: the same misread, draw only; added and named at checkpoint 2).
  - `dotGuideView.ts:82` GuideView.px is now documented as his MIDDLE.
- **Toys** (no new export except the mist's, so they load on the base):
  - `w4MidMark.test.ts`: per place, his middle anywhere inside the drawn rim counts and 1 px outside does not; the tangle is a guard.
  - `w4MidMist.test.ts`.
  - `heroMidRead.test.ts`:
    - the HUD point and 2-2's breath aim on the real engine;
    - a source check that no engine.ts reader adds half his width or his height, but the next job's three, by name.
  - `perchMid.test.ts`: pokeyRect, aheadZone, landingRects, needsUnder.

## Proof (CHECKED by ENG-W4MID; logs on this branch, `logs/`)
| Bar | Counts line | Log |
|---|---|---|
| (a) toys RED on ef5b7fc68 | w4MidMark + heroMidRead + w4MidMist `# pass 1 # fail 9`. The 1 is the tangle guard, as meant; the mist file is RED by its missing export. perchMid `# pass 0 # fail 4` | red-base-ef5b7fc68.txt, red-perch-base-ef5b7fc68.txt |
| (a) toys GREEN on head | TOYS_HEAD | TESTS_LOG |
| (b) stills | STILLS_LINE | stills/ |
| (c) castBots 2-2 (breath) and 2-9 (drum), seeds 1-40, both settings | CAST_LINE | castBots-*.txt |
| (d) the lock vs ef5b7fc68 | LOCK_LINE | lockall-*.txt |
| (d) tests whole | TESTS_LINE | TESTS_LOG |
| (d) tsc; generality | tsc `EXIT 0`; generalitycheck `PASS` (26 literals, 26 known) | tsc-head-1e4f9913e.txt, generality-head-1e4f9913e.txt |
| drawcheck (the marks draw) | DRAW_LINE | DRAW_LOG |

## The next engine job (the lead's ruling 5:16 / 5:18 PM: not in this one)
These read him 22 px (or 48 px) off and DECIDE play. Fixing them moves bots on about 40 stages, and 1-1's committed tier calibration (`reference/qa-reports/R-165.59/calibration-main.jsonl`, the tierBots gate) must be re-run with them.
- `engine.ts:5070` somethingToKick:
  - `cx = p.x + p.width / 2`: the kick reach (KICK_NEAR_PX 260);
  - whether a sideways flick kicks, at the reach's edge;
  - on every stage with an animal, a cage or a boss.
- `engine.ts:10296` heartFall:
  - `cx = p.x + p.width / 2`: which gap he fell at (±160);
  - stages 1-1 1-2 1-5 1-6 3-1 8-2 8-3 8-5 8-6 8-9.
- `engine.ts:3759` tip band:
  - `feet = p.y + p.height`: a 48 px misread;
  - the band is built from floor tops (`gen2/pipeline.ts:4934 tipBand`) and the level check's `tipReach` walks his feet as y, so the engine and the check disagree;
  - 38 stages carry bands: 1-1..1-9, 2-1..2-7, 2-9, 3-1, 3-7, 4-1, 4-2, 4-6, 5-9, 6-2, 6-4, 6-5, 6-6, 6-9, 7-1, 7-3, 7-5, 7-7, 7-9, 8-1, 8-2, 8-6, 8-8, 8-9 (logs/survey-stages-base-ef5b7fc68.txt).
- `dotBehind.ts:17`: `v.px + v.pw < x - BEHIND_PX`, travelling left; it gates lines as "behind".
- `dotGuideWatch.ts:93`: `cx = v.px + v.pw / 2`; it decides lines.

## Found, not mine
- No stage draws water zones today (`proto.water`). Checked with RealPlay on every stage 1-1..9-x, layout 1. So the water-over-him reader (:7599) has no stage to show, and there is no still of it.
- Off-screen thing marks (:8389): the mark's place does not depend on him. Only whether it shows at the very ends of its span moves, by 22 px. A still cannot show that, so there is none.

## Polish check
POLISH

## Learned
- Check a brief's premise against the drawing before fixing a reader: the sprite's anchor (heroSprite.ts translate + the frame's ax) is the truth for "where is he".
- A rim, a glow and a reader are three numbers for one place. Draw the rim from the reader's own ends, never from a padded copy.

## Hours and cost
HOURS
