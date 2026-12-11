# ENG-38C: the level check knows the bead's light; the room check knows the cradle and the light-only ledge

Base e143ed46e (ENG-38B's code head, the lead's change to the brief). Branch t-eng-38c. Opus 5.5, high. Same session as ENG-37C.
Start 2:04 PM ET (date). End: FILL. Clock 40 min, hard stop 1 h. Early heads: c099bf335 (bead light), 524d498d8 (+ 3-82's gate2).
FINAL CODE HEAD: FILL.

## What changed
- `src/game/beadCheck.ts` `beadLight(room)`: where a bead room's bead can lie and light: landed on each light-only ledge where
  `beadThrows` lands it, or set down anywhere on the room's ground; light ITEM.bead.light (200), no new constant.
- `src/game/levelCheck.ts` dark-zone gap rule: a gap with no zone light passes only if its middle (x; y between its two lips) lies
  inside a bead room's box and the bead lights it. Outside bead rooms exactly as before. The zone rule runs on `kitSolved(stage)`, which
  drops the kit, so the kit path hands that walk the stage's bead rooms (`CheckOptions.beads`, lazy: worked out only if a dark gap asks).
- `src/game/puzzleCheck.ts` (3-82's "gate2 can never be opened": the room CHECK not knowing three play facts; toy data untouched):
  1. the CRADLE (it had none): a glowing thing set in (a set-down spot at the cradle) or thrown landing in its mouth (CRADLE.mouth)
     latches it for good, the bead goes home to his feet, the latched cradle glows (CRADLE.light) (puzzlePlay cradleAt/latch/lights);
  2. a thrown GLOWING thing flies with the light-only ledges solid (`flightLit`): in play its own light makes each solid as it comes,
     and its body (r 12) can only touch a ledge its light (200) already reaches;
  3. a shown ledge never goes out from under his feet (`litOf`: lit while he stands on it), as puzzlePlay.ts:1556.
- Why change 2 is exact for collisions: a body of r 12 (the bead) can only touch a ledge within its own 200 px light, which shows the
  ledge before contact; so "every unlit ledge solid" changes nothing a flight could not meet in play. The same holds for any glowing
  thing whose light exceeds its radius, which is why it also reaches the mushroom (see Open).
- Tests: `beadHall.test.ts` (3-83 validates [] both settings and its pit's gaps are bead-lit; a 500 px pit in the room the bead cannot
  light still fails; a dark gap outside any bead room still fails); `shaftHall.test.ts` (3-82 validates [] both settings).

## The throw ("reading 'startsWith'")
Not reproduced on b86576263 or e143ed46e (layDirect and generateStage, in and out of withFixtureConfig, validateStage and
validateAsJudged). The startsWith throw was a probe artefact (bare config), withdrawn by DIRECT-38 (the lead, 2:10 PM).

## Proof (logs in `reference/qa-reports/ENG-38C/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | `npx tsc --noEmit -p .` exit 0 | inline at each head |
| own test files (beadHall, beadCheck, shaftHall, puzzleCheck) | `# tests 39 # pass 39 # fail 0` EXIT 0 | own-files.txt |
| PLANTED 1: zone-lights-only rule | the two 3-83 [] tests RED, `# pass 2 # fail 2` EXIT 1 | planted-1-zone-lights-only.txt |
| PLANTED 2: no cradle | 3-82 [] RED both settings, `# fail 2`, "gate2 can never be opened" | planted-2-no-cradle.txt |
| PLANTED 3: unlit ledges not solid in a glowing thing's flight | 3-82 [] RED both, `# fail 2` | planted-3-ledges-not-solid-in-flight.txt |
| PLANTED 4: the ledge leaves from under him | 3-82 [] RED both, `# fail 2` | planted-4-ledge-gone-from-under-him.txt |
| every test importing levelCheck / puzzleCheck / beadCheck + touched.ts (95) = 108 files (+ validate.test.ts below), on 524d498d8 | `# tests 1103 # pass 1101 # fail 1` EXIT 1 (+ standing TODOs). THE FAIL: w3Puzzles.test.ts:61 `seed 1: glowHigh-2 can be done without lifting the light`; passes alone on base (w3puzzles-base.txt); on head it passes with change 2 (flightLit) removed and fails with change 3 removed: CHANGE 2 causes it (a thrown mushroom now lands on 3-2's high light-only ledge). See "Open" | bar-tests.txt, bar-test-list.txt |
| validate + world1 base vs head | both `# pass 38 # fail 12`, the 12 fail names identical (diff) | validate-world1-*.txt |
| validation lock: 102 live stages x 4 layouts x 2 settings, base vs head | `816/816 builds byte-identical` (cmp) | vallock-*.jsonl |
| lock vs e143ed46e (--layouts 8) | `lock: 102/102 stages unchanged` EXIT 0 | lock-base.txt, lock-head.txt |

## Open (told the lead 2:45 PM, his ruling below)
- Change 2 makes a thrown MUSHROOM (light 230) land on 3-2's glowHigh high ledge, so the room solves without lifting the light. If
  play agrees (its own light shows the ledge before it touches: the same argument as for the bead), 3-2's glowHigh room has a real
  bypass and the old check hid it; if not, change 2 is too wide. NOT proven in the real engine. 524d498d8 should not merge until it is;
  c099bf335 (the bead light alone) does not touch puzzleCheck. RULING: FILL

## Found, not mine
- validateStage THROWS "Cannot read properties of null (reading 'plats')" on a kit stage whose spawn stands over no platform (seen
  cutting 3-83's floor under the spawn in a test draft): the room check's graph is null when the walk fails at once. A real throw.

## Learned
- A piece the game knows and the check does not shows up as a level failing a true rule: when a check fails a toy, find the play code
  for the piece (puzzlePlay) and mirror it in the check, one fact at a time, each with its own planted RED.

One logs-only commit ("bar logs in flight") carries the lead's session id in its Claude-Session line by my slip; not rewritten.

Cost: FILL.
