# DIRECT-52: 5-2 "Manners"

**STATE:** the harder level, the evening light and the two-jump gap are laid on both settings; the lead played the version before the light
and the two-jump gap (9120efe87) and said yes to it as a preview for Matt. The bar's results are below.

## The level
One idea: the chairs creep up when you're not looking; never sit down. `src/game/direct/level52.ts` (the row of beats heads the file).
- The first laugh (inside 15 s): he stops to read the card and the chair he walked past creeps up behind him.
- Beat 3's queue: a sparkling stump just past the three chairs stands him still with his back to them; two queue up behind him.
- The dining room: tables and wooden backs, a seat in every gap. Its first gap takes two jumps; Dot says so, and a moss bed lies under it.
- The turn: petals hang where the chair's wooden back will stand, a stair with no stair in it. Upstairs one chair comes to the edge when he
  is not looking (far back, over plain ground), then one that only bows.
- The crux (79% through, right after its flag): a bough, one that crumbles, an island over the drop; bring a chair, with one up on the ledge
  that comes to the edge the moment he looks back; then off the ledge onto boughs with chairs after him that carry him back.
- The curtain call: four chairs bow in a rhythm before the last one holds out the card.
- The light: dusk to past the middle, then the lamps are lit from the crux's flag to the door.

## Harder on Normal (HARDER.txt), before and after
Plain runs over 700 px, by the list in directLevel52.test.ts ("no straight running"):
- BEFORE (f81f5a8ac): 11 runs, 13,365 of 28,115 px (1265, 770, 888, 996, 1381, 1140, 1020, 880, 923, 923, 3180).
- AFTER: 2, the two named rests: the set table (1265 px, 4.4 s) and the curtain call (1220 px, 4.3 s).
Tries lost a play: PENDING for the final level (3ad1fda34, seeds 1-24). Seeds 1-12 on the same gaps: kid 1.5, adult 0.5, child 7; Easy 0.

What a fall costs: one heart and back on the ledge he left (ENG-W5T's rule); Easy has a floor under every drop and only its ponds put him back.
A toss off the crux's ledge costs time, not a heart: with a gap under that ledge 39 of 40 plays had to be put past it, so its floor runs to the wall.
The brave way: two small boughs up off the backs to the last tabletop, where Pell's note is.

## What changed
- New: `direct/level52.ts`, `directLevel52.test.ts` (24 tests), its line in `direct/registry.ts`, nine rows in `dotLinesData.ts` (say.5-2.*).
- Rows: `stagePlan.ts` (sprint, "Manners"), `pokeyJournal.ts`, `stageClue.ts`, `finds.ts` (w5_note's hint), `stageSheets.ts`, `journalMet.ts`
  (the Butler's card: 5-M alone; `cardMet` still reads a save's own `seen`), `protoStage.ts` STAGE_SECONDS.
- Gone: the old 5-2's plan in `w5Stages.ts`, its lines in `w5Lines.ts`, their two rows in `dotTips.ts`.
- Merged: ENG-W5T 71d5dc0db, ENG-W5C a3fe44a68, ENG-W5JOIN J3 d5867ccb2. 1c98ac653 was cherry-picked before that.

## Tests that pinned the old 5-2
- Re-found by property (`w5FindHarness.ts` w5Where, w5Live): cakes, threads and sleepers, the Butler, soft chairs, spiders, flag hearts, dips.
- Raised in place (`raiseStump`): no live stage lays a stump only the second jump climbs any more (w5Fair, w5Order, dotStuckHelp).
- Retired with the thing they tested, for the lead to know: w5Order's "the rules, then the sleeping spiders, then the threads", "before the
  second jump is taught", "the first tall stump after its line", "the second jump's tip and the tall stump's go", "the rules tip names only".
- badges.test: the count before 5-M is 15, was 16 (the Butler).

## The bar, on 3ad1fda34
CHECKED: tsc clean; directLevel52 24 of 24; level check and petal check clean on both settings; the lock against J3 d5867ccb2 (1 layout, both
settings): 101 of 102 stages unchanged, only 5-2 moved.
PENDING: the whole unit suite, four real-page plays, castBots seeds 1-40 by keys and by touch, drawcheck, frame time against 4-3, generality,
registry and seed list on this head.

## Owed, and found that is not mine
- A crumbling bough looks exactly like a solid one in World 5 (`pics/fault-crumble-looks-solid.jpg`): ENG-STEPFOOT, J5.
- A real drop looks like a step down (`pics/fault-drop-looks-shallow.jpg`): ENG-LIGHT's gap mist, J5.
- fallPrice.test "10 kid easy" goes red once the old 5-2, which taught the double jump, is gone: ENG-W5T fixed it in cedb3a7b9, J5.
- The bots' bough fix (ENG-BOTS2) is not on this branch: every bot count here was taken with it applied, and says so.
- Sleeping spiders in the live 5-5 have no line of their own until 5-5 is rebuilt (the old 5-2 taught them).

## Learned
- A gap of about 95 px off a wooden back 30 px wide is far harder than off a table: no run-up. Put the drop after a table.
- A short bank after a high stair is a trap: he lands at its far edge already running. Give a landing 200 px after a 100 px drop.
- An island after a crumbling bough needs its edge near: a running double lands just short of a small one.
- A next floor much lower than the lip reads as "walk down", and the test players walk off. Keep it level or higher where a jump is meant.
- A bough over a low road: at most 220 px up, or the two roads leave each other's screen.
- `RealPlay.stand()` starts every chair stretch again: a test must hop onto a chair's back by thumb.
- To make a child look back, make him stand still first: a find stump past a chairs' stretch does it with no words.
- Proposed for level.md: run `levelcost.ts` from the first draft on (12 s for two bots); it found every bad gap before a still did.
