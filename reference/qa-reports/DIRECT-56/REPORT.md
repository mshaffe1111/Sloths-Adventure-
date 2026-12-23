# DIRECT-56: 5-6 "No Tea, Thank You"

**STATE:** ACCEPTED by the lead (played both ways, 1:04 PM). Merged with J6a at df8ff231531e02611dc7413cea605f564e72c8a8; the lead: "the one for release B". Its bar is done.
**EXACT NEXT STEP:** none in this lane; the whole unit suite runs once on the join (the lead, 1:01 PM).

## The level in ten lines
1 the carving, a hop. 2 a broken bough or the dip; the first cloth. 4 Dot pulls a drawer. 5 a butler in the way with a cup, and a gap past him; the pour over a long cloth (the pin
under it); the first dash, cold tea. 6 Dot whips a cloth off; the ride over the water; the broken boughs and a cup on the last; the hot dash, two butlers face to face. 7 tea for the
flower (cold: caught, he sits); a second ride under a pour; the last boughs, all crumbling; a second flower, hot. 8 the long room: two tables, two butlers, the drawer between their
pours; the brave way over the tops has a heart. **8b the last two butlers and a long dash: the hardest place, 84% through, its flag just before it.** 9 the last table, the pot with his
name, the last butler, home.

## What it costs, by touch (double, jump and glide known; CHECKED, seeds 1-12, logs/touch-*.txt, on aceb205b)
Normal: kid 3 (2 to 3), adult 1.5 (0 to 3). Easy: 0 and 0. The lead's aim: kid 3 to 4, adult 1.5 to 2. ENG-WATCH3 counted the same on b9ed4fd5d (REPORTED): both bars pass.
Straight runs over 700 px: two, the start and the walk home (the two named rests). The longest safe spell to start each dash in: 2.5, 2.1, 1.4 and, at the last two butlers, 1.0 s (Normal).

## The bar
| check | on | result |
|---|---|---|
| tsc, generality, registry --stage 5-6, level test (9), rude pieces, stageQuality (25), artUse | df8ff231 | PASS |
| pickupCheck, both settings (inside the level test) | df8ff231 | PASS |
| castBots 1-40, fake and touch, both settings | b9ed4fd5 | 712 of 720 unaided, none under 2:00 (quickest 154.8 s); the eight below |
| castBots 1-12, the same | df8ff231 | 215 of 216 unaided; kid Normal seed 5 by touch put past at the crumbling bough |
| lines, four page plays, a save that has done Worlds 1 to 4 | df8ff231 | every line once, whole, in order, in all four; the 8 s hint "He pours wherever you are" is silent in one (kid Easy sideways: he had the flower up in 3.2 s) |
| lock | cc5da627 against J5 | only 5-6 moved (3,264 builds) |
| drawcheck, both ways | b9ed4fd5 | PASS |
| frame time against 4-3 (bar 1.2), two runs | df8ff231 | sideways 1.01, 1.01 PASS; **upright 1.18, 1.24: on the line** |
| whole unit suite | not run | the lead: once, on the join |

The eight of 720: the hollow under the cup butler 3 (child Normal 13 and 39, middle Normal 19), the broken boughs 3 (kid Normal 5 and 16, kid Easy 36), the first dip 1 (middle Normal 30), and
child Easy 1, who leaned on the wall past the open flower till time ran out: the bot's own fault, cured by ENG-W5G 4cf3cf275.

## What changed
- `src/game/direct/level56.ts` (new): the level, data only. `src/game/directLevel56.test.ts` (new): its nine tests.
- `direct/registry.ts`, `protoStage.ts` (StagePlan, HAND_STAGES, its seconds: 5-6 was asking for five animal sheets it never draws), `stagePlan.ts` (its row).
- Words: `dotLinesData.ts` (11 rows `say.5-6.*`), `pokeyJournal.ts`, `components/stageClue.ts`, `finds.ts` (the pin's hint). Gone: `way.5-6` and its row in `wayside.ts`.
- Old 5-6 pinned by id, re-found: `bufferedJump.test.ts`, `stageSheets.test.ts`, `stageQuality.test.ts` (its 0.10.7 row kept in ROWS_0107). `reachMemo.test.ts` passes as it is.
- Changed in my own level test as the level grew, none looser: the list of open water now holds both bough runs.

## Found, not mine
- A ribbon never pulled for a player who does not stand still, on Normal: cured by ENG-W5G 7eb06befb. The bot past an open flower: 4cf3cf275.
- A `says` row with `on:` can go quiet on J5 and after (dropped with its moment, ENG-W5E 2a0418046); only a page play shows it. My two are laid by place.
- World 5's small plants are drawn stroke by stroke (envPlants.ts orb and bead, rainforest.ts leaf): most of what is left of the upright frame time.

## Rough, named
- The kid by touch is put past at the crumbling bough about once in 20 plays.
- On a brand-new save the hop's own lesson cuts "Be rude" short, and "I am." can be lost. The lead: leave it, nobody reaches 5-6 on a new save.
- A square hole shows at the foot of some steps (ENG-STEPFOOT's).

## Learned
- A gap just past a single jump (165 px and 20 up) looks like one and is not: every adult fell once. Make it plainly a double (180 or more).
- A lesson's first turn should cost nothing. With hot tea the first flower was the hardest place in the level, at 53%.
- A card needs 4 s, which is 1,140 px at a run. Count a level's lines in that length before laying them; a line laid within 600 px of where he will stand and wait is never lost.
- Lay a line by place where the place itself proves the moment (a ledge only the drawer reaches), not by `on:`.
- Play the page after EVERY join. J5 took the two best lines away and no test went red.
- Of two butlers side by side, give them opposite sides (`stands`): they face each other, and it is funnier.
