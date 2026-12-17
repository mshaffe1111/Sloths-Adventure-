# DIRECT-45: 4-5 "Together", the whole level as data

**FINAL (1:51 PM ET): MERGED HEAD 244bafe7b** = data head fdcffbb45 + ENG-45A's accepted e989a850b + ENG-45B's accepted f247561b7 (a clean
merge). Every item of the lead's final round green on it:
| Item | Counts line | Log |
|---|---|---|
| tsc | 0 errors | |
| climbTime, stageTimeNets, w4Runtime, directLevel45 | `# tests 35` `# pass 34` `# fail 0` (the 1 a `# TODO` not mine) | logs/named-final.txt |
| castBots 4-5 1-40 both settings | kid N 40/40 med 160.5, kid E 40/40 149.7, adult N 40/40 160.5, adult E 40/40 149.8, child N 39/40 174.1, child E 40/40 156.2, middle N 39/40 166.9, middle E 40/40 150.4, expert N 40/40 160.7: 358/360, 0 hits, 0 lives, under the floor 0, least run 149.2 s, quick median 160.7 s. The 2: child N 28 / middle N 30, the top-corner vault, CARRIED (the lead) | logs/castbots-FINAL3.txt + rows |
| the lines trace on the real page (lessons off, fresh save, cards that wait tapped) | adult N upright 160.8 s, adult N sideways 167.2 s, kid E sideways 150.3 s, adult E upright 150.5 s: all to the shrine, 0 rescues, 0 hits, BAR PASS. ONE knot card ('Hang still under the knot. I'll untie it.', ~15 s, x ~2660). way.4-5 ONCE (~45 s N / ~40 s E, before the scout teach). The caught pair BOTH, once each, Pokey's first: N up 112.0 s 'Hold still.' then 117.1 s 'I AM holding still...'; N side 118.9 / 123.5; kid E side 105.1 / 109.6; adult E up 105.3 / 109.9 | trace/run4/ |
| the lock vs the base record (0b5a3d8a2's, = e989a850b's: ENG-45A 102/102 vs it, ENG-45B 102/102 vs e989a850b) | `lock: 101/102 stages unchanged`, the one moved: 4-5 | logs/lock-check-final.txt |
| drawcheck 4-5 alone, upright + sideways | `PASS (55 s` | logs/drawcheck-45-merged-final.txt |
| the suite (on 88378b73f) | 3030 results, then ended with no summary (cause not known); reds 778 climbTime (fixed by ENG-45B: climbTime green above) and a `# TODO` not mine | logs/suite-final.txt |
| stills both shapes | stills-final/ on fdcffbb45 (the lead looked at all 66) | |

Carried, not mine (the lead): the top-corner vault after a leap back (2/360, both reach the shrine with one rescue); Dot faint behind the mesh
at the tangle; sideways at the last net's knots Pokey sits at the corner (the knot view's tilt). Time: GO 10:57 AM ET, this line 1:51 PM ET.

