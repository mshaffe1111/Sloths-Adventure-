# DIRECT-45: 4-5 "Together", the whole level as data

**WHERE IT STANDS (12:13 PM ET):** 4-5 is laid, plays to the shrine on every tier both settings (358/360 castBots, 3/3 real-page plays),
every teach line shows, lock: ONLY 4-5 moved, drawcheck and paintcheck PASS. NOT DONE until the lead rules on the open items below; the
netBot fix every bot count leans on is LOCAL and UNCOMMITTED (tools/inspect/netBot.ts, ruling 1). **NEXT STEP:** the lead's rulings 1-7;
then merge ENG-45A's net-knot tip head, re-run directLevel45 + w4Runtime + castBots once, and the stills of the first knot.

DATA HEAD c694be25d (no src change after it; later commits are logs, stills, the trace and this page). Base
0b5a3d8a2444146ead6acca6468d2810ae55b91d (ENG-45A's accepted head), branch t-direct-45. Plan: PLAN.md (the lead's GO 10:57 AM ET Thu 12-17,
answers A-D). Brief read from 10:51 AM ET.

## What changed (file: what)
- `src/game/direct/level45.ts` (new): the level. Eleven beats in the design's order: the start (the nets' teach), the first net over solid
  ground (up a rock 480 tall), the first knot on a net (N2 -> N3's bundle -> L2), two nets across the cascade (holes under the way), she
  scouts (N6, three holes, five holds), hold it open (the slit a tear inside N7, its far knot freeing N8), timed trips (two steps down; a
  rock across her way to K3, a gust lane over her way to K4, its chime on L6), the rest (flag, heart, panel 'together.rest'), the tangle
  once (K5 snag 'tangle' in the old netting N14; Normal a hole on his way up to her, Easy none), the last net (three knots, sends and
  climbs taking turns: M0 -> B1 -> M1 -> B2 -> M2 -> B3 -> the top), the exit. Easy: the engine's Easy, the tangle one turn shorter, the
  gust gentler (force 80 / active 1.6 vs 120 / 2.2), a heart by every flag.
- `src/game/direct/registry.ts`: one line (LEVEL_45).
- `src/game/dotLinesData.ts`: four rows `say.4-5.net`, `say.4-5.scout`, `say.4-5.slit`, `say.4-5.rocks` (the lead's words, verbatim).
- `src/game/storyStage.ts`: the TOGETHER chapter (World 4 day scene, no plate, P happy, Dot perched close) and `'together.rest'`.
- `src/game/stagePlan.ts`: World 4 row 5 `S('ascent', 'Together', 'Rope nets across the falls. Climb them together.')` (the lead's A).
- `src/game/pokeyJournal.ts` '4-5': the lead's words. `src/game/journalMet.ts`: capuchin no longer met in 4-5 (no capuchin in the level).
  `src/game/stageSheets.ts` '4-5': 'foe:eagle' dropped (no eagle in the level), 'props2' kept.
- `src/game/directLevel45.test.ts` (new, 10 tests): the registry, the words verbatim, the design's order, every knot the only way on,
  every knot in one screen with its spot, the timed trips really timed, Easy never harder, the level check and flags, the ledge rules.
- Tests that pinned the OLD 4-5, re-found by property: `stageQuality.test.ts` (the fork population: 4-5's 0.10.7 row in ROWS_0107, checked
  against bdd0b7720; the population found among every stage, throwing on a missing id); `badges.test.ts` (the capuchins' stage from
  ROAD_STAGES); `w4Runtime.test.ts` (the lookout's stage searched through RealPlay: NONE exists now, so it throws by design: the lead's
  ruling asked); `storyNoTwice.test.ts` (its panel list holds 'together.rest', as 4-4's precedent).

## Rulings asked of the lead (open at this writing)
1. **netBot.ts fault (bot tool):** netBot.ts:52-64 takes every tied knot ahead as a task, however far: on 4-5 every tier walks into the rock
   under N1 (0/40 every tier, castbots-2.txt). Tested locally with `Math.abs(x - p.x) <= 500`; NOT committed. Every castBots line below
   marked LOCALBOTFIX ran with it.
2. **stageTime.ts / climbTime.ts know no nets:** stageQuality #42 (typical >= 125 s: 4-5 63 s) and #49 (ascents >= 2:10), climbTime.test
   'every played climb of W3/W4 over 100 s' (4-5 63.2 s). The bots are the real clock (158 s).
3. **zones.test #113:** an 'ascent' must have no zones; 4-5 lays one gust lane. Recommend: judge a direct level by its own data.
4. **w4Runtime lookout test:** no stage lays a lookout capuchin now.
5. **w4Runtime #83 / the net-knot tip:** the kit's knot tip says "vine" on a net ("Tied too high for you!" on the stills); ENG-45A's fix
   awaited (the lead's C), merged before the final checks.
7. **Old 4-5 words still shown (not mine):** the wayside row 'way.4-5' ("The mist got in the notes...") shows on the page at x 669 and
   again (trace SAID lines); stageClue.ts '4-5' ("A Shadow Overhead...") is on the end card (Meeca's trail).
6. **Engine corner (net.ts / engine.ts updateNet):** grabbed exactly at a net's top corner beside its ledge, the vault waits for
   netTravel > 4 that a press into the corner never gives (castBots: middle N 30, child N 28, after a leap back off the top's lip).

## Proof (counts copied from the logs; all in logs/ unless named)
| Bar item | Counts line | Log |
|---|---|---|
| tsc | 0 errors (every commit) | |
| first full unit suite, started on 1c8c770c7 right after the lay (the suite reads each file as it starts it, so later files ran later heads) | at 3,075 results, still running: `not ok` 430 badges naturalist (FIXED 3831e2383: badges green, named45-repin.txt), 778 climbTime 'every played climb over 100 s' ('4-5 as played: 63.2 s', ruling 2), 1293 easyMode 'a heart at every flag' (FIXED 867f93fff, easy-heart.txt 14/14), 2923 R-165.312 (a `# TODO`, not mine) | suite-first.txt |
| the files naming 4-5, first run | `# tests 127` `# pass 119` `# fail 7` (badges 22, stageQuality 42/49/52, w4Runtime 77/83, zones 113) | named45-first.txt |
| the same after the re-finds | `# pass 64` `# fail 4` (stageQuality 42/49 ruling 2; w4Runtime lookout ruling 4; w4Runtime 83 ruling 5) | named45-repin.txt |
| rollGuard, groundwork, thread, storyNoTwice | `# tests 64` `# pass 63` `# fail 1` (storyNoTwice panel list), then storyNoTwice `# pass 5` `# fail 0` | named-brief.txt, storyNoTwice-2.txt |
| w4Runtime | see named45-repin (83 and lookout open) | |
| coveragecheck | `coveragecheck: PASS` | coveragecheck.txt |
| knowncheck | `PASS` | knowncheck.txt |
| registrycheck --stage 4-5 | `registrycheck 4-5: a hand-made level, its sheets registered (its preload row covers both settings' builds)` | registrycheck.txt |
| layDirect's checks both settings (netLay net/knot/slit, gustFaults, the level check's net joins) | validateStage ok normal + easy; directLevel45 'the game's own checks' | directLevel45-10.txt |
| directLevel45.test.ts | `# pass 10` `# fail 0` | directLevel45-10.txt (+ the ledge-rule test) |
| castBots 4-5 seeds 1-40 both settings, FINAL on the data head, LOCALBOTFIX | kid N 40/40 med 158, kid E 40/40 147.2, adult N 40/40 158, adult E 40/40 147.4, child N 39/40 171.7, child E 40/40 153.8, middle N 39/40 164.4, middle E 40/40 147.9, expert N 40/40 158.3 (min 157.6). Under the floor 0, hits 0, lives 0. Least run 146.7 s (>= 2:00); quick median 158.3 s (>= 2:30) | castbots-FINAL-LOCALBOTFIX.txt + rows |
| the 2 misses, traced (2 runs, one cause) | middle N 30 and child N 28: shrine with ONE rescue, 'on a trunk' at x 16788: a leap back off the top's lip, B3 grabbed at its top corner, the vault waits for netTravel > 4 (ruling 6) | castbots-rows-FINAL-LOCALBOTFIX.jsonl |
| castBots WITHOUT the bot fix (on 1c8c770c7) | every tier `PASS 0/40` (ruling 1) | castbots-2.txt |
| netBots' skills on 4-5 | the first-timer's net skills run inside castBots (firsttimer.ts pad() hook): the adult trace waits at K1 (16-18 s), holds the slit (66-72 s), waits K3 through the rock (87-90 s) and K4 through the gust (96-105 s), climbs to the caught Dot (111-114 s); netBots.ts itself runs only the toys | the traces in this page's history |
| seedlist --check | a direct level has no list: `seedlist: no listed stage "4-5"` (exit 2; 4-2 the same) | seedlist-check.txt |
| paintcheck 4-5 | `paintcheck: PASS, no new painted style falls through to code terrain` | paintcheck-45.txt |
| the lock vs the base (base recorded fresh on 0b5a3d8a2, 16 layouts x both settings) | `lock: wrote 3264 builds of 102 stages` (base); `lock: 101/102 stages unchanged`, the one moved: 4-5 (exit 1: it moved, as it must) | lock-base-record.txt, lock-check.txt, lock-base-0b5a3d8a2.json |
| drawcheck 4-5 alone, upright + sideways | `played 2 of 2 asked (scenario x orientation)` `PASS (84 s` | drawcheck-45.txt |
| the lines trace (the lead's pagebot + trace.py, lessons off, fresh save, real page, LOCALBOTFIX) | adult N upright: shrine 2:38, 0 rescues, 0 hits, BAR PASS (4 teach lines ok, lag 56/108/187/192); adult N sideways: 2:38, BAR PASS; kid E sideways: 2:27, BAR PASS | trace/run1/trace-*.txt |
| the hardness meter (Normal target 34) | NOT SCORED: `unpriced piece beat:falling rocks` (4-2 is unscored too: `move:draft`) | score-45.txt |

## Pictures (real game, 390x844 and 844x390, stills/, shoot45.mjs on c694be25d; JPEG q88 to keep the repo small)
`stills/4-5-normal-{upright,sideways}-NN-*.jpg`: 01 the nets' teach, 02 the first net, 03-05 the first knot (spot, picking, the bundle
unrolled), 06 the cascade, 07-08 scouting (teach, Dot on the next hold), 09-14 the slit (teach, at it, held, through, far knot, unrolled),
15-19 the rock trip, 20-23 the gust trip, 24-25 the rest panel (both lines), 26-29 the tangle (waiting, caught, beside her, freed), 30-32
the last net's three knots, 33 the exit. Looked at, each. What reads well: the net over the cascade, Dot on the scouted hold, the slit held
from its edge with Dot slipping through the tear (upright 11), the panel's two lines with Dot close, the tangle with him beside her, the
bundles unrolling. ROUGH, plainly:
1. Two Dots on screen while a laid teach card shows during a net piece (scout 08, slit 10-12): the guide Dot by him and Dot at the piece
   (engine: GuideView.dotOut covers the piece, not a laid card shown at the same time).
2. The first knot shows the kit's 'Tied too high for you!' (ruling 5).
3. Sideways, at the timed knots (16-23) the knot view's tilt puts him at the bottom-left corner (the existing knot view rule ENG-45A named).
4. MY SHOOTER'S fault, not the game's: it could not tap the 'Rocks!' card (no 'Tap here' text on it), so that card lingers through shots
   16-28 and the card queue count (+1..+4) shows. The real-page plays tapped cards as a reader would (trace).
5. Sideways the first knot's camera puts him at the far left edge (04), the knot view rule again.

## Design changes I made while laying (each on a check)
- Every ledge a knot opens stands >= 180 px over the top of the net he waits on (a leap off a net + the double jump rise ~197 px with the
  hoist, physics.ts): no knot can be skipped (directLevel45 'every knot is the only way on'). Each knot at its bundle's top centre (netArt).
- A vault ledge at its net's top + 70 (the toys' rule; at 60 the bots climbed for it forever); a ledge he takes a net from out of that net's
  top vault (else pressing up vaulted him back and over the edge: L2, L4, L6). Both checked in directLevel45.
- The cascade's holes under the way (the bot does not route round holes; the toy's hole is under its way too).
- Two walk-off steps down to the trips' floor instead of a net climbed down (the bot climbs toward the exit, up).
- The slit a tear INSIDE N7 (two cells past it), its bundle 200 wide (the knot in one upright screen).
- M1 and M2 704 wide (the expert was 149 s); a catch shelf under B3 / M2's end (a slip off the top's lip fell 1,540 px), out of a leap off M1.

## Learned (what would have made this faster)
- The net toys proved each piece ALONE; a whole level with eight knots found the bot's 'every knot ahead is a task' at once. Toys for a
  level's bots should include two pieces in a row.
- The net's own rules (vault band, top + 70, netTravel) decide where ledges can go: a `netJoins`-style data check (now in
  directLevel45.test.ts) belongs in netLay.ts so the next net level gets it free.
- I stamped two early messages with guessed times; every time now from `date`.

## Hours and cost
Session created 10:48 AM ET; brief read 10:51; plan 10:57 (GO 10:57); data head c694be25d at ~11:41; this page 12:13 PM ET: about 1 h 16 m
from GO (budget 2 h). get_session at 11:44 AM ET: cost_usd 2.20.
