# DIRECT-56: 5-6 "No Tea, Thank You"

**STATE (12-23, 11:25 AM ET):** code c328157ac86249d019f222cbdd0e34a76884a00c, sent to ENG-W5JOIN for release B (its fallback: ae8cb86ffa4b11f7c34ad2c2293fbb4dd11bef04).
**ACCEPTED for release B (the lead, 11:27 AM).** In the join at 8d5a191f1518d7e0690f3db93519b825a2514ec3. **EXACT NEXT STEP:** none on 5-6; 6-7's plan is in w67/PLAN.md.

## THE DAY OF 12-23: no two places alike (pictures: places/)

| place | was | is |
|---|---|---|
| 2 the hill | flat | a green hill in three low steps, the table on its crown, a rose cloth |
| 3 the bridge | flat | two tables on one great bough over a hollow you see down into; the only long bough for a butler |
| 4 the ribbon | flat | on a rise past the bridge; Dot whips the cloth off |
| 6 the terrace | flat | first table low, a step up between two pours, second table up there |
| 7 the low butler | flat | the smallest table (220 px), the butler hung lowest |
| 8 the raft | flat | table and flower on a bough hung by silk over open mist, a honey cloth, sky behind |
| 9 over the top | flat | the ledge is one hop from the cloth's TOP, crossed while its butler pours; a table, two butlers and a chest up there |
| 10 the trunk | flat | the last two butlers on a fallen, mossed trunk (5-7's painted limb) |

Behind him: the forest at tea; a clearing from the broken boughs on; the forest at dusk from the trunk to the door (ENG-LIGHT). A chest of drawers in the table's wood in place of the crate. Candles on about
half the tables, lanterns home. "Touch the door!" waits for the door (ENG-W5D, in the merge).

### Found on the way, and cured
1. **A place where every grown-up lost a try** (12 of 12): the butler stood over the ribbon, where he must stand still 2 s for Dot. The ribbon is safe now; two butlers pour over the way to it.
2. **Dot's ribbon nobody met**: off the raised bridge everyone leapt onto the next table's cloth, so she never whipped it and "Sorry! Not sorry. Sorry!" was never said (4 page plays of 4). Both ribbon tables now stand past
   any leap from the floor before them; a new test holds it (red on the old lay). I first blamed the ledge's height, and was wrong.
3. **A wall he only finds by failing** (the lead's third point): my first climb could be made only from the cloth's top, and most bots stood under it. It is 150 px now, and a child's double jump makes it from the ground too.
4. **A limb floor was invisible** in a stage with no backdrop: ENG-W5D's cure (509c91e86).
5. My own slip: 4bc4a00f1 was pushed without waiting for its tests and did not build the level. Put right a minute later in df4fe4289.

6. **He stood on his own name card as he spoke of it** (the lead, 8:42 AM). It stands a step short of the table's near end now, and reads from the step below in both shapes (places/09-his-table-*).

### Cured by the cold reads of 12-23 (ENG-STEPFOOT, READ-2) and the lead's rulings
1. **Between the last two butlers there was no place to stand**: 60 px between their spouts, about 10 of it dry. He stopped for the right one and the left one poured on his head. Now DRY = 124 px between any two
   butlers in the level, with a test (places/08-log-dry-*: both pour, he stands between).
2. **Touching the table's end was burnt**, right after "Wait under the table". A pour row can say `beside`: the tea falls on the cloth next to him (places/08-log-at-the-table-*); test with the rule planted out.
3. **A child stood 11.4 s before the first dash** (8.6 s on Easy at the last two). Longest stand now 5.4 s (12 seeds, child and adult).
4. Cards: "Slide down and creep under the cloth." only on the cloth's own floor and once; "He pours wherever you are, Pokey." as he comes to the first flower; "I am." is out; the steam's card goes past its table;
   "One of these plants isn't like the others" is not said where the find lies under a cloth.
5. The boughs over the mist hang on silk; no painted bank behind a drop (ENG-LIGHT's boughMist); a brave heart on the last table.
**What I got wrong on the way:** I moved "I am." by guess three times before reading how the card queue drops a late line. My first margin for the table's end was too thin; its test caught it.

### What it costs, by touch (bots 1-40, c3bd6846c; tries lost a run, mean)
Normal: kid 1.4, child (fitted to the testers) 1.9, adult 1.0, middle 1.9, expert 1.4. Easy: 0 for all. It was 2.5, 3.6, 1.6, 2.2 and 2.4 this morning: most of what went was the unfair pour. **Under the lead's aim (4 and 2).**
Longer runs were tried at the last two tables (470, 560, 640 px) and in the long room (480, 600, 700): none made it harder.
By hand 1.1 (ENG-BOTS2, d8f81803a, REPORTED): sure 0, ordinary 0.2, child 1.3 tries a run, leaps only. Hardest leap for a child: 37 in 100 at x 16953 to 17533, ruled fair.

### Left, worst first
1. The level is easier than the aim, above. A decision for after release B.
2. Two of 360 plain-input plays need a lift (child, Normal, seeds 10 and 14: x 1672 and x 9059, walls of 168 and 172 px). Ruled: leave them. By touch nobody does.
3. "He pours wherever you are, Pokey." asks for a tap on a save that has not read it.

### Checks today
| check | on | result |
|---|---|---|
| tsc; World 5 level, rude, danger, mist, silk, wayside, tea tests (256) | c328157ac | PASS |
| lock, 3,264 builds, against the join's 967e46e5e with ENG-LIGHT a2e1a2f98 | c3bd6846c | only 5-6 moved |
| what changed after the lock: 5-6's laid stage, both settings, value by value | c328157ac against ae8cb86ff | 7 boughs marked as hung (drawn only) and one card's end; nothing else |
| castBots 1-40, touch, both settings | c3bd6846c | 360 of 360 unaided |
| drawcheck 5-6, both shapes | c328157ac | PASS |
| frame time against 4-3 (bar 1.2; REL-51's pairwalk) | ae8cb86ff | middle 0.76 upright, 0.87 sideways; p95 0.80, 0.88 |
| page plays, all 13 lines in order | c3bd6846c two, c328157ac one | PASS |
| castBots 1-40, plain input, both settings | 8191fab4f | 358 of 360 unaided |
| built page start to door, both shapes | 8191fab4f | four plays, four doors: adult seed 2, 216.9 s, no heart lost; kid seed 1, 191.7 s, 2 hearts lost |
| artUse | 0aaf516d3 | red, eight props nobody lays: the join's, known |
| whole unit suite | not run | the join's |

## LOOK AGAIN, the night of 12-22 (the pairs: look-again/pairs/)

### Cured, worst first
1. **Both flowers could be leapt past from the tablecloth's top** (11 of 24 plays Normal, 20 of 24 Easy). My test had only tried the floor, and I had called it proved. The ledge now stands 370 px off: 0 of 24, both
   settings, and the test proves it from every cloth's top (red on the old distance).
2. **He could not be seen under a table.** The cloth is thin over him, with the shade and legs behind him: he, and what falls on him, read at once.
3. **The tables were white slabs and the butlers' bough hung on nothing.** ENG-W5D's table (turned legs, gathered cloth) and one limb on vines.
4. **The flower did not say "thirsty", and three waits were dull.** It droops from a cup of dry earth; two pours on every setting, each lifting it, the second opening it. An adult spends 7 to 10 s there (was 11 to 14).
5. **The second flower asked the same as the first.** Now two butlers with hot tea, by turns.
6. The tea is one smooth stream with a soft splash, and falls on into the mist where nothing is under it. Lanterns lead down the steps to the door.
7. **Two of the level's lines were never seen** (page plays, 4 of 4): J6's rule puts a thing's first lesson before every other card, so the cup butler's lesson cut "I am.", which came back and held the next two off.
   My own still of 11:35 PM showed the start of it and I read past it. "I am." no longer comes back; "Tea, sir? It is always warm." is said by the butler who pours, over the second table, where every player stands
   and waits, and "It smells lovely." answers him.
8. **The first tea that burns is taught before it can** (the lead's words): "Steaming tea burns! Wait under the table.", by the flag before 6e, both settings. The level test goes red if an amber pour ever stands before it.
9. The thirsty flower's cup: pale cracked earth, then full and shining. It had looked like a cup full of tea.
10. My own fault on the way: the limb used the title's leaf, and artUse's falling-leaves test went red. Another leaf; the test is untouched.

### Left, worst first
1. **The first drawer reads as a small crate** with its ribbon loose. A stand-in picture; not cured.
2. **"Touch the door!" stands at the screen's edge before the door is in view**, upright. The engine's line on every stage (sanctuaryDoor.ts:98): named to ENG-W5D, as the lead said.
3. **A speech card can cover a butler's head or his tea.** ENG-W5D's (df3418c8e on his branch, not in this hash; REPORTED).
4. "Sorry! Not sorry. Sorry!" shows twice: the trolley's lesson cuts it, and it comes back during the ride. Harmless, and the same field that cured "I am." would end it; seen after the last proof, so not touched.
5. On a save that has read nothing, "I am." carries the "Tap here when you've read it" line under it, which blunts the joke.
6. The bots, the frame time and the built page start to door were run before the line changes and the new cup (no place, petal, pour or floor has changed since).
7. Child Normal seed 10 (fake input) is put past at the first dip: the one miss of 720.

### Checks tonight
| check | on | result |
|---|---|---|
| built page, start to door, upright and sideways | adult seed 2 on 0e9ee0738; kid seed 1 on 0c2350c40 | door reached in all four; adult 212.5 s, 2 hearts lost; kid 206.6 s, 3 hearts lost |
| tsc, generality, registry --stage 5-6; level, rude pieces, own rows, dot lines, wayside, artUse (123) | 2460f119b | PASS |
| art/ tests; wording tests (172) | 914fb7130; 6aa77900d | PASS |
| petals | 2dca07d41 | PASS (no petal changed since) |
| castBots 1-40, fake and touch, both settings | 2dca07d41 | 719 of 720 unaided (712 before), none under 2:00 (quickest 170.4 s) |
| tries lost by touch, seeds 1-12 | 2dca07d41 | Normal: kid 4 (3 to 7), adult 1.5 (0 to 3). Easy: 0 and 0. Crux at 86% |
| frame time against 4-3, tools/perf/pairwalk.mjs (bar 1.2) | 0e9ee0738 | middle frame 0.73 upright, 0.73 sideways; p95 0.58 and 0.74. PASS |
| stageQuality | 2dca07d41 | **2 red of 25, the same two on plain J7:** 5-9's length, and the flower-row sample (125, needs over 150: hand-made levels are left out of it) |
| lock against J7, 3,264 builds | 914fb7130 | only 5-6 moved. PASS (not run again: only lines and two drawings changed since) |
| lines on the page, a save that knows the moves, four plays | 2460f119b with ENG-W5D's df3418c8e merged in | all 13 lines and the steam line shown whole and in order in all four. The tool prints LATE on one, "He pours wherever you are": it is a hint timed to come after 8 s in place, and it comes while he stands at the flower |
| drawcheck, the whole unit suite | not run tonight | the join |

Everything below is the afternoon's report, on df8ff231, as it was accepted for release B.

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
- When a place is raised or moved, fly every leap from the floor BEFORE it: what he can now reach is new too.
- One butler never hits anyone who keeps running (he is late by design). Length alone asks nothing; two of them out of step do.
- If every player of one kind loses a try at one place, it is a trap, whatever the median says. Trace the moment before tuning anything.
- Two steps of the same height either side of a hill are painted as one floor through it: give the far side other heights.
- After a join, read the page's cards in order, not only whether each is there: a card that comes back ("+1", "again") is holding another off.
- A butler's line needs a butler on the screen when its turn comes: lay it where players stand and wait, and read that place off a play's log.
- Prove "he cannot get past" from every place he can stand, the tops of things included, not from the floor alone.
- Before using a leaf or a picture in a new drawing, grep the tests for its name: one may be counting on nobody else drawing it.
- A gap just past a single jump (165 px and 20 up) looks like one and is not: every adult fell once. Make it plainly a double (180 or more).
- A lesson's first turn should cost nothing. With hot tea the first flower was the hardest place in the level, at 53%.
- A card needs 4 s, which is 1,140 px at a run. Count a level's lines in that length before laying them; a line laid within 600 px of where he will stand and wait is never lost.
- Lay a line by place where the place itself proves the moment (a ledge only the drawer reaches), not by `on:`.
- Play the page after EVERY join. J5 took the two best lines away and no test went red.
- Of two butlers side by side, give them opposite sides (`stands`): they face each other, and it is funnier.