DATA HEAD fdcffbb45. Base 0b5a3d8a2444146ead6acca6468d2810ae55b91d, branch t-direct-45. Plan: PLAN.md (the lead's GO 10:57 AM ET Thu 12-17).
Brief read from 10:51 AM ET.

## The final round on the merged head (counts copied from the logs)
| Bar item | Counts line | Log |
|---|---|---|
| merge e989a850b | one conflict (w4Runtime's lookout test: ENG-45A's toy kept); tsc 0 errors | 7b61b0efe |
| castBots 1-40 both settings on fdcffbb45 (ENG-45A's netBot) | kid N 40/40 med 160.5, kid E 40/40 149.7, adult N 40/40 160.5, adult E 40/40 149.8, child N 39/40 174.1, child E 40/40 156.2, middle N 39/40 166.9, middle E 40/40 150.4, expert N 40/40 160.7 (min 160.1); hits 0, lives 0, under the floor 0; least run 149.2 s; quick median 160.7 s. The 2 misses: child N 28 / middle N 30 'on a trunk' x 16788, the top-corner vault, CARRIED on the net bot's list (the lead) | castbots-FINAL2.txt + rows |
| the same on 88378b73f (before the tangle mesh fix) | 358/360, the same 2 | castbots-FINAL.txt |
| lines trace run3 on fdcffbb45 (lessons off, fresh save; cards that wait tapped after 2 s) | adult N upright 2:40 and sideways 2:41, kid E sideways 2:30, adult E upright 2:31: all to the shrine, 0 rescues, 0 hits, BAR PASS. ONE knot card ('Hang still under the knot. I'll untie it.' ~15 s at x 2676; '+1' is its queue count). way.4-5 once, ~45 s at x ~5660 (N) / ~40 s x ~5300 (E), held behind the knot card, before the scout teach (accepted). 'Rocks!' up from ~78 s to ~95 s. The caught pair: Normal shows Pokey's 'Hold still.' (112 s), Easy shows Dot's 'I AM holding still...' (105 s): the other line of the pair is lost each run (OPEN 1) | trace/run3/ |
| lines trace run2 on 025dd3108 (before the mesh fix) | 4/4 shrine, BAR PASS; the tangle said the vine's 'Tied too high for you!' (fixed fdcffbb45); Easy: the kit's 'Chimes! Wind's coming.' late (95.8 s, x 12195) and the caught pair both lost | trace/run2/ |
| the lock on the merged head vs 0b5a3d8a2 | `lock: 101/102 stages unchanged`, only 4-5 | lock-check-merged.txt |
| drawcheck 4-5 alone on fdcffbb45 | `PASS (80 s` | drawcheck-45-final.txt |
| named reds on the merged head | `# tests 132` `# pass 129` `# fail 2`: climbTime and w4Runtime 'Dot explains' (ENG-45B job 6) | named-merged.txt |
| wayside / storyNoTwice / directLevel45 after moving way.4-5 | `# pass 31` `# fail 0` | wayside-move.txt |
| the suite once on 88378b73f (all but the tangle's mesh flag) | running; at 1,863 results one red: 778 climbTime (ENG-45B) | suite-final.txt |
| the first suite (on 1c8c770c7, mixed heads) | stopped at 12:11 PM when superseded; its reds read and named below | suite-first.txt |

Final stills: `stills-final/4-5-normal-{upright,sideways}-NN-*.jpg` on fdcffbb45, looked at. One Dot at the scout and the slit now (ENG-45A's
B). Rough, plainly: sideways at the last net's knots (30-32) Pokey sits at the bottom-left corner, partly cut (the knot view's tilt, ENG-45A
named it); my shooter's card-tap loop adds game time, so 03-04 show the first knot already picked and 28 Dot already free (the earlier
stills/ show the pick); 'DOT PICKED THE KNOT!' (w4Play.ts:498, a 0.8 s float, engine.ts:10942/11373) shows in shots taken right after a pick.

## Since the plan, also changed (the lead's rulings)
- way.4-5: wayside.ts World 4 row 5 `dotOn('knot:first:free', ...)` (the words kept), K1 named 'first': once, after the nets' teach.
- The tangle knot laid `mesh` (its spot the old netting's foot): the net knot's teach, already said; no second knot card.
- stageClue '4-5' "A Shadow Overhead": KEPT (the lead 7b).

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
6. **Engine corner (net.ts / engine.ts updateNet):** grabbed exactly at a net's top corner beside its ledge, the vault waits for
   netTravel > 4 that a press into the corner never gives (castBots: middle N 30, child N 28, after a leap back off the top's lip).
7. **Old 4-5 words still shown (not mine):** the wayside row 'way.4-5' ("The mist got in the notes...") shows on the page at x 669 and
   again (trace SAID lines); stageClue.ts '4-5' ("A Shadow Overhead...") is on the end card (Meeca's trail).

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
Session created 10:48 AM ET; brief read 10:51; plan 10:57 (GO 10:57); data head c694be25d at ~11:41; this page 12:08 PM ET: about 1 h 11 m
from GO (budget 2 h). get_session at 11:44 AM ET: cost_usd 2.20.
