# WAIT-FOR-THE-RISE (waitRise, padRide 24): is it a real skill?

ENG-BOTS2, 12-25, 1:21 PM ET. Asked by the lead at 12:39 PM. Everything here is CHECKED (I ran it), on DIRECT-59's code
5006833d8c9b3fa4d22b0a571a2d2141f4c765bf (it carries the held thumb), 2-2, the child bot on Normal, seeds 1 to 40, unless it says otherwise.
Nothing is changed, lowered, swapped or retired: the patch in this folder is a proposal.

## The answer

1. **Another skill already does its work.** Before a beat row, at a bank or a stone, CROSS-ON-THE-BREATH (`breath`) asks for the pad
   up AND time left to cross. waitRise only asks for the pad up. In 297 such hops there was no frame where waitRise held him and breath did not.
2. **Where it acts alone, it cannot help.** That is only from one beat pad to the next. The whole pond is on one clock, so when the next
   pad shivers his own does too, and he waits until it sinks under him.
3. **The seven seeds of the test measure luck later in the run.** They were picked because they lost more lives without the skill, and
   picked again whenever code moved them. That is why they keep falling out (seven, now five).

## Switched off one by one (40 seeds each)

| | lives lost | rescues |
|---|---|---|
| both skills on | 106 | 0 |
| waitRise off | 120 | 2 (seeds 6, 20) |
| breath off | 254 | 1 |
| both off | 297 | 3 |

With breath off, waitRise saves lives (254 against 297). With breath on, 28 of the 40 runs are the same with and without it.

## Where it acts alone

| hop, 2-2 child Normal, both on | hops | frames at the edge where waitRise says wait | of these, breath did not |
|---|---|---|---|
| bank or stone to a beat pad | 297 | 7,645 | 0 |
| beat pad to beat pad | 268 | 169 (15 hops, 12 seeds) | 169, all a shiver |
| bank or stone to a weight pad | 340 | 0 | 0 |
| weight pad to weight pad | 339 | 0 | 0 |

The other bots, and the only other stages whose pads reach this skill (2-3, 2-9, 3-4; the snap stones of 2-5 and 2-9 have their own read),
405 runs: on 2-2 the same picture (309 frames alone, every one his own pad on the same clock); on 2-3 and 2-9 never; on 3-4 four frames
in 189 hops from the bank. On roll 1 of every stage, no two neighbouring sinking pads are on different clocks, the one case where
waiting on a pad would make sense.

## What waiting does there: 12 seeds, 20 plays each way

One run a seed says little: a single changed press sends the rest of the run another way. So I played each of the 12 seeds 20 times with
the skill and 20 times without, shifting his random draws at the first moment it acts alone.

| | he waits | he goes |
|---|---|---|
| in the water within 1 second | 240 of 240 | 209 of 240 |
| in the water within 6 seconds | 240 of 240 | 226 of 240 |
| lives lost from there to the end, mean | 2.9 | 3.3 |

| seed | the test's one pair, whole run (with / without) | mean of 20, from that moment on (with / without) |
|---|---|---|
| 6 | 1 / 12 | 2.9 / 4.5 |
| 20 | 2 / 12 | 4.1 / 5.7 |
| 4 | 5 / 8 | 4.7 / 4.6 |
| 31 | 2 / 3 | 2.2 / 3.5 |
| 34 | 2 / 3 | 2.0 / 2.3 |
| 30 | 6 / 0 | 2.2 / 2.2 |
| 21 | 7 / 4 | 4.0 / 4.6 |
| 23 | 5 / 3 | 1.9 / 2.3 |
| 25 | 2 / 1 | 2.8 / 2.3 |

(7, 11 and 39 lose the same in the test's pair: 1.8 / 1.8, 3.9 / 3.6, 3.1 / 2.6.)

He is set back to the same place either way, up to about half a second apart (one run 1.6 s). A lean of 0.4 lives a run is left, most of
it on seeds 6, 20 and 31. It could be chance (p 0.13 over the 12 seeds); I can't call it zero.

## Going instead of waiting: tried, and I do not propose it

At 1:02 PM I told the lead I expected to propose that he goes when his own pad is on the same beat (the lit caps on 3-4 do this). Tried on
all 40 seeds, it runs frame for frame like waitRise off: 120 lives and 2 rescues against 106 and 0. It is the more sensible thing for a
person to do, and gets 14 of 240 over dry, but no life is saved that I can show, and the lean is the wrong way.

## The proposal: prove the skill by what it does

`1-the-proof-by-what-it-does.patch` (tools/inspect/padRide.test.ts and padToys.ts; no bot, level or physics code). On the rise toy pond,
with breath off on both sides: **in how many runs does he leave the bank at a pad that is under water?**

| | with waitRise | without |
|---|---|---|
| 40 runs, 5006833d8c | 1 | 22 |
| the test's 16 runs, 5006833d8c | 0 | 7 |
| the test's 16 runs, 281897eadd (before the held thumb) | 0 | 7 |
| the skill broken on purpose, 16 runs | 7 | 7: the test goes red |

It asks for at least 4 more runs without the skill than with it. It takes about 54 s. I first tried "crosses with it, fails without it",
the way the other toys are proved: over the test's 16 runs that rests on one live case, the same trap as the seven seeds, so I dropped it.

**For the lead to decide:**
- **A (I recommend this):** this proof takes the place of the seven-seed test. The bot stays as he is, so no recorded run moves.
- **B:** retire waitRise. It is a backup for breath today. It also moves 12 of the 40 child runs on 2-2, for no gain I can show.
- Keeping the seven-seed test means picking seeds again each time code moves.

## Not looked into

The child loses most of his 2-2 lives at the three beat and weight ponds (x 13,000 to 14,400, 19,600 to 22,200, 28,600 to 30,100), up to
ten in a row at the first. Whether that is the bot or the pond is a separate question.

## Raw

`raw/one-by-one.jsonl.gz` (160 runs), `twenty-plays.jsonl` (480; `setBackAfter` = seconds and x), `all-bots.jsonl` (405), `mend.jsonl`
(240), `leave-the-bank.jsonl` (160), each with its script; `probe.diff` is the probe they need in firsttimer.ts (never to be joined).
