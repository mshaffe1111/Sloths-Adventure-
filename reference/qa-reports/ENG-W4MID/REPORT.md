# ENG-W4MID: Pokey's middle, read one way everywhere (REPORT)

**STATE (6:51 PM ET): done; every bar item run.** Base ef5b7fc68 (t-eng-waithelp), branch t-eng-w4mid, code head 2ea813937.
The lead's rulings:
- the chase framing: A, it goes to the next job (6:08 PM);
- Dot beside him on a spot: done (6:08 PM).

**NEXT STEP (the lead):**
1. Lift the code commits c99eea14f, 1e4f9913e, e859f49c9, 9f344ea5f, 5c55e23ba and 2ea813937. Files: `src/game` w4Kit, w4Net, w4Play, engine, heroPoint, dotGuidePerch, dotGuideView, netTimeRow.test and six new test files; `src/components` DotGuide.tsx and hud/seeThrough.ts.
2. Brief the next engine job (its list is below).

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
  - The mist's settle glow gained a rim at its spot's ends: a brighter band in the glow's own gradient fill (`drawSettleGlow`, now exported for its test). It is a fill, not a stroke, because mistLook's software canvas draws fills only.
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
| :7777 | camera chase/tip `mid` | view | +22. **KEPT as on base** (the chase camera, below) |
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

## Dot beside him on a spot (the lead, 6:08 PM)
Once he is ON a knot's spot (ground or net) or a frond's spot, Dot keeps beside him at his shoulders, never over his body.
- `w4Kit.ts` `DOT_BESIDE` {side 72, up 58} and `dotBeside`.
  - 72 px clears his drawn body, about 31 px from his middle, plus her flying frame's half, 40 px at her scale.
  - 58 px up is his shoulders; he is drawn about 89 tall.
