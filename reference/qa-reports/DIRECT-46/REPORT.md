# DIRECT-46 REPORT: 4-6 "Mid-Dive", the whole level as data

**NEXT STEP:** wait for ENG-46A's bot head (the lead names it: (A) the bot knows the leaf the save taught, (B) the eaglets, (C) the time
model's dive waits), merge it, then castBots 4-6 1-40 both settings, the dive bots fake + touch, seedlist --check, the traces and the
stills again on the merged head, and tune the length with more level (never slower dives) if quick runs are under 2:00 / median 2:30.

Branch t-direct-46, base 4609d2d7a (t-eng-46a, ENG-46A's accepted code head). Brief 12:22 PM ET, plan sent 12:28 PM, GO 12:29 PM.

## What changed (data only)
- `src/game/direct/level46.ts` (new): the level, eight beats in the design's order, every dive its proven toy's shape and clock moved
  (4-91 x5: the first ride and the wall's three steps, 4-90 her line, 4-93 the crosswind, 4-92 the twist, 4-94 her great dive).
- `src/game/direct/registry.ts`: one line. `src/game/dotLinesData.ts`: four rows `say.4-6.ride|line|drop|gone` (the lead's words).
- `src/game/storyStage.ts`: the panel `dive.rest` (two lines, plate `w4-day`). `src/game/stagePlan.ts`: World 4 row 6 'Mid-Dive'.
- `src/game/pokeyJournal.ts` '4-6'. `src/game/wayside.ts` way 4-6: `pokey('half', ...)` (the words kept). `src/game/stageSheets.ts` '4-6':
  the snakes' sheet gone.
- Tests: `src/game/directLevel46.test.ts` (new); `storyNoTwice.test.ts` holds `dive.rest`; re-found BY PROPERTY (each throws when nothing
  is found): `w4Runtime.test.ts` 'the eaglets' (the first World 4 stage that lays w4.nests: none now, RED, with ENG-46A),
  `directLevel32.test.ts` (World 4's old climb builder: the first World 4 climb the registry does not list).

## The rulings (the lead, 12-17)
Q1 the crosswind the toy's proven way (wind right, in from the upwind left). Q2 the early drop: the line alone on calm ground before the
twist. Q3 way.4-6 at 'half' on calm ground; the bar reads the met order (flagsMet), so halfway is x 7405 on H4 (directLevel46.test works
it out; the page fired it at x 7418-7565). The first-ride line: new words, a stage teach by x before the first wake.

## Proof table
__TABLE__

## Pictures
__PICS__

## Rough, said plainly
__ROUGH__

## Found, not mine
- The castBots first-timer learns the leaf only from a line saying "leaf" or "glide" (tools/inspect/firsttimer.ts:3835): on 4-6 no bot
  rides a wake (0/360, 7-8 rescues a run, one at every basin). With ENG-46A (A).
- No World 4 stage lays the eaglets' nests now: w4Runtime 'the eaglets' is red; journalMet ROAD_STAGES.eaglet is still ['4-6']. With
  ENG-46A / the lead (B).
- The time model reads 4-6 as NaN s (climbTime.test.ts) and rollGuard's quick model 76 s: it does not count the dives. ENG-46A (C).

## Learned
__LEARNED__

## Hours and cost
__COST__
