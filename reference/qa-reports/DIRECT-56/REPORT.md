# DIRECT-56: 5-6 "No Tea, Thank You"

**STATE:** the level is whole and settled at 6406f3addb23bd9bfb36193fa78be3d1f2a5a454 (the level file has not moved since). For the lead to play.
**EXACT NEXT STEP:** read the whole unit suite on that head, then the rest of the bar ("Still owed" below).

## The level in ten lines
1 the carving, a hop. 2 a broken bough or the dip; the first cloth. 4 Dot pulls a drawer. 5 a butler in the way with a cup, and a gap past him; the pour over a long cloth (the pin under it); the first
dash, cold tea. 6 Dot whips a cloth off; the ride over the water; the broken boughs and a cup on the last; the hot dash, two butlers. 7 tea for the flower (cold: caught, he sits);
a second ride under a pour; the last boughs, all crumbling; a second flower, hot. 8 the long room: two tables, two butlers, the drawer between their pours; the brave way over the
tops has a heart. **8b the last two butlers, out of step: the hardest place, 85% through, its flag just before it.** 9 the last table, the pot with his name, the last butler, home.

## What it costs (CHECKED, tools/difficulty/levelcost.ts, seeds 1-12, logs/levelcost-6406f3ad.txt)
| | tries lost, median | target | hardest place |
|---|---|---|---|
| kid, Normal | 3 (0 to 7) | 4 | the last two butlers, 25% of all |
| adult, Normal | 1.5 (0 to 3) | 2 | the last two butlers, 35% |
| kid and adult, Easy | 0 (0 to 0) | 0 to 1 | none |

Every kid and adult play finishes with nobody put past anything. **Both are under target.** One expert play of 12 (Normal, seed 2) fell in behind the first drawer eight times and
was put past. Straight runs over 700 px: two, the start and the walk home (the two named rests).
How fair the dashes are (tools/window56.ts): the longest safe spell to start in is 2.5 s, 2.1 s, 1.4 s, and 1.0 s at the last two butlers (Normal).

## The lines (page plays, logs/trace-*)
On a save that has done Worlds 1 to 4 (every phone that gets here): each line once, whole, in order. "He pours wherever you are" speaks only after 8 s without the flower.
Traced on 36884968, the head before the gap past the cup butler. The tool prints LATE where a line starts over 600 px past where it is laid: "I am." and "the rudest thing" wait for a
moment, not a place, and it prints MISSING for the hint on Easy, where nobody needs it.
**On a brand-new save it is not clean:** the hop's own lesson cuts "Be rude" short; in two plays of four it came back late and "I am." and the pour's lesson were not shown (f7e65d9b).

## What changed
- `src/game/direct/level56.ts` (new): the level, data only. `src/game/directLevel56.test.ts` (new): its nine tests.
- `direct/registry.ts`, `protoStage.ts` (StagePlan, HAND_STAGES, its seconds: 5-6 was asking for five animal sheets it never draws), `stagePlan.ts` (its row).
- Words: `dotLinesData.ts` (11 rows `say.5-6.*`), `pokeyJournal.ts`, `components/stageClue.ts`, `finds.ts` (the pin's hint). Gone: `way.5-6` and its row in `wayside.ts`.
- Old 5-6 pinned by id, re-found: `bufferedJump.test.ts`, `stageSheets.test.ts`, `stageQuality.test.ts` (its 0.10.7 row kept in ROWS_0107). `reachMemo.test.ts` passes as it is.
- Changed in my own level test as the level grew, none looser: the list of open water now holds both bough runs.

## Rough, named
- The kid's 3 against 4, the adult's 1.5 against 2. The adult bots of odd seeds read every pour perfectly, so more tea does not reach them.
- Two butlers whose ranges meet can stand half over each other for a moment (the long room, the hot dash).
- A ground step under about 220 px wide with a drop beside it is painted as a sawn-off trunk (the engine's art): my ledges are 230 px or more.

## Learned
- A gap just past a single jump (165 px and 20 up) looks like one and is not: every adult fell once. Make it plainly a double (180 or more).
- A lesson's first turn should cost nothing. With hot tea the first flower was the hardest place in the level, at 53%.
- A card needs 4 s, which is 1,140 px at a run. Count a level's lines in that length before laying them; a line laid within 600 px of where he will stand and wait is never lost.
- Trace lines on a save that has played the worlds before, and once on a new one.

## Still owed on the final head
The whole unit suite (running), castBots seeds 1-40 both settings (fake, then touch), pickupCheck both, the lock against the base, drawcheck and frame time against 4-3.
