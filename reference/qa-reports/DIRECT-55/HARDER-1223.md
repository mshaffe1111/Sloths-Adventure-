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

## The rest of the morning (to 11:35 AM; the figures above are the 8 AM ones, these stand)
| asked by | what | now |
|---|---|---|
| the lead | gaps looked like floor | ENG-LIGHT's haze: over every drop only boughs, baskets and leaves have an edge |
| the lead | nobody waits over 5 s | rests 1 to 1.2 s; the third pot and the lift pour steadily, on Easy all but the first; the first leaves' tune starts as he lands. A sure hand's worst was 4.8 s at a breathing pot before that, scanned at every moment of the round |
| the lead | one more thing to do near the end | the last leaves set him down on a short bough; a full leap of 436 px to a new last wood with a flag |
| READ-1 | the orchid's card said only the price, and came back | "Duck to pick it. It wakes sleeping stumps! But this rest goes."; once picked "... Now find a sleeping stump."; it goes with its orchid |
| READ-1 | two lines in the wrong place | the aunt beside the fifth teapot; the leap's line from the liana on, gone past the leap. The stump moved to the lookout |
| READ-1 | a teapot half off its bank | turned to the other side of its steam |
| READ-2 | the crux's second leap was blind upright | the breaking bough 330 px (was 240), holds 1.9 s (was 1.4): the far wood is in view at the lip for a kid and an adult who run straight on. The leap's own 440 px is as it was |
| the lead | boughs | hung on silk, as in 5-4 and 5-8 |

Hand v1.1, misses in 100, sure / ordinary / child: the crux 0 / 14 / 62; leaves and last leap 2 / 15 / 55. In one run (ENG-BOTS2, before the crux's bough grew): ordinary 0.7 tries lost, child 6.0; the lead: that is this level's dare.
castBots 1-12, touch, both settings: 108 of 108, two lives lost, quickest 2:11 (`logs/castbots-noon-touch.txt`). Lock against the join: only 5-5 of 102. drawcheck and heldcheck pass. Those three before the crux's bough grew, but castBots after it.
Stills: `stills/noon-1223/`.

## Open
1. On the page the card's reminder at the third post did not show for a kid who picked none; I think Tips' once-per-save rule holds it back. Not traced.
2. The bots still stand a whole round at a breathing pot (13 s at the first): their habit, not the level's ask.
3. The waking pot: `next/WAKING-POT.md`.
4. Dot's queue brings back a line that was told it is done, if another line pushes it aside in its first 1.5 s (dotGuide.ts clear, read, not proved): shared, not cured here.

## Learned
- Before laying a floor that breaks, divide its length by his run (285 px/s).
- Bots that never miss passed a bough no one could cross fairly; the slow child found it.
- Look at each gap and ask "would I step there?", not only at the floors.
- A line that must be read before a jump cannot share its landing with another card.
- Upright, count the time from his landing to his next leap: the view needs about 0.6 s to open.
- Measure a wait by going at every moment of the round, not by watching a bot.
