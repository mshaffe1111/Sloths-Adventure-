# ENG-48B REPORT: ENG-46A's A1 ported alone onto 24cd71195 (for DIRECT-48's castBots on 4-8)

Brief: reference/handoffs/briefs-1215/eng-48b.txt (7f98a9b71). Started 3:57 PM ET Thu 12/17. Branch t-eng-48b, base origin/t-eng-48a
24cd71195. Code head **f5787fc93** (f5787fc9384ca4397308a5542570f401d6b40552).

## What changed
- tools/inspect/firsttimer.ts: from 02cad8d9a, A1 only. `taughtBefore(id, setting)` lists the moves an earlier stage of the stage's
  world taught, read from those stages' hints through dotGuide `moveOf`. A run with `knows` unset starts with them; `knows` set still means
  exactly that. NOT ported: A2 `wakeSteer`, diveTime.ts, eraRoll.ts.
- tools/inspect/firsttimer.test.ts: A1's test ("a move an earlier stage of his world taught is his from the start...").
- src/game/gen2/game.ts: 1185e555a's re-record of KID_RUNS_59, with its dated line. Measured here as 14, 16, 16, 16, 7, 7, the same as
  ENG-46A's. EASY_GOAL_59 stays 5. KEEP_SKILL (fruit, hide) is untouched.

## Checks
| Check | Counts line | Log |
|---|---|---|
| tsc | clean | |
| A1's test / the plant (taughtBefore off: `opts.knows ?? []`) | `# pass 1` / `not ok 1 ... 'ADULT/normal: on 4-6 he holds the leaf 4-2 taught from the start'` | logs/plant.txt |
| 5-9 kid runs re-measured with A1 | `[14, 16, 16, 16, 7, 7]` (= 1185e555a); after the re-record `# pass 2 # fail 0` | logs/kid59.txt |
| castBots 4-2, seeds 1-12, every bot, both settings, before / after | the two summaries are identical (diff empty) | logs/cast42-base.txt, cast42-after.txt |
| bots48, fake input, seeds 1-12 (8 toy rows, 5 bots, both settings, both shapes) | base `1512/1512 PASS`, rows identical to 671f4819d's; after `1512/1512 PASS`, **548 rows' `time` moved (-7..+4 s), nothing else** | logs/bots48-fake-base-24cd71195.txt, bots48-fake-f5787fc93.txt |
| The cause of the time move (an experiment, not committed: imports kept, the call off) | rows equal the base (0 diffs) | logs/bots48-exp-nocall.txt |
| Lock record on 24cd71195 / check on f5787fc93 | `lock: wrote 3264 builds of 102 stages` / `lock: 102/102 stages unchanged` `EXIT 0` | logs/lock-record-24cd71195.txt, lock-base-24cd71195.json.gz, lock-f5787fc9384ca4397308a5542570f401d6b40552.txt |
| Touched, base 24cd71195 (74 files) | `# tests 795 # pass 794 # fail 0 # todo 1` `EXIT 0` | logs/touched-f5787fc9384ca4397308a5542570f401d6b40552.txt |

## A moved recording: ruled (a), re-recorded
The bots48 rows are my own tool log (ENG-48A's proof), not a game number. They moved because `threadFixtureLevel` gives every toy
miniIndex 9 in World 4 (from 4-1). With A1, a toy bot therefore brings everything 4-1..4-8 taught (climb, crouch, double, glide, grab,
jump, leap, punch, push), as a player at 4-9's place would. Every end and verdict is the same, and so are the rescues, turn-backs, lives,
hits and stuck spots. Options: (a) keep A1 and take the new rows as the record; (b) the toys pass `knows: []` to keep a first-timer on a
toy. Sent to the lead at 4:25 PM. **RULED (a) by the lead at 4:27 PM**: keep A1; logs/bots48-fake-f5787fc93.txt is re-recorded as
the record, with its dated reason line (line 2).

## Learned
- A toy row inherits its world position from its config (miniIndex 9). Any rule keyed on "earlier stages" reaches the toys too; check
  the toys' rows as well as the real stages' after such a port.
