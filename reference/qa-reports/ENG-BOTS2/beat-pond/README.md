# 2-2's breathing ponds: who stops to look on each pad drowns every time

ENG-BOTS2, 12-25. Asked by the lead (1:33 and 1:57 PM): bot or pond, by real touches, both ways up; then the cure. Everything is CHECKED unless
it says otherwise. Base: 9cb9895ccb57ebea320607f19efc3b72e9c5fdcc.

## The answer

**It is the pond.** Its pads are up and still or shivering for 2.4 s together, and the way over two pads at a run takes about 1.7 s. That leaves
about 0.35 s to stand on each pad. A child who looks for 0.3 s on every pad and then moves his thumb is just too late at the last one. After each
put-back the game turns the pads to have just risen as he comes (breathAim.ts, meant as help), so he meets the same breath again and is too late
at the same spot again. The rule that a pond is fair (padFaults) counts one look before the crossing and none on the pads.

The bot as he plays today is not the one who shows it: over 40 runs, 30 lose no life at the first pond and the worst loses 4. The rows of
ten that raised the question came from plays with waitRise switched off.

## On the built page, by touch (layout 1, three plays each way, stopped at 10 falls)

| Normal, first breathing pond | upright, as laid | sideways, as laid |
|---|---|---|
| waits for the rise 0.3 s late, keeps moving on the pads | over, 0 falls | over, 0 falls |
| waits for the rise 0.3 s late, looks 0.3 s on each pad | 10 falls, all 3 plays | 10 falls, all 3 plays |
| looks 0.3 s everywhere, does not wait for the rise | 10 falls, all 3 plays | 10 falls, all 3 plays |
| Easy: waits 0.3 s late, looks 0.3 s on each pad | over, 0 falls | over, 0 falls |

He sees the whole pond before he goes, both ways up (`what-he-sees.jpg`), so it is not the view. With the cure, the hands that fell 10 times are
over after 2 falls at the most, and one that looks 0.5 s after 4. (The three plays of a cured set share one visit to the level, so only the first
of each starts without help.)

## All breathing ponds in the game

On roll 1 of every level only 2-2 lays pads that breathe: four ponds. (The snap stones of 2-5 and 2-9 never sink; 3-4's lit caps keep the bar and
are not turned at a put-back.) All four have the trap. Twelve hands (0 to 0.6 s on a pad, waiting for the rise or not), 20 plays each, layout 1, Normal:

| pond | falls in a row, at most, as laid | hands of 12 with a play of 10 falls or more | with the cure, at most | 10 or more |
|---|---|---|---|---|
| the spur (splash-back water, no life lost) | 25 (stopped) | 4 | 4 | 0 |
| the first deep one | 25 (stopped) | 8 | 4 | 0 |
| the mixed one | 25 (stopped) | 6 | 4 | 0 |
| the last deep one | 25 (stopped) | 4 | 3 | 0 |

Every hand gets over in every play with the cure. These hands never change their habit, as a real child might: the numbers show that the trap is
there, not how many children it catches.

**Easy** has no trap: its breath is half as long again and its pads are wider. Hands that never wait fall once or twice (three at the most in the 15
plays each), and lose no life there.

## The cure

`1-the-pads-wait-for-who-keeps-falling.patch`, by the lead's rule. A breathing row counts the put-backs at it. After the **2nd** its pads stay up
one and a half times as long (1.8 s becomes 2.7 s at the first deep pond), after the **4th** twice as long (3.6 s). The shiver and the time under stay
as they are. It lasts until the level starts again. Until the second fall nothing is changed; on Easy nothing ever is. The breath goes on from the
very moment it is in, so no pad is seen to jump.

- An engine rule, by what a pad is, with no level named: `breathAim.ts` (BREATH_HELP), `clock.ts` (`rest`), one call in `engine.ts`.
- `breathHelp.test.ts`: the clock, the count, slow hands over 2-2's first pond in 4 falls at the most, and with the help taken out 10 falls and not
  over (planted); the first two tries as laid; Easy untouched.
- No level, no picture and no physics is touched.

## What Dot says there (the lead's line)

After the second fall at one spot Dot said "That spot again. Slow down and look first." Slowing down is what drowns him here. At a pond whose pads
breathe she now says **"Don't stop on the pads. Keep hopping!"** after his second life lost in it, wherever in it he fell; her general line stays
everywhere else. The help for moving platforms, "Flick up when it swings close.", is quiet at these ponds and still speaks at a platform that swings.

On the page the line first never showed: the warning "This river's deep. Don't touch the water!" stays up three times its reading time while nobody
taps it, and help waits behind it. So the line is due at once, as the 1-1 help ladder's lines are, and that warning gives way to it. Now it is up as
he is back from his second fall: 4 plays of 4, upright and sideways (`dots-line.jpg`; the 13 lives there are my hand's, so that he can go on falling).
On Easy a fall costs no life there, and she says nothing new.

## The bots on 2-2, without and with the cure

| | runs | lives lost | most in one run | passed |
|---|---|---|---|---|
| child, Normal | 40 | 107 -> 100 | 10 -> 6 | all |
| kid, Normal | 15 | 13 -> 13 | 2 -> 2 | all |
| middle, Normal | 15 | 29 -> 29 | 5 -> 5 | all |
| child, kid, middle, Easy | 5 each | the same | the same | all |

## Tests

**This patch needs waitRise's new proof** (`../wait-rise/1-the-proof-by-what-it-does.patch`) before it or with it: the old seven-seed test is red with
the cure (seed 4 loses 4 lives with the skill and 4 without), which is luck again. Both patches together on the base:

- padRide 27 of 27, castBots 30 of 30, tsc clean, chunkcheck, generalitycheck and knowncheck green.
- breathHelp.test.ts 7 of 7. Each rule has its planted case, which goes red.
- tierBots 9 of 9 (the recorded 1-1 runs) and artcheck, with the cure and the line, before the warning gave way to it (that touches only Dot's queue).
- The full suite, first half (612 of 1,305 files), with the cure and before Dot's line: green but for one test marked TODO before (R-165.312).
- The 161 files that read Dot's lines or the ponds, and then the second half: running.

## Not checked

No child has played this. drawcheck, clipcheck and paintcheck were not run: nothing here draws anything new but the words on Dot's card. Only layouts 1 and 6 of the first pond were played as laid; the later ponds and the cure on layout 1.
