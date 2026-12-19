# REL-45: the 0.10.15 candidate (4-5 "Together" + 4-6 "Mid-Dive", World 4's fifth and sixth levels)

**NEXT STEP:** (written at the end; this page is being filled as the checks land.)

## The union and every conflict (both sides kept every time, no test weakened)
main `a2f042a6d` -> M1 `6f130403b` (ENG-QUEUE4) -> M2 `487da9004` (ENG-CHIME2) -> M4 `debb02c1a` (4-5) -> M5 `8cee1e4bb` (4-6) ->
M3 `60e9d8e5a` (ENG-46E from its base `5ba0b91c7` + ENG-46F from its base `5dfb549d3`). Pushed [skip ci] 11:41 AM (target 12:19).
Order changed from the brief with the lead's approval (11:28 AM): ENG-46F holds 4-6's head and ENG-46E's base is inside 4-6's line.
After M3, the union against 46F's head outside reference/: 209 files, every one changed by main since 6f4d441e9 (149), ENG-QUEUE4 (5),
ENG-CHIME2 (4) or 4-5's line (82); against 46E's head 217, the 11 more are 4-6's own after 5ba0b91c7 and 46F's: 0 unexplained.

M4 (4-5, 18 files):
1. lay.ts / registry.ts / threadFixtureStage.ts / w4Runtime.test: main's falls toy and 4-5's lookout toy each named their hook `w4`
   (different shapes): main's stays `w4` (withToyW4); 4-5's is `w4Extras` (withW4Extras), applied after it.
2. w4Play W4Host.tip + engine host: main's extras (thing, at) and 4-5's (who, {teach, story}) were positional and clashed: one options
   bag `TipOpts`; the engine keeps both bodies; three call sites moved; one `moment` (both sides had it).
3. w4Play: both imports, both field sets, main's drawBud + 4-5's knotRing/drawKnot(T).
4. stageTime / climbTime: patienceSeconds AND playedKnotSeconds in every model.
5. route.ts: main's lineChains + 4-5's netMove; firsttimer.ts both imports.
6. w4Runtime 'Dot explains': main's Tips rule for a direct level's laid lines AND 4-5's kit-words rider; the rider's words judged on Tips.
7. stagePlan 4-3/4-4/4-5; wayside W4 3 (4-3's) and 5 (4-5's); storyStage BLOOM/HANDS/TOGETHER; storyNoTwice; journalMet capuchin
   ['4-8','4-9']; CATALOG-MASTER.csv both rows, inventory re-emitted (catalog_master.py --emit).
8. badges.test: the import both sides added, once.
M5 (4-6, 19 files):
9. stageTime / climbTime: the dive term beside patience and knots; main's net hop + 4-6's wake route.
10. eraRoll.ts: main's patience wait + 4-6's diveFloor.
11. lay.ts: 4-6's dives + main's chime posts; main's winches/sky/hung + 4-6's dives and wake updrafts.
12. realReach: main's prepareTime(m) and surge span kept; the eaglets' nest read dropped (4-6's line retired the nests).
13. registry, pieces/index, plainSheets, stageSheets, dotLinesData, stagePlan, wayside 6, storyStage MIDDIVE, storyNoTwice, journalMet
    eaglet ['4-8'], threadFixtureStage both toy sets, CSV + re-emit.

## Reds found on the union, each placed (on main, on each line's own head) and fixed at its root by the lead's ruling
| | Red | Where it came from | Fix |
|---|---|---|---|
| A | climbTime: the exact set of played laid climbs | meeting: main's pinned set, 4-5 joins | `d2070bde2`: ['4-1','4-5','4-6'] |
| B | netCaughtRow normal+easy (the caught lines after a long card) | meeting: ENG-45B's test, main's ENG-MUST (3) brings a cut story card back | `93283b08f`: read the card's first showing; back once in full after both |
| C | petals 'spread out': 4-5 17,070 px, 4-6 3,600 px with no petal | carried: red on 244bafe7b and on 5dfb549d3 | DIRECT-45P `b39930aa7` |
| D | realPlay x2 (the shrine wall) used '4-5' as a sideways stage | carried from DIRECT-45 | `aaeba1ae9`: found by property |
| E | w4RealReach 4-5: realReach climbs no nets | carried from DIRECT-45 | ENG-NETREACH `6d671c677` |
| F | w4Runtime Dot's knot: first stage with any knot is now 4-5 (nets) | meeting | `391d8ee23`: a knot that frees a vine |
| G | directLevel32: no World 4 climb left on the old builder | meeting | `0e2c370d9`: the first hand-made climb, any world |
| H | every bot stalls on 4-5's two step-downs (x 9611, 9891) | meeting: 4-6's line's taughtBefore (the inherited leaf) | ENG-BOTLEAF `aa00697df` |
| I | stillSpot: the old 4-6 seed 8's room over a floor | meeting: no built stage has the shape now | `8f043754c`: its own toy, red on a plant |
| J | stageQuality: World 4 as played shorter than World 3 (148 vs 173 s) | meeting of the two new levels | Matt's word 1:08 PM: the line retired, `42ca474b4` |
| K | coveragecheck: 'beat:eaglet nests' row, piece gone | carried from 4-6's line | `8dec4b258` |
| L | artUse: nestEmpty packed, never drawn | carried from 4-6's line | `0656a811f` |
| M | offWay #5, hopJudged (4-4's hung deck) | meeting: 4-6's line's taughtBefore | ENG-BOTLEAF2 |
| - | timecheck (6 stamps) | squash artifact: 12-17 times read as 12-19 | `327913b8c`: the true day written next to them |
