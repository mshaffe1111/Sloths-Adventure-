# R-165.59: the child, middle and expert bots (11-11, Critic as builder; attempt 2)

Code: `tools/inspect/firsttimer.ts` (FT_CHILD, FT_MIDDLE, FT_EXPERT play Normal; FT_MIDDLE_EASY, FT_CHILD_EASY the same players on Easy),
`tools/inspect/tierBots.ts` (the CLI and the checks), pinned by `tools/inspect/tierBots.test.ts`.
Source: `tools/playtesters/profiles/` copied unchanged from t-w11-analyst@437a3a13 (P-numbers only). Every profile number below is
`tiers/<tier>.json` → `all.<setting>.<field>` unless named; a distribution `[p10, p25, p50, p75, p90]` is sampled (firsttimer.ts `drawQ`:
piecewise linear through the five points, tails carried on at the last span's slope). Times are the profile's ms / 1000.
Run: `npx tsx tools/inspect/tierBots.ts --stage 1-1 --tiers child,middle,expert --seeds 1-40 --setting both --calibrate`.

**12-25, DIRECT-59 (the held thumb, code a48a1df02 on t-eng-w6a-26's e004d8098; the lead's ruling, 12-24):** recommitted, taken once and kept as it fell. The rule that moved it: put back with the thumb still down, he stands till it is a NEW push; the hands lift and push again (`src/game/pushAgain.ts`: 0.3 s till they see it, the child 0.4 s, a tenth of a second off).
- **29 of the 200 runs moved** (finish 27, second presses 29, put-backs 16, rescues 2, a stuck note 1), the other 171 identical. One cause, measured on the first look at the same 1-1 (12-24): every path that parted did so 0.37 s after a put-back, never anywhere else (`reference/qa-reports/DREAM-82/held-thumb/200-runs.txt`).
- Put-backs over layouts 1 to 40: child Easy 6 -> 6, child Normal 119 -> 119, middle Easy 7 -> 7, middle Normal 23 -> 21, expert Normal 18 -> 25. No life in any run, all finish, rescues child Normal 2 -> 2, all five verdicts as they were.
- **The expert on Normal is recorded on layouts 1 to 160** (`recordLayouts`), ruled before one of them was seen: his put-backs are few and stand near the bound, and by forties the OLD game read 0.45, 0.53, 0.38 and 0.53 a run. He has **80 in 160 runs: 0.50, exactly on the bound of 0.50, which is unchanged.** It passes with nothing to spare: the next change that costs him one put-back more fails here.
- `top three pieces` stays judged on layouts 1 to 40, as it was made (`judgeRecord`): it compares only pieces with 5 runs on both sides, so more layouts bring in more pieces and it asks something else (on 160 the old game fails it too).
**12-26, the thin floors (ENG-W5D's 94dc28035: the engine picks the floor he came down on, never the wall close under it; it holds in every level), for 0.10.28:** recommitted, taken once and kept as it fell.
- **7 of the 320 runs moved** (child Normal 26 and 37, expert Normal 30, 47, 56, 116 and 127), the other 313 identical. One cause: with that one call put back all seven are the old record to the letter (REL-52, and ENG-W6A by themselves).
- Put-backs: child Normal 119 -> 117; the expert on Normal **80 in 160, 0.50, as before, exactly on the bound, which is unchanged**; layouts 1 to 40 of his 25 -> 25, which is 0.63 and over it, as since 12-25 (that is why he is judged on 160). No life in any run, all finish, all five verdicts as they were.
Run: `npx tsx tools/inspect/tierBots.ts --stage 1-1 --tiers child,middle,expert --setting both --calibrate` (no `--seeds`: the record's own layouts).

**The pin (enforced).** `tierBots.test.ts` runs in CLAUDE.md's checks and in CI (`.github/workflows/gates.yml`, job `rolled`). Any change to
1-1, the engine or the bots that moves a run fails it: re-run the calibration (the command above, all tiers, both settings, the record's own layouts),
check the table, and recommit `calibration-main.jsonl` in the same change.
**11-11, INT-1-1 (C1's re-lay, A1, the help):** recommitted on the re-laid 1-1; the runs the bots were calibrated on (0.9.5's 1-1) are kept as
`calibration-0.9.5.jsonl`. On the new layout the table no longer matches the testers' profiles, by design (no life lost in 1-1; put-backs a
run 0.05-2.05 against the testers' 1.5-3.8): the bots stand as calibrated on 0.9.5 until a play window on the new 1-1 re-measures them.

**11-18, INT-12 (ENG-24's run row, 2:54 PM ET):** recommitted because ENG-24 (t-eng-24@b0e94c85) added `ontoLog`/`fromLog` to every run row (tierBots.ts:39-40) without recommitting; the re-run (the command above) is line-for-line identical to the old file except those two fields, 0 in all 200 runs: no run moved (the table unchanged).

**11-19, INT-13b (t-build-24c's merge, 5:59 PM ET):** recommitted: ONE run of 200 moved, child Easy variant 25 (finish 303.6 -> 303.5 s; one more second press, 31 -> 32; w1-canopy-rungs-level 33.5 -> 30 s, w1-last-step-up 18.5 -> 22 s, lives and put-backs unchanged). Bisected with `tierBots.ts --tiers child --seeds 25 --setting easy`: main 6e7b85f8, INT-13's prep baf5d277, after ENG-285 29865500 and FIX-284 e95bed18 give 303.6; t-build-24c ALONE (98261a27) and the merge f993eb31 give 303.5, so t-build-24c's own change moved it and its branch did not recommit (tierBots.test replays three variants a tier and setting, and 25 is not one of them, so BUILD-24e's tierBots.test passed). The calibration and pieceSeconds rows are identical: the table unchanged.

**11-19, ENG-SMALL3 (R-165.317):** the pin now holds as written: `tierBots.test.ts` replays EVERY committed run (all 200, variants 1-40 of each tier and setting), not three variants a tier, and names each moved run with its fields; planted with BUILD-24c's case (child Easy variant 25 moved). About 4 min.

**11-20, ENG-CAGE-b (t-eng-cage @ 1f276d32e, 9:06 PM ET):** recommitted: TWO runs of 200 moved, both child Normal: variant 1 (finish 430.4 -> 426.8 s, put-backs 9 -> 8) and variant 12 (390.2 -> 417 s, 10 -> 9); lives and rescues unchanged (rescues 1 each). Cause, proved: ENG-CAGE's SET-DOWN LOOP rule (firsttimer.ts, set down at one place `tries3` times, no further: put past it, as three falls back are); with that one rule switched off (a scratch edit, not committed) both runs replay exactly as committed. The table's verdicts are unchanged (child Normal finish p50 406.7 -> 408.1 s against 444, put-backs a run 3.38 -> 3.33 against 3.4; w1-morning-path botP50 34 -> 33.5 s); every other line identical.

**11-24, ENG-26u (t-build-26-wip-26t @ 5ecec4018, release 4's branch):** recommitted: 120 of 200 runs moved (finish 119, put-backs 39, rescues 2: child Normal v12 1 -> 0 and v14 0 -> 1, child Normal's total 3 -> 3; no life and no end moved); the table keeps every verdict (child E, child N, middle E, middle N fail and expert N passes, as committed; no check flips). Causes, proved by the command above on chattr-frozen trees (reference/qa-reports/BUILD-26/b26u/calibration-<hash>.jsonl, compared with calcmp.py.txt): (1) committed -> b3e0a8206 (the merge of main into t-build-26) moves exactly child Normal v1 (437.9 -> 426.8 s, put-backs 9 -> 8) and v12 (390.2 -> 417 s, 10 -> 9): main's FETCH-CLOCK (ENG-CAGE-b 5bad38879, the line above, the same two runs to the same numbers); (2) b3e0a8206 -> 23cdb07e8 (floorAt and ENG-26s's relists) moves none; (3) 23cdb07e8 -> 5ecec4018 moves 120 (v1 and v12 again among them): ENG-26t's overSmall strip (tools/inspect/firsttimer.ts, 997f7e98c + 35ca56b16, the lead's ruling B), the only bot or engine file changed in that range.

**11-26, ENG-THUMB-h (t-eng-thumb-wip, code C14 1457e1daf, R-165.465, the lead's ruling A):** recommitted: 114 of 200 runs moved (finish 113, put-backs 36, second presses 111, rescues 1: child Normal v14 1 -> 0, child Normal's total 3 -> 2; no life and no end moved); the table keeps every verdict (child E, child N, middle E, middle N fail and expert N passes, as committed; no check flips). Cause: the kid-bot root fix C1-C14 (firsttimer's river, edge and log-lip path: the gap block's log read, the put-back spending the stand) moves the child, middle and expert runs on 1-1; the pin was not run on the earlier candidates. Measured by the command above on chattr-frozen 7bb313874 (code = C14), compared with reference/qa-reports/ENG-THUMB/tools/calcmp.py.txt: reference/qa-reports/ENG-THUMB/d/cal/calcmp-main-vs-c14.txt.

**12-11, ENG-FALL (t-eng-fall, code 8ee4c43f5):** recommitted: 55 of 200 runs moved (finish 54, per-piece seconds 54, second presses 43, put-backs 8; no life, end or rescue moved: rescues child Normal 2 -> 2), every moved run on a 1-1 variant whose build the fix moved (lock --layouts 40, 14 Normal and 18 Easy of 40; none outside them), the other 145 identical. The table keeps every verdict (child E, child N, middle E, middle N fail and expert N passes, as committed; finish p50 child E 293.9 -> 297.8, child N 408.1 -> 408.1, middle E 194.3 -> 194.1, middle N 203 -> 202.9, expert N 171.9 -> 172.6 s). Cause: ENG-FALL's fallJoints (gen2/pipeline.ts) lifts a seam pit floor and lays a catch bough level where 1-1 had a walk-under joint; the command above on 8ee4c43f5 (reference/qa-reports/ENG-FALL/logs/calibration-8ee4c43f5.jsonl).
**12-12, ENG-LIP (t-eng-lip, code fee74e33e, the lead's ruling A 10:45 PM ET):** recommitted: 34 of 200 runs moved (finish 34, put-backs 17, second presses 33; put-backs child Easy 8 -> 9, child Normal 118 -> 122, middle Normal 18 -> 20, expert Normal 15 -> 18; no life, no rescue and no end moved); the table keeps every verdict (child E, child N, middle E, middle N fail and expert N passes, as committed; no check flips). Cause, traced run by run (reference/qa-reports/ENG-LIP/logs/trace-calibration-34.txt): each parts at a walk-off the old lip hoist put back on the step he was leaving (engine.ts lipL/lipR); on the fix he goes down the step, or 1-1's wider landing (assistNow) lands him on the same floor.
**12-14, ENG-W4 (t-eng-w4base, the merge of ENG-LIP's base b0b5e3613 and ENG-FALL 87b913b61):** recommitted, the command above on the merged code: against ENG-LIP's file 54 of 200 runs moved, against ENG-FALL's 34, 11 equal to neither (the two fixes meet on the same walk-offs); no end, life or rescue moved against either. Every verdict kept (child E, child N, middle E, middle N fail, expert N passes); finish p50 child E 293.9, child N 409.7, middle E 193.8, middle N 202.6, expert N 171.6 s; put-backs/run 0.15, 2.98, 0.2, 0.57, 0.45 (reference/qa-reports/ENG-W4/logs/calibration-merge.txt).

**12-15, ENG-43A-BOTS (t-eng-43a-bots, code a2ada2ee2, the lead's 6:07 PM ruling 1):** recommitted: ONE run of 200 moved, child Normal variant 1, a label only: its "set down here 8 times" note (x 6855, t 101.4) now reads `rescued: true`, the rescue it fired (firsttimer.ts rescue(why): a loop's own note is the one a rescue flags, never an open one beside it; no note was flagged before). No finish, life, put-back, rescue or end moved. The re-run is the command above.

**12-22, ENG-AIRREACH (t-eng-airreach, code b7ee0dcca, the lead's yes, 12-22):** recommitted: NINE runs of 200 moved, all Easy, the other 191 identical. One cause: the old route ran through a step's stone (a 52 to 55 px step standing across the join of two floors at one height), the refused link is one no flight makes, and the route now goes over the steps. The route differs on seven of the 80 layouts of 1-1, all Easy (1, 3, 8, 12, 18, 30, 38), and all nine runs are on them. No life, rescue, stuck note or end moved; no limit or pass line changed. Traced and flown: reference/qa-reports/ENG-AIRREACH/REPORT.md.
- child Easy 1 (293.9 -> 291.6 s): p111 no longer runs on through step p110 to p107 at x 25,096; he hops over the steps.
- middle Easy 1 (202.9 -> 199.7 s, put-backs 1 -> 0): the same join.
- middle Easy 3 (finish the same, second presses only): p104 no longer runs on through step p103 to p100 at x 23,866; he hops over the steps.
- child Easy 8 (279.4 -> 289.3 s): p116 no longer runs on through step p115 to p112 at x 25,453; he hops over the steps.
- middle Easy 8 (180.9 -> 183.4 s): the same join.
- child Easy 12 (294 -> 287.7 s): p110 no longer runs on through step p109 to p107 at x 25,982; he goes over p109.
- middle Easy 12 (193.8 -> 190.5 s): the same join.
- child Easy 38 (301.4 -> 300.8 s): p84 no longer runs on through step p83 to p80 at x 19,195; he hops over the steps.
- middle Easy 38 (177.9 -> 181.7 s): the same join.

## Mapping: every field, its value, its source

| Field | child N / child E | middle N / middle E | expert N | Source |
|---|---|---|---|---|
| holdQ (s) | [22,49,74,115,231] / [49,100,219,395,1108] ms | [50,82,118,181,329] / [51,91,135,202,467] ms | [84,125,180,278,701] ms | jumpHoldMs (press to release, `i jump` to `i jumpUp`); replaces `hold` and `short`; at least 1 frame, at most 1.5 s |
| short | 0 | 0 | 0 | the 2-frame taps are inside holdQ |
| aimQ (px before the lip) | [1,28,73,119,232] / [0,27,71,161,245] | [11,32,58,92,156] / [8,30,61,106,182] | [17,36,61,91,131] | groundPressToLipPx; the press comes at once (latency is inside the measure) |
| edgeAim | 73 / 71 | 58 / 61 | 61 | groundPressToLipPx.p50 (used by the "ledge just across" check) |
| lateShare, lateQ | 0.121, [18,46,83,113,129] / 0.25, [65,100,180,247,362] ms | 0.123, [16,37,99,152,234] / 0.11, [16,34,66,117,216] ms | 0.073, [17,41,92,157,259] ms | latePressShareOfLipJumps, latePressAfterLeavingLedgeMs (the engine's coyote decides) |
| standShare, standQ | 0.81, [237,394,560,740,1131] / 0.663, [132,263,631,1187,2371] ms | 0.524, [133,200,292,401,601] / 0.483, [115,158,235,335,468] ms | 0.206, [100,133,200,300,500] ms | groundPressFromStandstillShare, steering.standStillMs; he lets go at aimQ p25 + 31 px |
| dblShare | 0.234 / 0.3 | 0.262 / 0.255 | 0.236 | secondPressDelayMs.n / (jumpHoldMs.n − secondPressDelayMs.n − airPressWithoutFirstJump) |
| dbl2Q (s) | [291,323,406,530,710] / [361,413,543,724,1251] ms | [250,319,416,517,650] / [249,317,383,484,627] ms | [284,329,441,559,683] ms | secondPressDelayMs (replaces `dblAt`) |
| steerQ, gapQ (s) | moveHold [56,80,120,192,524], gap [268,420,630,1041,1489] / [64,132,231,444,931], [50,83,297,717,1708] ms | [104,164,333,712,1303], [164,266,473,719,1033] / [107,169,367,767,1401], [102,233,393,615,863] ms | [137,267,563,1128,1853], [50,230,328,469,763] ms | steering.moveHoldMs, steering.moveGapMs (open ground only) |
| knowsDouble | true | true | true | doubleUsedShare 1.0 in every tier |
| upOnly | 0.16 | 0.02 | 0.2 | touch.{portrait,landscape}.jumpFlickOffVerticalDeg: share of flicks under 10° off straight up, by flick count (twoFingerShare ≤ 0.09: one thumb) |
| look, heed, stopReact, thumb, upOnlyT, hopFoe, hesitate, swap, drift, thumbSpeed, slip, slipFrames, release, releaseMax, (hold, dblAt) | FT_KID's | FT_ADULT's | FT_ADULT's | kept: no profile measures reaction, thumb latency, drift or the lift-off; 1-1 has no animal or punch; hold/dblAt unused once holdQ/dbl2Q are set |

**Tuning fields** (no profile number; each fitted on 1-1 to the tolerances, never the reverse): `gapShare` 0.5 (middle, expert; child 1):
the share of moveGapMs spells taken on open ground (fitted to finishSeconds). `readHold` 0.5: at a gap or face he must clear, the hold is
drawn from holdQ's p50 up. `readDbl` 0.75 (child 0.5): up a step, the second press from dbl2Q's quantile ≤ this. `readGap` [0.4, 0.9]
(child [0, 0.9]): across a gap, the second press between these quantiles. `readAim` 0.5 (expert, middle Normal; none for middle Easy and
the child): at a gap that needs a double, a press distance past aimQ p50 is drawn again up to p50. `retryHold` unset.
**Tier-bot rules** (no field): sees a pit under an edge; a step over 90 px up gets a double; a bounce mushroom: hopped onto when the way on
is 100+ px up and it is ahead, or when the way on is over a double's reach (170 px) and it is within 220 px either side, on his floor or on
a block up to 110 px over it (a double when it sits 80+ px up), with a double off its top; never steered onto as a landing; off a ledge
100+ px over the way on, the end without a mushroom on it or under it, kept to until he stands on other ground (6 s at most); a way on
straight overhead (40 px; 80 px when the ledge spans over him) within a double's reach (175 px) is jumped for, steered to 30 px inside
that ledge; out of reach, he hops onto the nearest 20-100 px step within 160 px first; a late press needs a lip (at a face he jumps),
and a late plan that does not walk off within 1 s is drawn again; the put-back's stillness is not "stopped dead"; the late lift-off arms
once per let-go (KID and ADULT let go 8-17 frames late, past releaseMax: the audit Critic measured KID p50 4 max 17, cap 4; ADULT p50 8
max 16, cap 2); 8 tries at a spot before the put-past (KID/ADULT: 3); 20 min cap.

**Profile fields the bots do not use, and why.** finishSeconds, livesPerRun, putbacksPerRun, leftMidStage, pieces (lives, put-backs,
seconds), stretchSeconds: outcomes, the calibration targets (pieces.seconds is compared below). pausesPerRun: game time stops in the
pause. punchesPerMinute, punchTakenBackShare, misread*: 1-1 has nothing to punch, a taken-back punch is no punch (D38), and the harness
never reads a jump press as a punch. latePressPastLipPx: follows from lateQ and run speed. reversalShare, reversalGapMs: the bot steers by
the route; their time is inside the fitted gapShare. dragToMovePx: the pad is the move itself. duckMs, climbMs, climbSpeedPxPerS: nothing
to duck under or climb on 1-1 (null). touch.* other than jumpFlickOffVerticalDeg and twoFingerShare, touch.play, touchCurve,
steeringAllStages: screen-level gestures and whole sessions; the bot plays at the intent level. firstRun, laterRuns, perPlayer: the bots
play the pooled `all` numbers.

## Calibration on origin/main 1-1 (0.9.5, layout list e03e9c8c, 138 seeds), variants 1-40 every tier and setting
Variant n → provenSeedFor('1-1', n − 1). Tier n (played runs): expert Normal 46, middle Easy 15, middle Normal 27, child Normal 5, child
Easy 1 (P27, the outlier). Bot runs: `calibration-main.jsonl` (one line a run; the per-piece seconds and the table at its end).
Tolerances: finish p50 12%; lives, put-backs (means) max(30%, 0.3); second press p50 25%; pieces 2 of top 3 (5+ runs both sides);
rescues 0 (middle, expert).

| tier setting | runs/finished | finish p50 s | lives/run | put-backs/run | 2nd press p50 ms | top 3 pieces, bot (vs tier) | rescues | |
|---|---|---|---|---|---|---|---|---|
| expert Normal | 40/40 | 173.9 vs 167 | 0.35 vs 0.28 | 0.28 vs 0.2 | 467 vs 441 | log-stair-test, log-chain-rise, canopy-rungs-level (tier: mushroom-chain-back, canopy-rungs-level, log-chain-rise): 2 of 3 | 0 | PASS |
| middle Easy | 40/40 | 196.2 vs 187 | 0 vs 0 | 1.48 vs 1.2 | 433 vs 383 | double-teach, dip-double-teach, log-stair-test (tier: double-teach, dip-double-teach, mushroom-chain-back): 2 of 3 | 0 | PASS |
| middle Normal | 40/40 | 207 vs 213 | 0.57 vs 0.63 | 0.83 vs 0.7 | 433 vs 416 | log-chain-rise, canopy-rungs-level, double-teach (tier: canopy-rungs-level, log-chain-rise, mushroom-chain-back): 2 of 3 | 0 | PASS |
| child Normal (thin) | 40/40 | 429 vs 444 | 1.3 vs 1.2 | 2.93 vs 3.4 | 367 vs 406 | only w1-seed-perch has 5+ tier runs: vacuous | 8 (printed) | PASS |
| child Easy (outlier) | 40/40 | 301.4 vs 2231 | 0 vs 0 | 3.1 vs 187 | 433 vs 543 | none eligible | 1 | printed only |

Child rescues (no player has one; they hide stuck time): w1-hollow-twoway ×3, w1-fallen-trunk ×2, w1-log-walk, w1-learn, w1-meadow
(variants 5, 13, 19 ×3, 30 ×2, 32).

### Seconds in each piece, middle Normal (p50 over the runs that entered it; pieces with 5+ runs on both sides)
| piece | tier runs | tier s | bot runs | bot s |
|---|---|---|---|---|
| w1-canopy-rungs-level | 6 | 16.1 | 18 | 16.5 |
| w1-clearing | 5 | 5.8 | 10 | 8.5 |
| w1-dip-double-teach | 15 | 11.8 | 19 | 16 |
| w1-double-teach | 11 | 15.1 | 20 | 17 |
| w1-fern-bank | 12 | 4.8 | 18 | 6.5 |
| w1-forest-edge | 6 | 7.1 | 8 | 9 |
| w1-home-banks | 8 | 5.9 | 10 | 7.5 |
| w1-hop-bounce | 23 | 22.1 | 35 | 17.5 |
| w1-leap-stones | 5 | 27 | 11 | 28 |
| w1-learn | 18 | 16.4 | 25 | 19.5 |
| w1-log-chain-rise | 9 | 13.4 | 11 | 18 |
| w1-log-stair-test | 11 | 14.9 | 16 | 17.5 |
| w1-log-teach | 7 | 12.2 | 9 | 16.5 |
| w1-log-walk | 13 | 6.1 | 24 | 7 |
| w1-meadow | 17 | 12.8 | 24 | 15.5 |
| w1-morning-path | 9 | 6 | 10 | 7 |
| w1-mound-log | 5 | 19 | 11 | 25 |
| w1-mushroom-bank-teach | 7 | 13.5 | 7 | 15.5 |
| w1-mushroom-chain-back | 5 | 16.4 | 12 | 20 |
| w1-quiet-arrival | 17 | 6 | 23 | 7 |
| w1-root-stair-fork | 18 | 13.8 | 20 | 17 |
| w1-seed-perch | 26 | 18.3 | 40 | 18.5 |
| w1-stair-fork | 11 | 16.3 | 16 | 20 |
| w1-sunlit-log | 5 | 7.3 | 12 | 8 |
| w1-twin-mushroom-fork | 10 | 21.2 | 12 | 20.5 |

The bot is slower than the testers in 23 of 25 pieces (most by 0.2-4 s; log-teach, mound-log, dip-double-teach, log-chain-rise by 4-6 s)
and faster only at w1-hop-bounce (17.5 vs 22.1 s) and w1-twin-mushroom-fork (20.5 vs 21.2 s), yet its finish is 6 s faster (207 vs 213).
The two don't add up the same way: the profiles' piece seconds are slices between the game's section lines, and 26 of the tier's 53
pieces have fewer than 5 runs, so they are not in this table. A limit: gapShare fits the bot's whole-stage time, not each piece's.

## A1 baseline: today's 1-1 on t-engine-putback@41c2e248, the final bots, all tiers on both settings, variants 1-40
`calibration-a1.jsonl` (one line a run, per-piece lives, put-backs and seconds; each tier's table at its end). Run from a worktree of
41c2e248 with my two tools/inspect files copied in. **The 1-1 re-lay is judged against this file.** Expert has no Easy bot: the expert
testers played Normal only (0 Easy runs), so there is no profile to build one from.

| tier setting | runs/finished | finish p50 s | finish min s | lives (all runs) | put-backs/run | rescues |
|---|---|---|---|---|---|---|
| expert Normal | 40/40 | 172.5 | 152.9 | 0 | 0.6 | 0 |
| middle Easy | 40/40 | 196.2 | 169.4 | 0 | 1.48 | 0 |
| middle Normal | 40/40 | 204.8 | 172 | 0 | 1.53 | 0 |
| child Normal | 40/40 | 427.6 | 365.6 | 0 | 3.8 | 8 |
| child Easy | 40/40 | 301.4 | 280.9 | 0 | 3.1 | 1 |

Per piece: put-backs a run over the runs that entered it (runs in brackets), and rescues (R) at a stuck spot in that piece; only pieces
with a put-back or rescue in some row (every other piece is 0 in every row). Child Easy's 1 rescue is a put-past after 8 tries at one
spot, not a stuck spot, so it has no piece here.

| piece | expert N | middle E | middle N | child N | child E |
|---|---|---|---|---|---|
| w1-canopy-drop | 0 (2) | 0 (2) | 0 (2) | 0.5 (2) | 0 (2) |
| w1-canopy-rungs | 0 (1) | 0 (1) | 0 (1) | 2 (1) | 9 (1) |
| w1-canopy-rungs-level | 0.22 (18) | 1 (18) | 0.67 (18) | 3.67 (18) | 1.28 (18) |
| w1-dip-double-teach | 0.11 (19) | 0.42 (19) | 0.37 (19) | 0.79 (19) | 0.58 (19) |
| w1-double-teach | 0.1 (20) | 0.75 (20) | 0.55 (20) | 1.15 (20) | 2.65 (20) |
| w1-fallen-trunk | 0 (2) | 0 (2) | 0 (2) | 0 (2), 2R | 0 (2) |
| w1-high-walk-up | 0 (4) | 0 (4) | 0 (4) | 0.25 (4) | 0 (4) |
| w1-hollow-twoway | 0 (8) | 0 (8) | 0 (8) | 0 (8), 3R | 0 (8) |
| w1-last-step-up | 0 (5) | 0 (5) | 0 (5) | 0.2 (5) | 0 (5) |
| w1-leap-stones | 0.18 (11) | 1.18 (11) | 0.36 (11) | 0.73 (11) | 0.73 (11) |
| w1-learn | 0 (25) | 0 (25) | 0 (25) | 0 (25), 1R | 0 (25) |
| w1-log-chain | 0 (7) | 0.14 (7) | 0.86 (7) | 1.29 (7) | 0.43 (7) |
| w1-log-chain-rise | 0.36 (11) | 0 (11) | 1.18 (11) | 1 (11) | 0.27 (11) |
| w1-log-stair-test | 0.38 (16) | 0.06 (16) | 0.06 (16) | 0.06 (16) | 0.19 (16) |
| w1-log-walk | 0 (24) | 0 (24) | 0 (24) | 0 (24), 1R | 0 (24) |
| w1-meadow | 0 (24) | 0 (24) | 0 (24) | 0 (24), 1R | 0 (24) |
| w1-mushroom-chain | 0 (4) | 0 (4) | 0.25 (4) | 0.75 (4) | 0.25 (4) |
| w1-mushroom-chain-back | 0.17 (12) | 0 (12) | 0.42 (12) | 0.58 (12) | 0.33 (12) |
| w1-quiet-arrival | 0 (23) | 0 (23) | 0 (23) | 0 (23) | 0.09 (23) |
| w1-second-jump | 0.5 (2) | 1.5 (2) | 0 (2) | 0.5 (2) | 1.5 (2) |
| w1-sunlit-log | 0.08 (12) | 0 (12) | 0.08 (12) | 0.08 (12) | 0 (12) |
| w1-two-answers | 0 (1) | 0 (1) | 0 (1) | 2 (1) | 1 (1) |

**Which loseLife the bot run uses, and what counts as a life.** RealPlay stubs `e.loseLife` (realPlay.ts:141, `this.died = true`).
firsttimer.ts replaces that stub, in its constructor, with a wrapper that records a harm of kind `life` (with the reason: water, pit or
hurt) and then calls the engine's own `GameEngine.prototype.loseLife` (engine.ts:4912 on 41c2e248, which records the `lostLife`
event). So a life in these files is exactly one real engine loseLife call. A fall the engine turns into a put-back never reaches loseLife:
`softFall()` (or `heartFall()`'s soft zones calling it) returns true first (engine.ts:2523), and the bot counts it as a put-back
(`softFalls`). A hit (`damagePlayer`) is kind `hit`, never a life; 1-1 has nothing that hits. One pasted run, middle Normal variant 2, the
same bot on both builds (the pit at x 33653 is a life on main and a put-back on A1, where softFallStage turns softOn on for 1-1 Normal):
```
== main (origin/main), middle Normal v2
engine softOn false | e.loseLife is RealPlay stub: false | bot wrapper calls proto.loseLife: true | proto.loseLife records lostLife: true
{"variant":2,"end":"shrine","time":243.2,"lives":[[33653,1962,"pit"]],"hits":0,"softFalls":2,"softFallXs":[8155,26963],"rescues":0}
== A1 (41c2e248), middle Normal v2
engine softOn true | e.loseLife is RealPlay stub: false | bot wrapper calls proto.loseLife: true | proto.loseLife records lostLife: true
{"variant":2,"end":"shrine","time":237.1,"lives":[],"hits":0,"softFalls":3,"softFallXs":[8155,26963,33653],"rescues":0}
```

On the attempt-1 bots (164e4cf8) A1 showed put-back loops: v4 middle Normal, 9 standing doubles into the pit from 29758,864 because the
mushroom he needed sat on a 43 px block, 73 px over his floor, outside the 60 px window (fixed: the window now takes a block up to 110 px);
v7 middle Normal, 8 put-backs at w1-mushroom-chain-back and 0 rescues: one at 28176, then 7 standing doubles from 28665,717. The put-back
had set him on the lower 717 ledge he last stood still on, 223 px under the next ledge (494), past a double's reach (about 185 px), and the
8th try got him round. The 8-tries put-past counts tries at one spot, so 7 never fired it. The final bots no longer drop to that ledge
there. **For the lead:** on A1 a put-back returns a player to the last still ground, which can sit under the way on rather than beside it,
so a child who misses the same way can loop there.

## The stand at middle v3 (164e4cf8) and the stills
The 9.4 s stand at middle v3 (x 24316, w1-log-stair-test) was not the pit rule. The edge plan was "late press" (walk off, then press), a
70 px stump stood at the log's end so he could not walk off, and the plan re-armed every second: he held right against the stump, vx 0, for
9.4 s. Fixed: a late press needs a lip (at a face he jumps), and an unused late plan is drawn again. Middle Normal stops of 8 s+ (not
rescued): 164e4cf8 50 stops in 30 of 40 runs (46 at an open drop); now 2 stops in 2 runs (v2 w1-root-stair-fork, v16
w1-twin-mushroom-fork). Stills of the v16 stop: `middle-v16-stuck-sideways.jpg`, `-upright.jpg` (x 20873, 9.6 s, a mossy block in a
144 px dip under a ledge with a mushroom, the floor mushroom ahead). The attempt-1 stills of the v3 stand are kept: `middle-v3-stuck-*.jpg`.

## What a bot's count cannot see (the lead, 12-25)

**A count is not done until the same thing has been looked at on the built page, by touch, upright and sideways.** A bot plays the engine; what the child sees
is put on the screen by the page, with a clock and a queue of its own. Paid for on 12-25, with Dot's help for who keeps falling
(reference/qa-reports/ENG-BOTS2/unseen-help/README.md): the count said 219 of 235 help lines were seen, and three levels on the page showed two faults it had
not: "The water's rising!" stood in front of the help through three lost lives (2-8), and a card counted as unread for 21 s because Dot's clock stands
still while he blinks (4-4). So:

1. Count first, to find where. Take the worst three places of the count, not the nicest.
2. Play those on the built page, both ways up, and write down what stood on the screen, when, and at which fall.
3. What the page shows and the count does not is a hole in the count: put it into the count or its test, and count again.
4. Report the two apart: "counted" and "seen on the page".
