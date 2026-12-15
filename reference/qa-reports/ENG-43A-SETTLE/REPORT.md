# ENG-43A-settle: a bud's empty pad settles back to its floor (code head 7f97dfa55, base 419951bf1)

**The fault** (found by DIRECT-43; the lead ruled at 3:44 PM ET on 12-15): a bud stayed at its top for good. After riding it up, he could
walk back across the risen pad and step off its near end into the room below, with the pad gone up and no way back: a dead end, Restart
only. 4-3's rooms 3 and 7 had it, and so did the 4-30 and 4-32 toys. patienceLocks searched growing states from the start, never a walk
back after a ride.

## What changed (file:line on 7f97dfa55)
- **`src/game/patience.ts`.**
  - `PATIENCE.sink` = 60 px/s and `sinkAfter` = 0.8 s (:76-77). stepPatience (:112, :121): a lifted pad that has been EMPTY for
    sinkAfter settles back toward its floor at `sink`.
  - It never sinks while he is on it, or over it in a jump (the new `over` argument). Its bloom stays open (level 1), so a second
    wait lifts him again.
  - A pad whose lift is above 0 is never "done for good". A half-raised pad left empty settles too, since it was the same dead end.
- **`src/game/w4Play.ts:334`**: `over` is true when he is on the spot, or anywhere over the pad's span (19 px past its ends) at or
  above its top. A pad never drops out from under a hop.
- **`src/game/puzzleCheck.ts` patienceLocks** (:847, the walk back at :919). After any ride, he may walk back across the risen pad and
  step off either end, landing `WALK_OFF` (30 px) past it on whatever ground is under that end. From there, too, the exit must still be
  reached. With `settles` (the engine's default, `PATIENCE.sink > 0`), the pad he left is back on its floor; without it, the pad
  stays at its top. A dead end is named: "... then walking back off the start end of spot N's risen pad (x ...), leaves him unable to
  reach the exit".
- **Tests changed to the ruled rule.** The old rule was "it never sinks, at the top it stays".
  - budRow.test.ts: the pure test now steps through the empty wait, the settle speed, the open bloom and the second lift. The real-engine
    test now has him wait for the pad to come back down, instead of hopping onto a pad held in the air.
  - shadeRow.test.ts: the bud he left is now in shade, open, with its pad on its floor.
  - stillRow.test.ts: the bud's best state is kept, as the mist's already was: full while it carries him.

## The proof (paths under reference/qa-reports/ENG-43A-SETTLE/)
| Check | Result | Log |
|---|---|---|
| touched (18 files, one run) | `# tests 192 # pass 192 # fail 0` EXIT 0 | touched-7f97dfa55.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged` EXIT 0 | lock-7f97dfa55.txt |
| RED/GREEN (budSettle.test.ts, 3 tests) | base `# pass 0 # fail 3`; head `# pass 3 # fail 0` | settle-redgreen.txt |
| plant 1: the pad never settles (sink 0) | `# fail 3` | settle-plants.txt |
| plant 2: patienceLocks without the walk back | `# fail 1`; put back, 0 files changed | settle-plants.txt |
| drawcheck 4-30 | `PASS (57 s)` EXIT 0 | settle-drawcheck.txt |

- **budSettle.test.ts, the check:** with pads that never settle, BOTH bud toys (4-30 and 4-32) are named as a dead end by the walk back.
  With the engine's settle, neither is, and validateStage passes on both.
- **budSettle.test.ts, the real engine** (both settings): he rides up, walks back off the near end onto the low floor. The pad settles
  back in 4.1 s, its bloom open. He walks on, a second wait lifts him, and he reaches the shrine.
- **Not this branch:** the RED/plants and the touched run ran in the main tree, which was clean at the head, because both scratch
  worktrees were busy with the mist row's runs.

## Pictures (pics/, real game, 390x844 and 844x390 at 2x; shoot-settle.txt has each state from the engine)
`4-30-settle-{closed,risen,settling,settled,risen-again}-*.jpg`:
- closed (level 0.03, lift 0);
- risen (lift 240, he on top);
- settling (he set down on the low floor, the pad empty, half way down at lift 120, its bloom open);
- settled (lift 0, open);
- risen again (lift 240).

## What I chose (the lead asked)
- **Speed:** 60 px/s, as fast as it lifted, so it goes back the way it came: a storey in about 4 s, after 0.8 s empty. A child who
  stepped off below is not kept waiting long, and it is far slower than a fall, so it reads as settling.
- **Look:** the bloom stays open as it lowers. The pad, the stalk and the bud move as one, as they do going up.

## Polish check
Upright and sideways, each state reads at a glance. Settling down, the painted stalk shortens under the pad's middle, and the bud rides
the far end. Nothing drops out from under him: it waits 0.8 s and never moves while he is over it.

Written 3:55 PM ET.
