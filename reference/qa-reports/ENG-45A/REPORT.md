# ENG-45A: 4-5 "Together"'s engine pieces (the soldiers' nets)

Base 6341276d14190c68eb352b2d1ab0b46e0d6e983b, branch t-eng-45a. Plan: PLAN.md (lead GO 12-15; calls A and B both YES; piece 6 changed by
the lead: Dot never struck, she ducks back).

**CODE HEAD: 3f5bb7524318a9a59dbbe078655b9d89a9831560.** Nothing outside reference/ changed after it.
**NEXT STEP:** wire the lead's painted net set (taut tile, border rope, peg, slack bundle, torn holes, slit closed/held) into
`src/game/netArt.ts` (paintNet: replace the code mesh with the tile, keep the bake) and `w4Play.ts drawSlit`, and the character frames the
lead decides (Dot tangled x3 in `drawTangle`, Pokey's hold-open pose, any mesh climb). Then stills, drawcheck on the toys, touched + lock
again on the new head. Until then every piece is NOT READY (code stand-ins).

## What changed (file: what)
- `src/game/net.ts` (new, pure): the climbable net. `holdable`, `netGrab`, `stepOnNet` (up 110 / down 130 / across 90 px/s, never past an
  edge or into a hole), `netBeside` (onto a net hung beside), `stepNetStill`/`stillOnNet` (still = no thumb and no movement), `netVault`,
  `netJoins` (the level check's and the bots' route's edges).
- `src/game/engine.ts`: `updateNet` beside `updateRope` (called in the climb chain; the vine branch is skipped on a net), the engine's own
  copies of the nets (a knot unties one in play), `drawNets` + `w4.drawOverNets` after the back layer, `input.onNet`, `GuideView.dotOut`,
  the W4 host's `nets` and a Pokey speaker for World 4 tips.
- `src/game/types.ts` (`PlayerState.netId/netStill/netTravel`), `src/game/stageGenerator.ts` (`GeneratedStage.nets`).
- `src/game/heroClips.ts:157` climbU: on a net the climb cycle runs on distance climbed any way (across animates).
- Touch and Pad on a net (found in piece 1, phone): `inputEngine.ts` onNet; `touchGestures.ts` (a slide climbs any way, trunk guards
  off on a net; a quick flick up and over still leaps off); `padControl.ts` (a leaning push climbs that way; only the Jump button leaps);
  `TouchController.tsx`, `touchRig.ts` pass onNet.
- `src/game/w4Kit.ts`: DotKnot `releases.kind 'net'`, `mesh`, `snag`, `from`, `timed`; `DOT_HELP_EASY` + `knotTimes`; phases `caught`
  and `back`; `caughtAt`, `besideDot`, `CAUGHT`, `KNOT_BACK`; `stepKnot`/`dotAtKnot` take the setting's times.
- `src/game/w4Net.ts` (new, pure): the slit (`stepSlit`, `SLIT`/`SLIT_EASY`), timed trips (`tripHazard`, `tripBox`), scouting
  (`stepScout`, `scoutAt`).
- `src/game/w4Play.ts`: knot asking also while still on a net; a freed knot unrolls its net; caught (the lead's two lines once:
  `CAUGHT_LINES`); slits; timed trips; scouting; `drawOverNets`; `dotOut()`; stand-in drawings (tangle, slit).
- `src/game/netArt.ts` (new): the net drawn (code stand-in), baked once per net into its own canvas.
- `src/components/dot/DotGuide.tsx` + `src/game/dotGuideView.ts`: `GuideView.dotOut`: while Dot is out on a net piece her card speaks
  from the top band with no second Dot by him (as in her flight stage). Only for knots that free a NET, slits and scouting.
- `src/game/levelCheck.ts` 3c: a net joins the ledges it touches (`netJoins`).
- `src/game/direct/lay.ts` (Beat `nets`, `knots`, `slits`; `layDirect` = `withNets(layRows(...))`), `direct/netLay.ts` (new: rows, checks).
- Toys (DEV only, in no world's list): `direct/netHarness.ts` 4-50, `netKnotHarness.ts` 4-51, `netSlitHarness.ts` 4-52,
  `netTimeHarness.ts` 4-53, `netCaughtHarness.ts` 4-54; registered in `threadFixtureStage.ts`.
- Bots: `tools/inspect/netBot.ts` (new: the four skills); ONE hook line in `tools/inspect/firsttimer.ts` pad() (+ its import);
  `tools/inspect/route.ts` (a net is a `net` move: walk under it, climb, step off); `netBots.ts`, `netToys.ts` (runner, toy list);
  `netshoot.mjs` (stills). The page bot: `trace/pagebot.mjs` (a copy of the lead's DIRECT-39 page bot that starts a toy by `__play`).

## Proof (counts copied from the logs; all logs in this folder)
| Bar item | Counts line | Log |
|---|---|---|
| All piece tests on the head (before the bots) | `# pass 46` `# fail 0` | pieces-all.txt |
| RED on the base (the same test files on 6341276d1) | every file `not ok` (ERR_MODULE_NOT_FOUND: no net, no toys) | red-on-base-125.txt |
| 1 net: plant (across speed 0) | `# pass 4` `# fail 4` | p1-plant.txt |
| 1 net by thumb: plant (trunk guards back on a net) | `# pass 1` `# fail 3` | p1-touch-plant.txt |
| 1 net: real flight (InputEngine), Normal + Easy | caught on net 2, both settings | netRow.test.ts (in touched) |
| 2 knot on a net: plant (no net-still) | `# pass 2` `# fail 3` | p2-plant.txt |
| 3 slit: plant (held without keeping still) | `# pass 3` `# fail 2` | p3-plant.txt |
| 4 scout: plant (never moves on) | `# pass 8` `# fail 3` | p4-plant.txt |
| 5 caught: plant (freed without him) | `# pass 0` `# fail 4` | p5-plant.txt |
| 5 no second Dot: plant (dotOut false) | `# pass 2` `# fail 2` | p5-dotout-plant.txt |
| 6 timed trips: plant (a rock that reaches her) | `# pass 4` `# fail 2`; Normal "nearest the falling rock came to her: 47 px" | p6-plant.txt |
| 7 level check: plant (no net joins) | `# pass 1` `# fail 5` | p7-check-plant.txt |
| 7 bots: castBots tiers + first-timers, 5 toys, both settings, seeds 1-3 (b40dc39ff) | `netBots seeds 1-3: 135/135 PASS` | netbots-s1-3.txt |
| 7 bots: plant (net skills off) | `netBots seeds 1-1: 3/45 PASS` | p7-bot-plant.txt |
| 7 page bot: 5 toys x 9 bot/settings x upright+sideways (b40dc39ff) | 90 lines, 90 `"end":"shrine"`, 90 `"rescues":0` | pagebot-matrix.txt |
| 7 bots again on the code head 3f5bb7524 (castBots tiers + first-timers, seeds 1-3) | `netBots seeds 1-3: 135/135 PASS` | netbots-s1-3-3f5bb7524.txt |
| 7 page bot again on the code head 3f5bb7524, the whole matrix | 90 lines, 90 `"end":"shrine"`, 90 `"rescues":0` | pagebot-matrix-3f5bb7524.txt |
| generality on the code head | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` | generality-3f5bb7524.txt |
| drawcheck, the 5 toys, upright + sideways (3f5bb7524) | `played 10 of 10 asked` `PASS (336 s ...)` | drawcheck-toys.txt |
| tsc | 0 errors | (every commit) |
| touched run on the code head (first line `# touched 3f5bb7524318a9a59dbbe078655b9d89a9831560 base 6341276d14190c68eb352b2d1ab0b46e0d6e983b`, 508 `# file` lines = touched.ts's whole list) | `# tests 4033` `# pass 4025` `# fail 4` `# todo 4`; the 4 fails are INHERITED: tools/validate/validate.test.ts tests 40-43 (route x3, beats x1), the same 4 names on the base alone: `# pass 39` `# fail 4` (validate-base-6341276d1.txt), listed in src/game/ciTests.known.json ("have never passed on main"); on the head alone the same `# pass 39` `# fail 4` | touched-3f5bb7524.txt, validate-base-6341276d1.txt |
| lock, 16 layouts x both settings, head 3f5bb7524 vs 6341276d1 | `lock: wrote 3264 builds of 102 stages` (base), `lock: 102/102 stages unchanged` (head); no mover | lock-base-record.txt, lock-check-3f5bb7524.txt, lock-base-6341276d1.json |

## Pictures (real game, 390x844 and 844x390; stills/, from netshoot.mjs on 3f5bb7524)
Every toy, both shapes: `stills/4-5x-normal-{upright,sideways}-*.png`. What looks rough, plainly:
1. **The net is a code stand-in** (a flat square grid of hemp lines and knot dots, an edge rope): NOT READY. Reads as a net, nothing more.
2. **Pokey on the mesh uses his trunk-climb clip** (one arm up, side view, gripping nothing you can see): 4-50 b-net1-mid, c-net2-gap.
   The lead's call on a mesh climb. His hold-open pose at the slit is missing (4-52 b-held-wide: he just hangs there): NOT READY.
3. **The slit** is a code-drawn dark tear; **Dot tangled** is her fly frame with code strands; Dot startled/back and scouting use her
   fly frame: all NOT READY.
4. Upright, her card sits in the top band (the dotOut placement) and can cover a caught Dot high on screen: 4-54 upright b-caught.
5. The knot's glow mark is the ground ellipse drawn at his feet line, also on the mesh (4-51 a-spot).
6. Sideways 4-51 c-picking: the knot view's tilt puts him at the far left edge (the existing knot view rule).
7. The scouting stills show Dot behind him: the still teleports him past the first hold (in play she moves on as he reaches each).

## Found, not mine
- The same TWO DOTS on vine/rope knots (4-4, 4-8): the knot's Dot at the knot and the guide's speaking Dot by him while the knot's line
  is up. Fixed here for net pieces only (GuideView.dotOut); extending it to every knot is one condition in w4Play.dotOut: the lead's call.
- KNOT_TEACH ("Stand still on the glowing spot beside it") shows on a net, where he hangs: words are the lead's.
- No cue line when Dot is caught before he reaches her (the lead's two lines play as he arrives): words are the lead's.
- netshoot.mjs (built on feathershoot.mjs's pattern) leaves its vite server running after it ends (`vite.kill` stops the npx wrapper,
  not its child); I stopped mine by PID. feathershoot.mjs has the same pattern.

## Learned
- A new climb needs the phone's input layer too: touch and the Pad had trunk-only guards (sideways drift suppressed, a diagonal push =
  leap) that the engine tests never see. Test it through touchRig (the real recogniser) and the Pad, both shapes, from day one.
- A bot skill is not only the bot: the level check and the bots' route must know the piece, or a first-timer waiting at it reads as
  "off the way" and is rescued. Plan levelCheck + route.ts with every new climb.
- A plant must not be able to fail the test's own scheduling: schedule timing tests on the pieces' own clocks, not the function you plant.

## Hours and cost
Session 4:01 PM ET (created) to 6:21 PM ET: about 2 h 20 min, of which about 1 h 15 min was the touched run (73 min) and the lock (two 12-13 min runs) in the background. get_session at 5:15 PM ET: cost_usd 2.56 (the figure it reports).
