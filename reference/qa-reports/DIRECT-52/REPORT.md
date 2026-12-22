# DIRECT-52: 5-2 "Manners"

**STATE:** laid as data on J1b (t-eng-w5join 447942391's merge 4479423914), both settings; the bar is running. Lines marked PENDING have no result yet.
**EXACT NEXT STEP:** read the suite's reds, then the bots' seeds 1-40, the lock, drawcheck, the frame time, the lines trace.

## The level
One idea: the chairs creep up when you're not looking; never sit down. `src/game/direct/level52.ts` (the row of beats heads the file).
- The first laugh (inside 15 s): he stops to read the card and the chair he walked past creeps up behind him.
- Beat 3's queue: a sparkling stump just past the three chairs stands him still with his back to them; two queue up behind him.
- The turn: petals hang where the chair's wooden back will stand and climb on from there, a stair with no stair in it. The chair is under
  the ledge about 4.4 s after he stops. Another chair is waiting upstairs, and bows.
- The curtain call: four chairs bow in a rhythm before the last one holds out the card.
- Two roads at four forks, never more than 220 px apart, and the dead end over the three chairs.

## What changed
- New: `direct/level52.ts`, `directLevel52.test.ts`, its line in `direct/registry.ts`, seven rows in `dotLinesData.ts` (say.5-2.*).
- Rows: `stagePlan.ts` (sprint, "Manners"), `pokeyJournal.ts`, `stageClue.ts`, `finds.ts` (w5_note's hint), `stageSheets.ts`, `journalMet.ts`
  (the Butler's card: 5-M alone; `cardMet` still reads a save's own `seen`), `protoStage.ts` STAGE_SECONDS.
- Gone: the old 5-2's plan in `w5Stages.ts`, its lines in `w5Lines.ts`, their two rows in `dotTips.ts`.

## Tests that pinned the old 5-2
- Re-found by property (`w5FindHarness.ts` w5Where, w5Live): cakes, threads and sleepers, the Butler, soft chairs, spiders, flag hearts, dips.
- Raised in place (`raiseStump`): no live stage lays a stump only the second jump climbs any more (w5Fair, w5Order, dotStuckHelp).
- Retired with the thing they tested, for the lead to know: w5Order's "the rules, then the sleeping spiders, then the threads", "before the
  second jump is taught", "the first tall stump after its line", "the second jump's tip and the tall stump's go", "the rules tip names only".
- badges.test: the count before 5-M is 15, was 16 (the Butler).

## The bar
PENDING

## Owed, and found that is not mine
- ENG-BOTS2: on a bough over the route a bot turns back (`tools/inspect/firsttimer.ts`, the steer's "way on below" rule). Trace and a local
  try-out: `logs/bough-tryout.patch`. NOT committed to the tool; every bot count below says whether it had it.
- Sleeping spiders in the live 5-5 have no line of their own until 5-5 is rebuilt (the old 5-2 taught them).
- Dot's card can cover Pokey, and at the start the table's card, sideways (stills; the lines trace will say if it happens in play).

## Learned
- A bough over a low road: at most 220 px up, or the two roads leave each other's screen.
- `RealPlay.stand()` starts every chair stretch again: a test must hop onto a chair's back by thumb.
- To make a child look back, make him stand still first: a find stump past a chairs' stretch does it with no words.