- `dotAtKnot(.., him)` and `w4Play.ts` `frondDotAt`: she eases over from her wait above the mark, over the knot's ask time / 0.6 s.
- W4Play remembers where he stands on a knot's spot while he asks (`knotHim`, kept through her trip) and on a frond's spot (`frondHim`).
- **Which side:**
  - At a knot she keeps on his side AWAY from the knot. On her first try (the knot's side), netTimeRow failed: 4-5's timed knot drops its rocks between him and the knot, and she sat in their lane; a falling rock came within 35 px of her, and within 28 once her hazard box followed her.
  - On the far side, the falling rock stays 172 px from her on both settings.
  - At a frond she keeps on the side it unrolls.
- **Her trip's hazard box** (`w4Net.ts` `tripBox`/`tripHazard`) now starts where she really sets off. This is the one play change, and only on 4-5's timed knot: castBots 4-5 is identical to base (below).
- **The knot's own sideways view** (`look()` leftX) keeps her in it too, now that she can be on his left.
- `netTimeRow.test.ts` reads her drawn place: it passes the engine's `knotHim`/`knotCue` to `tripHazard`/`dotAtKnot`, which it did not do before.

## Proof (CHECKED by ENG-W4MID; logs on this branch, `logs/`)
| Bar | Counts line | Log |
|---|---|---|
| (a) toys RED on ef5b7fc68 | w4MidMark + heroMidRead + w4MidMist `# pass 1 # fail 9`. The 1 is the tangle guard, as meant; the mist file is RED by its missing export. perchMid `# pass 0 # fail 4` | red-base-ef5b7fc68.txt, red-perch-base-ef5b7fc68.txt |
| (a) Dot-beside toys RED on ef5b7fc68 | dotBesideKnot 4 by behaviour, plus dotBesideFrond by its missing export: `# pass 0 # fail 5` | red-dotbeside-base-ef5b7fc68.txt |
| (a) toys GREEN on head | all `ok` in the whole-files run below: w4MidMark, heroMidRead, w4MidMist, perchMid, dotBesideKnot, dotBesideFrond | touched-tests-head-2ea813937.txt |
| (b) stills, 2x, Normal, upright 412x915 and sideways 915x412, base and head | Side by side: `stills/cmp-<shot>-<shape>.jpg`; singles `<shot>-<base\|head>-normal-<shape>.jpg`; each shot's numbers `trace-*.json`. Each still has a magenta tick at the engine's own x (it runs through his middle) and a caption: his x, the place's ends, COUNTS / does NOT count. W4 places: 4-3 first frond on (1040) and off (956, the child's 24 px short), 4-5 first knot on (2680) and off (2634: base's rim reached 2630), 4-5 slit on, 4-9 first ground knot on (7384) and off (7434), 4-9 first mist band off (60 px short). Dot beside him: 4-3 standing (700, with the level's own fern line), on 4-3's vine (1124), at a wait place (the frond-on shots) | stills/ |
| (c) castBots 4-5 (her trip's hazard box), seeds 1-40, both settings | **identical line for line** base ef5b7fc68 vs head 5c55e23ba, and equal to ENG-WAITHELP's own ef5b7fc68 run. Every tier PASS 40/40 (2ea813937 changes only the knot view's camera, which castBots does not run) | castBots-4-5-s1-40-{base-ef5b7fc68,head-5c55e23ba}.txt |
| (c) castBots 2-9 (the drum), seeds 1-40, both settings | Same in substance on base and head: every count is equal, and so are the seeds that failed. The only differences are the order the seeds are listed in (par 2 vs 1) and the order of the hit causes. **Inherited:** the kid PASS 23/40 Normal and 24/40 Easy (shrine rescued at turtles), on the same seeds on base | castBots-2-9-s1-40-{base-ef5b7fc68,head-1e4f9913e}.txt |
| (c) castBots 2-2 (the breath watch), seeds 1-40, both settings | Every tier PASS 40/40 on both. Easy, and kid/adult Normal: identical. Normal moved: child median 369.7 → 365.6 s (lives lost 107 → 102), middle 208.9 → 208.5 s (73 → 70), expert 180.2 s both (38 → 41). **Tied out per seed:** every changed seed lost at least one life, and every seed with no respawn is identical (child 5/5, middle 5/5, expert 19/19). The breath watch re-aims the rows at each respawn (engine.ts respawnAtCheckpoint), now from his real middle: most moves are ±0.1 s (22 px at 285 px/s); a few seeds go either way after a re-aimed row (child 15: −42 s, child 28: +32 s, expert 11: +14 s) | castBots-2-2-s1-40-*.txt, castBots-2-2-normal-perseed-*.jsonl, tieout-2-2-normal.txt |
| (d) the lock vs ef5b7fc68 | `lock: 102/102 stages unchanged`, EXIT 0 (3264 builds; head 1e4f9913e. Every later commit changes only drawing, Dot's place, her trip's hazard box at run time and the knot view, and puts :7777 back as base: no level data moves). The "gen2 gained verdicts" line is the known one | lockall-out-base-ef5b7fc68.txt, lockall-check-head-1e4f9913e-vs-base-ef5b7fc68.txt |
| (d) tests whole | 98 files: every test importing a file I changed (w4Play, w4Kit, w4Net, engine, heroPoint, dotGuidePerch, dotGuideView, DotGuide, seeThrough), plus waitHelp*, slitCue*, netKnotTeach, fix43, mistLook, chaseCamera, ciTests and the six new ones. `# tests 684 # pass 684 # fail 0`, EXIT 0, on 2ea813937. On the way, 1e4f9913e went 657/659 (the mist stroke, the chase) and 9f344ea5f 663/664 (netTimeRow): each red is named above, each is fixed, none is loosened. Not run: the files that reach engine.ts only through realPlay (the release's full set) | touched-tests-head-2ea813937.txt (and -e859f49c9, -9f344ea5f, -1e4f9913e) |
| (d) tsc; generality | tsc `EXIT 0`; generalitycheck `PASS` (26 literals, 26 known), on 2ea813937 | tsc-head-2ea813937.txt, generality-head-2ea813937.txt |
| drawcheck 4-3, 4-5, 4-9 alone, both shapes (the marks draw) | `✓` for all six, `played 6 of 6 asked`, `PASS (188 s)`, EXIT 0, on e859f49c9. Not re-run for 9f344ea5f..2ea813937: those move where Dot is drawn and the knot view, and make no new draw calls | drawcheck-4-3-4-5-4-9-head-e859f49c9.txt |

## The chase camera (the lead ruled A, 6:08 PM: the next job)
`engine.ts:7777` (1-8's chase and tip view) is kept as on base: `mid = p.x + p.width / 2`, with a comment, and named in heroMidRead's known list.
- With it read as his middle, chaseCamera.test.ts fails with "Normal 412x915: seen only 0.93 s before it reached him" (the test holds ≥1 s).
- `CHASE_VIEW.backMin` 0.1 means "his middle 44 px from the edge behind him" (upright). The misread put his real middle about 22 px in, and that bought the 1 s.

Choose one:
- **A:** leave it for the next job.
- **B:** read his middle and set backMin to 0.05. That is today's framing said honestly: his body's back edge about 3 px off-screen upright (computed, not checked).
- **C:** read his middle and accept 0.93 s on upright Normal (Matt's 1 s rule).

Recommended: A.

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
- `engine.ts:7777` the chase lead, if the lead rules A.

## Found, not mine
- No stage draws water zones today (`proto.water`). Checked with RealPlay on every stage 1-1..9-x, layout 1. So the water-over-him reader (:7599) has no stage to show, and there is no still of it.
- Off-screen thing marks (:8389): the mark's place does not depend on him. Only whether it shows at the very ends of its span moves, by 22 px. A still cannot show that, so there is none.
- Stills that are NOT evidence, named rather than hidden:
  - `chase18`: a rolling nut knocked him back, so the drawn sloth is about 150 px from the pinned x.
  - `slide74`: the slide had not started where he stood, so no overlay is drawn in either.
  - `meeca5M`: the stage's title card was up, so no thought box.
  - The water sign's rattle has no still.

## Polish check (looked at, at 2x, both shapes)
- **Rims:**
  - On head every wait place's rim sits on the place's ends.
  - 4-9's 88 px knot spot shows the narrower ring plainly.
  - The slit's ring (±20 px; ±34 Easy) is small but clear round his feet.
  - The tangle is unchanged.
- **Mist:** the new rim band is faint in the fog, about as quiet as the old glow. It reads as part of the glow, not a hard line (mistLook's "no straight edge" check holds).
- **Artifacts of my own shots:**
  - In the "on" shots a knot or slit is held just short of done, so the view can settle. So a "Not there!" card from the off shot can stay up; in play it comes down as Dot sets off.
  - Dot's card on 4-9 moved from top to bottom: the page placing it against his now-correct box. It is clear of him in both.
- **Dot beside him:**
  - Standing and on the vine, she perches about 25 px further out than on base (her perch now keeps off his real box).
  - She is clear of him in both, never over him.
- **On a spot** (`cmp-frond43on-*`, `cmp-knot49on-*`, `cmp-knot45on-*`): on base she hovers over his face; on head she is at his shoulder, clear of his body, in both shapes.
  - At 4-9 her beak comes near his cheek without covering it.
  - At 4-9 she hangs partly over the cliff wall, drawn in front of it.
  - At 4-5, held sideways, she is on his left, on screen (the knot view's leftX now keeps her in).

## Learned
- Check a brief's premise against the drawing before fixing a reader: the sprite's anchor (heroSprite.ts translate + the frame's ax) is the truth for "where is he".
- A rim, a glow and a reader are three numbers for one place. Draw the rim from the reader's own ends, never from a padded copy.
- Where Dot is drawn is also where her timed trip's hazard box starts (w4Net.ts tripBox). Move one and move the other, then run netTimeRow: it is the test that catches a rock lane next to her.

## Hours and cost
5:05 PM to 6:51 PM ET, about 1.8 h of the 2 h budget (get_session: created 5:05 PM ET; it reports no cost figure).
