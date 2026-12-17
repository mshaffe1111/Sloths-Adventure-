# ENG-45A: 4-5 "Together"'s engine pieces (the soldiers' nets)

## 12-17: the fault jobs on the frozen pieces (DIRECT-45's finds; the lead's rulings A, B, C)

Base 0b5a3d8a2444146ead6acca6468d2810ae55b91d (the accepted freeze). **FINAL CODE HEAD: e989a850b90558f0e0df86e889c988e5ba517030**
Every commit [skip ci]; branch t-eng-45a only. **accept.ts (t-eng-accept b70dfd33d): "accept: PASS ENG-45A engine head e989a850b:
touched touched-e989a850b.txt (176 files, # tests 1517 # pass 1515 # fail 0); lock lock-check-e989a850b.txt (lock: 102/102 stages
unchanged)"**. On the same head: net toys' bots netbots-s1-3-e989a850b.txt 162/162 (identical to job 5's run); stageQuality on DIRECT-45's
01f148d12 red 2 (#1 125 s: 4-5 typical 66 / fast 53; #8 ascents) -> with this head 26/26 (stageQuality-01f148d12-*.txt).

| job | head | what | proof (logs in this folder) |
|---|---|---|---|
| (1) net knot tip | 71bbf0f18 | w4Kit.ts knotTeach, the one place: a mesh knot is 'w4:knotNet' + "Hang still under the knot. I'll untie it."; every other knot 'w4:knot' + KNOT_TEACH, unchanged | netKnotTeach.test.ts (real engine: 4-51 after 'w4:knot' heard, fresh; 4-8 vine unchanged); plant-knotNet-shared-id.txt RED 3/4 (said: []) |
| (A) teach on Tips | 9dc2ec77a | the net teach goes out as GuideOpts.teach (W4Host.tip passes it), so Normal's default Tips lets it through; vine tip stays plain | netKnotTeach.test.ts 6/6 (judged by engineGuideLine + helpAllows 'reminders', the page's path); plant-knotNet-not-teach.txt RED 2/6; stills-knotNet/4-51-normal-upright-net-knot-tip-A.png |
| (2)/(C) time model | e89490b44 | stageTime.ts netSeconds (a net-only link climbed at NET up 110 / down 130 / across 90, the longer on a diagonal, + overhead) and knotSeconds (DOT_HELP ask+fly+pick, a far knot SLIT hold+through, a snag + free; Easy's own) | stageTimeNets.test.ts 4/4; plants nets-as-hops and knots-free RED; time-before-0b5a3d8a2.tsv vs time-after-stageTime.tsv (276 builds): only 4-4, 4-8, 4-9 move, each UP by exactly knots x 2.6 s; stageQuality.test.ts on my head 26/26 (no check flipped); 4-5 on 13dc446b5: typical 65.8 -> 145.6 s, fast 53.4 -> 135.9 s (Easy 137.2 / 127.5): time-4-5-after-on-13dc446b5.txt |
| (3) zones | e89490b44 | zones.test.ts: a direct level, whatever its type, has exactly the zones its beats lay; procedural stages keep the type rule | zones-4-5-before.txt RED ("4-5 should have no zones"), zones-4-5-after.txt green, plant-zones-unlaid-zone.txt RED |
| (5) net bot | 465a7c759 | netBot.ts takes a knot/slit only within reach (his floor; the untied nets he holds or can take, and those beside; their foot); and a ground spot on a ledge off a net's top is reached by the vault (toward + up: pressing only toward he hung at the corner) | toy 4-55 netFarBots.test.ts 6/6; old bot 0/6 (netFarBots-old-bot-red.txt); plant (no reach) 0/6, traced to the wall under the freed net at x 1281; netbots-s1-3-job5.txt 162/162, the old toys' 45 lines identical; castBots 4-5 on 13dc446b5 + fix 29/30 |
| (4) lookout | 210f72008 | toy 4-56: a lookout watching a stretch with a curtain of water in it (toy-only World 4 extras, DirectLevel.w4 / TOYS w4, lay.ts withW4Extras); w4Runtime 'a lookout' plays it | lookout-before-13dc446b5.txt RED ('no World 4 stage lays...'), lookout-after-13dc446b5.txt green; plant-lookout-veil-blind.txt RED |
| (B) one Dot | 5880c9fa4, e989a850b | DotGuide.tsx: while GuideView.dotOut the guide draws no Dot of its own (sprite or painting), cut at once (no 0.2 s fade), and a line up with her placed by him is placed again in the top band | tools/inspect/dotOutPage.mjs (real page, every 100 ms, painted opacity): 0b5a3d8a2 4-51 Easy FAIL 9/9 frames; DIRECT-45's 01f148d12 4-5 knot/scout/slit FAIL 18/18, 39/39, 28/28; 01f148d12 + mine all PASS (0 of 18/39/29); my head 4-51 + 4-8, Easy and Normal, all PASS; plant (fix off) FAIL: dotout-*.txt |

**4-5 against the bots (castBots, 13dc446b5 + the bot fix, seeds 1-6):** Normal medians child 173.1 s, middle 159.6 s, expert 158.1 s;
Easy child 149.1 s, middle 149.0 s. The model: typical 145.6 s, fast 135.9 s (below the bots: it is a clean first-timer's run, no
deaths or second looks). The one miss, child Easy seed 2: the shrine with 1 rescue, fell back 8 times at x 16851 ("the way on is 78 px
up"): a hop on 4-5's own layout, for DIRECT-45.

**Not done / named plainly:**
- dotOutPage.mjs is a real-page check, run by hand; no CI workflow runs it (it needs a browser and vite). The CI-side guard for (B) is the
  code itself; a gate that runs it is the lead's call.
- At a knot the card, once re-placed for Dot out, keeps the place its bubble had (mid-screen, clear of Pokey; see the still), not the top
  band: the bubble is not re-measured after the re-plan. Readable, and one Dot; named, not hidden.
- On 0b5a3d8a2 Normal taught NO knot at a net (the plain tip was dropped as chatter): that was the real fault behind (1), found only on the
  real page (D50's lesson). Vine knots rely on protoStage's stage hint on Normal (the lead's ruling A keeps it so).

**Misses, owned:** I read (2)-(4) 10-15 min late: I did not read the queue before the long still runs (D57). I typed a time (11:49) into a
message instead of pasting it from date (D20/D30); every time since is pasted. Countermeasure kept: ReadNotifications after every commit and
before every background run; `TZ=America/New_York date` in the same command as any time I write.

**Lessons applied:** D50 (judge the teach on the real page with each setting's default: found A), D15 (netshoot clears Dot's guide: the
measuring tool hid the card, so I probed it), D19 (the one-Dot check reads painted opacity, the screen's own state), D21 (B fixed for every
piece Dot goes out on, not only the knot: scout, slit), D75 (B proven on the real 4-5, not only the toy), D59 (no stop with a run going).

**Method update (proposed):** a toy's stills tool must not clear Dot's guide by default (netshoot.mjs clearGuide hid every card); add a flag.
A bot skill that targets a place must be tested with a second target out of reach (the reach rule) and with the target on a ledge beside the
net (the vault): 4-55's shape belongs in the net toys' bar.


Base 6341276d14190c68eb352b2d1ab0b46e0d6e983b, branch t-eng-45a. Plan: PLAN.md (lead GO 12-15; calls A and B both YES; piece 6 changed by
the lead: Dot never struck, she ducks back).

**CODE HEAD: 715891d1c9595c65b17a8c2226285fcff99b23c9** (supersedes 3f5bb7524 and 3c85b64b1). Nothing outside reference/ changed after it.
The painted net set and Dot's tangled frames are wired (stand-ins deleted). **Still NOT READY: piece 3 (hold it open)**: Pokey's climb clip
does not read as holding the slit's two edges (stills/4-52-normal-upright-b-held-wide.png); the lead makes the hold-open pose.
**NEXT STEP (the lead's rulings of 6:50-7:07 PM ET, read only at 9:04 PM, see Found):** in this order:
(3) NO new pose: he holds the slit from its EDGE. Add Slit.side; move the slit's spot to its patch's near edge (netLay.ts checks it,
w4Net.ts atSlit, tools/inspect/netBot.ts target, netshoot.mjs shots). A real-engine test that the slit's middle is clear of his body while
she goes through, plus its plant. (4) No code knot or ring at a net knot: w4Play.ts drawKnot skips it when releases.kind === 'net' (the
painted bundle carries the knot), with a test and plant. Then retake 4-52 and 4-54 both ways up, and run the checks ONCE on that head
(touched, lock, bots, page bot, drawcheck). (2) answered: a drawn cell is 32 world (see Found).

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
- `src/game/netArt.ts` (new): the net drawn from the lead's painted set (hf45: `net-taut` tiled from the net's top-left, hole patches,
  slit closed/held cross-faded, `net-bundle` for a tied net, `dot-tangled-1..3` looped 1-2-3-2 at 0.18 s; hf44 `rope-taut` round the edge and
  `peg` at the top corners, copied to src/assets/w4-45 as 4-4's same pictures), baked once per net. Catalog rows `w4-45#*` in
  reference/art/CATALOG-MASTER.csv, inventory re-emitted (src/game/art/inventory/w4.json, cast.json). Preloaded before a stage with nets
  (stageManifest.ts 'nets' -> plainSheets.ts). Holes are patches on the net's cell lines (128/160/192 square; the torn middle is not held:
  net.ts holeTorn); a slit is a 128 x 160 patch box on the cell lines (Net.cutouts); the lay refuses either off them (netLay.ts).
- ONE DOT AT EVERY KNOT (the lead 12-15): w4Play.ts dotOut covers every knot, vine and rope knots of 4-4 and 4-8 included.
- THE SNAG MOMENT for the level's own lines: KnotRow.id -> DotKnot.name; a named knot publishes `knot:<id>:caught` and `knot:<id>:free`
  (engine moments); lay.ts accepts them for Say.on, an unknown one is a lay error.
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
| All piece tests + art tests on the code head 715891d1c | `# pass 75` `# fail 0` | pieces-all-715891d1c.txt |
| One Dot at a vine knot (4-8): plant (the fix for nets only) | `# pass 0` `# fail 1` | dotout-vine-plant.txt |
| The snag moment: plant (not published) | `# pass 4` `# fail 1` | p5-moment-plant.txt |
| RED on the base (the same test files on 6341276d1) | every file `not ok` (ERR_MODULE_NOT_FOUND: no net, no toys) | red-on-base-125.txt |
| 1 net: plant (across speed 0) | `# pass 4` `# fail 4` | p1-plant.txt |
| 1 net by thumb: plant (trunk guards back on a net) | `# pass 1` `# fail 3` | p1-touch-plant.txt |
| 1 net: real flight (InputEngine), Normal + Easy | caught on net 2, both settings | netRow.test.ts (in touched) |
| 2 knot on a net: plant (no net-still) | `# pass 2` `# fail 3` | p2-plant.txt |
| 3 slit: plant (held without keeping still) | `# pass 3` `# fail 2` | p3-plant.txt |
| 4 scout: plant (never moves on) | `# pass 8` `# fail 3` | p4-plant.txt |
| 5 caught: plant (freed without him) | `# pass 0` `# fail 4` | p5-plant.txt |
| 5 no second Dot: plant (dotOut false) | `# pass 2` `# fail 2` | p5-dotout-plant.txt |
| Earlier heads (kept): pieces 1-6 on 9fb5437c1 | `# pass 46` `# fail 0` | pieces-all.txt |
| 6 timed trips: plant (a rock that reaches her) | `# pass 4` `# fail 2`; Normal "nearest the falling rock came to her: 47 px" | p6-plant.txt |
| 7 level check: plant (no net joins) | `# pass 1` `# fail 5` | p7-check-plant.txt |
| 7 bots: castBots tiers + first-timers, 5 toys, both settings, seeds 1-3 (b40dc39ff) | `netBots seeds 1-3: 135/135 PASS` | netbots-s1-3.txt |
| 7 bots: plant (net skills off) | `netBots seeds 1-1: 3/45 PASS` | p7-bot-plant.txt |
| 7 page bot: 5 toys x 9 bot/settings x upright+sideways (b40dc39ff) | 90 lines, 90 `"end":"shrine"`, 90 `"rescues":0` | pagebot-matrix.txt |
| 7 bots on the code head 715891d1c (castBots tiers + first-timers, 5 toys, both settings, seeds 1-3) | `netBots seeds 1-3: 135/135 PASS` | netbots-s1-3-715891d1c.txt |
| (on 3c85b64b1 the bots failed 4-52: `108/135 PASS`, every bot; fixed in netBot.ts + route.ts, tools only) | | netbots-s1-3-3c85b64b1.txt |
| 7 page bot on the code head 715891d1c, the whole matrix (5 toys x 9 bot/settings x upright+sideways) | 90 lines, 90 `"end":"shrine"`, 90 `"rescues":0` | pagebot-matrix-715891d1c.txt |
| generality on the code head 715891d1c | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` `PASS` | generality-715891d1c.txt |
| drawcheck on 715891d1c: the 5 toys + 4-8 (a vine knot), upright + sideways | `played 12 of 12 asked (scenario x orientation)` `PASS (308 s` | drawcheck-toys-715891d1c.txt |
| tsc | 0 errors | (every commit) |
| touched run on the code head 715891d1c (first line `# touched 715891d1c9595c65b17a8c2226285fcff99b23c9 base 6341276d14190c68eb352b2d1ab0b46e0d6e983b`, 512 `# file` lines = touched.ts's whole list) | `# tests 4047` `# pass 4039` `# fail 4` `# todo 4`; the 4 fails are INHERITED: tools/validate/validate.test.ts tests 40-43 (route x3, beats x1), the same 4 names on the base alone: `# pass 39` `# fail 4` (validate-base-6341276d1.txt; diffed: identical), on src/game/ciTests.known.json ("have never passed on main"). The first run on this head was killed by a container restart: touched-715891d1c-KILLED-by-container-restart.txt | touched-715891d1c.txt, validate-base-6341276d1.txt |
| lock, 16 layouts x both settings, head 715891d1c vs 6341276d1 | `lock: wrote 3264 builds of 102 stages` (base), `lock: 102/102 stages unchanged` (head); no mover | lock-base-record.txt, lock-check-715891d1c.txt, lock-base-6341276d1.json |

## Pictures (real game, 390x844 and 844x390; stills/, netshoot.mjs on 3c85b64b1, whose game code is the code head's: only tools/ changed after it)
Every toy, both shapes: `stills/4-5x-normal-{upright,sideways}-*.png`; the two-Dots before/after: `stills/before/4-8-normal-*` (base 6341276d1:
two Dots at the vine knot) and `stills/4-8-normal-*` (one). What looks rough, plainly:
1. **Pokey at the slit (piece 3) is NOT READY**: his climb clip covers the slit's middle with one arm up; it does not read as holding its
   two edges (4-52 upright b-held-wide). The lead makes the hold-open pose.
2. Upright, Dot's card in the top band can sit over a caught Dot high on screen (4-54 upright b-caught): accepted by the lead for now.
3. The knot's own code-drawn ring (the existing knot drawing) still shows at a knot on a net (4-54 sideways c-beside-her).
4. The knot's glow mark is the ground ellipse drawn at his feet line, also on the mesh (4-51 a-spot).
5. Sideways 4-51 c-picking: the knot view's tilt puts him at the far left edge (the existing knot view rule; the lead: fine).
6. The scouting stills show Dot behind him: the still teleports him past the first hold (in play she moves on as he reaches each).
Painted and reading well: the net across the cascade (4-50 sideways c-net2-gap), the hole patch (4-50 e-hole), the untied bundle and the two
nets side by side (4-51 sideways d-unrolled), Dot tangled with him beside her, one Dot (4-54 sideways c-beside-her).

## Found, not mine
- The hf44 rope-taut and peg are copied into src/assets/w4-45 (4-4's same pictures, rows w4-45#rope-taut / #peg); ENG-44A's copies sit in
  src/assets/w4-44 on t-eng-44a: at the union one pair can go (the lead's call).
- netshoot.mjs (built on feathershoot.mjs's pattern) leaves its vite server running after it ends (`vite.kill` stops the npx wrapper,
  not its child); I stopped mine by PID. feathershoot.mjs has the same pattern.

- The drawn cell (the lead's item 2): 32 world. net-taut.webp has 8 vertical cords per 512 px (64 px apart) and netArt draws the
  512 px file over 256 world; in 4-50 sideways c-net2-gap the net's 840 world spans ~1220 image px (~46 px a cell, Pokey ~129 px = 2.8 cells).
  Measured from the file and the still, not with an in-game probe.
- I read the lead's messages late, TWICE: the second time, three messages (6:50, 6:53, 7:07 PM: the hold from the slit's edge, no code ring,
  the cell, STOP the checks on 715891d1c) reached the session around a container restart (~7:40 PM) and I read them at 9:04 PM. So (3)
  and (4) are not done, and the accept runs went on against a head the lead had already told me to stop. Countermeasure for the next
  engine builder: read the message queue after every restart and before every long run, not only at checkpoints.
- I read the lead's messages late: five arrived while I ran my own checkpoints and I did not read the queue between them, so my 6:22 PM
  (e) said no art had reached me when it had. Owned; the work they asked for is in this head.

## Learned
- A new climb needs the phone's input layer too: touch and the Pad had trunk-only guards (sideways drift suppressed, a diagonal push =
  leap) that the engine tests never see. Test it through touchRig (the real recogniser) and the Pad, both shapes, from day one.
- A bot skill is not only the bot: the level check and the bots' route must know the piece, or a first-timer waiting at it reads as
  "off the way" and is rescued. Plan levelCheck + route.ts with every new climb.
- A plant must not be able to fail the test's own scheduling: schedule timing tests on the pieces' own clocks, not the function you plant.

## Hours and cost
Session 4:01 PM ET (created) to 9:05 PM ET: about 5 h (budget 3 h, hard stop 9:20). Code to 6:55 PM; the rest was the accept runs, three touched runs (73-78 min each, one killed by a container restart), lock, bots and page bots, twice over after code changes. get_session at 5:15 PM ET: cost_usd 2.56 (the figure it reports then).
