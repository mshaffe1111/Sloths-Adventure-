# ENG-TESTS: three stage-reading tests learn 3-7's and 3-8's pieces (the reads fixed, no rule loosened)

Base d465c3eb711bfa1b615cbd999ce2ad51833d338c (ENG-SLOT's final; the lead's change at 5:00 PM from f55b1115). Branch t-eng-tests.
Opus 5.5, high. Same session as ENG-SLOT/ENG-HUSH. Start 4:59 PM ET (date). End: FILL. Budget 30 min, hard stop 6:15 PM.
Early head 12cfa4fde at 5:03 PM, sent to the lead, DIRECT-37, DIRECT-38 and REL-1211. FINAL CODE HEAD: FILL.

## What changed
1. `src/game/levels.test.ts` 'a flag every ~1500px': `flagGaps(stage)`. A stage whose checkpoints carry `order` (a loop,
   DirectLayout.flagsMet; the engine takes them in that order, gen2/tower.ts flagFurther; levelCheck reads it) is walked in THAT order
   from the SPAWN's x: each |dx| < 2300, the last within 2000 of the exit. Every other stage exactly as before (by x from 0). `order` is
   read loosely (`(c as { order?: number }).order`): the field is not on this base's checkpoint type yet, it lands with 3-7.
   A unit test: a loop in met order green; PLANTED one met-order gap of 2400 -> RED with its text; no order -> by x as before.
2. `src/game/stageQuality.test.ts` FORK_POP_0107: `ROWS_0107`, 3-6/3-7/3-8's rows copied from main bdd0b7720 src/game/stagePlan.ts:100-102
   (3-6 relic_hunt "Grandma's Things" 5; 3-7 relic_hunt 'Which Fern?' 6; 3-8 vine_runner 'Thorn Vine Swing'). `oldStage` puts the
   row back in STAGE_PLAN for its one synchronous build (the config, generateAllLevels, and the stage both read the plan), then restores
   it, with the direct file set aside as before. Any other id builds from its row as it stands.
3. `src/game/thread.test.ts:219`: the 3-3/3-4 special cases are ONE map `LAYS` (3-3 threads+fuse+eyes; 3-4 threads, no fuse, no eye
   pair), held EXACTLY on both settings; a direct level not in it (and the sample 1-1, 3-1, 6-3) lays none and gets no thread piece.
   3-7 and 3-8 each add their own line when they merge this.
4. Docs (the lead's two faults of mine in ENG-SLOT): `reference/methods/gates.md` slotcheck's row renumbered 8f (it shared 8d with
   storyTipScan), placed after 8e; its wording and `tools/engine/slotcheck.ts`'s header now say what is true after ruling A: the generator
   never judges slots (slots:false in its rolls), a finished stage's own test refuses an unlisted slot, the gate catches one in a live roll.

## Proof (logs in `reference/qa-reports/ENG-TESTS/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | exit 0 | inline |
| flagGaps unit test (planted 2400 gap inside) | `# pass 1 # fail 0` | flaggaps-unit.txt |
| 3-7 at 8355a74fc through the new read (my levels.test.ts on it) | FILL | levels-flags-on-8355a74fc.txt |
| thread map | `# pass 1 # fail 0` | thread-map.txt |
| PLANTED: 3-4 laying an eye pair (level34.ts, temporary) | RED `# fail 1`: "3-4 normal: what it lays", `eyes: true` vs false | planted-3-4-eye-pair.txt |
| fork counts: f55b1115 / mine / my head merged into RC 3d1c7e466 (scratch da37b04f3) | FILL | forks-*.txt |
| the three files whole | FILL | files-whole.txt |

## Learned
- A test that reads every stage must read the piece's own data (met order, the old row, the level's own map), never a list of ids.

Cost: FILL.
