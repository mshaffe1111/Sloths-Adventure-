# The expert on the 1-1 his testers played (ENG-BOTS2, 12-24, 10 PM). NO JOIN: the table. CHECKED

The lead's ruling: cure the check's LEVEL, not its bound or its words; if he then still falls where the testers fell with the low step cured, the cure joins; if not, the table.

**The level.** v0.9.5-37's own generator still runs: seed list e03e9c8c, the one the testers' records name. Its layouts 1 to 40, Normal, are frozen as data (380 KB, `1-the-1-1-they-played.patch`); no old code in the game, one
test-only hook in stageGenerator.ts (5 lines) that hands the frozen stage over. The level canopy rungs there: gaps of 222 to 227 px. Today's: about 105.
He plays them on TODAY'S engine: jump, mercy and price of a fall are today's, not 0.9.5's.

## 40 layouts, the expert, Normal
| | testers | bot of 11-08 (0.9.5's game) | as he is | low step cured |
|---|---|---|---|---|
| lives a run | 0.28 | 0.35 | 0.33 | 0.18 |
| put-backs a run | 0.20 | 0.28 | 0.20 | 0.13 |
| both together | 0.48 | 0.63 | 0.53 | 0.30 |
| median finish, s | 167 | 174 | 173 | 175 |
| **two of the testers' three hardest places** | | ok (2) | **FAILS (1)** | **FAILS (1)** |
| every other check | | ok | ok | ok |

Falls a passage (testers' passages in brackets):

| place | testers | 11-08 | as he is | cured |
|---|---|---|---|---|
| mushroom chain back | 0.40 (10) | 0.17 | 0.08 | 0 |
| canopy rungs level | 0.30 (20) | 0.22 | 0.06 | 0.11 |
| log chain rise | 0.25 (8) | 0.36 | 0.82 | 0.09 |
| log chain | 0.21 (14) | 0 | 0.14 | 0.29 |
| leap stones | 0.20 (5) | 0.18 | 0.18 | 0.09 |
| dip's double teach | 0.08 (24) | 0.11 | 0.11 | 0 |
| double teach | 0 (20) | 0.10 | 0.15 | 0.10 |
| log stair test | 0 (30) | 0.44 | 0.12 | 0.19 |

**What it says.** As he is he falls about as often as they do, not in the same places. Cured he falls less often than they do, and not in the same places either. So the cure does not join by the ruling.
He was closer on 11-08: something in the bot or the engine since then has moved him. Not looked into.

## How much this one check is worth
- It is mostly dice. Drawing 40 runs again and again out of the same 40, "two of three" holds in 58 of 100 draws for the bot of 11-08 that PASSED, in 23 as he is, in 9 cured.
- The testers' three hardest places rest on 4, 6 and 2 falls. More bot runs do not cure that.
- It can fail: an expert who never falls turns it red (tested). But he passes both other fall checks: their tolerance, 0.3, is wider than the testers' own 0.28 and 0.20.

## Tests
asPlayed.test.ts 4 of 4; types clean, generality PASS. The line about today's 1-1 stands in asPlayed.ts and over the checks in tierBots.ts. Only that patch's own tests were run. tierBots.test.ts is not changed.

**The lead, 10:03 PM:** the frozen level joins on its own in the release AFTER the coming one, with this table; the old check stays in CI untouched, with one sentence over it (in the patch). The low step's cure stays in the folder.
NEXT STEP: DIRECT-59's last hash: the 200 of all bots, and the expert's 160 as he is in the game; the three places judged on layouts 1 to 40, the put-backs on all 160.
