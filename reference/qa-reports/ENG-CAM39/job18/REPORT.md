# ENG-CAM39 job 18: rescueWait.test.ts finds its puzzle room by what a stage lays

Branch t-eng-rw41. Code head **e4909c3c5**, accept vs base **7b9eff36f** (release-0.10.12's freeze). Brief
reference/handoffs/briefs-1215/eng-cam39-j18-19.txt (the lead's). Started 9:47 AM ET; gates ended 10:26 AM ET.

## What it does
The test proved firsttimer.ts's rule (a rescue inside a puzzle room's 3 s wait is not undone by the wait) on the OLD 4-1 seed 10's
knot-pulley room. The hand-made 4-1 lays no puzzle room, so on 4-1's release it read null rooms (CI 49468104602, rolled (4)). Now it finds
its room by what a stage lays: the first stage in the game's order (seed 1) whose build has a puzzle room with a put-past spot, a floor in
its box at least 200 px from that spot, and a rescue on. Today that is 2-8 room 0. Same assertion, same 3 s wait, same rescue, 12 s.
A toy scan (seed 1, every stage, 36 s) found 18 stages that lay such a room; the test stops at the first.

## Counts
| check | result |
|---|---|
| the old test on 7b9eff36f | "Cannot read properties of null (reading 'rooms')", EXIT 1, CI's red (old-red.txt) |
| plant: firsttimer.ts placeAt without `this.puzzleWait = null` | red: "2-8 room 0: rescued to 1310,560, then put back past the room at [{x 916, y 600, t 3.03}]", EXIT 1, reverted (plant.txt) |
| GREEN | 1/1, EXIT 0 (green.txt) |
| tsc | 0 (tsc.txt) |
| rolled shard 4/10 (the one that holds it: storyTipScan, library, libstage 3/3, clockRide, rescueWait, tempoToys) | PASS, EXIT 0 (rolled4.txt) |
| touched vs 7b9eff36f | 1 file (rescueWait.test.ts), 1/1, EXIT 0 (touched-e4909c3c5.txt) |
| lock vs the record on 7b9eff36f | lock: 102/102 stages unchanged, EXIT 0 (lock-e4909c3c5.txt, lock-record-7b9eff36f.txt) |

## Rough, plainly
- The fixture is whichever stage comes first in the game's order with such a room. If 2-8 changes, it moves on to the next one by itself
  (3-5, 3-6 ... on today's builds); if no stage laid one, the test fails, saying so.

## Lessons applied
Fixed at the root (found by what is laid, not by id); RED shown on the old fixture, a plant for the rule, then green; the shard that
failed in CI run whole; chunked/sequenced long runs, at most 2 worktrees.
