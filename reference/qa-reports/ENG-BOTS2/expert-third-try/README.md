# The expert: twice missed, something else the third time (ENG-BOTS2, 12-24, evening). A PROPOSAL, joined nowhere

The lead's order. It stays out until DIRECT-59's record has been judged (the lead). CHECKED on 281897ead (tonight's game) and on DIRECT-59's e22f1013d.

## What was wrong
Of his misses on 1-1 about half are jumps that go too FAR: at a step 35 px up and some 230 px long he presses a double and flies over the whole step into the hole behind it.
The bot's memory then says "he fell here: a double", which makes the next miss sure. The other half fall SHORT, often from a stand with no run. He never looked at which it was.

## The rule (`SKILLS.thirdTry`, firsttimer.ts; on for the expert alone)
Each fall is remembered by the floor he left and the side he missed on. Twice over: one jump, no second flick. Twice short: some steps back for a run, off nearer to the edge, the second flick
later. Twice jumped in vain for a ledge over his head: the nearest step on either side. All within what his testers did; no stage, no place in it.

## 160 layouts of 1-1, Normal
| | put-backs | a run (bound 0.50) | layouts with 3 or more in a row at one place | longest row | median finish |
|---|---|---|---|---|---|
| tonight's game, as he is | 75 | 0.47 | 3 | 6 | 174.3 s |
| tonight's game, with the rule | 64 | 0.40 | 0 | 2 | 174.5 s |
| DIRECT-59's game, as he is | 80 | 0.50 | 7 | 5 | 174.8 s |
| DIRECT-59's game, with the rule | 65 | 0.41 | 1 | 3 | 174.9 s |

All home, no rescue. The pause after a put-back shifted by a few frames (layouts 1 to 40): 16 to 36 put-backs before, 16 to 19 with the rule.

## The lead's question: is he closer to the real testers, place by place?
**Yes, a little.** Falls (lives and put-backs) a passage, 23 places with 5 or more passages on both sides; mean distance from the testers' experts: 0.065 to 0.058 in tonight's game, 0.067 to 0.059 in DIRECT-59's.

| place | testers (passages) | as he is | with the rule | |
|---|---|---|---|---|
| w1-double-teach | 0 (20) | 0.52 | 0.43 | closer |
| w1-dip-double-teach | 0.08 (24) | 0.40 | 0.33 | closer |
| w1-log-chain | 0.21 (14) | 0.04 | 0.03 | a hair further |
| w1-canopy-rungs-level | 0.30 (20) | 0 | 0 | the same |
| w1-high-walk-up | 0.14 (7) | 0 | 0 | the same |

(tonight's game.) **The rule cures the repeating, not the first miss.** People hardly ever fall at the two double jumps; he still does in every second or third passage. That is the bigger fault of his hand.

## Only the expert
- Child, 40 layouts: 119 put-backs to 83, 2.98 to 2.08 a run, rescues 2 to 0. His testers have 3.4 (2.38 at the least): **with the rule he is too good and his verdict fails.** Real children do repeat a miss.
- Middle Normal: nothing changes (23, 23): he never missed twice on one side.

## Tests
`thirdTry.test.ts` (new): 2 of 2 on both trees; with the rule off, layout 38 (its pause at 0.6 s) goes back to one place three times and more, as planted. Runs with no second miss are the same step for step.
Other tests that play bots: 20 files, 277 tests, all green, and 7-3 and 7-8's pace (4 of 4), on 281897ead. NOT RUN: the other files that use a bot (some 65), tierBots.test.ts.
**tierBots.test.ts will be red with it** until the expert's runs are recorded again: some of them change. Types clean, generality PASS.

# w1-high-walk-up: what do people do there that he doesn't? (first look)
**The testers' trouble there is ONE lost life in 7 passages**, by one of two people (the expert tier is P24 and P30). It is the high branch with a step up, a plain hop, rated 1 of the easiest. The repo keeps
only counts, so I cannot see how that life was lost. One event is a hint, not a hard place.
**Where he really is better than people, with numbers behind it:** w1-canopy-rungs-level (they fall 6 times in 20, he never in 92) and w1-log-chain (3 lives in 14, he 0.04). Those two hide something from us.
To see what the people do there I need the raw recordings: the export of the "Sloths control tests" sheet (tools/playtesters/profiles/README.md). It is not in the repo, and I have not opened the sheet.
