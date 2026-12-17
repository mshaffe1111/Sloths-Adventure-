# ENG-46B: the bot rides her wake from flat ground (4-6's second crosswind)

Base eedc2c96a, branch t-eng-46b, code head **5ba0b91c7** = base + ENG-46B (tools/inspect only; no game code, no stage data) + the
merge of t-eng-46a 879bc6b6f (the lead, 1:57 PM: ENG-46A's corrected head; e1574633e). Jobs: (1) the brief's fault; (2) the lead's
1:48 PM add: the bot out of a basin and in again. (3) (the child's lip waits): dropped by the lead's 2:17 PM rule, the final head
has no child rescue at a lip (none anywhere). Opus 5.5 high.

## The cause (CHECKED by me: a probe on diveStep and the route, `tools/scratch` not committed; trace in the checkpoint message)
Two parts, both in the bot's own tools:
1. **The route's way into a wake from flat ground** (`tools/inspect/route.ts`, plat->draft, was :787-792). The take-off was
   `clamp(column middle, ext(A))` on the floor A the stage check linked to the wake. On 4-6 C2 that floor is C1's far shelf
   (12060-12860); the ground on to the lip (12860-13280) is a second floor at the same height. So the way rose as a straight line from
   x 12860, 420 px short of the lip, and every point he was led to was in the air over or behind him.
2. **diveStep's direction** (`tools/inspect/firsttimer.ts` diveStep, was :8156): `dir` from that in-air point's x alone: 0 over him,
   -1 once he walked on under the line, so `ahead < 0`, the wake was skipped and he walked back. Every blow the same, to the cap.

**(2), the twist (CHECKED, probe on kid N seed 1 after (1)):** after a let-go into the twist's basin he DID climb its vine (16724) back
to the lip. The ride from standing there failed: diveStep pressed Jump with one frame of steer; in the air his steer followed the
route's point straight over the lip (dir 0), so he rose at x 16685-16713 and came down on the lip, short of her column (16740-16920),
blow after blow, to a rescue. C2's basin needs nothing more: after (1) no run of any bot is rescued there.

## What changed
- `tools/inspect/route.ts:788-792` and `levelRun` (:812): the ride goes in from the end of the floor he walks on to it: A and the still
  floors joined end to end at its height, toward the column. A floor that is not still keeps its own extent.
- `tools/inspect/firsttimer.ts:8172-8175` (diveStep) and `Progress.runsFrom` (:908): with the point he heads for more than 40 px over
  him, his way along the floor is the way the route runs on from that point.
- `tools/inspect/firsttimer.ts:8233-8242` wakeSteer (JUMPED IN), `rideJump` (set at :8201 where diveStep jumps in), and
  `DIVE_SKILL.jumpIn` 1.2 s (:1627): for that long after he jumps into a blowing wake from its lip or its foot, before it holds him, he steers
  for its column at his height (not after a let-go, foldUntil).
- `tools/inspect/firsttimer.test.ts`: four tests (below). No stage id, world number, seed or x in the code (generalitycheck PASS).

## Proof table (every log under `logs/`; heads by hash in each log's first line)
| Bar item | Counts line (copied) | Log |
|---|---|---|
| RED on eedc2c96a: the four tests (toy, 4-6 kid N seed 1, diveStep's way, the jump-in steer) | `# pass 0` `# fail 4` | `red-base.txt` |
| GREEN on 5ba0b91c7: the same four, in the whole file's run | firsttimer.test.ts: `# tests 25` `# pass 25` `# fail 0` `EXIT 0` (its tests 22-25 are these four) | `touched/touched-5ba0b91c7.txt` |
| Toy: 4-93's crosswind, its low path laid as two floors (0-1080, 1080-1500): the route goes in from the lip; kid+adult x N+E castRun PASS | red on base (route x0 1080; all four runs to the cap, probe), green on head | `red-base.txt`, `touched/` |
| 4-6 real engine, kid N seed 1: on C2's far shelf with no rescue or life lost, then to the shrine with no rescue | base: `end time at 400.0 s`; head: ok | same |
| Plant P1: route take-off back to `ext(A)` | `# pass 3` `# fail 1` (the toy) | `plants/plant-P1.txt` |
| Plant P2: diveStep's dir from the target alone | `# pass 3` `# fail 1` (diveStep's way) | `plants/plant-P2.txt` |
| Plant P3: the jump-in steer out | `# pass 2` `# fail 2` (4-6 seed 1, the jump-in steer) | `plants/plant-P3.txt` |
| castBots 4-6 1-40, every tier, both settings | `360/360` end at the shrine, `360` PASS, `0` rescued (table below) | `castbots-4-6.txt`, `castbots-4-6-rows.jsonl` |
| castBots 4-2 1-40 both settings, before (eedc2c96a) / after (5ba0b91c7) | 360/360 PASS both; the summary and all 360 rows identical | `castbots-4-2-before.txt`, `castbots-4-2-after.txt` (+ rows) |
| diveBots, the five dive toys, seeds 1-12, before / after (extra) | `540/540 PASS, 540/540 CLEAN` both (times move 0-3 s) | `divebots-before.txt`, `divebots-after.txt` |
| tsc on 5ba0b91c7 | `EXIT 0` | `tsc.txt` |
| touched, accept form (`--base eedc2c96a`, the merge named in its 2nd line) | `178 files, # tests 1847 # pass 1836 # fail 9` `EXIT 1`: all 9 fails INHERITED (5 files, each red alone on the base, below) | `touched/touched-5ba0b91c7.txt` |
| lock vs eedc2c96a's record (made on the base) | `lock: 102/102 stages unchanged` `EXIT 0` | `lock/lockall-check-5ba0b91c7.txt`, `lock/lockall-record-base.txt` |
| generalitycheck on 5ba0b91c7 | `26 literals, 26 known` `PASS` | `generality.txt` |

### castBots 4-6 on 5ba0b91c7 (before: eedc2c96a, DIRECT-46 r2 castbots.txt)
| bot setting | before PASS | after PASS | after median | rescued |
|---|---|---|---|---|
| kid normal | 0/40 | 40/40 | 135.7 s | 0 |
| kid easy | 0/40 | 40/40 | 130.9 s | 0 |
| adult normal | 0/40 | 40/40 | 135.7 s | 0 |
| adult easy | 0/40 | 40/40 | 131 s | 0 |
| child normal | 22/40 | 40/40 | 402.5 s | 0 |
| child easy | 27/40 | 40/40 | 221.7 s | 0 |
| middle normal | 25/40 | 40/40 | 217.4 s | 0 |
| middle easy | 19/40 | 40/40 | 173.3 s | 0 |
| expert normal | 25/40 | 40/40 | 189.2 s | 0 |

No run is rescued anywhere, so there are no rescue spots to list. Hits: child N 8 ("other"), base 5; no lives lost. Between (1) and (2)
(a30f3c8a1, scratch) the 9 rescues were: the twist's basin (kid N 1, 14, 19, 39; child N 1, 30, 38), C1's far shelf 12443 (child N
12, the same spot on base), 16444 (middle N 30). (2) cleared them all.

## Found, not mine
- **Inherited reds in touched (5 files, 9 tests), each run alone without ENG-46B:**
  - tools/validate/validate.test.ts tests 40-43 (route drops, rotten wood): on eedc2c96a `# pass 39 # fail 4`
    (`inherited-validate-base.txt`). None is the draft edge.
  - src/game/stageQuality.test.ts tests 1 and 8: `4-6@null: typical 119 s` (floor 125) and the ascent floor: on eedc2c96a
    `# pass 24 # fail 2`, and on eedc2c96a + the merge of 879bc6b6f WITHOUT ENG-46B the same `# pass 24 # fail 2`
    (`inherited-stageQuality-base.txt`, `inherited-stageQuality-merge-without-46b.txt`). On 879bc6b6f alone it passes 26/26 only
    because that branch has no level46.ts (`inherited-stageQuality-879bc6b6f.txt`). The time model (src/game/stageTime.ts) does not
    import the bot's route; 4-6's time is DIRECT-46's (4-6's data), not this lane's.
  - src/game/w4Puzzles.test.ts test 4 ("4-6 in the real engine: ... pinwheel", rooms null: the old 4-6 puzzle room): on eedc2c96a
    `# pass 4 # fail 1` (`inherited-w4Puzzles-base.txt`). A stale test of the old 4-6; DIRECT-46's or the lead's call.
  - src/game/walkUnderSlot.test.ts test 6 ('a plank with room past its end'): on eedc2c96a `# pass 6 # fail 1`
    (`inherited-walkUnderSlot-base.txt`).
  - src/game/zones.test.ts test 7 ('4-6 should have no zones'): on eedc2c96a `# pass 20 # fail 1` (`inherited-zones-base.txt`).
    4-6 now lays gusts; DIRECT-46's or the lead's call.
- The stage check links the earlier floor to the wake (levelCheck's graph). It is the check's reach, not the bot's, so I left it.
- (3) the child's lip waits (job D's one-cycle clock): not worked. On the final head 4-6 has no rescue at any lip (none at all), so
  per the lead's 2:17 PM rule it is dropped; the one-cycle clock may still bite a slower stage.
- P1 alone no longer turns 4-6 seed 1 red: with (1)'s route fix out, diveStep's way (P2's part) and the jump-in steer carry that seed
  across C2. The toy still goes red on P1. Each part is held by at least one test.
- I read the lead's 1:48 and 1:57 PM messages only at about 2:16 PM (I did not read the queue at checkpoint 1); the runs on the
  unmerged head were stopped and all bar runs redone on the merged head.

## Learned
- A route point in the air is no direction for a walker: read his way from the way the route runs on, and take a ride's way in from
  the end of the floor he can walk, never from the node the check happened to link.
- A toy of the stage's exact shape (here 4-93 with its low path split in two) reproduced a fault 4-93 itself hid.
- Read the message queue at every checkpoint: a merge order sat unread for 20 minutes and cost a re-run.

## Lessons applied
Fault confirmed in code before the change (file:line); red on base, green after, each part planted out; fixed in the tools for every
stage (no level data touched); 4-2 proven unmoved row by row; long runs in clean worktrees with `EXIT n`.

## Hours and cost
Session from 1:45 PM ET (get_session created_at) to about 3:10 PM ET: about 1 h 25 (budget 1 h 15, hard stop 1 h 45); about 25 min
of it waited on touched (darkBots.test alone is about 37 min). Cost: not shown by get_session; the lead's ledger.
