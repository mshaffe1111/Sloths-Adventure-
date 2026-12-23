# 5-5 made harder, Wed 12-23 (DIRECT-55)

Asked by the lead at 6:26 AM: the level is too easy; ask more in its last two thirds with what is taught already. Accepted by the lead at 7:58 AM ("stop tuning").
Stills: `stills/harder-1223/`. Readings: `logs/hand-v1-1223.txt`, `logs/castbots-1223-touch.txt`, `logs/lock-J8-1223.txt`.

## What changed
| place | now |
|---|---|
| off the lamps | the full leap lands level with him (440 px). Dot's line for it is said as he lands on the lamps. The stump moved past the leap: its card used to push her line into his jump |
| the crux | flag on its own lip; 440 px level, a breaking bough of 240 px that holds 1.4 s, 440 px landing 40 lower. Land and go always works; stopping half a second too long does not |
| the last dare | the last leap is 440 px, level |
| upright | Dot flies each of the four leaps ahead of him, so the landing comes into view |
| posts | the second wilted post stands between the two pots |

## Read by the shared hand, version 1 (misses in 100 of 300 crossings; its habits are guesses)
| | sure | ordinary | child |
|---|---|---|---|
| the crux, Normal | 0 | 19 | 63 |
| off the lamps, Normal | 0 | 15 | 44 |
| the crux, Easy | 0 | 0 | 5 |
| off the lamps, Easy | 0 | 0 | 5 |

The last dare's leap cannot be read alone by that hand (a pot before it, a breaking bough under him); it is the lamps' own leap, 440 level.

## My miss, and its test
For a morning the crux's bough was 390 px and held 1.1 s; a run along it takes 1.37. Whoever landed at its near end fell whatever he did, and the slow child was put past in 5 of 12.
Test now: every breaking bough holds the run along it and 0.3 s more.

## Checked
- castBots 1-12, touch, both settings: 108 of 108, no life lost (before Dot's flights and the stump's move; Normal again after them: 60 of 60, one life, expert).
- My test 18 of 18; with fallEnds, easyMode, dotLines and petals 39 of 39 on 4b59d778e. tsc clean.
- Lock against J8 (2aefee463), 4 layouts: 101 of 102 stages unchanged, only 5-5.
- drawcheck 5-5: PASS, both shapes.
- Frame time by pairwalk against 4-3, middle frame, one pass each: upright 29.1 against 28.6 ms (1.02x), sideways 33.5 against 35.3 (0.95x); bar 1.2.
- Built page, tape play: adult Normal, upright and sideways, at the door, no heart lost.

## Open
1. Over the crux, the dare, the glide home and the first full leap the painted bank looks like a floor. The mist measures from deep earth, not from the boughs. ENG-LIGHT's; nothing we run fails it.
2. The crux's second landing needs ENG-BOTS2's showPiece patch (24b051700) to come into view upright.

## Learned
- Before laying a floor that breaks, divide its length by his run (285 px/s).
- Bots that never miss passed a bough no one could cross fairly; the slow child found it.
- Look at each gap and ask "would I step there?", not only at the floors.
