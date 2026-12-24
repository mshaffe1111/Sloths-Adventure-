# DIRECT-64: 6-4 "Low Tide". State, 12-23, 3:48 PM

**State.** Pushed head c535239c7, on World 6's 769c4a856 (hull and brown rope in). The lead played it whole at 2175e7614, both shapes, and accepted it AS A ROAD; four points were to finish it. One is struck by the lead (how hard), one is laid (the swim before the gray wakes), two are the drawing's (ruled cuts in the sand).
**Exact next step:** ENG-W6A sends a hash about 5:00 PM with the sand's cures. Merge that hash, look at x 9076 to 9246 and x 12205, forty seeds, the 113 files that read 6-4, then the new hash to the lead by 5:15 PM; then READ-2 reads it cold.

## The lead's four points
| Point | State |
|---|---|
| 1. Ruled cuts at the hill, x 9076 to 9246 | with ENG-STEPFOOT (`ruled-cuts.jpg`); may not be there at 5:00 |
| 2. The step at x 12205 | cured in ENG-STEPFOOT's e641605ba, comes with the next hash |
| 3. The swim before it wakes | LAID: the wreck's other half (x 6080 to 6420) to dive under, then a climb to a door in it (x 5420 to 5650). The gray wakes as he reaches the door, and the fish that followed him bolt past him there (`the-door-in-the-wreck-film.jpg`, `the-wrecks-other-half.jpg`). The table hill is higher for it: steps of 100 and 110 px |
| 4. How hard | struck by the lead: ENG-BOTS2 read 0 / 0.4 / 3.4 (sure / ordinary / child) and it stays. ENG-BOTS2 reads the new stretch again |

## Checks
| Check | On | Result |
|---|---|---|
| directLevel64.test, tsc, level check both settings | c535239c7 | 9 of 9, clean, empty |
| the pace check (120 s or more, never over 4 s with nothing to do) | the new swim | whole: 151 s Normal, 150 s Easy, longest 3.9 s |
| castBots, a real thumb, seeds 1 to 40, both settings | the new swim, before the petals were thinned | 160 of 160 home, nobody lifted, median 2:23 to 2:24 |
| the same with the PLAIN press (not a phone's) | 1c47764d5 | 1 of 160: it wastes both hops at the last leap; with ENG-BOTS2 as a bot fault |
| petals.test | c535239c7's rows | 3 of 3. It was RED, and rightly: up to 12 petals on a screen. Now 79 petals, six at the most |
| floors read as floors (ENG-W5D, both shapes and settings) | 2175e7614, and x 4960 to 6424 at 244f45765 | 0 red |
| drawcheck, 6-4 alone, both shapes | a trial copy with hull and rope | pass |
| generality, known lists, picture sizes | 2175e7614 | pass |
| the lines, three plays | c535239c7 | all shown but one: Dot's first card at the door is lost on a bot that runs at once |
| whole suite, my half | 2175e7614 | RUNNING. The files that read 6-4 are through |
| whole suite, ENG-STEPFOOT's half | 2175e7614 | RUNNING |
| registry | | ran out of time beside the suite; owed alone |
| lock, frame times against 4-3, build and chunks | | NOT RUN; owed on the last head |
| roadmap check | | CANNOT RUN here: this copy has only recent commits |

**Reds in the suite, all traced:**
| Test | Whose | State |
|---|---|---|
| petals | mine | cured in c535239c7 |
| levelHolds | the test's: it took 6-4 for a World 5 level | cured by ENG-W6MUD, c884237e7, not in this base |
| realPlay | the test's: it takes all right of the door as past it | patch sent (`realPlay-cure.patch.txt`) |
| pickups | the test's: it does not know mud that holds a petal | patch sent (`pickups-stageModes-cures.patch.txt`) |
| stageModes | the test's: it allows "up" only for a climb | same patch |
| artUse | the base's (World 5 pictures); ENG-W6A confirmed it | not mine |
| gen2/darkBots | reads World 3, not 6-4 | ran 50 minutes alone without finishing and without a red: NOT a pass |

## Rough, named
1. The two sand places above.
2. No chair, no table. ART-W6. **OWED: a note in the level's row says how to put back the chair's line and the spoon's place at the table.**
3. Crossing the wreck's door over its top is open too: he may climb out onto it and walk. I leave it: it is slower.

## Whose work
The mud, footprints, sea, gray and hull are the World 6 piece builders' (ENG-W6MUD, ENG-W6TIDE, ENG-W6CLAW), the rope is ENG-W6CLAW's, laid with ENG-STEPFOOT. Mine is the level: where everything stands, its words, its tests.

## Learned
1. **A bot's road is not a child's.** Bots went through the cabins, and swam home deep. Ask of every hard place: can it be gone round?
2. **A place used twice must obey the rules twice.** Petals for the way out and for the way home each looked thin; together they were twelve on a screen.
3. **Trace the lines in a true run,** and when a tool says a line is lost, look at how the page does it before changing the level.
4. A climb of planks: 100 to 115 px a step, and never two steps under 218 px together, or a double jump skips one.
5. A long swim needs something hanging down and something standing up, in turn. One alone is a straight line at a new depth.
6. A row's `band` is read 48 px under the feet.
