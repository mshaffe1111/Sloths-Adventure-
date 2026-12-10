# ENG-RAIL: the bots wait out a sleeping head (3-5 roll 32)

**NEXT STEP:** the lead merges t-eng-rail (head named in the last commit) into the next release batch. Bot only: no stage, no hunter and
no engine file changed, so no layout moves and the lock is not needed (the bots do not build stages). No open item on this job.

Base 717888b01, branch t-eng-rail, every commit [skip ci]. Lead rulings: CP1 accepted 11:17 AM, CP2 accepted (cost included) 11:35 AM.

## The WHY (CHECKED by me: a per-frame trace at base, `tools/inspect/railTrace.ts`, log `logs/trace-s32-middle-easy-base.jsonl.gz`)
At 717888b01, 3-5 roll 32, middle Easy: shrine, 306 s, rescued x1 (stuck x13038 from t 109.6 for 20 s). There are four wakes, and each
one falls in the same frame as its tell. His own creep woke the head, and he was moving in its light in that frame. The creep carries
140 px, and Easy hears x0.75, so 105 px:

| frame | t | head | head x | his x | head from him |
|---|---|---|---|---|---|
| 1930 | 64.33 | 2 (loop 10250-11200) | 10383 | 10424 (vx 87) | 41 px behind |
| 2292 | 76.40 | 2 | 10997 | 11097 | 100 px behind |
| 3287 | 109.57 | 3 (loop 13200-13700) | 13519 | 13436 | 83 px ahead |
| 3670 | 122.33 | 3 | 13252 | 13156 | 96 px ahead |

**The loop on head 3:**
1. It hunts. He runs back to the curtain (12925-13075) and hides.
2. It searches, goes to his spot, looks for 2.5 s, and falls asleep 24 px from him (t 119.97).
3. His answer to "asleep" has no reaction delay, so he creeps out in that same frame.
4. Its loop end is 13200. It drifts at 23 px/s, and his creep averages about 50 px/s, so he closes a 160 px gap to 96 px in 2.37 s.
5. It wakes, and the loop repeats until the rescue.

So cause (a) makes the loop. Cause (b) is real: in each 8-10 frame reaction window he walked on 79, 69, 7 and 8 px. But the tell had
already begun each time, and a tell only stops if he is hidden (rail.ts, the tell case). So (b) changes nothing on seed 32.

## What changed (all tools/inspect; CHECKED)
- `firsttimer.ts:5752-5765` **(b) reaction carry** (SKILLS.railReact): through his reaction delay he repeats his last rail answer.
  Still stays still, a creep stays a creep, and a run to the light keeps running. He never drops into his ordinary walk, and he never
  goes still at the instant of a wake (that would be no reaction at all; lead ruling).
- `firsttimer.ts:5770-5940` **(a) waiting it out** (SKILLS.waitOutSleeper), in railAnswer (the old railPlan body):
  - `:5839` On the leaves, he holds still while his creep would come within a sleeping head's hearing (HUSH.leaves.creep x hearOf,
    +20 px) in the next 0.6 s. The check reads the head's drift (its facing and its loop ends) and his pace anywhere from 25 to 65 px/s.
  - `:5856` A head coming at him turns at its near loop end. If he waits less than its reach past that end, it passes him twice. So he
    creeps on past that band when he can get there first (at 40 px/s); otherwise he waits short of it, stepping back while it is well
    out of reach.
  - The hold ends the way a tap ends (no late lift-off). Tap pairs at 173 px/s had made a walk-sound step, which carries 225 px on Easy.
  - The lead-in to the leaves is now 40 + 0.3 x vx, so a walk brakes before its first step sounds.
  - `:5770` The wait is capped at two of the head's loop drift periods.
  - `:7506` While he waits out a head, the no-progress clock HOLDS (it does not reset). This is the harness's existing ENG-WATCH treatment
    for a watcher's pass (lead ruling: not a loosening).
- `firsttimer.ts:1222`, `castBots.ts:48,70`: each row carries `railHeld` (his seconds held, in total and the longest single wait).
- `castBots.test.ts:823`: the planted check. `railTrace.ts`: the trace tool.
- No stage id in code; seed and stage named in comments only. generalitycheck PASS.

