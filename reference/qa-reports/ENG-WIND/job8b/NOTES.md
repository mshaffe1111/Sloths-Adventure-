# ENG-WIND job 8b notes

## RESUME (next session; the lead's ruling 5:22 PM ET 12-15: option (a) today, (b) next session)

**Held: the vine rule.** offWayUp takes a climbing vine on his wood whose top meets the way near where he left it.

- Where it is: `vine-back10.diff` (VINE_BACK 10), applied on t-eng-bot43b's code; `vine-draft.diff` is VINE_BACK 25. It is NOT committed.
- Its plant: FirstTimer.noVineUp. Its toy: the mist catch toy 4-37 (in the diff's notes and `offWay-vine-test.ts` in the scratchpad):
  - every tier s1-2: 3 → 0 rescues;
  - the noVineUp plant puts the 3 back;
  - the "never any trunk" row: a trunk 150 px short of the way is never chosen.
- 4-3 s1-2 with it: 3 → 0 (`castBots-4-3-vine-compare.txt`).
- Rows, 67 stages × every tier, seed 1, against job 8's head (`rows-compare-vine.txt`, VINE_BACK 25): 0 passes dropped, 14 better, 6 worse.
- At VINE_BACK 10 (`vine-back10-singles.txt`), three are still +1 rescue, each noVineUp-confirmed:
  - 6-6 kid Normal s1: 2 → 3 (the stall at x 15423, y 551, "the way on is 302 px up", rescued once more);
  - 6-8 adult Easy s1: 3 → 4;
  - 8-5 adult Normal s1: 2 → 3.
- The step:
  1. Trace those three, with and without noVineUp (`one.mts`, rtrace).
  2. Narrow the rule.
  3. Re-run the 67-stage rows against job 8's head: no stage down.
  4. Commit it with its test rows and the noVineUp plant.
  5. 4-3 should then read 0 rescues.

**Left out: rule (1), stillPlan taking a spot just behind him after a climb** (the lead: agreed). No row needed it once the vine rule cleared kid E s1.

## Shipped in 8b

- The process guard: t-eng-bot43b db01706c3. firsttimer.ts's one unguarded process read (FT_BROKEN in the "fell back down" stall).
- Its test, offWay.test.ts: with `process` taken away, the still toy's child N 2 run plays to its end. RED on dc8402434 (`red-process-5f43d9527.txt`); the plant is the base itself.
- It sits on job 8's line before 2b8e9f964, so job 8's accept covers it.

## Carried

- 4-3 keeps 3 bot rescues: kid E s1 x 7024/7159, expert N s1 x 8081. Traced in `job8/gates/trace-4-3-*.txt`: the mist room's catch floor, trunks back up not taken.
