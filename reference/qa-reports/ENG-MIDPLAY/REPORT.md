# ENG-MIDPLAY: the readers of Pokey's middle that decide play (REPORT)

**STATE (draft, 7:22 PM ET): items 1-6 coded and pushed; bar (a) running; one finding sent to the lead (8-2 child Normal).**
Base 2b2428a60 (t-eng-w4mid; code 2ea813937), branch t-eng-midplay, code head decb7bceb.

**NEXT STEP:** (filled in at the end)

## What changed (file:line on decb7bceb)
| Item | Where | Was | Now |
|---|---|---|---|
| 1 kick reach | `engine.ts:5074` somethingToKick | `cx = p.x + p.width / 2` (22 px ahead) | `heroMid(p)`; `cy = heroFeet(p) - p.height / 2` (the same point as before) |
| 2 heart-fall gap | `engine.ts:10305` heartFall | `cx = p.x + p.width / 2` | `heroMid(p)` |
| 3 tip band | `engine.ts:3762` | `feet = p.y + p.height` (48 px low) | `heroFeet(p)`; `protoStage.ts:95` StageHint.band's comment said "y + height" |
| 4 Dot's readers | `dotBehind.ts:18-19` thingBehind; `dotGuideWatch.ts:95` inDanger | `px` as his left edge / `px + pw / 2` | his back edge, `viewLeft` going right and `viewRight` going left; `viewMid` |
| 5 chase camera | `engine.ts:7784`, `:7790` | aim from `p.x + p.width / 2` | aim from `heroMid(p)`, plus `p.vx / RUN.follow` over the chase span |
| 6 "Not there!" cards | `w4Kit.ts` WAIT_OFF_LINE, WaitCue.down; `w4Play.ts` stepWait(.., on), slitDown | down when the piece is done | down the frame he is on the place |

Item 4 note: thingBehind's comment says "his body BEHIND_PX beyond it", and the brief named the left-travel line. Read through the view
helpers both lines change: going left he was judged past a thing 22 px late, going right 22 px EARLY (px is his middle, not his left
edge). Both now use his body's back edge. These are Dot's lines, but the bots read them too: firsttimer.ts keeps the page's tip queue
(GuideQueue, inDanger) to know when a tip is on screen, so items 4 and 6 can move bot runs (castBots below).

Item 5: how the framing meets all three of the lead's conditions (no option chosen past the brief: no backMin change, no loosened test).
- At a full run the eased camera trails its aim by what RUN.follow's ease trails a moving aim: 34 px at 285 px/s, upright. That trail
  is why the misread's 22 px mattered: read honestly, the view at a run showed 22 px less ahead, 0.93 s.
- Over the chase span the aim now LEADS by that trail (`p.vx / RUN.follow`), exactly as the widened swing's aim already does (`engine.ts:7897`).
  At a run his middle settles at the aim, held no nearer the edge behind than keepHeroX's HERO_KEEP 44 px (his whole body in).
- Measured (chaseCamera.test.ts, unchanged 1 s check, plus a new guard that his drawn body stays inside the view every frame of the run):

| Screen | base 2b2428a60: seen, his body in | head: seen, his body in |
|---|---|---|
| (filled from logs/chase-*.txt) | | |

## Proof (CHECKED by ENG-MIDPLAY; logs on this branch, `reference/qa-reports/ENG-MIDPLAY/logs/`)
(filled at the end)

## Found, not mine
- Upright, a net knot's own view (4-5's first knot, on its spot) puts him 44 px from the left edge and Dot beside him half off the
  screen (camera x 2636 on base and head alike; stills knot45-on-*-upright).

## Learned

## Hours and cost
