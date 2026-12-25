# The expert at an edge: the first miss and the third (ENG-BOTS2, 12-24, evening). A PROPOSAL, joined nowhere

The lead's order: both cures in one patch, for the expert alone, joined after DIRECT-59's verdict. CHECKED on 281897ead (tonight's game) and on DIRECT-59's e22f1013d.

## What was wrong
**He read a low step as a gap.** At 1-1's double jumps a step 35 px up begins right at the edge. The bot skipped it ("a piece that starts at the edge is no far side"), read on to the next floor, some 485 px off, and
doubled over both. Of 64 falls on 160 layouts: 22 came down behind the step; 19 more landed on its far end and ran off it with no time to press; 23 other.
**And he repeated it:** his memory says "he fell here: a double", up to 13 put-backs in one run.

## The two cures (firsttimer.ts; the child and the middle hand have neither, and play as before)
- `SKILLS.lowStep`: a step 8 to 60 px up that begins at the edge is a step: one jump.
- `SKILLS.thirdTry`: twice missed on the same side, something else: over it, one jump; short of it, a run-up, nearer to the edge, the second flick later.
Tried and left out: two more cures (the very lip; wide gaps on the run). With them 8 put-backs, better than people and no closer to them.

## 160 layouts of 1-1, Normal (the bound is 0.50; the testers have 0.20)
| | put-backs | a run | most in a row at one place | distance to the testers, place by place |
|---|---|---|---|---|
| as he is, tonight | 75 | 0.47 | 6 | 0.065 |
| third try alone | 64 | 0.40 | 2 | 0.058 |
| low step alone | 21 | 0.13 | 2 | 0.032 |
| **both, tonight** | **22** | **0.14** | **2** | **0.032** |
| as he is, DIRECT-59's game | 80 | 0.50 | 5 | 0.067 |
| **both, DIRECT-59's game** | **22** | **0.14** | **2** | **0.032** |

All home, no rescue, median finish 173 s (testers 167). Distance: falls a passage against the testers', mean over 23 places with 5 passages or more on both sides.

| place | testers (passages) | as he is | both |
|---|---|---|---|
| w1-double-teach | 0 (20) | 0.52 | 0.05 |
| w1-dip-double-teach | 0.08 (24) | 0.40 | 0.01 |
| w1-log-chain | 0.21 (14) | 0.04 | 0.11 |
| w1-canopy-rungs-level | 0.30 (20) | 0 | 0 |
| w1-high-walk-up | 0.14 (7) | 0 | 0 |
| w1-last-step-up | 0 (8) | 0 | 0.07 (two falls, both a press too late) |

More than half of the falls that are left are presses too late, a thing his testers do too.

## Two things to know before it is joined
**1. With it one of his checks turns from true to false:** "two of the testers' three hardest places". On layouts 1 to 40 it passed because he fell at the dip's double jump, 0.26 a passage by his own reading fault, and that place is
third on the testers' list with 0.08. Cured, he hardly falls there, and he never falls at the canopy rungs. So the check is right to fail: he still does not fall where people do. What people do there is in Matt's sheet.
**2. The third try has almost nothing left to do** once the low step is read: 21 put-backs without it, 22 with it. It is some 70 lines; the low step is about 12. I would join the low step alone.

## Why not the child
With the third try he has 2.08 put-backs a run instead of 2.98; real children have 3.4, 2.38 at the least. He would be too good. The low step was not tried on him or on the middle hand.

## Tests
`thirdTry.test.ts` (new): 3 of 3 on both trees, each fault planted with its cure off. Types clean on both.
The 107 other test files that play a bot, on 281897ead with the patch: all green, 1,489 tests. darkBots takes an hour alone, with the patch and without (42 of 42 both ways).
NOT RUN: tierBots.test.ts. It will be red until the expert's runs are recorded again.

# w1-high-walk-up: what do people do there that he doesn't? (first look)
**The testers' trouble there is ONE lost life in 7 passages**, by one of two people (the expert tier is P24 and P30). It is the high branch with a step up, a plain hop, rated 1 of the easiest. The repo keeps
only counts, so I cannot see how that life was lost. One event is a hint, not a hard place.
**Where he really is better than people, with numbers behind it:** w1-canopy-rungs-level (they fall 6 times in 20, he never in 92) and w1-log-chain (3 lives in 14, he 0.04). Those two hide something from us.
To see what the people do there I need the raw recordings: the export of the "Sloths control tests" sheet (tools/playtesters/profiles/README.md). It is not in the repo, and I have not opened the sheet.