## Proof (CHECKED by me unless marked; logs in `reference/qa-reports/ENG-RAIL/logs/`)
| bar | base 717888b01 | t-eng-rail | log |
|---|---|---|---|
| a. castBots 3-5 1-40 | 8 lines 40/40; middle E **39/40** (seed 32 rescued x1); lives 0 | **every line 40/40, rescues 0, lives 0 on all 9 lines** | base-35.txt, fix3-35.txt |
| a. seed 32 middle E alone | shrine 306 s, rescued x1 | shrine **362.2 s, 0 rescues, 0 lives** (held 119 s) | fix3-35-rows.jsonl.gz |
| b. planted: old policy on seed 32 | n/a | skills off: rescued (assert >=1) PASS; on: shrine, 0 rescues, 0 lives PASS | plant.txt, fix3-castBots-test.txt |
| c. castBots 3-3 1-12 | 12/12 every line | **byte-identical summary** (12/12 every line) | base-33.txt, fix3-33.txt |
| c. huntedBots 3-90 1-3 both | every tier 3/3 to the door, 0 strands, child N catches 7, lives 1 | every tier 3/3, 0 strands, child N catches 5, **lives 0** | base-hunted.txt, fix3-hunted.txt |
| c. firsttimer.test.ts | 18/18 | 18/18 | base-/fix3-firsttimer-test.txt |
| c. castBots.test.ts | 28/28 | 29/29 (new: the plant) | base-/fix3-castBots-test.txt |
| d. tsc / generalitycheck | | clean / PASS (26 literals, 26 known) | generality.txt |

**Cost of the waits on 3-5 (lead asked; CHECKED, fix3-35-rows against base-35-rows, same seeds):**

| line | median (base → fix) s | held total, median / worst s | longest single wait, median / worst s | time vs base, median / worst s | tangles (base → fix) |
|---|---|---|---|---|---|
| kid N | 224 → 287 | 58 / 59 | 9.6 / 9.6 | +63 / +66 | 11 → 0 |
| kid E | 234 → 352 | 130 / 130 | 13.4 / 13.4 | +117 / +128 | 0 → 0 |
| adult N | 228 → 247 | 45 / 74 | 9.6 / 17.4 | +21 / +65 | 0 → 0 |
| adult E | 243 → 275 | 54 / 145 | 13.3 / 24.4 | +32 / +110 | 0 → 0 |
| child N | 467 → 516 | 52 / 72 | 9.6 / 17.7 | +47 / +196 | 37 → 21 |
| child E | 344 → 385 | 56 / 115 | 13.3 / 25.1 | +53 / +123 | 0 → 0 |
| middle N | 262 → 322 | 44 / 59 | 9.5 / 18.1 | +61 / +95 | 5 → 7 |
| middle E | 276 → 360 | 114 / 131 | 13.4 / 13.4 | +85 / +101 | 0 → 0 |
| expert N | 252 → 293 | 56 / 75 | 9.6 / 18.1 | +43 / +84 | 8 → 1 |

The shortest run is 247 s, so the 2-minute floor is never touched. The waits are slow because the heads drift slowly (23 px/s on Easy).

**Checks that read bot times or stillness (lead's extra check; CHECKED, 3-5, base vs head):**
- **The inspector's first-timer pass with bands** (`inspect.ts --worlds 3 --stages 3-5 --firsttimer`):
  - Base: Easy has 2 findings (a "stuck, no progress 10 s" at x14300, and dot-quick); Normal has 1.
  - Fix: Easy 1, Normal 1 (dot-quick only). The stuck flag is gone.
  - The route pacing flags are identical.
  - The World 3 band gate (§1b, middle on Normal under 32) is flagged at base (14.2) and on the fix (15.6). It is inherited, scored here
    from 3-5 alone.
- **botBaseline** `--stages 3-5 --seeds 1-3 --detail`: base has 3 kid "stuck" flags; the fix has 0. Lives, hits and rescues are 0 in both.
- **tierBots.test.ts** (the 1-1 calibration gate: all 200 runs replay as committed): on the fix, **9/9 pass**
  (logs/fix-tierBots-test.txt). 1-1 has no roof-rail heads, so railPlan returns before any new code runs.
- **These read the route, not the bot** (not affected): analyze.ts deadTime, deadProbe.ts, the seed list's quiet line (listRules.ts),
  clockaudit.ts, and meecaPace.ts (its own bot, 5-M).

Nothing failed. No check was changed.

## Found, not mine
- **The head snaps.** A rail head that falls asleep outside its loop jumps to the loop end in one frame (rail.ts `rest`: `nx <= a` sets
  `nx = a`). On 3-5 roll 32 it jumped 13014 → 13200, 186 px. It is visible on screen and belongs to the hunter's line.
- **A hop from another bot skill.** On 3-5 middle Easy 4 (f1555, x10120) a hop that is not railPlan's lands him on the leaves at 268 px/s,
  which is a walk-sound step. With the wait in place it costs nothing (40/40), but it is another skill's hop near a sleeper.
- **The dot-quick flag** (Dot's lines under 10 s apart at the start of 3-5) is flagged on base and fix alike.

## Learned
- **A bot's wait near a slow drifter must be judged with the head's turn at the loop ends**, not by distance alone. Waiting near a loop
  end means two passes, and that runs into the 20 s rescue.
- **A creep is only as quiet as its fastest frame.** One extra press frame turns a creep step into a walk step (105 → 225 px on Easy).

## Time and cost
Started 11:13 AM ET; report 11:40 AM ET: about 30 minutes against the 1 h budget. One session, effort high. get_session shows no
dollar figure, so the cost is NOT REPORTED.
