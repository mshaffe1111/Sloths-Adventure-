# DIRECT-45: 4-5 "Together", the whole level as data

**STATUS (filled at the end):** see "Where it stands" below. Base 0b5a3d8a2444146ead6acca6468d2810ae55b91d (ENG-45A's accepted head), branch
t-direct-45. Plan: PLAN.md (lead GO 10:57 AM ET Thu 12-17; answers A-D). Start 10:51 AM ET (brief read), GO 10:57 AM ET.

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
5. **w4Runtime #83 / the net-knot tip:** the kit's knot tip says "vine" on a net; ENG-45A's fix awaited.
6. **Engine corner (net.ts / engine.ts updateNet):** grabbed exactly at a net's top corner beside its ledge, the vault waits for
   netTravel > 4 that a press into the corner never gives (castBots: middle N 30, child N 28, after a leap back off the top's lip).

## Proof (counts copied from the logs; logs/)
(filled at the end)

## Pictures (real game, 390x844 and 844x390, stills/, shoot45.mjs on c694be25d)
(filled at the end)

## Hours and cost
(filled at the end)
